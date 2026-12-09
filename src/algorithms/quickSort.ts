import type { Frame, PivotMode, QuickSortState } from '../types/visualizer';
import {
  getTrackMetric,
  shortTrackTitle,
  type FullQuickSortBenchmark,
  type SortMetric,
  type SpotifyTrack,
} from '../types/spotify';
import { mulberry32, randInt } from '../utils/prng';

export const QUICK_SORT_CODE_LAST: string[] = [
  'def partition(xs, lo, hi):',
  '    pivot = xs[hi]                  # last element pivot',
  '    i = lo - 1                      # end of "<= pivot" region',
  '    for j in range(lo, hi):',
  '        if xs[j] <= pivot:',
  '            i += 1',
  '            xs[i], xs[j] = xs[j], xs[i]',
  '    xs[i + 1], xs[hi] = xs[hi], xs[i + 1]',
  '    return i + 1',
  '',
  'def quick_sort(xs, lo=0, hi=None):',
  '    if hi is None: hi = len(xs) - 1',
  '    if lo < hi:',
  '        p = partition(xs, lo, hi)   # pivot locked at p',
  '        quick_sort(xs, lo, p - 1)',
  '        quick_sort(xs, p + 1, hi)',
];

export const QUICK_SORT_CODE_RANDOM: string[] = [
  'def partition(xs, lo, hi):',
  '    pivot = xs[hi]                  # random pivot moved to hi',
  '    i = lo - 1                      # end of "<= pivot" region',
  '    for j in range(lo, hi):',
  '        if xs[j] <= pivot:',
  '            i += 1',
  '            xs[i], xs[j] = xs[j], xs[i]',
  '    xs[i + 1], xs[hi] = xs[hi], xs[i + 1]',
  '    return i + 1',
  '',
  'def quick_sort(xs, lo=0, hi=None):',
  '    if hi is None: hi = len(xs) - 1',
  '    if lo < hi:',
  '        r = random.randint(lo, hi)  # seeded deterministic pivot',
  '        xs[r], xs[hi] = xs[hi], xs[r]',
  '        p = partition(xs, lo, hi)   # pivot locked at p',
  '        quick_sort(xs, lo, p - 1)',
  '        quick_sort(xs, p + 1, hi)',
];

export const QUICK_SORT_PRESETS: Array<{ id: string; label: string; values: number[] }> = [
  { id: 'psda', label: 'PSDA Slide', values: [7, 2, 1, 8, 6, 3, 5, 4] },
  { id: 'random', label: 'Random (10)', values: [42, 19, 73, 8, 55, 31, 64, 12, 27, 48] },
  { id: 'nearly', label: 'Nearly Sorted', values: [10, 18, 25, 22, 34, 41, 39, 52, 60] },
  { id: 'reversed', label: 'Reversed', values: [90, 80, 70, 60, 50, 40, 30, 20] },
];

export const SPOTIFY_QS_PRESETS: Array<{ id: string; label: string }> = [
  { id: 'sp-chart-mix', label: 'Top Chart Mix (10)' },
  { id: 'sp-taylor', label: 'Taylor Swift (10)' },
  { id: 'sp-weeknd', label: 'The Weeknd (10)' },
  { id: 'sp-random', label: 'Seeded Random (10)' },
];

export function selectSpotifyQuickSortSample(
  catalog: SpotifyTrack[],
  presetId: string,
  seed = 42,
  count = 10
): SpotifyTrack[] {
  if (catalog.length === 0) return [];

  if (presetId === 'sp-taylor') {
    const taylor = catalog.filter((t) => t.artist.toLowerCase() === 'taylor swift');
    if (taylor.length >= count) {
      const rng = mulberry32(101);
      const copy = [...taylor];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = randInt(rng, 0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, count);
    }
  }

  if (presetId === 'sp-weeknd') {
    const weeknd = catalog.filter((t) => t.artist.toLowerCase() === 'the weeknd');
    if (weeknd.length >= count) {
      const rng = mulberry32(202);
      const copy = [...weeknd];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = randInt(rng, 0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, count);
    }
  }

  if (presetId === 'sp-random') {
    const rng = mulberry32(seed + 777);
    const out: SpotifyTrack[] = [];
    const picked = new Set<string>();
    const maxTries = count * 8;
    for (let t = 0; t < maxTries && out.length < count; t++) {
      const candidate = catalog[randInt(rng, 0, catalog.length - 1)];
      if (candidate && !picked.has(candidate.id)) {
        picked.add(candidate.id);
        out.push(candidate);
      }
    }
    return out;
  }

  // Default: sp-chart-mix — pick 10 varied popular tracks in shuffled order so Quick Sort does real work
  const rng = mulberry32(42);
  const topPool = [...catalog]
    .sort((a, b) => b.pop - a.pop || b.followers - a.followers)
    .slice(0, Math.min(catalog.length, 40));
  const picked: SpotifyTrack[] = [];
  const usedPops = new Set<number>();
  for (const t of topPool) {
    if (!usedPops.has(t.pop) && picked.length < count) {
      usedPops.add(t.pop);
      picked.push(t);
    }
  }
  // Fill if featured set is small
  for (const t of catalog) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === t.id)) picked.push(t);
  }
  // Deterministically shuffle so bars start unsorted
  for (let i = picked.length - 1; i > 0; i--) {
    const j = randInt(rng, 0, i);
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked.slice(0, count);
}

export function generateQuickSortFrames(
  input: number[],
  pivotMode: PivotMode = 'last',
  seed = 42,
  tracksInput?: SpotifyTrack[],
  sortMetric?: SortMetric
): Frame<QuickSortState>[] {
  const xs = [...input];
  const tracks = tracksInput ? [...tracksInput] : undefined;
  const n = xs.length;
  const rng = mulberry32(seed);
  const frames: Frame<QuickSortState>[] = [];
  const sorted = new Set<number>();

  let comparisons = 0;
  let swaps = 0;

  const fmtItem = (idx: number) =>
    tracks && tracks[idx]
      ? `"${shortTrackTitle(tracks[idx].name, 18)}" (${xs[idx]})`
      : `xs[${idx}] (${xs[idx]})`;

  const pushFrame = (
    partial: Omit<
      QuickSortState,
      'values' | 'tracks' | 'sortMetric' | 'sortedIndices' | 'pivotMode' | 'seed'
    >,
    activeCodeLine: number,
    narration: string,
    phase: Frame<QuickSortState>['phase']
  ) => {
    frames.push({
      index: frames.length,
      state: {
        values: [...xs],
        tracks: tracks ? [...tracks] : undefined,
        sortMetric,
        sortedIndices: Array.from(sorted).sort((a, b) => a - b),
        pivotMode,
        seed,
        ...partial,
      },
      activeCodeLine,
      narration,
      phase,
      telemetry: {
        comparisons,
        swapsOrProbes: swaps,
        swapsOrProbesLabel: 'Swaps',
        metricLabel: 'Call Depth',
        metricValue: `${partial.recursionDepth}`,
        timeComplexity: pivotMode === 'random' ? 'O(n log n) exp' : 'O(n log n) avg',
        spaceComplexity: 'O(log n)',
      },
    });
  };

  pushFrame(
    {
      lo: 0,
      hi: Math.max(0, n - 1),
      pivotIndex: null,
      i: null,
      j: null,
      comparing: null,
      swapping: null,
      recursionDepth: 0,
    },
    11,
    `Ready to run Quick Sort (${pivotMode === 'random' ? `Random Pivot, seed=${seed}` : 'Last Element Pivot'}) on ${n} ${tracks ? 'Spotify tracks' : 'elements'}.`,
    'init'
  );

  function swapAt(a: number, b: number) {
    [xs[a], xs[b]] = [xs[b], xs[a]];
    if (tracks) {
      [tracks[a], tracks[b]] = [tracks[b], tracks[a]];
    }
  }

  function partition(lo: number, hi: number, depth: number): number {
    const pivot = xs[hi];
    let i = lo - 1;

    pushFrame(
      {
        lo,
        hi,
        pivotIndex: hi,
        i,
        j: null,
        comparing: null,
        swapping: null,
        recursionDepth: depth,
      },
      2,
      `Select pivot = ${fmtItem(hi)} for range [${lo}..${hi}].`,
      'compare'
    );

    for (let j = lo; j < hi; j++) {
      comparisons += 1;
      pushFrame(
        {
          lo,
          hi,
          pivotIndex: hi,
          i,
          j,
          comparing: [j, hi],
          swapping: null,
          recursionDepth: depth,
        },
        5,
        `Compare ${fmtItem(j)} <= pivot (${pivot}) → ${xs[j] <= pivot ? 'true' : 'false'}.`,
        'compare'
      );

      if (xs[j] <= pivot) {
        i += 1;
        if (i !== j) {
          const leftLabel = fmtItem(i);
          const rightLabel = fmtItem(j);
          swaps += 1;
          swapAt(i, j);
          pushFrame(
            {
              lo,
              hi,
              pivotIndex: hi,
              i,
              j,
              comparing: null,
              swapping: [i, j],
              recursionDepth: depth,
            },
            7,
            `Advance i to ${i} and swap ${leftLabel} ↔ ${rightLabel}.`,
            'swap'
          );
        } else {
          pushFrame(
            {
              lo,
              hi,
              pivotIndex: hi,
              i,
              j,
              comparing: null,
              swapping: null,
              recursionDepth: depth,
            },
            6,
            `Advance boundary i to ${i}; ${fmtItem(i)} stays in <= pivot partition.`,
            'compare'
          );
        }
      }
    }

    const pivotFinal = i + 1;
    if (pivotFinal !== hi) {
      const pivotLabel = fmtItem(hi);
      swaps += 1;
      swapAt(pivotFinal, hi);
      pushFrame(
        {
          lo,
          hi,
          pivotIndex: pivotFinal,
          i: pivotFinal,
          j: null,
          comparing: null,
          swapping: [pivotFinal, hi],
          recursionDepth: depth,
        },
        8,
        `Place pivot ${pivotLabel} into final index ${pivotFinal}.`,
        'swap'
      );
    }

    sorted.add(pivotFinal);
    pushFrame(
      {
        lo,
        hi,
        pivotIndex: pivotFinal,
        i: pivotFinal,
        j: null,
        comparing: null,
        swapping: null,
        recursionDepth: depth,
      },
      9,
      `Pivot ${fmtItem(pivotFinal)} is locked at sorted index ${pivotFinal}.`,
      'sorted'
    );

    return pivotFinal;
  }

  function quickSort(lo: number, hi: number, depth: number) {
    if (lo === hi && lo >= 0 && lo < n) {
      sorted.add(lo);
      pushFrame(
        {
          lo,
          hi,
          pivotIndex: null,
          i: null,
          j: null,
          comparing: null,
          swapping: null,
          recursionDepth: depth,
        },
        13,
        `Single-element subarray [${lo}..${hi}] (${fmtItem(lo)}) is trivially sorted.`,
        'sorted'
      );
      return;
    }

    if (lo < hi) {
      if (pivotMode === 'random') {
        const r = randInt(rng, lo, hi);
        if (r !== hi) {
          swaps += 1;
          swapAt(r, hi);
          pushFrame(
            {
              lo,
              hi,
              pivotIndex: hi,
              i: null,
              j: null,
              comparing: null,
              swapping: [r, hi],
              recursionDepth: depth,
            },
            15,
            `Random pivot picked at index ${r} (${fmtItem(hi)}); swapped to hi=${hi}.`,
            'swap'
          );
        } else {
          pushFrame(
            {
              lo,
              hi,
              pivotIndex: hi,
              i: null,
              j: null,
              comparing: null,
              swapping: null,
              recursionDepth: depth,
            },
            14,
            `Random pivot picked at index ${r} (${fmtItem(hi)}), already at hi=${hi}.`,
            'compare'
          );
        }
      }

      const p = partition(lo, hi, depth);
      quickSort(lo, p - 1, depth + 1);
      quickSort(p + 1, hi, depth + 1);
    }
  }

  if (n > 0) {
    quickSort(0, n - 1, 1);
  }

  for (let k = 0; k < n; k++) sorted.add(k);
  pushFrame(
    {
      lo: 0,
      hi: Math.max(0, n - 1),
      pivotIndex: null,
      i: null,
      j: null,
      comparing: null,
      swapping: null,
      recursionDepth: 0,
    },
    pivotMode === 'random' ? 18 : 16,
    `Quick Sort complete (${comparisons} comparisons, ${swaps} swaps).`,
    'done'
  );

  return frames;
}

/**
 * Runs iterative Lomuto Quick Sort across the entire Spotify catalog (e.g. 8,582 tracks)
 * without blowing the JS call stack on duplicate-heavy slices.
 */
export function runFullDatasetQuickSort(
  catalog: SpotifyTrack[],
  metric: SortMetric,
  pivotMode: PivotMode = 'random',
  seed = 42
): FullQuickSortBenchmark {
  const arr = [...catalog];
  const rng = mulberry32(seed);
  let comparisons = 0;
  let swaps = 0;

  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  // Explicit stack avoids call-stack overflow even if many tracks share identical popularity
  const stack: Array<[number, number]> = arr.length > 1 ? [[0, arr.length - 1]] : [];

  while (stack.length > 0) {
    const [lo, hi] = stack.pop()!;
    if (lo >= hi) continue;

    if (pivotMode === 'random') {
      const r = randInt(rng, lo, hi);
      if (r !== hi) {
        [arr[r], arr[hi]] = [arr[hi], arr[r]];
        swaps += 1;
      }
    }

    const pivotVal = getTrackMetric(arr[hi], metric);
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      comparisons += 1;
      if (getTrackMetric(arr[j], metric) <= pivotVal) {
        i += 1;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps += 1;
        }
      }
    }
    const p = i + 1;
    if (p !== hi) {
      [arr[p], arr[hi]] = [arr[hi], arr[p]];
      swaps += 1;
    }

    // Push larger partition first so stack stays O(log n)
    const leftSize = p - 1 - lo;
    const rightSize = hi - (p + 1);
    if (leftSize > rightSize) {
      if (lo < p - 1) stack.push([lo, p - 1]);
      if (p + 1 < hi) stack.push([p + 1, hi]);
    } else {
      if (p + 1 < hi) stack.push([p + 1, hi]);
      if (lo < p - 1) stack.push([lo, p - 1]);
    }
  }

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    totalTracks: arr.length,
    metric,
    pivotMode,
    seed,
    comparisons,
    swaps,
    durationMs: Math.max(0.1, Number((t1 - t0).toFixed(2))),
    topTracks: arr.slice(-5).reverse(),
    bottomTracks: arr.slice(0, 5),
  };
}
