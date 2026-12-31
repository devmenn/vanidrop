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
