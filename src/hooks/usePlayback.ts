import { useCallback, useEffect, useState } from 'react';

export interface PlaybackControls {
  frameIndex: number;
  totalFrames: number;
  isPlaying: boolean;
  speed: number;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBack: () => void;
  reset: () => void;
  seek: (index: number) => void;
  setSpeed: (speed: number) => void;
}

interface UsePlaybackOptions {
  totalFrames: number;
  resetKey?: string | number;
  baseIntervalMs?: number;
  enableKeyboardShortcuts?: boolean;
  autoLoop?: boolean;
}

export function usePlayback({
  totalFrames,
  resetKey,
  baseIntervalMs = 680,
  enableKeyboardShortcuts = true,
  autoLoop = false,
}: UsePlaybackOptions): PlaybackControls {
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeedState] = useState(1);

  // Reset frame index whenever totalFrames or resetKey changes
  useEffect(() => {
    setFrameIndex(0);
    setIsPlaying(false);
  }, [totalFrames, resetKey]);

  const maxIndex = Math.max(0, totalFrames - 1);

  const play = useCallback(() => {
    setFrameIndex((prev) => (prev >= maxIndex ? 0 : prev));
    setIsPlaying(true);
  }, [maxIndex]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (!playing) {
        setFrameIndex((prev) => (prev >= maxIndex ? 0 : prev));
        return true;
      }
      return false;
    });
  }, [maxIndex]);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setFrameIndex((prev) => Math.min(maxIndex, prev + 1));
  }, [maxIndex]);

  const stepBack = useCallback(() => {
    setIsPlaying(false);
    setFrameIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setFrameIndex(0);
  }, []);

  const seek = useCallback(
    (index: number) => {
      setIsPlaying(false);
      setFrameIndex(Math.max(0, Math.min(maxIndex, index)));
    },
    [maxIndex]
  );

  const setSpeed = useCallback((nextSpeed: number) => {
    setSpeedState(Math.max(0.25, Math.min(3, nextSpeed)));
  }, []);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || totalFrames <= 1) return;
    const delay = Math.max(90, Math.round(baseIntervalMs / speed));
    const timer = window.setTimeout(() => {
      setFrameIndex((prev) => {
        if (prev >= maxIndex) {
          if (autoLoop) return 0;
          setIsPlaying(false);
          return maxIndex;
        }
        return prev + 1;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, frameIndex, maxIndex, speed, baseIntervalMs, totalFrames, autoLoop]);

  // Global keyboard shortcuts (ignored while typing in inputs/textareas)
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBack();
      } else if (e.key === 'r' || e.key === 'R') {
        if (!e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          reset();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableKeyboardShortcuts, togglePlay, stepForward, stepBack, reset]);

  return {
    frameIndex,
    totalFrames,
    isPlaying,
    speed,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBack,
    reset,
    seek,
    setSpeed,
  };
}
