import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import type { PlaybackControls } from '../../hooks/usePlayback';
import { Kbd } from '../ui/Primitives';

interface PlaybackDockProps {
  playback: PlaybackControls;
}

export function PlaybackDock({ playback }: PlaybackDockProps) {
  const {
    frameIndex,
    totalFrames,
    isPlaying,
    speed,
    togglePlay,
    stepBack,
    stepForward,
    reset,
    seek,
    setSpeed,
  } = playback;

  const maxIndex = Math.max(0, totalFrames - 1);

  return (
    <div className="w-full max-w-2xl rounded-xl border border-white/[0.10] bg-[#14161B]/95 px-3 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md">
      {/* Timeline scrubber */}
      <div className="mb-2 flex items-center gap-3">
        <span className="w-16 font-mono text-[11px] tabular-nums text-[#8A8F98]">
          {frameIndex + 1} / {totalFrames}
        </span>
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={frameIndex}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Timeline frame scrubber"
          className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.10] accent-[#5E6AD2]"
        />
        <span className="hidden items-center gap-1 font-mono text-[11px] text-[#7A7F88] sm:inline-flex">
          <Kbd>Space</Kbd>
        </span>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={reset}
            aria-label="Reset to first frame (R)"
            title="Reset (R)"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#8A8F98] transition-colors hover:bg-white/[0.06] hover:text-[#F7F8F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={stepBack}
            disabled={frameIndex <= 0}
            aria-label="Step back (Left Arrow)"
            title="Step Back (←)"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#8A8F98] transition-colors hover:bg-white/[0.06] hover:text-[#F7F8F8] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause animation (Space)' : 'Play animation (Space)'}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[#5E6AD2] px-3 text-[12px] font-medium text-[#F7F8F8] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#6C78E0]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={stepForward}
            disabled={frameIndex >= maxIndex}
            aria-label="Step forward (Right Arrow)"
            title="Step Forward (→)"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#8A8F98] transition-colors hover:bg-white/[0.06] hover:text-[#F7F8F8] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Speed slider */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="playback-speed"
            className="font-mono text-[11px] text-[#7A7F88]"
          >
            Speed
          </label>
          <input
            id="playback-speed"
            type="range"
            min={0.25}
            max={3}
            step={0.25}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Playback speed"
            className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-[#5E6AD2] sm:w-24"
          />
          <span className="w-10 text-right font-mono text-[11px] font-medium tabular-nums text-[#F7F8F8]">
            {speed.toFixed(2).replace(/\.00$/, '')}x
          </span>
        </div>
      </div>
    </div>
  );
}
