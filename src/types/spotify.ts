export interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  album: string;
  pop: number;
  artistPop: number;
  followers: number;
  durSec: number;
  year: number;
  genre: string;
}

export type DataMode = 'spotify' | 'classic';

export type SortMetric = 'pop' | 'artistPop' | 'durSec';

export const SORT_METRICS: Array<{
  id: SortMetric;
  label: string;
  shortLabel: string;
  unit: string;
}> = [
  { id: 'pop', label: 'Track Popularity', shortLabel: 'Popularity', unit: '/100' },
  { id: 'artistPop', label: 'Artist Popularity', shortLabel: 'Artist Pop', unit: '/100' },
  { id: 'durSec', label: 'Duration (sec)', shortLabel: 'Duration', unit: 's' },
];

export function getTrackMetric(track: SpotifyTrack, metric: SortMetric): number {
  return track[metric];
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

export function shortTrackTitle(name: string, maxLen = 14): string {
  const cleaned = name.replace(/\s*\([^)]*\)/g, '').trim() || name;
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1)}…`;
}

export interface FullQuickSortBenchmark {
  totalTracks: number;
  metric: SortMetric;
  pivotMode: 'last' | 'random';
  seed: number;
  comparisons: number;
  swaps: number;
  durationMs: number;
  topTracks: SpotifyTrack[];
  bottomTracks: SpotifyTrack[];
}
