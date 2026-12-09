import { Disc3 } from 'lucide-react';
import {
  formatDuration,
  formatFollowers,
  type SpotifyTrack,
} from '../../types/spotify';

interface TrackDetailBarProps {
  track: SpotifyTrack | null;
  hint?: string;
}

/**
 * Accessible track disclosure strip (per ui-ux-pro-max Compact Label Overflow):
 * exposes complete track metadata to mouse, touch, and keyboard users without hover-only clipping.
 */
export function TrackDetailBar({
  track,
  hint = 'Click or focus any track element to inspect full metadata',
}: TrackDetailBarProps) {
  if (!track) {
    return (
      <div className="flex min-h-[36px] items-center gap-2 rounded-lg border border-white/[0.06] bg-[#14161B]/60 px-3 py-1.5 font-mono text-[11px] text-[#7A7F88]">
        <Disc3 className="h-3.5 w-3.5 shrink-0 text-[#5C6069]" />
        <span className="truncate">{hint}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-atomic="true"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.10] bg-[#14161B] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Disc3 className="h-4 w-4 shrink-0 text-[#8B95F2]" />
        <div className="min-w-0">
          <div className="truncate text-[12.5px] font-semibold text-[#F7F8F8]">
            {track.name}
          </div>
          <div className="truncate text-[11px] text-[#8A8F98]">
            {track.artist} · {track.album} {track.year ? `(${track.year})` : ''}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
        <span className="whitespace-nowrap rounded border border-[#5E6AD2]/35 bg-[#5E6AD2]/15 px-1.5 py-0.5 text-[#A5B4FC]">
          Pop {track.pop}/100
        </span>
        <span className="whitespace-nowrap rounded border border-white/[0.08] bg-[#101114] px-1.5 py-0.5 text-[#8A8F98]">
          {formatDuration(track.durSec)}
        </span>
        <span className="hidden whitespace-nowrap rounded border border-white/[0.08] bg-[#101114] px-1.5 py-0.5 text-[#7A7F88] sm:inline">
          {formatFollowers(track.followers)} followers
        </span>
        {track.genre !== 'Unknown' && (
          <span className="hidden whitespace-nowrap rounded border border-white/[0.08] bg-[#101114] px-1.5 py-0.5 text-[#7A7F88] md:inline">
            {track.genre}
          </span>
        )}
      </div>
    </div>
  );
}
