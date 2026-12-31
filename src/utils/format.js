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
