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
