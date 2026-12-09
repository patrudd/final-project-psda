import { useEffect, useMemo, useRef, useState } from 'react';
import { Disc3, Search, X } from 'lucide-react';
import { formatDuration, type SpotifyTrack } from '../../types/spotify';

interface TrackPickerProps {
  id: string;
  label: string;
  catalog: SpotifyTrack[];
  value: string;
  onChangeText: (text: string) => void;
  onSelectTrack: (track: SpotifyTrack) => void;
  placeholder?: string;
}

export function TrackPicker({
  id,
  label,
  catalog,
  value,
  onChangeText,
  onSelectTrack,
  placeholder = 'Search 8,582 songs or artists...',
}: TrackPickerProps) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return catalog.slice(0, 12);
    const results: SpotifyTrack[] = [];
    for (let i = 0; i < catalog.length && results.length < 14; i++) {
      const t = catalog[i];
      if (
        t.name.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q)
      ) {
        results.push(t);
      }
    }
    return results;
  }, [catalog, value]);

  useEffect(() => {
    setActiveIdx(0);
  }, [value]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={containerRef} className="relative flex min-w-[220px] flex-1 items-center gap-2">
      <label
        htmlFor={id}
        className="shrink-0 font-mono text-[11px] font-medium text-[#8A8F98]"
      >
        {label}
      </label>

      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7A7F88]"
        />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={`${id}-listbox`}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChangeText(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (!open) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIdx((i) => (matches.length ? (i + 1) % matches.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx((i) =>
                matches.length ? (i - 1 + matches.length) % matches.length : 0
              );
            } else if (e.key === 'Enter' && matches[activeIdx]) {
              e.preventDefault();
              onSelectTrack(matches[activeIdx]);
              setOpen(false);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          className="h-8 w-full rounded-md border border-white/[0.10] bg-[#14161B] pr-7 pl-8 text-[12px] text-[#F7F8F8] placeholder:text-[#7A7F88] focus:border-[#5E6AD2]"
        />

        {value && (
          <button
            type="button"
            onClick={() => {
              onChangeText('');
              setOpen(true);
            }}
            aria-label="Clear search"
            className="absolute top-1/2 right-1.5 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#7A7F88] hover:text-[#F7F8F8]"
          >
            <X className="h-3 w-3" />
          </button>
        )}

        {open && (
          <ul
            id={`${id}-listbox`}
            role="listbox"
            className="absolute right-0 left-0 z-40 mt-1 max-h-60 overflow-y-auto rounded-lg border border-white/[0.12] bg-[#14161B] p-1 shadow-[0_16px_48px_rgba(0,0,0,0.75)]"
          >
            {matches.length === 0 ? (
              <li className="px-2.5 py-3 text-center font-mono text-[11px] text-[#7A7F88]">
                No matching tracks — press action button to test Not Found.
              </li>
            ) : (
              matches.map((track, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <li key={track.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onSelectTrack(track);
                        setOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
                        isSelected ? 'bg-[#5E6AD2]/20 text-[#F7F8F8]' : 'text-[#8A8F98] hover:bg-white/[0.04]'
                      }`}
                    >
                      <Disc3 className="h-3.5 w-3.5 shrink-0 text-[#8B95F2]" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate whitespace-nowrap text-[12px] font-medium text-[#F7F8F8]">
                          {track.name}
                        </div>
                        <div className="truncate whitespace-nowrap text-[10.5px] text-[#7A7F88]">
                          {track.artist} · {track.year || '—'}
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-white/[0.08] bg-[#101114] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#8B95F2]">
                        pop {track.pop}
                      </span>
                      <span className="hidden shrink-0 font-mono text-[10px] tabular-nums text-[#7A7F88] sm:inline">
                        {formatDuration(track.durSec)}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
