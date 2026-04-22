/**
 * @file encryption_interface.js
 * @description Crypto-Agility Interface — Punjab & Sind Bank (PSB)
 *              Abstract encryption layer enabling seamless algorithm switching
 *              between classical (AES-256-GCM) and post-quantum (Kyber-1024 / CRYSTALS)
 *              algorithms without changing application-layer code.
 *
 * @architect Vishwas (Security Architect)
 * @phase     Phase 2 — Core Implementation (April 17–18)
 * @note      SIMULATION ONLY — No real cryptographic operations are performed.
 *            All encrypt/decrypt outputs are deterministic stubs for integration testing.
 *            Replace stub bodies with real implementations (Node.js `crypto` module
 *            or a NIST-approved post-quantum library) in the production build.
 *
 * @compliance NIST SP 800-175B (Guideline for Using Cryptographic Standards in the Federal Gov't)
 *             NIST PQC Round 4 — CRYSTALS-Kyber selected standard (FIPS 203 draft, 2024)
 *             RBI Master Direction on Digital Payment Security Controls (2025/26)
 *             Zero Third-Party Trust Principle: No external SDK imports.
 */

"use strict";

// ============================================================
// SECTION 1: ALGORITHM REGISTRY
// ============================================================

/**
 * Canonical algorithm identifiers.
 * All callers MUST use these constants — never raw strings.
 * This ensures algorithm migration is a single registry change, not a codebase search.
 */
const ALGORITHM = Object.freeze({
  // Classical — NIST-approved, currently deployed
  AES_256_GCM:       "AES-256-GCM",

  // Post-Quantum — NIST PQC selections (FIPS 203/204/205)
  KYBER_1024:        "CRYSTALS-Kyber-1024",    // Key Encapsulation Mechanism (KEM)
  DILITHIUM_5:       "CRYSTALS-Dilithium-5",   // Digital Signature
  SPHINCS_SHA256:    "SPHINCS+-SHA256-256s",   // Stateless Hash-Based Signature

  // Hybrid (Classical + PQ) — recommended transition mode per NIST guidance
  HYBRID_AES_KYBER:  "HYBRID-AES256GCM-Kyber1024",
});

/**
 * Algorithm metadata: key sizes, IV sizes, compliance status, and quantum-resistance flag.
 * This registry drives runtime validation and audit logging.
 */
const ALGORITHM_REGISTRY = Object.freeze({
  [ALGORITHM.AES_256_GCM]: {
    keyBits:          256,
    ivBytes:          12,          // 96-bit IV — GCM standard
    tagBytes:         16,          // 128-bit authentication tag
    quantumSafe:      false,
    nistStatus:       "APPROVED",  // FIPS 197, SP 800-38D
    pskbCompliant:    true,        // Current PSB production algorithm
    description:      "AES-256 in Galois/Counter Mode — authenticated encryption.",
  },
  [ALGORITHM.KYBER_1024]: {
    keyBits:          1568,        // Kyber-1024 public key size (bytes × 8)
    ivBytes:          0,           // KEM does not use IVs
    tagBytes:         0,
    quantumSafe:      true,
    nistStatus:       "FIPS_203_DRAFT",
    pskbCompliant:    false,       // Target algorithm for 2026-27 migration
    description:      "CRYSTALS-Kyber KEM — NIST PQC selected Key Encapsulation Mechanism.",
  },
  [ALGORITHM.DILITHIUM_5]: {
    keyBits:          4864,        // Dilithium-5 public key size (bytes × 8)
    ivBytes:          0,
    tagBytes:         0,
    quantumSafe:      true,
    nistStatus:       "FIPS_204_DRAFT",
    pskbCompliant:    false,
    description:      "CRYSTALS-Dilithium — NIST PQC selected Digital Signature algorithm.",
  },
  [ALGORITHM.SPHINCS_SHA256]: {
    keyBits:          512,
    ivBytes:          0,
    tagBytes:         0,
    quantumSafe:      true,
    nistStatus:       "FIPS_205_DRAFT",
    pskbCompliant:    false,
    description:      "SPHINCS+ — Stateless, hash-based PQC signature scheme.",
  },
  [ALGORITHM.HYBRID_AES_KYBER]: {
    keyBits:          256 + 1568,  // AES-256 + Kyber-1024 combined
    ivBytes:          12,
    tagBytes:         16,
    quantumSafe:      true,        // Hybrid is quantum-safe: attacker must break both
    nistStatus:       "RECOMMENDED_TRANSITION",
    pskbCompliant:    false,
    description:      "Hybrid AES-256-GCM + Kyber-1024: classical + post-quantum protection.",
  },
});


// ============================================================
// SECTION 2: CRYPTO-AGILITY INTERFACE (Abstract Base)
// ============================================================

/**
 * CryptoAgilitInterface
 * ---------------------
 * The single contract all encryption providers must implement.
 * Application code ONLY depends on this interface — never on a concrete provider.
 *
 * This architecture satisfies the "Crypto-Agility" principle:
 *   "The ability to switch cryptographic algorithms without changing the
 *    consuming application." — NIST SP 800-175B, Section 5.
 *
 * Usage:
 *   const provider = CryptoProviderFactory.create(ALGORITHM.HYBRID_AES_KYBER);
 *   const {ciphertext, iv, tag} = provider.encrypt(plaintext, key);
 *   const recovered = provider.decrypt(ciphertext, key, iv, tag);
 */
class CryptoAgilitInterface {
  /**
   * @param {string} algorithmId - One of the ALGORITHM constants
   */
  constructor(algorithmId) {
    if (!ALGORITHM_REGISTRY[algorithmId]) {
      throw new Error(
        `[CryptoAgility] Unknown algorithm: "${algorithmId}". ` +
        `Valid options: ${Object.keys(ALGORITHM_REGISTRY).join(", ")}`
      );
    }
    this.algorithmId = algorithmId;
    this.meta = ALGORITHM_REGISTRY[algorithmId];
  }

  /**
   * Encrypt plaintext using the provider's algorithm.
   * @param {string} plaintext - Data to encrypt
   * @param {string} key       - Hex-encoded key (length must match this.meta.keyBits / 4 chars)
   * @returns {{ ciphertext: string, iv: string, tag: string, algorithm: string }}
   * @throws {Error} If not implemented by subclass
   */
  encrypt(plaintext, key) {
    throw new Error(
      `[CryptoAgility] encrypt() not implemented for algorithm: ${this.algorithmId}`
    );
  }

  /**
   * Decrypt ciphertext using the provider's algorithm.
   * @param {string} ciphertext - Hex-encoded ciphertext
   * @param {string} key        - Hex-encoded key
   * @param {string} iv         - Hex-encoded IV (nonce)
   * @param {string} tag        - Hex-encoded authentication tag
   * @returns {string} Recovered plaintext
   * @throws {Error} If not implemented by subclass
   */
  decrypt(ciphertext, key, iv, tag) {
    throw new Error(
      `[CryptoAgility] decrypt() not implemented for algorithm: ${this.algorithmId}`
    );
  }

  /**
   * Returns algorithm metadata for audit and compliance logging.
   * @returns {Object}
   */
  getAlgorithmInfo() {
    return {
      algorithmId:   this.algorithmId,
      ...this.meta,
    };
  }

  /**
   * Validates a candidate key length against algorithm requirements.
   * @param {string} hexKey
   * @returns {boolean}
   */
  validateKeyLength(hexKey) {
    const expectedHexLen = this.meta.keyBits / 4;
    return typeof hexKey === "string" && hexKey.length === expectedHexLen;
  }
}


// ============================================================
// SECTION 3: CONCRETE PROVIDER IMPLEMENTATIONS (SIMULATION)
// ============================================================

/**
 * AES256GCMProvider — Simulates AES-256-GCM authenticated encryption.
 *
 * PRODUCTION NOTE: Replace the stub bodies with:
 *   const crypto = require("crypto"); // Node.js built-in — zero third-party dependency
 *   const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), iv);
 */
class AES256GCMProvider extends CryptoAgilitInterface {
  constructor() {
    super(ALGORITHM.AES_256_GCM);
  }

  encrypt(plaintext, key) {
    _assertString(plaintext, "plaintext");
    _assertString(key, "key");

    // --- SIMULATION STUB ---
    // In production: generate a cryptographically random 96-bit IV via crypto.randomBytes(12)
    const simulatedIV  = _simulateRandomHex(12);  // 12 bytes = 24 hex chars
    const simulatedTag = _simulateRandomHex(16);  // 16 bytes = 32 hex chars
    const ciphertext   = _simulateEncrypt(plaintext, key, simulatedIV, this.algorithmId);

    return {
      ciphertext,
      iv:        simulatedIV,
      tag:       simulatedTag,
      algorithm: this.algorithmId,
    };
  }

  decrypt(ciphertext, key, iv, tag) {
    _assertString(ciphertext, "ciphertext");
    _assertString(key, "key");
    _assertString(iv, "iv");
    _assertString(tag, "tag");

    // --- SIMULATION STUB ---
    // In production: use crypto.createDecipheriv + decipher.setAuthTag(tag) + integrity check
    return _simulateDecrypt(ciphertext, key, iv, this.algorithmId);
  }
}

// ------------------------------------------------------------

/**
 * Kyber1024Provider — Simulates CRYSTALS-Kyber-1024 Key Encapsulation.
 *
 * PRODUCTION NOTE: Kyber is a KEM (Key Encapsulation Mechanism), not a symmetric cipher.
 * The real flow is:
 *   1. Recipient generates keypair: (pk, sk) = Kyber.keygen()
 *   2. Sender encapsulates: (ciphertext, sharedSecret) = Kyber.encaps(pk)
 *   3. Recipient decapsulates: sharedSecret = Kyber.decaps(sk, ciphertext)
 *   4. sharedSecret is then used as the key for AES-256-GCM (i.e., the Hybrid mode).
 *
 * This simulation represents that final data encryption step.
 */
class Kyber1024Provider extends CryptoAgilitInterface {
  constructor() {
    super(ALGORITHM.KYBER_1024);
  }

  encrypt(plaintext, key) {
    _assertString(plaintext, "plaintext");
    _assertString(key, "key");

    // In production, `key` would be the shared secret derived from Kyber.encaps()
    const simulatedCapsule = _simulateRandomHex(32); // Simulated Kyber ciphertext capsule
    const ciphertext = _simulateEncrypt(plaintext, key, simulatedCapsule, this.algorithmId);

    return {
      ciphertext,
      kemCapsule: simulatedCapsule,  // The Kyber ciphertext (replaces IV in symmetric schemes)
      iv:         "",                // Not applicable for KEM
      tag:        "",
      algorithm:  this.algorithmId,
    };
  }

  decrypt(ciphertext, key, kemCapsule) {
    _assertString(ciphertext, "ciphertext");
    _assertString(key, "key");

    // In production: decapsulate kemCapsule with sk → sharedSecret, then decrypt
    return _simulateDecrypt(ciphertext, key, kemCapsule, this.algorithmId);
  }
}

// ------------------------------------------------------------

/**
 * HybridAESKyberProvider — Simulates the NIST-recommended hybrid transition mode.
 *
 * Hybrid Strategy (aligned with NIST SP 800-56C Rev 2):
 *   1. Kyber-1024 encapsulates a shared secret (post-quantum key).
 *   2. That shared secret is combined with an AES-256 classical key via HKDF.
 *   3. The derived key encrypts the payload with AES-256-GCM.
 *
 * This ensures security even if either algorithm is broken independently.
 * Recommended for PSB during the 2025–2027 PQC migration window.
 */
class HybridAESKyberProvider extends CryptoAgilitInterface {
  constructor() {
    super(ALGORITHM.HYBRID_AES_KYBER);
    // Compose both underlying providers
    this._aesProvider    = new AES256GCMProvider();
    this._kyberProvider  = new Kyber1024Provider();
  }

  encrypt(plaintext, key) {
    _assertString(plaintext, "plaintext");

    // Step 1 (simulated): Kyber KEM encapsulation → shared secret
    const kyberSharedSecret = _simulateRandomHex(32);

    // Step 2 (simulated): HKDF key combination (Kyber SS + AES classical key)
    const derivedKey = _simulateHKDF(key, kyberSharedSecret);

    // Step 3: AES-256-GCM encryption using derived key
    const aesResult = this._aesProvider.encrypt(plaintext, derivedKey);

    return {
      ...aesResult,
      kemCapsule: kyberSharedSecret,  // In production: Kyber.encaps(pk) ciphertext
      algorithm:  this.algorithmId,
    };
  }

  decrypt(ciphertext, key, iv, tag, kemCapsule) {
    // Step 1 (simulated): Kyber decapsulation → shared secret
    const kyberSharedSecret = kemCapsule;

    // Step 2 (simulated): Reconstruct derived key via HKDF
    const derivedKey = _simulateHKDF(key, kyberSharedSecret);

    // Step 3: AES-256-GCM decryption
    return this._aesProvider.decrypt(ciphertext, derivedKey, iv, tag);
  }
}


// ============================================================
// SECTION 4: FACTORY — Single Entry Point for All Callers
// ============================================================

/**
 * CryptoProviderFactory
 * ---------------------
 * The ONLY way application code should obtain an encryption provider.
 * Implements the Factory pattern for algorithm-agnostic instantiation.
 *
 * Example:
 *   const enc = CryptoProviderFactory.create(ALGORITHM.HYBRID_AES_KYBER);
 *   const result = enc.encrypt("sensitive-payload", hexKey);
 */
const CryptoProviderFactory = Object.freeze({
  /**
   * Maps algorithm IDs to their provider classes.
   * Adding a new algorithm = one entry here + one new class above.
   * Zero changes required in application code.
   */
  _providerMap: {
    [ALGORITHM.AES_256_GCM]:      () => new AES256GCMProvider(),
    [ALGORITHM.KYBER_1024]:       () => new Kyber1024Provider(),
    [ALGORITHM.HYBRID_AES_KYBER]: () => new HybridAESKyberProvider(),
  },

  /**
   * Creates and returns a provider instance for the given algorithm.
   * @param {string} algorithmId - One of the ALGORITHM constants
   * @returns {CryptoAgilitInterface}
   */
  create(algorithmId) {
    const factory = this._providerMap[algorithmId];
    if (!factory) {
      throw new Error(
        `[CryptoProviderFactory] No provider registered for: "${algorithmId}". ` +
        `Available: ${Object.keys(this._providerMap).join(", ")}`
      );
    }
    return factory();
  },

  /**
   * Lists all registered algorithm IDs and their metadata.
   * Useful for compliance dashboards and admin UIs.
   * @returns {Object[]}
   */
  listAlgorithms() {
    return Object.keys(ALGORITHM_REGISTRY).map((id) => ({
      algorithmId: id,
      ...ALGORITHM_REGISTRY[id],
    }));
  },

  /**
   * Returns only quantum-safe algorithms — for post-migration validation.
   * @returns {Object[]}
   */
  listQuantumSafeAlgorithms() {
    return this.listAlgorithms().filter((a) => a.quantumSafe);
  },
});


// ============================================================
// SECTION 5: SIMULATION UTILITIES (Stub Helpers)
// These replace real crypto in simulation mode. In production,
// delete this section and use Node.js built-in `crypto` module.
// ============================================================

/**
 * Produces a deterministic pseudo-random hex string of `byteLength` bytes.
 * NOT cryptographically random — simulation only.
 * @param {number} byteLength
 * @returns {string}
 */
function _simulateRandomHex(byteLength) {
  let hex = "";
  const chars = "0123456789abcdef";
  for (let i = 0; i < byteLength * 2; i++) {
    hex += chars[Math.floor(Math.random() * 16)];
  }
  return hex;
}

/**
 * Simulates encryption by XOR-masking each char code with the key's hash.
 * Output is hex-encoded. Deterministic for testing.
 */
function _simulateEncrypt(plaintext, key, iv, algorithmLabel) {
  // Simple XOR with a deterministic seed derived from key + iv
  const seed = _naiveHash(key + iv + algorithmLabel);
  let hex = "";
  for (let i = 0; i < plaintext.length; i++) {
    const masked = plaintext.charCodeAt(i) ^ (seed[i % seed.length]);
    hex += masked.toString(16).padStart(2, "0");
  }
  return "SIM:" + algorithmLabel + ":" + hex;
}

/**
 * Simulates decryption — mirrors _simulateEncrypt (XOR is self-inverse).
 */
function _simulateDecrypt(ciphertext, key, iv, algorithmLabel) {
  const prefix = "SIM:" + algorithmLabel + ":";
  if (!ciphertext.startsWith(prefix)) {
    throw new Error("[CryptoAgility] SIMULATION: Ciphertext does not match algorithm prefix.");
  }
  const hex = ciphertext.slice(prefix.length);
  const seed = _naiveHash(key + iv + algorithmLabel);
  let plaintext = "";
  for (let i = 0; i < hex.length; i += 2) {
    const byte = parseInt(hex.slice(i, i + 2), 16);
    plaintext += String.fromCharCode(byte ^ (seed[(i / 2) % seed.length]));
  }
  return plaintext;
}

/**
 * Simulates HKDF key derivation by combining two hex keys.
 * In production: use crypto.hkdfSync("sha256", key, salt, info, keylen).
 */
function _simulateHKDF(classicalKey, pqKey) {
  const combined = classicalKey + pqKey;
  const hash = _naiveHash(combined);
  return hash.map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 64); // 256-bit
}

/**
 * Naive deterministic hash — not cryptographic. Simulation scaffold only.
 * @param {string} input
 * @returns {number[]} Array of byte values
 */
function _naiveHash(input) {
  const result = new Array(32).fill(0);
  for (let i = 0; i < input.length; i++) {
    result[i % 32] = (result[i % 32] + input.charCodeAt(i) * (i + 1)) & 0xff;
  }
  return result;
}

/** Type assertion helper. */
function _assertString(value, name) {
  if (typeof value !== "string") {
    throw new TypeError(`[CryptoAgility] Expected "${name}" to be a string, got ${typeof value}.`);
  }
}


// ============================================================
// SECTION 6: EXPORTS & SELF-TEST
// ============================================================

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    ALGORITHM,
    ALGORITHM_REGISTRY,
    CryptoAgilitInterface,
    CryptoProviderFactory,
    AES256GCMProvider,
    Kyber1024Provider,
    HybridAESKyberProvider,
  };
}

// ---- Built-in Self-Test (run with: node encryption_interface.js) ----
if (typeof require !== "undefined" && require.main === module) {
  console.log("=== PSB Crypto-Agility Interface — Self-Test ===\n");

  const payload = "TXN:PSB:ACC-9823:AMT-50000:TS-1713456789";
  const simulatedKey = "a".repeat(64); // 256-bit key (64 hex chars)

  const algorithmsToTest = [
    ALGORITHM.AES_256_GCM,
    ALGORITHM.KYBER_1024,
    ALGORITHM.HYBRID_AES_KYBER,
  ];

  for (const algoId of algorithmsToTest) {
    console.log(`[TEST] Algorithm: ${algoId}`);
    const provider = CryptoProviderFactory.create(algoId);
    const info = provider.getAlgorithmInfo();
    console.log(`  Quantum Safe : ${info.quantumSafe}`);
    console.log(`  NIST Status  : ${info.nistStatus}`);

    const encrypted = provider.encrypt(payload, simulatedKey);
    console.log(`  Ciphertext   : ${encrypted.ciphertext.slice(0, 60)}...`);

    // Decrypt using appropriate parameters
    const decrypted = algoId === ALGORITHM.KYBER_1024
      ? provider.decrypt(encrypted.ciphertext, simulatedKey, encrypted.kemCapsule)
      : algoId === ALGORITHM.HYBRID_AES_KYBER
      ? provider.decrypt(encrypted.ciphertext, simulatedKey, encrypted.iv, encrypted.tag, encrypted.kemCapsule)
      : provider.decrypt(encrypted.ciphertext, simulatedKey, encrypted.iv, encrypted.tag);

    const roundTripOK = decrypted === payload;
    console.log(`  Round-Trip   : ${roundTripOK ? "✓ PASS" : "✗ FAIL"}`);
    console.log();
  }

  console.log("[INFO] Registered Algorithms:");
  CryptoProviderFactory.listAlgorithms().forEach((a) => {
    console.log(`  • ${a.algorithmId} — Quantum Safe: ${a.quantumSafe}, NIST: ${a.nistStatus}`);
  });

  console.log("\n[INFO] Quantum-Safe Algorithms:");
  CryptoProviderFactory.listQuantumSafeAlgorithms().forEach((a) => {
    console.log(`  ✓ ${a.algorithmId}`);
  });

  console.log("\n=== Self-Test Complete — Zero Third-Party Dependencies Used ===");
}