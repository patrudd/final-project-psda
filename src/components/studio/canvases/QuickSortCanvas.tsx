import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftRight, Check, Zap } from 'lucide-react';
import type { QuickSortState } from '../../../types/visualizer';
import {
  shortTrackTitle,
  SORT_METRICS,
  type FullQuickSortBenchmark,
  type SpotifyTrack,
} from '../../../types/spotify';
import { TrackDetailBar } from '../TrackDetailBar';

interface QuickSortCanvasProps {
  state: QuickSortState;
  compact?: boolean;
  benchmark?: FullQuickSortBenchmark | null;
}

export function QuickSortCanvas({
  state,
  compact = false,
  benchmark = null,
}: QuickSortCanvasProps) {
  const prefersReduced = useReducedMotion();
  const [inspected, setInspected] = useState<SpotifyTrack | null>(null);

  const {
    values,
    tracks,
    sortMetric,
    lo,
    hi,
    pivotIndex,
    i,
    j,
    comparing,
    swapping,
    sortedIndices,
  } = state;

  const sortedSet = new Set(sortedIndices);
  const maxAbs = Math.max(1, ...values.map((v) => Math.abs(v)));
  const minVal = Math.min(...values);
  const offset = minVal < 0 ? Math.abs(minVal) + 2 : 0;
  const maxShifted = Math.max(1, ...values.map((v) => v + offset));

  const metricInfo = SORT_METRICS.find((m) => m.id === sortMetric);
  const activeAutoTrack =
    tracks && pivotIndex !== null && tracks[pivotIndex]
      ? tracks[pivotIndex]
      : tracks && j !== null && tracks[j]
        ? tracks[j]
        : null;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2">
      {/* Legend (color + non-color cue) */}
      {!compact && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#8A8F98]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#272A30] ring-1 ring-white/15" />
            Default
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#F59E0B]" />
            Pivot / Comparing (PIVOT / j)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="pattern-hatch-rose h-2.5 w-2.5 rounded-xs border border-[#F43F5E]" />
            Swapping (SWAP)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#10B981]" />
            Locked Sorted (✓)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#6366F1]" />
            Partition Boundary (i)
          </span>
        </div>
      )}

      {/* Bars stage */}
      <div
        className={`flex flex-1 items-end justify-center gap-1.5 sm:gap-2.5 ${
          compact ? 'min-h-[150px] px-2 pt-4 pb-2' : 'min-h-[225px] px-2 pt-5 pb-2'
        }`}
      >
        {values.map((val, idx) => {
          const track = tracks?.[idx] ?? null;
          const isPivot = idx === pivotIndex;
          const isSwapping = swapping !== null && (swapping[0] === idx || swapping[1] === idx);
          const isComparing =
            comparing !== null && (comparing[0] === idx || comparing[1] === idx);
          const isSorted = sortedSet.has(idx);
          const inActiveRange = idx >= lo && idx <= hi;
          const isBoundaryI = i === idx;
          const isScannerJ = j === idx;

          const heightPct = Math.max(
            14,
            Math.round(((val + offset) / Math.max(maxAbs, maxShifted)) * 100)
          );

          let barClasses = 'bg-[#272A30] border-white/[0.10]';
          if (isSwapping) {
            barClasses = 'bg-[#F43F5E]/30 pattern-hatch-rose border-[#F43F5E]';
          } else if (isPivot) {
            barClasses = 'bg-[#F59E0B]/30 pattern-hatch-amber border-[#F59E0B]';
          } else if (isSorted) {
            barClasses = 'bg-[#10B981]/25 border-[#10B981]/75';
          } else if (isComparing) {
            barClasses = 'bg-[#F59E0B]/20 border-[#F59E0B]/70';
          } else if (isBoundaryI) {
            barClasses = 'bg-[#6366F1]/25 border-[#6366F1]/75';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => track && setInspected(track)}
              onFocus={() => track && setInspected(track)}
              disabled={!track}
              className={`group flex h-full max-w-[74px] min-w-0 flex-1 flex-col items-center justify-end rounded-md text-left transition-opacity duration-150 ${
                track ? 'cursor-pointer' : 'cursor-default'
              } ${!inActiveRange && !isSorted ? 'opacity-45' : 'opacity-100'}`}
              aria-label={
                track
                  ? `${track.name} by ${track.artist}, value ${val}`
                  : `Index ${idx}, value ${val}`
              }
            >
              {/* Top state badge (non-color cue) */}
              <div className="mb-1 flex h-5 items-center justify-center">
                {isSwapping ? (
                  <span className="inline-flex items-center gap-0.5 rounded bg-[#F43F5E]/20 px-1 py-0.5 font-mono text-[9px] font-semibold text-[#FB7185] ring-1 ring-[#F43F5E]/40">
                    <ArrowLeftRight className="h-2.5 w-2.5 shrink-0" />
                    {!compact && 'SWAP'}
                  </span>
                ) : isPivot ? (
                  <span className="rounded bg-[#F59E0B]/20 px-1 py-0.5 font-mono text-[9px] font-semibold text-[#FBBF24] ring-1 ring-[#F59E0B]/40">
                    PIVOT
                  </span>
                ) : isSorted ? (
                  <span
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#10B981]/20 text-[#34D399]"
                    title="Sorted"
                  >
                    <Check className="h-2.5 w-2.5" />
                  </span>
                ) : null}
              </div>

              {/* Value label */}
              <span className="mb-1 font-mono text-[11px] font-semibold tabular-nums text-[#F7F8F8]">
                {val}
              </span>

              {/* Animated Bar */}
              <div className="flex h-[140px] w-full items-end sm:h-[175px]">
                <motion.div
                  layout={!prefersReduced}
                  initial={false}
                  animate={{ height: `${heightPct}%` }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 }
                  }
                  className={`w-full rounded-t-md border transition-shadow group-hover:ring-1 group-hover:ring-white/25 ${barClasses}`}
                />
              </div>

              {/* Track label + Index + pointer tags */}
              <div className="mt-1.5 flex w-full flex-col items-center gap-0.5">
                {track && !compact && (
                  <span className="w-full truncate whitespace-nowrap text-center text-[10px] font-medium text-[#F7F8F8]">
                    {shortTrackTitle(track.name, 10)}
                  </span>
                )}
                <span className="font-mono text-[10px] tabular-nums text-[#7A7F88]">
                  {idx}
                </span>
                {!compact && (
                  <div className="flex h-4 items-center gap-0.5">
                    {isBoundaryI && (
                      <span className="rounded bg-[#6366F1]/25 px-1 font-mono text-[9px] font-semibold text-[#A5B4FC]">
                        i
                      </span>
                    )}
                    {isScannerJ && (
                      <span className="rounded bg-[#F59E0B]/25 px-1 font-mono text-[9px] font-semibold text-[#FBBF24]">
                        j
                      </span>
                    )}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Full 8,582-track benchmark summary card */}
      {!compact && benchmark && (
        <div
          role="status"
          aria-atomic="true"
          className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/[0.06] px-3 py-2 text-[11.5px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#34D399]">
              <Zap className="h-3.5 w-3.5 shrink-0" />
              Full Catalog Sorted ({benchmark.totalTracks.toLocaleString()} tracks in{' '}
              {benchmark.durationMs} ms)
            </span>
            <span className="text-[#8A8F98]">
              {benchmark.comparisons.toLocaleString()} cmp · {benchmark.swaps.toLocaleString()} swaps
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] text-[#7A7F88]">Top 5:</span>
            {benchmark.topTracks.map((t, i) => (
              <span
                key={t.id}
                className="inline-flex max-w-[180px] items-center gap-1 rounded border border-white/[0.08] bg-[#14161B] px-1.5 py-0.5 font-mono text-[10px] text-[#F7F8F8]"
              >
                <span className="shrink-0 text-[#34D399]">#{i + 1}</span>
                <span className="min-w-0 truncate whitespace-nowrap">
                  {shortTrackTitle(t.name, 16)}
                </span>
                <span className="shrink-0 text-[#7A7F88]">({t[benchmark.metric]})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Inspected Spotify track disclosure strip */}
      {!compact && tracks && (
        <TrackDetailBar
          track={inspected ?? activeAutoTrack}
          hint="Click or focus any bar to inspect full Spotify track details"
        />
      )}

      {/* Active subarray footer indicator */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 font-mono text-[11px] text-[#7A7F88]">
          <span>
            Active Range:{' '}
            <strong className="text-[#F7F8F8]">
              [{lo}..{hi}]
            </strong>
            {metricInfo && (
              <>
                {' '}
                · Metric: <strong className="text-[#F7F8F8]">{metricInfo.label}</strong>
              </>
            )}
          </span>
          <span>
            Pivot Mode:{' '}
            <strong className="text-[#F7F8F8]">
              {state.pivotMode === 'random' ? `Random (seed=${state.seed})` : 'Last Element'}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
