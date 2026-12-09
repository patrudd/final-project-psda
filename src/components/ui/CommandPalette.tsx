import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Binary,
  GitFork,
  Hash,
  Home,
  Search,
  X,
} from 'lucide-react';
import { MODULES, type ModuleId } from '../../types/visualizer';

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  group: 'Navigation' | 'Modules';
  icon: typeof BarChart3;
  action: () => void;
}

const MODULE_ICONS: Record<ModuleId, typeof BarChart3> = {
  'quick-sort': BarChart3,
  'binary-search': Binary,
  'hash-table': Hash,
  bst: GitFork,
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = useMemo(
    () => [
      ...MODULES.map((mod) => ({
        id: `mod-${mod.id}`,
        label: mod.name,
        subtitle: `${mod.category} · ${mod.weekTag} · ${mod.bigO}`,
        group: 'Modules' as const,
        icon: MODULE_ICONS[mod.id],
        action: () => {
          navigate(`/studio/${mod.id}`);
          onClose();
        },
      })),
      {
        id: 'nav-home',
        label: 'Landing Page',
        subtitle: 'Return to AlgoTrace overview (/)',
        group: 'Navigation',
        icon: Home,
        action: () => {
          navigate('/');
          onClose();
        },
      },
    ],
    [navigate, onClose]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.subtitle.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) =>
          filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length
        );
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        filtered[selectedIdx].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIdx, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[14vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-white/[0.12] bg-[#14161B] shadow-[0_24px_80px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-3.5 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#7A7F88]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to algorithm module..."
            className="w-full bg-transparent text-[13.5px] text-[#F7F8F8] placeholder:text-[#7A7F88] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#7A7F88] hover:bg-white/[0.06] hover:text-[#F7F8F8]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center font-mono text-[12px] text-[#7A7F88]">
              No matching modules found.
            </div>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === selectedIdx;
                return (
                  <li key={item.id} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={item.action}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                        active
                          ? 'bg-[#5E6AD2]/20 text-[#F7F8F8]'
                          : 'text-[#8A8F98] hover:bg-white/[0.04]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#8B95F2]' : 'text-[#7A7F88]'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-[#F7F8F8]">
                          {item.label}
                        </div>
                        <div className="truncate font-mono text-[11px] text-[#7A7F88]">
                          {item.subtitle}
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-[#7A7F88]">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#101114] px-3.5 py-2 font-mono text-[10.5px] text-[#7A7F88]">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
