import joblib, sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent  
MODEL_PATH = BASE_DIR / "models" / "user_baselines.pkl"

sys.path.append(str(BASE_DIR))
from mongodb.behavioral_storage import BehavioralStorage

blob    = joblib.load(MODEL_PATH)
storage = BehavioralStorage()
count   = storage.bulk_seed_from_pkl(blob["user_baselines"])
print(f"Seeded {count} users")