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
