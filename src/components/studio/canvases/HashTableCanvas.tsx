import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  CornerDownRight,
  Trash2,
} from 'lucide-react';
import type { HashTableState } from '../../../types/visualizer';
import { shortTrackTitle, type SpotifyTrack } from '../../../types/spotify';
import { TrackDetailBar } from '../TrackDetailBar';

interface HashTableCanvasProps {
  state: HashTableState;
}

export function HashTableCanvas({ state }: HashTableCanvasProps) {
  const prefersReduced = useReducedMotion();
  const [inspected, setInspected] = useState<SpotifyTrack | null>(null);

  const {
    slots,
    keyMode,
    operation,
    hashFormula,
    hashIndex,
    currentProbeIndex,
    probeTrail,
    wrapped,
    collisionIndex,
    resultIndex,
    outcome,
    occupiedCount,
    tombstoneCount,
  } = state;

  const m = slots.length;
  const loadFactor = occupiedCount / m;
  const loadPct = Math.round(loadFactor * 100);
  const visitedSet = new Set(probeTrail);
  const hasAnyTrack = slots.some((s) => s.track) || Boolean(state.targetTrack);

  const autoTrack =
    (currentProbeIndex !== null && slots[currentProbeIndex]?.track) ||
    state.targetTrack ||
    null;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3">
      {/* Top Row: Legend + Load Factor bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-[#8A8F98]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#6366F1]" />
            Probing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="pattern-hatch-rose h-2.5 w-2.5 rounded-xs border border-[#F43F5E]" />
            Collision / DEL
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#10B981]" />
            Inserted / Found
          </span>
        </div>

        {/* Live Load Factor α bar */}
        <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5">
          <span className="font-mono text-[11px] text-[#7A7F88]">
            α = {occupiedCount}/{m} ({loadFactor.toFixed(2)})
          </span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className={`h-full transition-all duration-300 ${
                loadFactor > 0.72
                  ? 'bg-[#F43F5E]'
                  : loadFactor > 0.55
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#10B981]'
              }`}
              style={{ width: `${loadPct}%` }}
            />
          </div>
          {tombstoneCount > 0 && (
            <span className="font-mono text-[10px] text-[#FB7185]">
              {tombstoneCount} DEL
            </span>
          )}
        </div>
      </div>

      {/* Hash calculation banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#14161B] px-3.5 py-2 font-mono text-[11.5px]">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="shrink-0 rounded bg-[#5E6AD2]/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#A5B4FC]">
            {operation}
          </span>
          <span className="truncate text-[#F7F8F8]">{hashFormula}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-[11px]">
          {wrapped && (
            <span className="inline-flex items-center gap-1 rounded bg-[#F59E0B]/15 px-1.5 py-0.5 text-[#FBBF24] ring-1 ring-[#F59E0B]/35">
              <CornerDownRight className="h-3 w-3" />
              WRAP 10→0
            </span>
          )}
          {probeTrail.length > 0 && (
            <span className="text-[#7A7F88]">
              Probe: <strong className="text-[#F7F8F8]">{probeTrail.join(' → ')}</strong>
            </span>
          )}
        </div>
      </div>

      {/* 11-Slot Table Grid */}
      <div className="grid flex-1 grid-cols-2 content-center gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-11">
        {slots.map((slot, idx) => {
          const isCurrent = idx === currentProbeIndex;
          const isCollision = idx === collisionIndex;
          const isResult = idx === resultIndex && (outcome === 'inserted' || outcome === 'found');
          const isDeletedResult = idx === resultIndex && outcome === 'deleted';
          const isHome = idx === hashIndex;
          const wasProbed = visitedSet.has(idx);

          let cardClass = 'border-white/[0.08] bg-[#14161B]';
          if (isResult) {
            cardClass =
              'border-[#10B981] bg-[#10B981]/20 shadow-[0_0_20px_rgba(16,185,129,0.18)]';
          } else if (isCollision || isDeletedResult) {
            cardClass = 'border-[#F43F5E] bg-[#F43F5E]/20 pattern-hatch-rose';
          } else if (isCurrent) {
            cardClass = 'border-[#6366F1] bg-[#6366F1]/20';
          } else if (slot.status === 'deleted') {
            cardClass = 'border-dashed border-[#F43F5E]/45 bg-[#F43F5E]/[0.06]';
          } else if (wasProbed) {
            cardClass = 'border-[#6366F1]/40 bg-[#171923]';
          }

          return (
            <motion.button
              key={idx}
              type="button"
              disabled={!slot.track}
              onClick={() => slot.track && setInspected(slot.track)}
              onFocus={() => slot.track && setInspected(slot.track)}
              animate={prefersReduced ? undefined : { y: isCurrent ? -4 : 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={`relative flex min-h-[108px] flex-col items-center justify-between rounded-lg border p-2 text-center transition-colors ${
                slot.track ? 'cursor-pointer hover:border-white/[0.22]' : 'cursor-default'
              } ${cardClass}`}
            >
              {/* Slot index + home tag */}
              <div className="flex w-full items-center justify-between font-mono text-[10px]">
                <span className="text-[#7A7F88]">[{idx}]</span>
                {isHome && (
                  <span className="rounded bg-[#5E6AD2]/25 px-1 text-[9px] font-semibold text-[#A5B4FC]">
                    h(k)
                  </span>
                )}
              </div>

              {/* Slot value */}
              <div className="my-1 flex w-full min-w-0 flex-col items-center justify-center">
                {slot.status === 'occupied' ? (
                  keyMode === 'string' ? (
                    <>
                      <span className="w-full truncate whitespace-nowrap text-[11px] font-semibold text-[#F7F8F8]">
                        {shortTrackTitle(String(slot.key ?? ''), 12)}
                      </span>
                      {slot.track && (
                        <span className="mt-0.5 w-full truncate whitespace-nowrap text-[9.5px] text-[#8A8F98]">
                          {slot.track.artist}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="font-mono text-[16px] font-semibold tabular-nums text-[#F7F8F8]">
                      {slot.key}
                    </span>
                  )
                ) : slot.status === 'deleted' ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#F43F5E]/20 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#FB7185]">
                    <Trash2 className="h-3 w-3 shrink-0" />
                    DEL
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-[#7A7F88]">None</span>
                )}
              </div>

              {/* Non-color status badge */}
              <div className="flex h-4 items-center justify-center">
                {isResult ? (
                  <span className="inline-flex items-center gap-0.5 font-mono text-[9px] font-semibold text-[#34D399]">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {outcome === 'inserted' ? 'SET' : 'HIT'}
                  </span>
                ) : isCollision ? (
                  <span className="inline-flex items-center gap-0.5 font-mono text-[9px] font-semibold text-[#FB7185]">
                    <AlertTriangle className="h-2.5 w-2.5" />
                    COL
                  </span>
                ) : isCurrent ? (
                  <span className="font-mono text-[9px] font-semibold text-[#A5B4FC]">
                    PROBE
                  </span>
                ) : null}
              </div>
            </motion.button>
          );
        })}
      </div>

      {hasAnyTrack && (
        <TrackDetailBar
          track={inspected ?? autoTrack}
          hint="Click or focus any occupied hash slot to inspect full Spotify track metadata"
        />
      )}

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 font-mono text-[11px] text-[#7A7F88]">
        <span>
          {keyMode === 'string'
            ? 'Polynomial Rolling Hash: poly_hash(title, b=31, m=11)'
            : 'Open Addressing: (h(k) + step) mod 11'}
        </span>
        <span>Tombstones (DEL) preserve probe chains on search & recycle on insert</span>
      </div>
    </div>
  );
}
