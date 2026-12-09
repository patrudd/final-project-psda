import { Link } from 'react-router-dom';
import { MODULES } from '../../types/visualizer';
import { BrandLogo } from '../ui/Primitives';

export function Footer() {
  return (
    <footer className="mt-12 border-t border-white/[0.08] bg-[#08090A]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-[12.5px] text-[#8A8F98]">
          <BrandLogo size={18} />
          <span className="font-medium text-[#F7F8F8]">AlgoTrace Studio</span>
          <span className="text-[#5C6069]" aria-hidden="true">
            ·
          </span>
          <span>Python DSA Visualizer</span>
        </div>

        <nav aria-label="Footer module links" className="flex flex-wrap items-center gap-5">
          {MODULES.map((mod) => (
            <Link
              key={mod.id}
              to={`/studio/${mod.id}`}
              className="text-[12px] text-[#8A8F98] transition-colors hover:text-[#F7F8F8]"
            >
              {mod.shortName}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
