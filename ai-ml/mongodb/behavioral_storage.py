'''
Collections:
  - user_baselines   : per-user behavioral profiles (mirrors user_baselines.pkl)
  - device_history   : hashed device IDs per user

Design:
  - Raw pymongo only — no MongoEngine, no Beanie, no Motor. Zero third-party ORM trust.
  - Graceful fallback: if MongoDB is unreachable, fraud_detector.py drops back to .pkl silently.
  - Upsert everywhere: saving a baseline will never create a duplicate.
'''

import os
import hashlib
from datetime import datetime, timezone
from typing import Optional

try:
    from pymongo import MongoClient, ASCENDING
    from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
    PYMONGO_AVAILABLE = True
except ImportError:
    PYMONGO_AVAILABLE = False

# Config — reads from environment, falls back to local defaults for dev/demo
MONGO_URI        = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB         = os.getenv("MONGO_DB",  "securewealth_twin")
MONGO_TIMEOUT_MS = int(os.getenv("MONGO_TIMEOUT_MS", "2000"))   # 2s — fast fail for demo


# Global fallback baseline — mirrors the structure in user_baselines.pkl.
# Used for new users (< 5 transactions) or whenever MongoDB is unreachable.
# Thresholds from behavioral_thresholds.md (Nigrini 2012, NIST SP 800-63B).
GLOBAL_FALLBACK_BASELINE = {
    "user_id"               : "__global_fallback__",
    "active_hours_range"    : [8, 22],          # RBI: typical banking hours
    "typical_amount_range"  : [500, 50000],     # P10–P90 global estimate
    "avg_amount"            : 8500.0,
    "std_amount"            : 12000.0,
    "avg_otp_time"          : 9.5,              # seconds — NIST SP 800-63B baseline
    "std_otp_time"          : 4.2,
    "round_number_frequency": 12.0,             # % of transactions that are round numbers
    "known_recipient_rate"  : 0.78,             # fraction of txns to known contacts
    "new_device_rate"       : 0.05,             # context signal
    "transaction_count"     : 0,                # 0 means this is the global fallback
    "last_updated"          : None,
}


class BehavioralStorage:
    """
    Persistent store for user behavioral baselines and device history.

    Typical usage in fraud_detector.py:

        storage = BehavioralStorage()
        if storage.is_available():
            baselines = storage.load_all_baselines()
            fallback  = storage.get_fallback()
        else:
            # fall back to .pkl
    """

    def __init__(self):
        self._client     = None
        self._db         = None
        self._connected  = False

        if not PYMONGO_AVAILABLE:
            print("[BehavioralStorage] pymongo not installed — running in offline mode.")
            return

        try:
            self._client = MongoClient(
                MONGO_URI,
                serverSelectionTimeoutMS=MONGO_TIMEOUT_MS,
                connectTimeoutMS=MONGO_TIMEOUT_MS,
            )
            # Force a real connection check — MongoClient is lazy otherwise
            self._client.admin.command("ping")
            self._db = self._client[MONGO_DB]
            self._connected = True
            self._ensure_indexes()
            print(f"[BehavioralStorage] Connected → {MONGO_URI}/{MONGO_DB}")
        except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as e:
            self._connected = False
            print(f"[BehavioralStorage] MongoDB unreachable ({e}) — offline mode, .pkl fallback active.")

    # Public API
    def is_available(self) -> bool:
        """True if MongoDB is connected and ready."""
        return self._connected

    def get_fallback(self) -> dict:
        """Returns a copy of the global fallback baseline."""
        return GLOBAL_FALLBACK_BASELINE.copy()

    # User Baselines

    def get_baseline(self, user_id: str) -> Optional[dict]:
        """
        Fetch one user's behavioral baseline.
        Returns None if the user isn't in the DB yet — caller should use the global fallback.
        """
        if not self._connected:
            return None
        doc = self._db.user_baselines.find_one({"user_id": user_id}, {"_id": 0})
        return doc

    def save_baseline(self, user_id: str, baseline: dict) -> bool:
        """
        Upsert a user baseline. Metadata fields (user_id, last_updated) are added automatically.
        Returns True on success, False on any failure.
        """
        if not self._connected:
            return False
        try:
            payload = {
                **baseline,
                "user_id"     : user_id,
                "last_updated": datetime.now(timezone.utc).isoformat(),
            }
            self._db.user_baselines.update_one(
                {"user_id": user_id},
                {"$set": payload},
                upsert=True,
            )
            return True
        except Exception as e:
            print(f"[BehavioralStorage] save_baseline error for {user_id}: {e}")
            return False

    def load_all_baselines(self) -> dict:
        """
        Load every user baseline as a dict keyed by user_id.
        Called by fraud_detector.py at startup to populate self.baselines.
        Returns an empty dict on failure, which triggers the .pkl fallback.
        """
        if not self._connected:
            return {}
        try:
            docs = self._db.user_baselines.find({}, {"_id": 0})
            return {doc["user_id"]: doc for doc in docs}
        except Exception as e:
            print(f"[BehavioralStorage] load_all_baselines error: {e}")
            return {}

    def bulk_seed_from_pkl(self, baselines_dict: dict) -> int:
        """
        One-time seed: pushes all baselines from user_baselines.pkl into MongoDB.
        Returns the number of records written.
        """
        if not self._connected:
            print("[BehavioralStorage] bulk_seed skipped — not connected.")
            return 0
        count = 0
        for user_id, baseline in baselines_dict.items():
            if user_id == "__global_fallback__":
                continue
            if self.save_baseline(user_id, baseline):
                count += 1
        print(f"[BehavioralStorage] Seeded {count} user baselines into MongoDB.")
        return count

    #  Device History 

    def get_device_history(self, user_id: str) -> list:
        """
        Returns the list of hashed device IDs seen for this user.
        """
        if not self._connected:
            return []
        doc = self._db.device_history.find_one({"user_id": user_id}, {"_id": 0})
        return doc.get("device_hashes", []) if doc else []

    def update_device_history(self, user_id: str, raw_device_id: str) -> bool:
        """
        Adds a device hash for a user if it isn't there already.
        The raw device ID is SHA-256 hashed before storage — no PII hits the DB.
        Returns True if this was a new device (sets the is_new_device flag upstream).
        """
        if not self._connected:
            return False
        device_hash = hashlib.sha256(raw_device_id.encode()).hexdigest()
        existing    = self.get_device_history(user_id)
        is_new      = device_hash not in existing

        if is_new:
            try:
                self._db.device_history.update_one(
                    {"user_id": user_id},
                    {
                        "$addToSet": {"device_hashes": device_hash},
                        "$set"     : {"last_updated": datetime.now(timezone.utc).isoformat()},
                    },
                    upsert=True,
                )
            except Exception as e:
                print(f"[BehavioralStorage] update_device_history error for {user_id}: {e}")
                return False
        return is_new

    #  Health 

    def health_check(self) -> dict:
        """
        Returns connection status as a dict.
        Consumed by fraud_detector.py's GET /api/ai/health endpoint.
        """
        if not self._connected:
            return {
                "mongo_status"   : "offline",
                "baseline_source": "pkl_fallback",
                "user_count"     : 0,
            }
        try:
            count = self._db.user_baselines.count_documents({})
            return {
                "mongo_status"   : "connected",
                "baseline_source": "mongodb",
                "user_count"     : count,
                "database"       : MONGO_DB,
                "uri"            : MONGO_URI,
            }
        except Exception as e:
            return {"mongo_status": "error", "detail": str(e)}

    # Private helpers
    def _ensure_indexes(self):
        """Create indexes on first connection. Safe to call repeatedly."""
        try:
            self._db.user_baselines.create_index(
                [("user_id", ASCENDING)], unique=True, background=True
            )
            self._db.device_history.create_index(
                [("user_id", ASCENDING)], unique=True, background=True
            )
            self._db.session_events.create_index(
                [("user_id", ASCENDING)], background=True
            )
        except Exception as e:
            print(f"[BehavioralStorage] Index creation warning: {e}")
            
    # Save Session Event
    def save_session_event(self, user_id: str, event: dict) -> bool:
        """
        Stores a single session event.
        event shape: { type, timestamp, metadata }
        Examples: click_velocity, app_switch, copy_paste_detected
        """
        if not self._connected:
            return False
        try:
            event["user_id"]   = user_id
            event["logged_at"] = datetime.now(timezone.utc).isoformat()
            self._db.session_events.insert_one(event)
            return True
        except Exception as e:
            print(f"[BehavioralStorage] save_session_event error: {e}")
            return False
        
    def get_session_events(self, user_id: str, limit: int = 50) -> list:
        """Returns recent session events for a user."""
        if not self._connected:
            return []
        docs = self._db.session_events.find(
            {"user_id": user_id},
            {"_id": 0}
        ).sort("logged_at", -1).limit(limit)
        return list(docs)


# Standalone health check
if __name__ == "__main__":
    print("\n=== BehavioralStorage Health Check ===")
    storage = BehavioralStorage()
    status  = storage.health_check()

    print(f"  Status         : {status['mongo_status']}")
    print(f"  Baseline source: {status['baseline_source']}")
    print(f"  Users in DB    : {status.get('user_count', 'N/A')}")

    if storage.is_available():
        # Quick save + retrieve smoke test
        test_baseline = {
            **GLOBAL_FALLBACK_BASELINE,
            "user_id"            : "U_TEST_001",
            "active_hours_range" : [9, 21],
            "avg_amount"         : 5000.0,
            "transaction_count"  : 42,
        }
        saved     = storage.save_baseline("U_TEST_001", test_baseline)
        retrieved = storage.get_baseline("U_TEST_001")
        print(f"  Save test      : {'PASS' if saved else 'FAIL'}")
        print(f"  Retrieve test  : {'PASS' if retrieved else 'FAIL'}")

        # Device history smoke test
        is_new  = storage.update_device_history("U_TEST_001", "mock-device-iphone-14-uuid")
        history = storage.get_device_history("U_TEST_001")
        print(f"  Device new     : {is_new}")
        print(f"  Device hashes  : {history}")
    else:
        print("\n  MongoDB not running — fine for local dev.")
        print("  fraud_detector.py will use .pkl fallback automatically.")

    print("\n  Fallback baseline fields:")
    for k, v in GLOBAL_FALLBACK_BASELINE.items():
        print(f"    {k:<28} = {v}")
    print("\n=== Done ===")