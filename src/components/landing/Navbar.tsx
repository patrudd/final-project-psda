import { Link } from 'react-router-dom';
import { BrandLogo, Kbd } from '../ui/Primitives';

export function Navbar({ onOpenPalette }: { onOpenPalette?: () => void }) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-white/[0.08] bg-[#08090A]/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#F7F8F8] transition-opacity hover:opacity-90"
        >
          <BrandLogo size={22} />
          <span className="text-[14px] font-semibold tracking-[-0.02em]">
            AlgoTrace
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 sm:flex">
          <a
            href="#modules"
            className="text-[13px] font-medium text-[#8A8F98] transition-colors hover:text-[#F7F8F8]"
          >
            Modules
          </a>
          <a
            href="#how-it-works"
            className="text-[13px] font-medium text-[#8A8F98] transition-colors hover:text-[#F7F8F8]"
          >
            How It Works
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette"
              className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#101114] px-2 text-[11.5px] text-[#8A8F98] transition-colors hover:border-white/[0.16] hover:text-[#F7F8F8] sm:inline-flex"
            >
              <span>Jump</span>
              <Kbd>⌘K</Kbd>
            </button>
          )}
          <Link
            to="/studio/quick-sort"
            className="inline-flex h-8 items-center rounded-md border border-white/[0.14] bg-[#14161B] px-3 text-[12.5px] font-medium text-[#F7F8F8] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors hover:border-white/[0.24] hover:bg-[#191C22]"
          >
            Launch Studio
          </Link>
        </div>
      </div>
    </header>
  );
}
