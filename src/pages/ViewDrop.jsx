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
