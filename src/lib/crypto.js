const encoder = new TextEncoder();
const decoder = new TextDecoder();
const PBKDF2_ITERATIONS = 100_000;

function ensureWebCrypto() {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error(
      'Tarayıcın Web Crypto API desteğini bu bağlantıda sağlamıyor (HTTPS veya localhost kullan).'
    );
  }
  return window.crypto.subtle;
}

export function bytesToBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < arr.length; i += chunkSize) {
    binary += String.fromCharCode(...arr.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function generateSalt(byteLength = 16) {
  const salt = new Uint8Array(byteLength);
  window.crypto.getRandomValues(salt);
  return salt;
}

export async function sha256PasswordHash(password, saltBytes) {
  const subtle = ensureWebCrypto();
  const pwdBytes = encoder.encode(password);
  const combined = new Uint8Array(saltBytes.length + pwdBytes.length);
  combined.set(saltBytes, 0);
  combined.set(pwdBytes, saltBytes.length);

  const hashBuffer = await subtle.digest('SHA-256', combined);
  return bytesToBase64(hashBuffer);
}

export async function verifyPasswordHash(password, saltBase64, expectedHashBase64) {
  const saltBytes = base64ToBytes(saltBase64);
  const actualHash = await sha256PasswordHash(password, saltBytes);

  // Sabit zamanlı karşılaştırma
  if (actualHash.length !== expectedHashBase64.length) return false;
  let diff = 0;
  for (let i = 0; i < actualHash.length; i += 1) {
    diff |= actualHash.charCodeAt(i) ^ expectedHashBase64.charCodeAt(i);
  }
  return diff === 0;
}

async function deriveAesKey(password, saltBytes) {
  const subtle = ensureWebCrypto();
  const baseKey = await subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptBytes(plainBuffer, password) {
  const subtle = ensureWebCrypto();
  const salt = generateSalt(16);
  const iv = generateSalt(12);
  const key = await deriveAesKey(password, salt);
  const passwordHash = await sha256PasswordHash(password, salt);

  const cipherBuffer = await subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBuffer);

  return {
    cipherBuffer,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    passwordHash,
  };
}

export async function decryptBytes(cipherBuffer, password, saltBase64, ivBase64) {
  const subtle = ensureWebCrypto();
  const salt = base64ToBytes(saltBase64);
  const iv = base64ToBytes(ivBase64);
  const key = await deriveAesKey(password, salt);

  return subtle.decrypt({ name: 'AES-GCM', iv }, key, cipherBuffer);
}

export async function encryptText(plainText, password) {
  const encoded = encoder.encode(plainText);
  const result = await encryptBytes(encoded, password);
  return {
    ciphertext: bytesToBase64(result.cipherBuffer),
    salt: result.salt,
    iv: result.iv,
    passwordHash: result.passwordHash,
  };
}

export async function decryptText(ciphertextBase64, password, saltBase64, ivBase64) {
  const cipherBytes = base64ToBytes(ciphertextBase64);
  const plainBuffer = await decryptBytes(cipherBytes, password, saltBase64, ivBase64);
  return decoder.decode(plainBuffer);
}
