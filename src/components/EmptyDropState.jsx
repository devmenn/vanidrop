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
