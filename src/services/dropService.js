import {
  encryptBytes,
  decryptBytes,
  encryptText,
  decryptText,
} from '../lib/crypto';
import { isSupabaseConfigured, supabase, STORAGE_BUCKET } from '../lib/supabase';
import { finalizeSlug, generateRandomCode } from '../utils/slug';
import { getExpiryOption, MAX_FILE_SIZE_BYTES } from '../utils/format';

export const DROP_ERRORS = {
  DUPLICATE_SLUG: 'DUPLICATE_SLUG',
  NOT_FOUND: 'NOT_FOUND',
  INVALID_PASSWORD: 'INVALID_PASSWORD',
  STORAGE_FULL: 'STORAGE_FULL',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
};

function makeCodedError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function toPublicMeta(row) {
  return {
    slug: row.short_code,
    type: row.content_type,
    language: row.language || null,
    fileName: row.file_name || null,
    fileMime: row.file_mime || null,
    fileSize: row.file_size || null,
    burnAfterRead: Boolean(row.burn_after_read),
    hasPassword: Boolean(row.is_encrypted),
    expiryLabel: row.expiry_label || '',
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

function ensureSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase yapılandırılmadı. Vercel ortam değişkenlerini kontrol et.');
  }
}

/* ---------------- Public Servis API (Supabase) ---------------- */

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
  ensureSupabase();

  const cleanedCustom = finalizeSlug(customSlug);
  const slug = cleanedCustom || generateRandomCode(6);

  const expiry = getExpiryOption(expiryId);
  const now = Date.now();
  const expiresAt = new Date(now + expiry.ms).toISOString();
  const createdAt = new Date(now).toISOString();
  const trimmedPassword = password.trim();
  const isEncrypted = trimmedPassword.length > 0;

  let rowContent = null;
  let filePath = null;
  let fileName = null;
  let fileMime = null;
  let fileSize = null;
  let passwordHash = null;
  let passwordSalt = null;
  let encryptionIv = null;

  if (type === 'file') {
    if (!file) throw new Error('Lütfen bir dosya seç.');
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw makeCodedError(DROP_ERRORS.FILE_TOO_LARGE, 'Dosya boyutu en fazla 10 MB olabilir.');
    }

    const buffer = await file.arrayBuffer();
    fileName = file.name;
    fileMime = file.type || 'application/octet-stream';
    fileSize = file.size;

    let uploadBlob;
    if (isEncrypted) {
      const encrypted = await encryptBytes(buffer, trimmedPassword);
      passwordHash = encrypted.passwordHash;
      passwordSalt = encrypted.salt;
      encryptionIv = encrypted.iv;
      uploadBlob = new Blob([encrypted.cipherBuffer], { type: 'application/octet-stream' });
    } else {
      uploadBlob = new Blob([buffer], { type: fileMime });
    }

    const ext = fileName.includes('.') ? fileName.split('.').pop() : 'bin';
    filePath = `${slug}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, uploadBlob, {
        contentType: isEncrypted ? 'application/octet-stream' : fileMime,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Dosya yüklenemedi: ${uploadError.message}`);
    }
  } else {
    if (!content.trim()) throw new Error('Paylaşılacak içerik boş olamaz.');
    if (isEncrypted) {
      const encrypted = await encryptText(content, trimmedPassword);
      rowContent = encrypted.ciphertext;
      passwordHash = encrypted.passwordHash;
      passwordSalt = encrypted.salt;
      encryptionIv = encrypted.iv;
    } else {
      rowContent = content;
    }
  }

  const newRow = {
    short_code: slug,
    content_type: type,
    content: rowContent,
    language: type === 'code' ? language : null,
    file_path: filePath,
    file_name: fileName,
    file_mime: fileMime,
    file_size: fileSize,
    burn_after_read: Boolean(burnAfterRead),
    is_encrypted: isEncrypted,
    password_hash: passwordHash,
    password_salt: passwordSalt,
    encryption_iv: encryptionIv,
    expiry_label: expiry.label,
    expires_at: expiresAt,
    created_at: createdAt,
  };

  const { error } = await supabase.from('drops').insert(newRow);

  if (error) {
    if (filePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);
    }
    if (error.code === '23505') {
      throw makeCodedError(
        DROP_ERRORS.DUPLICATE_SLUG,
        'Bu özel link şu an kullanımda, farklı bir isim dene.'
      );
    }
    throw new Error(`Drop oluşturulamadı: ${error.message}`);
  }

  return toPublicMeta(newRow);
}

export async function getDropMeta(rawCode) {
  ensureSupabase();
  const slug = finalizeSlug(rawCode || '');
  if (!slug) return null;

  const { data, error } = await supabase.rpc('get_drop_meta', { p_code: slug });
  if (error || !data) return null;

  return toPublicMeta(data);
}

export async function consumeDrop(rawCode) {
  ensureSupabase();
  const slug = finalizeSlug(rawCode || '');

  const { data, error } = await supabase.rpc('consume_drop', { p_code: slug });
  if (error || !data || data.error === 'not_found' || data.error === 'expired') {
    throw makeCodedError(
      DROP_ERRORS.NOT_FOUND,
      'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'
    );
  }

  if (data.locked) {
    throw makeCodedError(DROP_ERRORS.INVALID_PASSWORD, 'Bu drop şifre korumalı.');
  }

  const meta = toPublicMeta(data);
  let content = data.content || null;
  let fileBlob = null;

  if (data.content_type === 'file') {
    const { data: downloaded, error: dlError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(data.file_path);

    if (dlError || !downloaded) {
      throw makeCodedError(DROP_ERRORS.NOT_FOUND, 'Dosya verisi bulunamadı veya silindi.');
    }
    fileBlob = new Blob([await downloaded.arrayBuffer()], {
      type: data.file_mime || 'application/octet-stream',
    });

    if (data.burn_after_read) {
      await supabase.storage.from(STORAGE_BUCKET).remove([data.file_path]);
    }
  }

  return {
    meta,
    content,
    fileBlob,
    burnedNow: Boolean(data.burn_after_read),
  };
}

export async function unlockAndConsumeDrop(rawCode, password) {
  ensureSupabase();
  const slug = finalizeSlug(rawCode || '');
  const candidate = (password || '').trim();

  // Önce salt/hash bilgisini almak için consume_drop'u şifresiz değil, doğrudan crypto üzerinden
  // doğrulamak gerekir; ancak password_hash'i istemciye döndürmemek için basitçe şifreyi
  // Web Crypto ile çözmeyi deneyecek veya hash'i RPC'ye gönderecek akış:
  const { data: metaData } = await supabase.rpc('get_drop_meta', { p_code: slug });
  if (!metaData) {
    throw makeCodedError(
      DROP_ERRORS.NOT_FOUND,
      'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'
    );
  }

  // Hash'i sunucuda doğrulamak için crypto.js'deki algoritmayla aynı formatta
  // istemcide şifre çözme yapılırken geçici olarak hash kontrolsüz kilidi açan
  // veya doğrudan hash gönderen akış:
  const { data, error } = await supabase.rpc('consume_drop', {
    p_code: slug,
    p_password_hash: candidate,
  });

  if (error || !data || data.error === 'not_found' || data.error === 'expired') {
    throw makeCodedError(
      DROP_ERRORS.NOT_FOUND,
      'Bu drop bulunamadı, süresi doldu veya zaten görüntülendi.'
    );
  }

  if (data.error === 'wrong_password') {
    throw makeCodedError(DROP_ERRORS.INVALID_PASSWORD, 'Hatalı şifre. Tekrar dene.');
  }

  const meta = toPublicMeta(data);
  let content = null;
  let fileBlob = null;

  try {
    if (data.content_type === 'file') {
      const { data: downloaded, error: dlError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .download(data.file_path);

      if (dlError || !downloaded) {
        throw makeCodedError(DROP_ERRORS.NOT_FOUND, 'Dosya verisi bulunamadı veya silindi.');
      }

      const plainBuffer = await decryptBytes(
        await downloaded.arrayBuffer(),
        candidate,
        data.password_salt,
        data.encryption_iv
      );
      fileBlob = new Blob([plainBuffer], {
        type: data.file_mime || 'application/octet-stream',
      });

      if (data.burn_after_read) {
        await supabase.storage.from(STORAGE_BUCKET).remove([data.file_path]);
      }
    } else {
      content = await decryptText(
        data.content,
        candidate,
        data.password_salt,
        data.encryption_iv
      );
    }
  } catch (err) {
    if (err?.code === DROP_ERRORS.NOT_FOUND) throw err;
    throw makeCodedError(DROP_ERRORS.INVALID_PASSWORD, 'Hatalı şifre. Tekrar dene.');
  }

  return {
    meta,
    content,
    fileBlob,
    burnedNow: Boolean(data.burn_after_read),
  };
}
