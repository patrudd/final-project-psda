import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import { generateQuickSortFrames } from '../../algorithms/quickSort';
import { QuickSortCanvas } from '../studio/canvases/QuickSortCanvas';

const HERO_DEMO_DATA = [7, 2, 1, 8, 6, 3, 5, 4];

export function Hero() {
  const prefersReduced = useReducedMotion();
  const frames = useMemo(() => generateQuickSortFrames(HERO_DEMO_DATA, 'last'), []);
  const [frameIdx, setFrameIdx] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );

  // Pause automatically when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      setTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const isRunning = !prefersReduced && !userPaused && tabVisible;

  useEffect(() => {
    if (!isRunning) return;
    const isLast = frameIdx >= frames.length - 1;
    const timer = window.setTimeout(
      () => {
        setFrameIdx((prev) => (prev >= frames.length - 1 ? 0 : prev + 1));
      },
      isLast ? 1800 : 580
    );
    return () => window.clearTimeout(timer);
  }, [isRunning, frameIdx, frames.length]);

  const activeFrame = frames[frameIdx];

  return (
    <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-24">
      {/* Subtle top radial spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full opacity-90 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(94, 106, 210, 0.14) 0%, rgba(94, 106, 210, 0.03) 50%, transparent 75%)',
        }}
      />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
        {/* Pill badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.10] bg-[#101114] px-3 py-1 text-[12px] font-medium text-[#8A8F98] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <Sparkles className="h-3.5 w-3.5 text-[#8B95F2]" />
          <span>Interactive Python DSA Visualizer · 8,582 Spotify Tracks</span>
        </div>

        {/* Sharp headline */}
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-[-0.03em] text-[#F7F8F8] sm:text-6xl">
          Algorithms, made visible.
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#8A8F98] sm:text-[17px]">
          Trace every comparison, swap, probe, and tree traversal frame-by-frame—synchronized
          line-for-line with clean Python implementations.
        </p>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/studio/quick-sort"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#5E6AD2] px-5 text-[13.5px] font-medium text-[#F7F8F8] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors hover:bg-[#6C78E0]"
          >
            <span>Open Studio</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#modules"
            className="inline-flex h-10 items-center rounded-lg border border-white/[0.10] bg-[#101114] px-5 text-[13.5px] font-medium text-[#F7F8F8] transition-colors hover:border-white/[0.18] hover:bg-[#14161B]"
          >
            Explore Modules
          </a>
        </div>

        {/* Live Interactive Window Mockup */}
        <div className="mx-auto mt-14 max-w-4xl text-left">
          <div className="overflow-hidden rounded-xl border border-white/[0.10] bg-[#101114] shadow-[0_24px_80px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]">
            {/* Linear-style Window Chrome */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#14161B] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
                <span className="ml-2 font-mono text-[11px] text-[#8A8F98]">
                  studio / quick_sort.py · Lomuto Partition
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[11px] tabular-nums text-[#7A7F88] sm:inline">
                  frame {frameIdx + 1}/{frames.length}
                </span>
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-label={isRunning ? 'Pause preview animation' : 'Play preview animation'}
                  className="inline-flex h-6 cursor-pointer items-center gap-1 rounded border border-white/[0.10] bg-[#101114] px-2 font-mono text-[10px] text-[#8A8F98] transition-colors hover:border-white/[0.18] hover:text-[#F7F8F8]"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-2.5 w-2.5" />
                      Live
                    </>
                  ) : (
                    <>
                      <Play className="h-2.5 w-2.5" />
                      {prefersReduced ? 'Reduced Motion' : 'Paused'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Window Body: Live Quick Sort Bars + Mini Status Strip */}
            <div className="p-4 sm:p-6">
              <QuickSortCanvas state={activeFrame.state} compact />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-2 font-mono text-[11.5px]">
                <span className="truncate text-[#F7F8F8]">{activeFrame.narration}</span>
                <span className="shrink-0 text-[#7A7F88]">
                  cmp:{activeFrame.telemetry.comparisons} · swaps:
                  {activeFrame.telemetry.swapsOrProbes}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
