import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Disc3, XCircle } from 'lucide-react';
import type { BinarySearchState } from '../../../types/visualizer';
import {
  formatDuration,
  shortTrackTitle,
  type SpotifyTrack,
} from '../../../types/spotify';
import { TrackDetailBar } from '../TrackDetailBar';

interface BinarySearchCanvasProps {
  state: BinarySearchState;
}

export function BinarySearchCanvas({ state }: BinarySearchCanvasProps) {
  const prefersReduced = useReducedMotion();
  const [inspected, setInspected] = useState<SpotifyTrack | null>(null);

  const {
    mode,
    values,
    tracks,
    target,
    targetLabel,
    totalCatalogSize,
    loTrack,
    midTrack,
    hiTrack,
    lo,
    hi,
    mid,
    eliminatedIndices,
    foundIndex,
    result,
  } = state;

  /* ---------- Full 8,582-Track Catalog Visual Mode ---------- */
  if (mode === 'catalog' && totalCatalogSize) {
    const safeLoPct = Math.max(0, Math.min(100, (lo / totalCatalogSize) * 100));
    const safeHiPct = Math.max(0, Math.min(100, ((hi + 1) / totalCatalogSize) * 100));
    const widthPct = Math.max(0.8, safeHiPct - safeLoPct);
    const midPct = mid !== null ? (mid / totalCatalogSize) * 100 : null;
    const activeCount = Math.max(0, hi - lo + 1);

    const pointerCards: Array<{
      tag: string;
      index: number | null;
      track: SpotifyTrack | null | undefined;
      accent: string;
    }> = [
      { tag: 'lo', index: result === 'not_found' ? null : lo, track: loTrack, accent: 'border-[#6366F1]/50 bg-[#6366F1]/10 text-[#A5B4FC]' },
      {
        tag: result === 'found' ? 'FOUND' : 'mid',
        index: mid,
        track: midTrack,
        accent:
          result === 'found'
            ? 'border-[#10B981] bg-[#10B981]/15 text-[#34D399]'
            : 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#FBBF24]',
      },
      { tag: 'hi', index: result === 'not_found' ? null : hi, track: hiTrack, accent: 'border-[#6366F1]/50 bg-[#6366F1]/10 text-[#A5B4FC]' },
    ];

    return (
      <div className="flex h-full w-full flex-col justify-between gap-4">
        {/* Top Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-[11px] text-[#8A8F98]">
            Full Sorted Catalog:{' '}
            <strong className="text-[#F7F8F8]">
              {totalCatalogSize.toLocaleString()} Spotify Tracks
            </strong>{' '}
            (max ⌈log₂ n⌉ = 14 comparisons)
          </div>

          <div className="inline-flex items-center gap-2 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 py-1 font-mono text-[12px]">
            <span className="text-[#7A7F88]">Target:</span>
            <strong className="max-w-[200px] truncate text-[#F7F8F8]">{targetLabel}</strong>
            {result === 'found' && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#10B981]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#34D399]">
                <CheckCircle2 className="h-3 w-3" />
                FOUND @ #{foundIndex?.toLocaleString()}
              </span>
            )}
            {result === 'not_found' && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#F43F5E]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#FB7185]">
                <XCircle className="h-3 w-3" />
                RETURN -1
              </span>
            )}
          </div>
        </div>

        {/* Visual Range Narrowing Bar across [0..8581] */}
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-4">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[#7A7F88]">
            <span>idx 0</span>
            <span className="text-[#F7F8F8]">
              Active Window: <strong>{activeCount.toLocaleString()}</strong> tracks remaining
            </span>
            <span>idx {(totalCatalogSize - 1).toLocaleString()}</span>
          </div>

          <div className="relative h-8 w-full overflow-hidden rounded-lg border border-white/[0.08] bg-[#14161B]">
            {/* Discarded background hatch */}
            <div className="absolute inset-0 opacity-30" />

            {/* Active [lo..hi] window */}
            {result !== 'not_found' && (
              <motion.div
                animate={{ left: `${safeLoPct}%`, width: `${widthPct}%` }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 360, damping: 32 }
                }
                className={`absolute top-0 bottom-0 border-x ${
                  result === 'found'
                    ? 'border-[#10B981] bg-[#10B981]/35'
                    : 'border-[#6366F1] bg-[#6366F1]/28'
                }`}
              />
            )}

            {/* Midpoint marker line */}
            {midPct !== null && (
              <motion.div
                animate={{ left: `${midPct}%` }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 400, damping: 34 }
                }
                className={`absolute top-0 bottom-0 w-0.5 ${
                  result === 'found' ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                }`}
              />
            )}
          </div>

          <div className="mt-2 flex justify-between font-mono text-[10.5px] text-[#7A7F88]">
            <span>lo = {lo.toLocaleString()}</span>
            <span className={result === 'found' ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
              mid = {mid !== null ? mid.toLocaleString() : '—'}
            </span>
            <span>hi = {hi.toLocaleString()}</span>
          </div>
        </div>

        {/* 3 Live Pointer Track Cards (lo / mid / hi) */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {pointerCards.map((card) => (
            <div
              key={card.tag}
              className={`flex flex-col justify-between rounded-lg border p-3 ${card.accent}`}
            >
              <div className="flex items-center justify-between font-mono text-[10.5px]">
                <span className="font-semibold uppercase">{card.tag}</span>
                <span className="tabular-nums text-[#8A8F98]">
                  {card.index !== null ? `idx ${card.index.toLocaleString()}` : '—'}
                </span>
              </div>
              {card.track ? (
                <div className="mt-2 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Disc3 className="h-3.5 w-3.5 shrink-0 opacity-80" />
                    <span className="truncate text-[13px] font-semibold text-[#F7F8F8]">
                      {card.track.name}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-[#8A8F98]">
                    {card.track.artist}
                  </div>
                  <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-[#7A7F88]">
                    <span>Pop {card.track.pop}</span>
                    <span>·</span>
                    <span>{formatDuration(card.track.durSec)}</span>
                    {card.track.year ? (
                      <>
                        <span>·</span>
                        <span>{card.track.year}</span>
                      </>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="mt-3 font-mono text-[11px] text-[#7A7F88]">
                  Pointer outside range
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 font-mono text-[11px] text-[#7A7F88]">
          <span>Case-insensitive lexicographic order on track_name</span>
          <span>Halves {totalCatalogSize.toLocaleString()} tracks down to 1 in O(log n)</span>
        </div>
      </div>
    );
  }

  /* ---------- Sample / Classic Array Blocks View ---------- */
  const eliminated = new Set(eliminatedIndices);
  const autoTrack =
    tracks && mid !== null && tracks[mid] ? tracks[mid] : null;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3">
      {/* Legend + Target pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#8A8F98]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#272A30] ring-1 ring-white/15" />
            Active Range
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#6366F1]" />
            Bounds (lo / hi)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#F59E0B]" />
            Midpoint (mid)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#10B981]" />
            Found (✓)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs border border-dashed border-white/25 bg-[#101114]" />
            Eliminated (OUT)
          </span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-md border border-white/[0.10] bg-[#14161B] px-2.5 py-1 font-mono text-[12px]">
          <span className="text-[#7A7F88]">{tracks ? 'Target Pop:' : 'Target:'}</span>
          <strong className="text-[#F7F8F8]">{target}</strong>
          {result === 'found' && (
            <span className="inline-flex items-center gap-1 rounded bg-[#10B981]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#34D399]">
              <CheckCircle2 className="h-3 w-3" />
              FOUND @ {foundIndex}
            </span>
          )}
          {result === 'not_found' && (
            <span className="inline-flex items-center gap-1 rounded bg-[#F43F5E]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#FB7185]">
              <XCircle className="h-3 w-3" />
              RETURN -1
            </span>
          )}
        </div>
      </div>

      {/* Horizontal array blocks */}
      <div className="flex flex-1 items-center overflow-x-auto py-4">
        <div className="mx-auto flex min-w-max items-center gap-1.5 px-2 sm:gap-2">
          {values.map((val, idx) => {
            const track = tracks?.[idx] ?? null;
            const isEliminated = eliminated.has(idx);
            const isMid = idx === mid;
            const isFound = idx === foundIndex;
            const isLo = idx === lo && result !== 'not_found';
            const isHi = idx === hi && result !== 'not_found';

            let boxStyle = 'border-white/[0.10] bg-[#14161B] text-[#F7F8F8]';
            if (isFound) {
              boxStyle =
                'border-[#10B981] bg-[#10B981]/20 text-[#F7F8F8] shadow-[0_0_24px_rgba(16,185,129,0.2)]';
            } else if (isMid) {
              boxStyle = 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#F7F8F8]';
            } else if (isEliminated) {
              boxStyle = 'border-dashed border-white/[0.08] bg-[#0B0C0E] text-[#7A7F88] opacity-40';
            } else if (isLo || isHi) {
              boxStyle = 'border-[#6366F1]/75 bg-[#6366F1]/12 text-[#F7F8F8]';
            }

            return (
              <div key={idx} className="flex flex-col items-center">
                {/* Top pointer tag */}
                <div className="mb-1.5 flex h-5 items-center justify-center">
                  {isFound ? (
                    <span className="inline-flex items-center gap-0.5 rounded bg-[#10B981]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#34D399]">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      FOUND
                    </span>
                  ) : isMid ? (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'bs-mid-tag'}
                      className="rounded bg-[#F59E0B]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#FBBF24] ring-1 ring-[#F59E0B]/40"
                    >
                      mid
                    </motion.span>
                  ) : isEliminated ? (
                    <span className="font-mono text-[9px] text-[#7A7F88]">OUT</span>
                  ) : null}
                </div>

                {/* Cell */}
                <motion.button
                  type="button"
                  disabled={!track}
                  onClick={() => track && setInspected(track)}
                  onFocus={() => track && setInspected(track)}
                  animate={
                    prefersReduced
                      ? undefined
                      : { scale: isFound ? 1.07 : isMid ? 1.04 : 1 }
                  }
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`flex flex-col items-center justify-center rounded-lg border font-mono transition-colors ${
                    track ? 'h-16 w-14 cursor-pointer px-1 sm:w-16' : 'h-12 w-11 sm:h-14 sm:w-12'
                  } ${boxStyle}`}
                >
                  <span
                    className={`text-[13px] font-semibold tabular-nums sm:text-[14px] ${
                      isEliminated ? 'line-through decoration-white/30' : ''
                    }`}
                  >
                    {val}
                  </span>
                  {track && (
                    <span className="mt-0.5 w-full truncate whitespace-nowrap text-center font-sans text-[9px] text-[#8A8F98]">
                      {shortTrackTitle(track.name, 9)}
                    </span>
                  )}
                </motion.button>

                {/* Index */}
                <span className="mt-1.5 font-mono text-[10px] tabular-nums text-[#7A7F88]">
                  {idx}
                </span>

                {/* Bottom pointer tags */}
                <div className="mt-1 flex h-5 items-center gap-1">
                  {isLo && (
                    <span className="rounded bg-[#6366F1]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#A5B4FC] ring-1 ring-[#6366F1]/40">
                      lo
                    </span>
                  )}
                  {isHi && (
                    <span className="rounded bg-[#6366F1]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#A5B4FC] ring-1 ring-[#6366F1]/40">
                      hi
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {tracks && (
        <TrackDetailBar
          track={inspected ?? autoTrack}
          hint="Click or focus any block to inspect Spotify track metadata"
        />
      )}

      {/* Range summary footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 font-mono text-[11px] text-[#7A7F88]">
        <span>
          Pointers:{' '}
          <strong className="text-[#F7F8F8]">
            lo={lo}, mid={mid ?? '—'}, hi={hi}
          </strong>
        </span>
        <span>
          Invariant: <strong className="text-[#F7F8F8]">key ∈ xs[lo..hi] if present</strong>
        </span>
      </div>
    </div>
  );
}
