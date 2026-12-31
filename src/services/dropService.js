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
