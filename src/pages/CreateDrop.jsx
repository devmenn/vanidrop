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
