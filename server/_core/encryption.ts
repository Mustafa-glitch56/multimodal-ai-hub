import crypto from "crypto";

/**
 * نظام التشفير المتقدم - AES-256 + RSA + HMAC
 * يوفر حماية عسكرية للبيانات الحساسة
 */

// ==================== CONFIGURATION ====================

const ENCRYPTION_ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const AUTH_TAG_LENGTH = 16; // 128 bits
const SALT_LENGTH = 32; // 256 bits

// ==================== KEY DERIVATION ====================

/**
 * اشتقاق مفتاح قوي من كلمة مرور باستخدام PBKDF2
 */
export function deriveKeyFromPassword(
  password: string,
  salt?: Buffer
): { key: Buffer; salt: Buffer } {
  const derivedSalt = salt || crypto.randomBytes(SALT_LENGTH);

  const key = crypto.pbkdf2Sync(
    password,
    derivedSalt,
    100000, // iterations
    KEY_LENGTH,
    "sha256"
  );

  return { key, salt: derivedSalt };
}

/**
 * توليد مفتاح عشوائي آمن
 */
export function generateSecureKey(): Buffer {
  return crypto.randomBytes(KEY_LENGTH);
}

/**
 * توليد IV عشوائي
 */
export function generateIV(): Buffer {
  return crypto.randomBytes(IV_LENGTH);
}

// ==================== ENCRYPTION ====================

/**
 * تشفير البيانات باستخدام AES-256-GCM
 * يتضمن المصادقة التلقائية
 */
export function encryptData(
  data: string,
  key: Buffer
): { encrypted: string; iv: string; authTag: string } {
  const iv = generateIV();
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);

  let encrypted = cipher.update(data, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return {
    encrypted,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

/**
 * فك تشفير البيانات باستخدام AES-256-GCM
 * يتحقق من المصادقة تلقائياً
 */
export function decryptData(
  encrypted: string,
  key: Buffer,
  iv: string,
  authTag: string
): string {
  try {
    const decipher = crypto.createDecipheriv(
      ENCRYPTION_ALGORITHM,
      key,
      Buffer.from(iv, "hex")
    );

    decipher.setAuthTag(Buffer.from(authTag, "hex"));

    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    throw new Error("Decryption failed - data may be corrupted or tampered");
  }
}

// ==================== HASHING ====================

/**
 * حساب HMAC-SHA256 للتحقق من سلامة البيانات
 */
export function computeHMAC(data: string, key: Buffer): string {
  return crypto.createHmac("sha256", key).update(data).digest("hex");
}

/**
 * التحقق من HMAC
 */
export function verifyHMAC(
  data: string,
  hmac: string,
  key: Buffer
): boolean {
  const computed = computeHMAC(data, key);
  return crypto.timingSafeEqual(
    Buffer.from(computed),
    Buffer.from(hmac)
  );
}

/**
 * حساب SHA-256 hash
 */
export function hashData(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

/**
 * التحقق من كلمة مرور مع bcrypt-style
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha256");
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

/**
 * التحقق من كلمة مرور
 */
export function verifyPassword(password: string, hash: string): boolean {
  try {
    const [salt, storedHash] = hash.split(":");
    const computed = crypto
      .pbkdf2Sync(password, Buffer.from(salt, "hex"), 100000, 64, "sha256")
      .toString("hex");
    return crypto.timingSafeEqual(
      Buffer.from(computed),
      Buffer.from(storedHash)
    );
  } catch {
    return false;
  }
}

// ==================== DIGITAL SIGNATURES ====================

/**
 * توليد زوج مفاتيح RSA (عام وخاص)
 */
export function generateRSAKeyPair(): {
  publicKey: string;
  privateKey: string;
} {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 4096,
    publicKeyEncoding: {
      type: "spki",
      format: "pem",
    },
    privateKeyEncoding: {
      type: "pkcs8",
      format: "pem",
    },
  });

  return {
    publicKey,
    privateKey,
  };
}

/**
 * التوقيع الرقمي للبيانات باستخدام RSA
 */
export function signData(data: string, privateKey: string): string {
  const sign = crypto.createSign("sha256");
  sign.update(data);
  return sign.sign(privateKey, "hex");
}

/**
 * التحقق من التوقيع الرقمي
 */
export function verifySignature(
  data: string,
  signature: string,
  publicKey: string
): boolean {
  try {
    const verify = crypto.createVerify("sha256");
    verify.update(data);
    return verify.verify(publicKey, Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}

// ==================== SECURE STORAGE ====================

/**
 * تشفير وتخزين البيانات الحساسة
 */
export function secureStore(
  data: string,
  masterKey: Buffer
): {
  encrypted: string;
  iv: string;
  authTag: string;
  hash: string;
} {
  const { encrypted, iv, authTag } = encryptData(data, masterKey);
  const hash = hashData(data);

  return {
    encrypted,
    iv,
    authTag,
    hash,
  };
}

/**
 * استرجاع والتحقق من البيانات المخزنة
 */
export function secureRetrieve(
  encrypted: string,
  iv: string,
  authTag: string,
  hash: string,
  masterKey: Buffer
): string {
  const decrypted = decryptData(encrypted, masterKey, iv, authTag);
  const computedHash = hashData(decrypted);

  if (!crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(computedHash))) {
    throw new Error("Data integrity check failed");
  }

  return decrypted;
}

// ==================== WALLET ADDRESS ENCRYPTION ====================

/**
 * تشفير عنوان المحفظة
 */
export function encryptWalletAddress(
  address: string,
  masterKey: Buffer
): {
  encrypted: string;
  iv: string;
  authTag: string;
} {
  return encryptData(address, masterKey);
}

/**
 * فك تشفير عنوان المحفظة
 */
export function decryptWalletAddress(
  encrypted: string,
  iv: string,
  authTag: string,
  masterKey: Buffer
): string {
  return decryptData(encrypted, masterKey, iv, authTag);
}

// ==================== SECURE RANDOM GENERATION ====================

/**
 * توليد رمز عشوائي آمن
 */
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString("hex");
}

/**
 * توليد OTP (One-Time Password)
 */
export function generateOTP(length: number = 6): string {
  const digits = "0123456789";
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

// ==================== ENCRYPTION HELPERS ====================

/**
 * تشفير كائن JSON
 */
export function encryptJSON(
  obj: Record<string, any>,
  key: Buffer
): { encrypted: string; iv: string; authTag: string } {
  const json = JSON.stringify(obj);
  return encryptData(json, key);
}

/**
 * فك تشفير كائن JSON
 */
export function decryptJSON(
  encrypted: string,
  iv: string,
  authTag: string,
  key: Buffer
): Record<string, any> {
  const json = decryptData(encrypted, key, iv, authTag);
  return JSON.parse(json);
}

// ==================== RATE LIMITING PROTECTION ====================

/**
 * حساب معدل محدود آمن
 */
export function computeRateLimitHash(
  userId: number,
  action: string,
  timestamp: number
): string {
  const data = `${userId}:${action}:${Math.floor(timestamp / 60000)}`;
  return hashData(data);
}

/**
 * التحقق من معدل محدود
 */
export function verifyRateLimit(
  userId: number,
  action: string,
  maxAttempts: number,
  attempts: Map<string, number> = new Map()
): boolean {
  const key = `${userId}:${action}`;
  const current = (attempts.get(key) || 0) + 1;
  attempts.set(key, current);

  return current <= maxAttempts;
}

// ==================== EXPORT ====================

export const encryption = {
  deriveKeyFromPassword,
  generateSecureKey,
  generateIV,
  encryptData,
  decryptData,
  computeHMAC,
  verifyHMAC,
  hashData,
  hashPassword,
  verifyPassword,
  generateRSAKeyPair,
  signData,
  verifySignature,
  secureStore,
  secureRetrieve,
  encryptWalletAddress,
  decryptWalletAddress,
  generateSecureToken,
  generateOTP,
  encryptJSON,
  decryptJSON,
  computeRateLimitHash,
  verifyRateLimit,
};
