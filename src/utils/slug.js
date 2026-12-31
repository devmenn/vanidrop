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
