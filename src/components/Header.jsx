import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';

export default function Header() {
  const location = useLocation();
  const isViewRoute = location.pathname.startsWith('/d/');

  return (
    <header className="w-full border-b border-[#1c1c1c]">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-[#fafafa] transition-opacity hover:opacity-85"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#2f2f2f] bg-[#141414]">
            <span className="h-2 w-2 rounded-sm bg-[#fafafa] transition-transform group-hover:scale-90" />
          </span>
          <span className="font-mono text-sm font-medium tracking-tight">vanidrop</span>
        </Link>

        {isViewRoute ? (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#d4d4d8] transition-colors hover:border-[#3a3a3a] hover:text-[#fafafa]"
          >
            <Plus className="h-3.5 w-3.5" />
            Yeni Drop
          </Link>
        ) : (
          <span className="font-mono text-[11px] text-[#52525b]">
            ephemeral drop
          </span>
        )}
      </div>
    </header>
  );
}
