#!/usr/bin/env bash
set -e

PROJECT_DIR="vanidrop"

mkdir -p "$PROJECT_DIR/src/lib" \
         "$PROJECT_DIR/src/services" \
         "$PROJECT_DIR/src/utils" \
         "$PROJECT_DIR/src/components" \
         "$PROJECT_DIR/src/pages"

cat << 'EOF' > "$PROJECT_DIR/package.json"
{
  "name": "vanidrop",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "highlight.js": "^11.10.0",
    "lucide-react": "^0.460.0",
    "qrcode.react": "^4.1.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.28.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.14",
    "vite": "^5.4.10"
  }
}
EOF

cat << 'EOF' > "$PROJECT_DIR/index.html"
<!doctype html>
<html lang="tr" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>vanidrop — geçici paylaşım</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#0a0a0a] text-[#fafafa] antialiased selection:bg-[#fafafa] selection:text-[#0a0a0a]">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
EOF

cat << 'EOF' > "$PROJECT_DIR/vite.config.js"
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
EOF

cat << 'EOF' > "$PROJECT_DIR/postcss.config.js"
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
EOF

cat << 'EOF' > "$PROJECT_DIR/tailwind.config.js"
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        bg: '#0a0a0a',
        surface: '#141414',
        border: '#262626',
      },
    },
  },
  plugins: [],
};
EOF

cat << 'EOF' > "$PROJECT_DIR/src/index.css"
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html,
  body {
    background-color: #0a0a0a;
    color: #fafafa;
    font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
  }

  /* İnce dark-mode scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  ::-webkit-scrollbar-track {
    background: #0f0f0f;
  }
  ::-webkit-scrollbar-thumb {
    background: #2a2a2a;
    border-radius: 9999px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: #3d3d3d;
  }
}

/* Minimalist dark highlight.js teması (#141414 yüzeyle uyumlu) */
.hljs {
  color: #e4e4e7;
  background: transparent;
}
.hljs-comment,
.hljs-quote {
  color: #6b7280;
  font-style: italic;
}
.hljs-keyword,
.hljs-selector-tag,
.hljs-type,
.hljs-operator {
  color: #93c5fd;
}
.hljs-string,
.hljs-meta .hljs-string,
.hljs-regexp,
.hljs-addition {
  color: #a7f3d0;
}
.hljs-number,
.hljs-literal,
.hljs-boolean,
.hljs-symbol,
.hljs-bullet {
  color: #fde68a;
}
.hljs-title,
.hljs-section,
.hljs-function .hljs-title,
.hljs-title.function_,
.hljs-title.class_ {
  color: #fafafa;
  font-weight: 500;
}
.hljs-attr,
.hljs-attribute,
.hljs-variable,
.hljs-template-variable,
.hljs-name {
  color: #cbd5e1;
}
.hljs-built_in,
.hljs-params {
  color: #bfdbfe;
}
.hljs-deletion {
  color: #fca5a5;
}
.hljs-tag,
.hljs-punctuation {
  color: #9ca3af;
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/lib/supabase.js"
/**
 * Supabase Entegrasyon Katmanı (Hazır Taslak)
 *
 * Mock modda çalışırken harici paket gerektirmez.
 * Supabase'e geçmek için:
 *   1. `npm install @supabase/supabase-js`
 *   2. `.env` dosyasına şu değişkenleri ekle:
 *        VITE_SUPABASE_URL=https://xxxx.supabase.co
 *        VITE_SUPABASE_ANON_KEY=eyJ...
 *   3. Aşağıdaki SQL şemasını Supabase SQL Editor'de çalıştır ve
 *      `vanidrop-files` adında private bir Storage bucket oluştur.
 *   4. `createClient` yorum satırlarını açıp `dropService.js` içinde
 *      `USE_SUPABASE = true` yap.
 */

// import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const STORAGE_BUCKET = 'vanidrop-files';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// export const supabase = isSupabaseConfigured
//   ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
//   : null;
export const supabase = null;

/**
 * Önerilen Supabase PostgreSQL Şeması:
 *
 * create table public.drops (
 *   id uuid primary key default gen_random_uuid(),
 *   slug text unique not null,
 *   type text not null check (type in ('text', 'code', 'file')),
 *   language text,
 *   content text,                 -- text/code (şifreliyse AES-GCM base64 ciphertext)
 *   file_name text,
 *   file_mime text,
 *   file_size bigint,
 *   file_path text,               -- Supabase Storage içindeki dosya yolu
 *   burn_after_read boolean not null default false,
 *   is_encrypted boolean not null default false,
 *   password_hash text,           -- salt + SHA-256 doğrulama özeti
 *   password_salt text,
 *   encryption_iv text,           -- AES-GCM IV (base64)
 *   expires_at timestamptz not null,
 *   created_at timestamptz not null default now()
 * );
 *
 * create index drops_slug_idx on public.drops (slug);
 * create index drops_expires_at_idx on public.drops (expires_at);
 *
 * -- Not: Üretimde burn-after-read atomik silme ve şifre doğrulamasını
 * -- PostgreSQL RPC fonksiyonu veya Supabase Edge Function ile yapmak en güvenlisidir.
 */
EOF

cat << 'EOF' > "$PROJECT_DIR/src/lib/crypto.js"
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
EOF

cat << 'EOF' > "$PROJECT_DIR/src/utils/slug.js"
const TURKISH_CHAR_MAP = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  I: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

const RANDOM_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/**
 * Canlı input temizleme:
 * Türkçe karakterleri .toLowerCase() ÖNCESİNDE sadeleştirir (İ -> i birleşen nokta hatasını önler).
 */
export function sanitizeSlugInput(value) {
  return value
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, (ch) => TURKISH_CHAR_MAP[ch] || ch)
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 48);
}

/** Kayıt öncesi baştaki ve sondaki tireleri temizler. */
export function finalizeSlug(value) {
  return sanitizeSlugInput(value).replace(/^-+|-+$/g, '');
}

/** Rastgele 6 haneli alfanümerik kod üretir. */
export function generateRandomCode(length = 6) {
  const bytes = new Uint8Array(length);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += RANDOM_ALPHABET[bytes[i] % RANDOM_ALPHABET.length];
  }
  return code;
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/utils/format.js"
export const EXPIRY_OPTIONS = [
  { id: '10m', label: '10 dk', ms: 10 * 60 * 1000 },
  { id: '1h', label: '1 saat', ms: 60 * 60 * 1000 },
  { id: '24h', label: '24 saat', ms: 24 * 60 * 60 * 1000 },
  { id: '7d', label: '7 gün', ms: 7 * 24 * 60 * 60 * 1000 },
];

export const CODE_LANGUAGES = [
  'javascript',
  'python',
  'java',
  'cpp',
  'html',
  'css',
  'json',
  'bash',
  'text',
];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function getExpiryOption(id) {
  return EXPIRY_OPTIONS.find((opt) => opt.id === id) || EXPIRY_OPTIONS[1];
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** idx;
  return `${idx === 0 ? value : value.toFixed(value >= 100 ? 0 : 1)} ${units[idx]}`;
}

export function formatExpiryClock(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRemaining(isoDate) {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return 'Süresi doldu';
  const totalMinutes = Math.ceil(diff / 60000);
  if (totalMinutes < 60) return `${totalMinutes} dk kaldı`;
  const hours = Math.floor(totalMinutes / 60);
  if (hours < 24) return `${hours} sa kaldı`;
  const days = Math.floor(hours / 24);
  return `${days} gün kaldı`;
}

export function buildRuleSummary({ expiryLabel, burnAfterRead, hasPassword }) {
  const parts = [expiryLabel];
  if (burnAfterRead) parts.push('Tek kullanımlık');
  if (hasPassword) parts.push('Şifre korumalı');
  return parts.join(' • ');
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Panoya kopyalanamadı');
  }
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/services/dropService.js"
import {
  encryptBytes,
  decryptBytes,
  encryptText,
  decryptText,
  verifyPasswordHash,
} from '../lib/crypto';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { finalizeSlug, generateRandomCode } from '../utils/slug';
import { getExpiryOption, MAX_FILE_SIZE_BYTES } from '../utils/format';

const STORAGE_KEY = 'vanidrop_drops_v1';
const IDB_NAME = 'vanidrop_files_v1';
const IDB_STORE = 'files';

// Supabase yapılandırıldığında bu bayrağı true yaparak backend adapter'a geçebilirsin.
const USE_SUPABASE = false && isSupabaseConfigured && Boolean(supabase);

export const DROP_ERRORS = {
  DUPLICATE_SLUG: 'DUPLICATE_SLUG',
  NOT_FOUND: 'NOT_FOUND',
  INVALID_PASSWORD: 'INVALID_PASSWORD',
  STORAGE_FULL: 'STORAGE_FULL',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
};

/* ---------------- IndexedDB (10 MB'a kadar dosya blob depolama) ---------------- */

function openFileDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('Tarayıcın yerel dosya depolamasını (IndexedDB) desteklemiyor.'));
      return;
    }

    const request = window.indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB açılamadı.'));
  });
}

async function putFileBuffer(slug, arrayBuffer) {
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(arrayBuffer, slug);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Dosya kaydedilemedi.'));
    };
  });
}

async function getFileBuffer(slug) {
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(slug);
    req.onsuccess = () => {
      db.close();
      resolve(req.result || null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error || new Error('Dosya okunamadı.'));
    };
  });
}

async function deleteFileBuffer(slug) {
  try {
    const db = await openFileDb();
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(slug);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Sessiz temizlik
  }
}

/* ---------------- localStorage Metadata Yardımcıları ---------------- */

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    if (err?.name === 'QuotaExceededError') {
      const error = new Error(
        'Yerel depolama alanı doldu. Eski drop’ları temizle veya daha küçük içerik dene.'
      );
      error.code = DROP_ERRORS.STORAGE_FULL;
      throw error;
    }
    throw err;
  }
}

async function pruneExpiredDrops() {
  const store = readStore();
  const now = Date.now();
  const expiredFileSlugs = [];
  let changed = false;

  for (const [slug, record] of Object.entries(store)) {
    if (!record?.expiresAt || new Date(record.expiresAt).getTime() <= now) {
      if (record?.type === 'file') expiredFileSlugs.push(slug);
      delete store[slug];
      changed = true;
    }
  }

  if (changed) {
    writeStore(store);
    await Promise.all(expiredFileSlugs.map((slug) => deleteFileBuffer(slug)));
  }

  return store;
}

function toPublicMeta(record) {
  return {
    slug: record.slug,
    type: record.type,
    language: record.language || null,
    fileName: record.fileName || null,
    fileMime: record.fileMime || null,
    fileSize: record.fileSize || null,
    burnAfterRead: Boolean(record.burnAfterRead),
    hasPassword: Boolean(record.isEncrypted),
    expiryLabel: record.expiryLabel,
    expiresAt: record.expiresAt,
    createdAt: record.createdAt,
  };
}

async function deleteDropBySlug(slug) {
  const store = readStore();
  const record = store[slug];
  if (record) {
    delete store[slug];
    writeStore(store);
  }
  if (record?.type === 'file') {
    await deleteFileBuffer(slug);
  }
}

function makeCodedError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

/* ---------------- Public Servis API ---------------- */

export async function createDrop({
  type,
  content = '',
  language = 'javascript',
  file = null,
  expiryId = '1h',
  burnAfterRead = false,
  customSlug = '',
  password = '',
}) {
  if (USE_SUPABASE) {
    // Supabase adapter buraya takılır (aynı parametreler ve dönüş nesnesi ile)
    throw new Error('Supabase adapter henüz etkinleştirilmedi.');
  }

  const store = await pruneExpiredDrops();

  const cleanedCustom = finalizeSlug(customSlug);
  let slug = cleanedCustom;

  if (slug) {
    if (store[slug]) {
      throw makeCodedError(
        DROP_ERRORS.DUPLICATE_SLUG,
        'Bu özel link şu an kullanımda, farklı bir isim dene.'
      );
    }
  } else {
    let attempts = 0;
    do {
      slug = generateRandomCode(6);
      attempts += 1;
    } while (store[slug] && attempts < 10);
    if (store[slug]) {
      slug = `${generateRandomCode(4)}${Date.now().toString(36).slice(-4)}`;
    }
  }

  const expiry = getExpiryOption(expiryId);
  const now = Date.now();
  const expiresAt = new Date(now + expiry.ms).toISOString();
  const createdAt = new Date(now).toISOString();
  const trimmedPassword = password.trim();
  const isEncrypted = trimmedPassword.length > 0;

  const record = {
    slug,
    type,
    language: type === 'code' ? language : null,
    content: null,
    fileName: null,
    fileMime: null,
    fileSize: null,
    burnAfterRead: Boolean(burnAfterRead),
    isEncrypted,
    passwordHash: null,
    passwordSalt: null,
    encryptionIv: null,
    expiryLabel: expiry.label,
    expiresAt,
    createdAt,
  };

  if (type === 'file') {
    if (!file) throw new Error('Lütfen bir dosya seç.');
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw makeCodedError(DROP_ERRORS.FILE_TOO_LARGE, 'Dosya boyutu en fazla 10 MB olabilir.');
    }

    const buffer = await file.arrayBuffer();
    record.fileName = file.name;
    record.fileMime = file.type || 'application/octet-stream';
    record.fileSize = file.size;

    if (isEncrypted) {
      const encrypted = await encryptBytes(buffer, trimmedPassword);
      record.passwordHash = encrypted.passwordHash;
      record.passwordSalt = encrypted.salt;
      record.encryptionIv = encrypted.iv;
      await putFileBuffer(slug, encrypted.cipherBuffer);
    } else {
      await putFileBuffer(slug, buffer);
    }
  } else {
    if (!content.trim()) throw new Error('Paylaşılacak içerik boş olamaz.');
    if (isEncrypted) {
      const encrypted = await encryptText(content, trimmedPassword);
      record.content = encrypted.ciphertext;
      record.passwordHash = encrypted.passwordHash;
      record.passwordSalt = encrypted.salt;
      record.encryptionIv = encrypted.iv;
    } else {
      record.content = content;
    }
  }

  store[slug] = record;
  try {
    writeStore(store);
  } catch (err) {
    if (type === 'file') await deleteFileBuffer(slug);
    throw err;
  }

  return toPublicMeta(record);
}

/**
 * İçeriği silmeden yalnızca metadata getirir.
 * Şifre korumalı ve tek kullanımlık drop'lar doğrulanmadan asla silinmez.
 */
export async function getDropMeta(rawCode) {
  const slug = finalizeSlug(rawCode || '');
  if (!slug) return null;

  const store = await pruneExpiredDrops();
  const record = store[slug];
  if (!record) return null;

  return toPublicMeta(record);
}

/**
 * Şifresiz drop içeriğini okur. burnAfterRead aktifse okuduktan hemen sonra siler.
 */
export async function consumeDrop(rawCode) {
  const slug = finalizeSlug(rawCode || '');
  const store = await pruneExpiredDrops();
  const record = store[slug];

  if (!record) {
    throw makeCodedError(
      DROP_ERRORS.NOT_FOUND,
      'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'
    );
  }

  if (record.isEncrypted) {
    throw makeCodedError(DROP_ERRORS.INVALID_PASSWORD, 'Bu drop şifre korumalı.');
  }

  const meta = toPublicMeta(record);
  let content = record.content;
  let fileBlob = null;

  if (record.type === 'file') {
    const buffer = await getFileBuffer(slug);
    if (!buffer) {
      await deleteDropBySlug(slug);
      throw makeCodedError(DROP_ERRORS.NOT_FOUND, 'Dosya verisi bulunamadı veya silindi.');
    }
    fileBlob = new Blob([buffer], { type: record.fileMime || 'application/octet-stream' });
  }

  const burnedNow = Boolean(record.burnAfterRead);
  if (burnedNow) {
    await deleteDropBySlug(slug);
  }

  return { meta, content, fileBlob, burnedNow };
}

/**
 * Şifreli drop'u doğrular ve çözer.
 * Yanlış şifre girildiğinde kayıt silinmez; yalnızca doğru şifreyle açılınca (ve tek kullanımlıksa) silinir.
 */
export async function unlockAndConsumeDrop(rawCode, password) {
  const slug = finalizeSlug(rawCode || '');
  const store = await pruneExpiredDrops();
  const record = store[slug];

  if (!record) {
    throw makeCodedError(
      DROP_ERRORS.NOT_FOUND,
      'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'
    );
  }

  const candidate = (password || '').trim();
  const isValid = await verifyPasswordHash(candidate, record.passwordSalt, record.passwordHash);

  if (!isValid) {
    throw makeCodedError(DROP_ERRORS.INVALID_PASSWORD, 'Hatalı şifre. Tekrar dene.');
  }

  const meta = toPublicMeta(record);
  let content = null;
  let fileBlob = null;

  try {
    if (record.type === 'file') {
      const cipherBuffer = await getFileBuffer(slug);
      if (!cipherBuffer) {
        await deleteDropBySlug(slug);
        throw makeCodedError(DROP_ERRORS.NOT_FOUND, 'Dosya verisi bulunamadı veya silindi.');
      }
      const plainBuffer = await decryptBytes(
        cipherBuffer,
        candidate,
        record.passwordSalt,
        record.encryptionIv
      );
      fileBlob = new Blob([plainBuffer], { type: record.fileMime || 'application/octet-stream' });
    } else {
      content = await decryptText(
        record.content,
        candidate,
        record.passwordSalt,
        record.encryptionIv
      );
    }
  } catch (err) {
    if (err?.code === DROP_ERRORS.NOT_FOUND) throw err;
    throw makeCodedError(DROP_ERRORS.INVALID_PASSWORD, 'Hatalı şifre. Tekrar dene.');
  }

  const burnedNow = Boolean(record.burnAfterRead);
  if (burnedNow) {
    await deleteDropBySlug(slug);
  }

  return { meta, content, fileBlob, burnedNow };
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/components/Header.jsx"
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';

export default function Header() {
  const location = useLocation();
  const isViewRoute = location.pathname.startsWith('/d/');

  return (
    <header className="w-full border-b border-[#1c1c1c]">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-[#fafafa] transition-opacity hover:opacity-85"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#2f2f2f] bg-[#141414]">
            <span className="h-2 w-2 rounded-sm bg-[#fafafa] transition-transform group-hover:scale-90" />
          </span>
          <span className="font-mono text-sm font-medium tracking-tight">vanidrop</span>
        </Link>

        {isViewRoute ? (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#d4d4d8] transition-colors hover:border-[#3a3a3a] hover:text-[#fafafa]"
          >
            <Plus className="h-3.5 w-3.5" />
            Yeni Drop
          </Link>
        ) : (
          <span className="font-mono text-[11px] text-[#52525b]">
            ephemeral drop
          </span>
        )}
      </div>
    </header>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/components/CodeBlock.jsx"
import { useMemo, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import java from 'highlight.js/lib/languages/java';
import cpp from 'highlight.js/lib/languages/cpp';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import plaintext from 'highlight.js/lib/languages/plaintext';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../utils/format';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('java', java);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('plaintext', plaintext);
hljs.registerLanguage('text', plaintext);

export default function CodeBlock({ code, language = 'text' }) {
  const [copied, setCopied] = useState(false);

  const highlightedHtml = useMemo(() => {
    const lang = hljs.getLanguage(language) ? language : 'plaintext';
    try {
      return hljs.highlight(code, { language: lang }).value;
    } catch {
      return hljs.highlight(code, { language: 'plaintext' }).value;
    }
  }, [code, language]);

  async function handleCopy() {
    try {
      await copyToClipboard(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#262626] bg-[#141414]">
      <div className="flex items-center justify-between border-b border-[#262626] px-4 py-2.5">
        <span className="rounded bg-[#1f1f1f] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#2a2a2a] bg-[#0f0f0f] px-2.5 py-1 text-xs font-medium text-[#d4d4d8] transition-colors hover:border-[#404040] hover:text-[#fafafa]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Kopyalandı
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Kopyala
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code
          className="hljs block"
          // highlight.js çıktısı HTML-escape edilmiş güvenli token'lar üretir
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/components/ShareCard.jsx"
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, Flame, Lock, Plus, Clock } from 'lucide-react';
import { buildRuleSummary, copyToClipboard, formatExpiryClock } from '../utils/format';

export default function ShareCard({ drop, onReset }) {
  const [copied, setCopied] = useState(false);

  const relativePath = `/d/${drop.slug}`;
  const fullUrl = `${window.location.origin}${relativePath}`;
  const ruleSummary = buildRuleSummary({
    expiryLabel: drop.expiryLabel,
    burnAfterRead: drop.burnAfterRead,
    hasPassword: drop.hasPassword,
  });

  async function handleCopy() {
    try {
      await copyToClipboard(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#262626] bg-[#141414] p-6 sm:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Hazır
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-[#fafafa]">
            Drop oluşturuldu
          </h1>
          <p className="mt-1 text-xs text-[#8a8a93]">
            {ruleSummary}
          </p>
        </div>
      </div>

      {/* Kısa Link + Kopyalama */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row">
        <div className="flex flex-1 items-center overflow-hidden rounded-lg border border-[#262626] bg-[#0a0a0a] px-3.5 py-2.5">
          <span className="truncate font-mono text-sm text-[#fafafa]">{relativePath}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#fafafa] px-4 text-sm font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Kopyalandı
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Kopyala
            </>
          )}
        </button>
      </div>

      {/* QR Kod + Kurallar */}
      <div className="mb-6 flex flex-col items-center gap-6 rounded-xl border border-[#222222] bg-[#0f0f0f] p-5 sm:flex-row sm:items-center">
        <div className="shrink-0 rounded-lg bg-white p-2.5">
          <QRCodeSVG
            value={fullUrl}
            size={132}
            level="M"
            bgColor="#ffffff"
            fgColor="#0a0a0a"
          />
        </div>

        <div className="w-full space-y-3 text-center sm:text-left">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#6e6e77]">
            Paylaşım Özeti
          </p>
          <div className="space-y-2 text-sm text-[#d4d4d8]">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <Clock className="h-4 w-4 text-[#71717a]" />
              <span>
                {drop.expiryLabel} ({formatExpiryClock(drop.expiresAt)}&apos;e kadar)
              </span>
            </div>
            {drop.burnAfterRead && (
              <div className="flex items-center justify-center gap-2 text-amber-300/90 sm:justify-start">
                <Flame className="h-4 w-4" />
                <span>Tek kullanımlık — ilk açılışta silinir</span>
              </div>
            )}
            {drop.hasPassword && (
              <div className="flex items-center justify-center gap-2 text-sky-300/90 sm:justify-start">
                <Lock className="h-4 w-4" />
                <span>Şifre korumalı (AES-GCM)</span>
              </div>
            )}
          </div>
          <p className="break-all font-mono text-[11px] text-[#52525b]">{fullUrl}</p>
        </div>
      </div>

      {/* Aksiyonlar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#262626] bg-[#0a0a0a] px-4 py-2.5 text-sm font-medium text-[#d4d4d8] transition-colors hover:border-[#3a3a3a] hover:text-[#fafafa]"
        >
          <Plus className="h-4 w-4" />
          Yeni Drop Oluştur
        </button>

        <Link
          to={relativePath}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#262626] bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-[#fafafa] transition-colors hover:border-[#3f3f46]"
        >
          Drop&apos;u Aç
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/components/PasswordGate.jsx"
import { useState } from 'react';
import { Eye, EyeOff, Flame, Lock, ArrowRight } from 'lucide-react';

export default function PasswordGate({ meta, onUnlock, loading, error }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!password.trim() || loading) return;
    onUnlock(password);
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#262626] bg-[#141414] p-6 sm:p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a2a2a] bg-[#0a0a0a]">
          <Lock className="h-5 w-5 text-[#fafafa]" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-[#fafafa]">
          Bu drop şifre korumalı
        </h1>
        <p className="mt-1.5 font-mono text-xs text-[#71717a]">/d/{meta.slug}</p>

        {meta.burnAfterRead && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[11px] text-amber-300/90">
            <Flame className="h-3.5 w-3.5" />
            Doğru şifre girildiğinde içerik açılır ve silinir
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifre veya PIN gir"
            autoFocus
            autoComplete="off"
            className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] py-2.5 pl-3.5 pr-10 text-sm text-[#fafafa] placeholder-[#52525b] outline-none transition-colors focus:border-[#52525b]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#71717a] transition-colors hover:text-[#fafafa]"
            aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !password.trim()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#fafafa] px-4 py-2.5 text-sm font-medium text-[#0a0a0a] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? 'Doğrulanıyor...' : 'Kilidi Aç'}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/components/EmptyDropState.jsx"
import { Link } from 'react-router-dom';
import { FileX2, Plus } from 'lucide-react';

export default function EmptyDropState({ message }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#262626] bg-[#141414] p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#262626] bg-[#0a0a0a]">
        <FileX2 className="h-5 w-5 text-[#71717a]" />
      </div>
      <h1 className="text-base font-medium text-[#fafafa]">İçerik kullanılamıyor</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#8a8a93]">
        {message || 'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'}
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-[#fafafa] px-4 py-2.5 text-sm font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        Yeni Drop Oluştur
      </Link>
    </div>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/pages/CreateDrop.jsx"
import { useRef, useState } from 'react';
import {
  Code2,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Flame,
  Link2,
  Lock,
  Upload,
  X,
  ArrowRight,
  Clock,
} from 'lucide-react';
import ShareCard from '../components/ShareCard';
import { createDrop } from '../services/dropService';
import { sanitizeSlugInput } from '../utils/slug';
import {
  CODE_LANGUAGES,
  EXPIRY_OPTIONS,
  MAX_FILE_SIZE_BYTES,
  formatBytes,
} from '../utils/format';

const TABS = [
  { id: 'text', label: 'Metin', icon: FileText },
  { id: 'code', label: 'Kod', icon: Code2 },
  { id: 'file', label: 'Dosya', icon: Upload },
];

export default function CreateDrop() {
  const [activeTab, setActiveTab] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [codeContent, setCodeContent] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [expiryId, setExpiryId] = useState('1h');
  const [burnAfterRead, setBurnAfterRead] = useState(false);
  const [customSlug, setCustomSlug] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdDrop, setCreatedDrop] = useState(null);

  const fileInputRef = useRef(null);

  function validateAndSetFile(selected) {
    if (!selected) return;
    setError('');
    if (selected.size > MAX_FILE_SIZE_BYTES) {
      setError('Dosya boyutu 10 MB sınırını aşıyor. Lütfen daha küçük bir dosya seç.');
      return;
    }
    setFile(selected);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    validateAndSetFile(dropped);
  }

  function handleCodeKeyDown(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${codeContent.slice(0, start)}  ${codeContent.slice(end)}`;
      setCodeContent(next);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit(e);
    }
  }

  async function handleSubmit(e) {
    e?.preventDefault?.();
    if (submitting) return;
    setError('');

    if (activeTab === 'text' && !textContent.trim()) {
      setError('Lütfen paylaşmak istediğin metni yaz.');
      return;
    }
    if (activeTab === 'code' && !codeContent.trim()) {
      setError('Lütfen paylaşmak istediğin kodu yapıştır.');
      return;
    }
    if (activeTab === 'file' && !file) {
      setError('Lütfen paylaşmak istediğin dosyayı seç.');
      return;
    }

    setSubmitting(true);
    try {
      const drop = await createDrop({
        type: activeTab,
        content: activeTab === 'code' ? codeContent : textContent,
        language,
        file,
        expiryId,
        burnAfterRead,
        customSlug,
        password,
      });
      setCreatedDrop(drop);
    } catch (err) {
      setError(err?.message || 'Drop oluşturulurken bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setCreatedDrop(null);
    setTextContent('');
    setCodeContent('');
    setFile(null);
    setCustomSlug('');
    setPassword('');
    setBurnAfterRead(false);
    setExpiryId('1h');
    setError('');
  }

  if (createdDrop) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <ShareCard drop={createdDrop} onReset={handleReset} />
      </section>
    );
  }

  const currentLineCount = codeContent ? codeContent.split('\n').length : 0;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-lg font-medium tracking-tight text-[#fafafa]">
          Bırak, linki al, kapat.
        </h1>
        <p className="text-sm text-[#71717a]">
          Metin, kod veya dosya için süreli, şifreli ve tek kullanımlık paylaşım.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Editör Kartı */}
        <div className="overflow-hidden rounded-2xl border border-[#262626] bg-[#141414]">
          {/* Üçlü Sekme Çubuğu */}
          <div className="flex items-center justify-between border-b border-[#262626] px-2 py-2 sm:px-3">
            <div className="inline-flex rounded-lg bg-[#0a0a0a] p-1">
              {TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setError('');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#1f1f1f] text-[#fafafa]'
                        : 'text-[#71717a] hover:text-[#d4d4d8]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'code' && (
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Kod dili"
                className="rounded-md border border-[#262626] bg-[#0a0a0a] px-2.5 py-1.5 font-mono text-xs text-[#d4d4d8] outline-none transition-colors focus:border-[#52525b]"
              >
                {CODE_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Sekme İçerikleri */}
          {activeTab === 'text' && (
            <div>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit(e);
                }}
                placeholder="Notunu, linkini veya düz metni buraya yapıştır..."
                rows={10}
                className="block w-full resize-y bg-transparent p-4 text-sm leading-relaxed text-[#fafafa] placeholder-[#52525b] outline-none sm:p-5"
              />
              <div className="flex items-center justify-between border-t border-[#1e1e1e] px-4 py-2 text-[11px] text-[#52525b] sm:px-5">
                <span>Düz metin</span>
                <span className="font-mono">{textContent.length} karakter</span>
              </div>
            </div>
          )}

          {activeTab === 'code' && (
            <div>
              <textarea
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                onKeyDown={handleCodeKeyDown}
                placeholder={`// ${language} kodunu buraya yapıştır...`}
                rows={12}
                spellCheck={false}
                className="block w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-[#fafafa] placeholder-[#52525b] outline-none sm:p-5"
              />
              <div className="flex items-center justify-between border-t border-[#1e1e1e] px-4 py-2 text-[11px] text-[#52525b] sm:px-5">
                <span className="font-mono">{language}</span>
                <span className="font-mono">
                  {currentLineCount} satır • {codeContent.length} karakter
                </span>
              </div>
            </div>
          )}

          {activeTab === 'file' && (
            <div className="p-4 sm:p-5">
              {!file ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
                    isDragging
                      ? 'border-[#fafafa]/70 bg-[#1c1c1c]'
                      : 'border-[#2e2e2e] bg-[#0e0e0e] hover:border-[#454545]'
                  }`}
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#262626] bg-[#141414]">
                    <FileUp className="h-5 w-5 text-[#a1a1aa]" />
                  </div>
                  <p className="text-sm font-medium text-[#fafafa]">
                    Dosyayı sürükleyip bırak veya seç
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#6e6e77]">
                    Maksimum 10 MB
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-[#262626] bg-[#0e0e0e] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#262626] bg-[#141414]">
                      <FileText className="h-5 w-5 text-[#d4d4d8]" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#fafafa]">{file.name}</p>
                      <p className="font-mono text-xs text-[#71717a]">
                        {formatBytes(file.size)}
                        {file.type ? ` • ${file.type}` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="rounded-md p-1.5 text-[#71717a] transition-colors hover:bg-[#1f1f1f] hover:text-[#fafafa]"
                    aria-label="Dosyayı kaldır"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => validateAndSetFile(e.target.files?.[0])}
              />
            </div>
          )}
        </div>

        {/* Ayarlar Çubuğu */}
        <div className="space-y-4 rounded-2xl border border-[#262626] bg-[#141414] p-4 sm:p-5">
          {/* Süre + Tek Kullanımlık */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8a8a93]">
                <Clock className="h-3.5 w-3.5" />
                Süre
              </label>
              <div className="inline-flex flex-wrap gap-1 rounded-lg bg-[#0a0a0a] p-1">
                {EXPIRY_OPTIONS.map((opt) => {
                  const selected = expiryId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExpiryId(opt.id)}
                      className={`rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors ${
                        selected
                          ? 'bg-[#fafafa] font-medium text-[#0a0a0a]'
                          : 'text-[#8a8a93] hover:text-[#fafafa]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={burnAfterRead}
              onClick={() => setBurnAfterRead((prev) => !prev)}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#262626] bg-[#0a0a0a] px-3.5 py-2.5 text-left transition-colors hover:border-[#363636] sm:min-w-[235px]"
            >
              <span className="flex items-center gap-2">
                <Flame
                  className={`h-4 w-4 transition-colors ${
                    burnAfterRead ? 'text-amber-400' : 'text-[#52525b]'
                  }`}
                />
                <span>
                  <span className="block text-xs font-medium text-[#fafafa]">
                    Tek kullanımlık
                  </span>
                  <span className="block text-[11px] text-[#6e6e77]">
                    İlk görüntülemede sil
                  </span>
                </span>
              </span>
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                  burnAfterRead ? 'bg-[#fafafa]' : 'bg-[#262626]'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full transition-transform ${
                    burnAfterRead
                      ? 'translate-x-4 bg-[#0a0a0a]'
                      : 'translate-x-0.5 bg-[#71717a]'
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="h-px bg-[#202020]" />

          {/* Özel Link + Şifre */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="custom-slug"
                className="flex items-center gap-1.5 text-xs font-medium text-[#8a8a93]"
              >
                <Link2 className="h-3.5 w-3.5" />
                Özel link <span className="font-normal text-[#52525b]">(isteğe bağlı)</span>
              </label>
              <div className="flex items-center overflow-hidden rounded-lg border border-[#262626] bg-[#0a0a0a] transition-colors focus-within:border-[#52525b]">
                <span className="select-none border-r border-[#1f1f1f] px-2.5 py-2 font-mono text-xs text-[#6e6e77]">
                  /d/
                </span>
                <input
                  id="custom-slug"
                  type="text"
                  value={customSlug}
                  onChange={(e) => {
                    setCustomSlug(sanitizeSlugInput(e.target.value));
                    if (error) setError('');
                  }}
                  placeholder="odev-notu"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-transparent px-3 py-2 font-mono text-xs text-[#fafafa] placeholder-[#4a4a52] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="drop-password"
                className="flex items-center gap-1.5 text-xs font-medium text-[#8a8a93]"
              >
                <Lock className="h-3.5 w-3.5" />
                Şifre koruması <span className="font-normal text-[#52525b]">(isteğe bağlı)</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="drop-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Parola veya PIN"
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] py-2 pl-3 pr-9 text-xs text-[#fafafa] placeholder-[#4a4a52] outline-none transition-colors focus:border-[#52525b]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 p-1 text-[#6e6e77] transition-colors hover:text-[#fafafa]"
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Hata Mesajı */}
        {error && (
          <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Oluştur Butonu */}
        <div className="flex items-center justify-between gap-4 pt-1">
          <span className="hidden font-mono text-[11px] text-[#52525b] sm:inline">
            {password.trim() ? 'AES-GCM + SHA-256 şifreleme aktif' : 'Ctrl + Enter ile hızlı oluştur'}
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#fafafa] px-5 py-3 text-sm font-medium text-[#0a0a0a] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {submitting ? 'Oluşturuluyor...' : 'Drop Oluştur'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </form>
    </section>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/pages/ViewDrop.jsx"
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Clock, Copy, Download, FileText, Flame, Loader2 } from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import EmptyDropState from '../components/EmptyDropState';
import PasswordGate from '../components/PasswordGate';
import {
  DROP_ERRORS,
  consumeDrop,
  getDropMeta,
  unlockAndConsumeDrop,
} from '../services/dropService';
import { copyToClipboard, formatBytes, formatRemaining } from '../utils/format';

export default function ViewDrop() {
  const { code } = useParams();

  const [status, setStatus] = useState('loading'); // loading | locked | ready | empty
  const [meta, setMeta] = useState(null);
  const [content, setContent] = useState('');
  const [fileBlob, setFileBlob] = useState(null);
  const [burnedNow, setBurnedNow] = useState(false);

  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState('');
  const [emptyMessage, setEmptyMessage] = useState('');
  const [copied, setCopied] = useState(false);

  // React 18 StrictMode çift mount sırasında aynı promise'i paylaşarak
  // hem erken silmeyi hem de sonsuz loading durumunu önler.
  const loadPromiseRef = useRef({ code: null, promise: null });

  useEffect(() => {
    if (!code) {
      setStatus('empty');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setUnlockError('');
    setBurnedNow(false);
    setFileBlob(null);
    setContent('');

    if (loadPromiseRef.current.code !== code) {
      loadPromiseRef.current = {
        code,
        promise: (async () => {
          const fetchedMeta = await getDropMeta(code);
          if (!fetchedMeta) {
            return {
              status: 'empty',
              message: 'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.',
            };
          }

          // Şifre varsa burn-after-read tetiklenmeden kilit ekranı göster
          if (fetchedMeta.hasPassword) {
            return { status: 'locked', meta: fetchedMeta };
          }

          const result = await consumeDrop(code);
          return {
            status: 'ready',
            meta: result.meta,
            content: result.content || '',
            fileBlob: result.fileBlob || null,
            burnedNow: result.burnedNow,
          };
        })(),
      };
    }

    loadPromiseRef.current.promise
      .then((res) => {
        if (cancelled) return;
        if (res.status === 'empty') {
          setEmptyMessage(res.message);
          setStatus('empty');
          return;
        }
        setMeta(res.meta);
        if (res.status === 'locked') {
          setStatus('locked');
          return;
        }
        setContent(res.content);
        setFileBlob(res.fileBlob);
        setBurnedNow(res.burnedNow);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setEmptyMessage(
          err?.message || 'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'
        );
        setStatus('empty');
      });

    return () => {
      cancelled = true;
    };
  }, [code]);

  async function handleUnlock(password) {
    setUnlocking(true);
    setUnlockError('');
    try {
      const result = await unlockAndConsumeDrop(code, password);
      setMeta(result.meta);
      setContent(result.content || '');
      setFileBlob(result.fileBlob || null);
      setBurnedNow(result.burnedNow);
      setStatus('ready');
    } catch (err) {
      if (err?.code === DROP_ERRORS.INVALID_PASSWORD) {
        setUnlockError(err.message || 'Hatalı şifre. Tekrar dene.');
      } else {
        setEmptyMessage(
          err?.message || 'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'
        );
        setStatus('empty');
      }
    } finally {
      setUnlocking(false);
    }
  }

  async function handleCopyText() {
    try {
      await copyToClipboard(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadFile() {
    if (!fileBlob || !meta?.fileName) return;
    const url = URL.createObjectURL(fileBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = meta.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {status === 'loading' && (
        <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-[#262626] bg-[#141414]">
          <Loader2 className="h-5 w-5 animate-spin text-[#71717a]" />
        </div>
      )}

      {status === 'empty' && <EmptyDropState message={emptyMessage} />}

      {status === 'locked' && meta && (
        <PasswordGate
          meta={meta}
          onUnlock={handleUnlock}
          loading={unlocking}
          error={unlockError}
        />
      )}

      {status === 'ready' && meta && (
        <div className="space-y-4">
          {/* Tek Kullanımlık Uyarı Şeridi */}
          {burnedNow && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200/95">
              <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Bu içerik tek kullanımlıktı ve sunucudan silindi. Sayfayı yenilersen kaybolacak.
              </span>
            </div>
          )}

          {/* Üst Bilgi Çubuğu */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <span className="font-mono text-xs text-[#a1a1aa]">/d/{meta.slug}</span>
            {!burnedNow && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#71717a]">
                <Clock className="h-3.5 w-3.5" />
                {formatRemaining(meta.expiresAt)}
              </span>
            )}
          </div>

          {/* İçerik: Kod */}
          {meta.type === 'code' && (
            <CodeBlock code={content} language={meta.language || 'text'} />
          )}

          {/* İçerik: Metin */}
          {meta.type === 'text' && (
            <div className="overflow-hidden rounded-xl border border-[#262626] bg-[#141414]">
              <div className="flex items-center justify-between border-b border-[#262626] px-4 py-2.5">
                <span className="rounded bg-[#1f1f1f] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                  metin
                </span>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#2a2a2a] bg-[#0f0f0f] px-2.5 py-1 text-xs font-medium text-[#d4d4d8] transition-colors hover:border-[#404040] hover:text-[#fafafa]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>
              <div className="whitespace-pre-wrap break-words p-5 text-sm leading-relaxed text-[#f4f4f5]">
                {content}
              </div>
            </div>
          )}

          {/* İçerik: Dosya */}
          {meta.type === 'file' && (
            <div className="flex flex-col gap-5 rounded-2xl border border-[#262626] bg-[#141414] p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#262626] bg-[#0a0a0a]">
                  <FileText className="h-5 w-5 text-[#fafafa]" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#fafafa]">
                    {meta.fileName}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[#71717a]">
                    {formatBytes(meta.fileSize)}
                    {meta.fileMime ? ` • ${meta.fileMime}` : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadFile}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#fafafa] px-4 py-2.5 text-sm font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
              >
                <Download className="h-4 w-4" />
                İndir
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/App.jsx"
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import CreateDrop from './pages/CreateDrop';
import ViewDrop from './pages/ViewDrop';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#fafafa]">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<CreateDrop />} />
            <Route path="/d/:code" element={<ViewDrop />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
EOF

cat << 'EOF' > "$PROJECT_DIR/src/main.jsx"
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
EOF

echo "✓ vanidrop projesi '$PROJECT_DIR/' klasöründe oluşturuldu."
echo "Başlatmak için:"
echo "  cd $PROJECT_DIR && npm install && npm run dev"