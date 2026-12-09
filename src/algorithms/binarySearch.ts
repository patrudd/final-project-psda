import type { BinarySearchState, Frame } from '../types/visualizer';
import { shortTrackTitle, type SpotifyTrack } from '../types/spotify';

export const BINARY_SEARCH_CODE: string[] = [
  'def binary_search(xs, key):',
  '    lo, hi = 0, len(xs) - 1',
  '    while lo <= hi:               # xs[lo..hi] is not empty',
  '        mid = (lo + hi) // 2',
  '        if xs[mid] == key:',
  '            return mid            # found target',
  '        if xs[mid] < key:',
  '            lo = mid + 1          # discard left half',
  '        else:',
  '            hi = mid - 1          # discard right half',
  '    return -1                     # not found',
];

export const BINARY_SEARCH_CATALOG_CODE: string[] = [
  'def binary_search_tracks(tracks, title):  # sorted by title',
  '    lo, hi = 0, len(tracks) - 1',
  '    while lo <= hi:                       # <= 14 steps for 8,582',
  '        mid = (lo + hi) // 2',
  '        cur = tracks[mid].name.lower()',
  '        if cur == title.lower():',
  '            return mid                    # exact track found!',
  '        if cur < title.lower():',
  '            lo = mid + 1                  # discard left half',
  '        else:',
  '            hi = mid - 1                  # discard right half',
  '    return -1                             # track not in catalog',
];

export const PSDA_W11_ARRAY = [3, 8, 12, 17, 21, 26, 30, 35, 41, 46, 52, 58, 63, 69, 73, 80];

export const BINARY_SEARCH_PRESETS: Array<{
  id: string;
  label: string;
  values: number[];
  target: number;
}> = [
  { id: 'psda-found', label: 'PSDA Slide (Found 73)', values: PSDA_W11_ARRAY, target: 73 },
  { id: 'psda-missing', label: 'PSDA Slide (Missing 40)', values: PSDA_W11_ARRAY, target: 40 },
  { id: 'edge-left', label: 'Edge Left (3)', values: PSDA_W11_ARRAY, target: 3 },
  { id: 'edge-right', label: 'Edge Right (80)', values: PSDA_W11_ARRAY, target: 80 },
];

export const SPOTIFY_BS_PRESETS: Array<{
  id: string;
  label: string;
  mode: 'sample' | 'catalog';
  targetTitle?: string;
  targetPop?: number;
}> = [
  { id: 'sp-catalog-found', label: 'Full 8,582 Catalog (Golden)', mode: 'catalog', targetTitle: 'Golden' },
  { id: 'sp-catalog-missing', label: 'Full 8,582 (Not Found)', mode: 'catalog', targetTitle: 'Quantum Symphony 99' },
  { id: 'sp-sample-found', label: '16-Track Sample (Found)', mode: 'sample', targetPop: 88 },
  { id: 'sp-sample-missing', label: '16-Track Sample (Missing)', mode: 'sample', targetPop: 61 },
];

/**
 * Selects 16 distinct-popularity Spotify tracks sorted ascending by track_popularity.
 */
export function selectSpotifyBinarySample(catalog: SpotifyTrack[], count = 16): SpotifyTrack[] {
  const byPop = new Map<number, SpotifyTrack>();
  const sorted = [...catalog].sort((a, b) => b.followers - a.followers);
  for (const t of sorted) {
    if (!byPop.has(t.pop) && t.pop > 0 && t.name.length <= 34) {
      byPop.set(t.pop, t);
    }
  }
  const uniqueAsc = Array.from(byPop.values()).sort((a, b) => a.pop - b.pop);
  if (uniqueAsc.length <= count) return uniqueAsc;

  const picked: SpotifyTrack[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.round((i / (count - 1)) * (uniqueAsc.length - 1));
    picked.push(uniqueAsc[idx]);
  }
  return picked;
}

export function generateBinarySearchFrames(
  sortedValues: number[],
  target: number,
  sortedTracks?: SpotifyTrack[]
): Frame<BinarySearchState>[] {
  const xs = [...sortedValues];
  const tracks = sortedTracks ? [...sortedTracks] : undefined;
  const n = xs.length;
  const frames: Frame<BinarySearchState>[] = [];

  let comparisons = 0;
  let steps = 0;
  let lo = 0;
  let hi = n - 1;

  const computeEliminated = (curLo: number, curHi: number): number[] => {
    const out: number[] = [];
    for (let idx = 0; idx < n; idx++) {
      if (idx < curLo || idx > curHi) out.push(idx);
    }
    return out;
  };

  const pushFrame = (
    state: Omit<BinarySearchState, 'mode' | 'values' | 'tracks' | 'target'>,
    activeCodeLine: number,
    narration: string,
    phase: Frame<BinarySearchState>['phase']
  ) => {
    const activeCount = Math.max(0, state.hi - state.lo + 1);
    frames.push({
      index: frames.length,
      state: {
        mode: 'sample',
        values: [...xs],
        tracks: tracks ? [...tracks] : undefined,
        target,
        ...state,
      },
      activeCodeLine,
      narration,
      phase,
      telemetry: {
        comparisons,
        swapsOrProbes: steps,
        swapsOrProbesLabel: 'Halvings',
        metricLabel: 'Active Range',
        metricValue: `${activeCount} / ${n}`,
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
      },
    });
  };

  pushFrame(
    {
      lo,
      hi,
      mid: null,
      eliminatedIndices: [],
      foundIndex: null,
      result: 'searching',
    },
    2,
    `Initialize lo = 0, hi = ${hi}. Searching for ${tracks ? `popularity = ${target}` : `key = ${target}`} in sorted array.`,
    'init'
  );

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    steps += 1;
    comparisons += 1;

    const midDesc =
      tracks && tracks[mid]
        ? `"${shortTrackTitle(tracks[mid].name, 20)}" (pop=${xs[mid]})`
        : `xs[${mid}] (${xs[mid]})`;

    pushFrame(
      {
        lo,
        hi,
        mid,
        eliminatedIndices: computeEliminated(lo, hi),
        foundIndex: null,
        result: 'searching',
      },
      4,
      `mid = (${lo} + ${hi}) // 2 = ${mid}. Compare ${midDesc} with ${target}.`,
      'compare'
    );

    if (xs[mid] === target) {
      pushFrame(
        {
          lo,
          hi,
          mid,
          eliminatedIndices: computeEliminated(lo, hi),
          foundIndex: mid,
          result: 'found',
        },
        6,
        `Match found! ${midDesc} == ${target}. Return index ${mid}.`,
        'found'
      );
      return frames;
    }

    if (xs[mid] < target) {
      lo = mid + 1;
      pushFrame(
        {
          lo,
          hi,
          mid,
          eliminatedIndices: computeEliminated(lo, hi),
          foundIndex: null,
          result: 'searching',
        },
        8,
        `${midDesc} < ${target}: discard left half [0..${mid}], set lo = ${lo}.`,
        'probe'
      );
    } else {
      hi = mid - 1;
      pushFrame(
        {
          lo,
          hi,
          mid,
          eliminatedIndices: computeEliminated(lo, hi),
          foundIndex: null,
          result: 'searching',
        },
        10,
        `${midDesc} > ${target}: discard right half [${mid}..${n - 1}], set hi = ${hi}.`,
        'probe'
      );
    }
  }

  pushFrame(
    {
      lo,
      hi,
      mid: null,
      eliminatedIndices: Array.from({ length: n }, (_, idx) => idx),
      foundIndex: null,
      result: 'not_found',
    },
    11,
    `Search range empty (lo=${lo} > hi=${hi}). Key ${target} not found → return -1.`,
    'not_found'
  );

  return frames;
}

/**
 * Full-catalog Binary Search across ALL 8,582 Spotify tracks sorted lexicographically by lowercase title.
 * Guaranteed <= ceil(log2(8582)) = 14 halving steps!
 */
export function sortCatalogByTitle(catalog: SpotifyTrack[]): SpotifyTrack[] {
  return [...catalog].sort((a, b) => {
    const an = a.name.toLowerCase();
    const bn = b.name.toLowerCase();
    if (an < bn) return -1;
    if (an > bn) return 1;
    return b.pop - a.pop;
  });
}

export function generateFullCatalogBinarySearchFrames(
  sortedByTitle: SpotifyTrack[],
  targetTitle: string
): Frame<BinarySearchState>[] {
  const n = sortedByTitle.length;
  const targetNorm = targetTitle.trim().toLowerCase();
  const frames: Frame<BinarySearchState>[] = [];

  let comparisons = 0;
  let steps = 0;
  let lo = 0;
  let hi = n - 1;

  const pushFrame = (
    opts: {
      lo: number;
      hi: number;
      mid: number | null;
      foundIndex: number | null;
      result: 'searching' | 'found' | 'not_found';
    },
    activeCodeLine: number,
    narration: string,
    phase: Frame<BinarySearchState>['phase']
  ) => {
    const activeCount = Math.max(0, opts.hi - opts.lo + 1);
    frames.push({
      index: frames.length,
      state: {
        mode: 'catalog',
        values: [],
        target: 0,
        targetLabel: targetTitle.trim(),
        totalCatalogSize: n,
        loTrack: opts.lo >= 0 && opts.lo < n ? sortedByTitle[opts.lo] : null,
        midTrack:
          opts.mid !== null && opts.mid >= 0 && opts.mid < n
            ? sortedByTitle[opts.mid]
            : null,
        hiTrack: opts.hi >= 0 && opts.hi < n ? sortedByTitle[opts.hi] : null,
        lo: opts.lo,
        hi: opts.hi,
        mid: opts.mid,
        eliminatedIndices: [],
        foundIndex: opts.foundIndex,
        result: opts.result,
      },
      activeCodeLine,
      narration,
      phase,
      telemetry: {
        comparisons,
        swapsOrProbes: steps,
        swapsOrProbesLabel: 'Halvings',
        metricLabel: 'Active Catalog',
        metricValue: `${activeCount.toLocaleString()} / ${n.toLocaleString()}`,
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
      },
    });
  };

  pushFrame(
    { lo, hi, mid: null, foundIndex: null, result: 'searching' },
    2,
    `Initialize lo = 0, hi = ${hi.toLocaleString()} across ${n.toLocaleString()} sorted Spotify tracks for "${targetTitle.trim()}".`,
    'init'
  );

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const cur = sortedByTitle[mid];
    const curNorm = cur.name.toLowerCase();
    steps += 1;
    comparisons += 1;

    pushFrame(
      { lo, hi, mid, foundIndex: null, result: 'searching' },
      5,
      `mid = ${mid.toLocaleString()} → "${shortTrackTitle(cur.name, 26)}" (${cur.artist}). Compare against "${targetTitle.trim()}".`,
      'compare'
    );

    if (curNorm === targetNorm) {
      pushFrame(
        { lo, hi, mid, foundIndex: mid, result: 'found' },
        7,
        `Exact match found at index ${mid.toLocaleString()} in ${comparisons} comparisons! "${cur.name}" — ${cur.artist}.`,
        'found'
      );
      return frames;
    }

    if (curNorm < targetNorm) {
      lo = mid + 1;
      pushFrame(
        { lo, hi, mid, foundIndex: null, result: 'searching' },
        9,
        `"${shortTrackTitle(cur.name, 22)}" < "${targetTitle.trim()}" → discard left half, set lo = ${lo.toLocaleString()}.`,
        'probe'
      );
    } else {
      hi = mid - 1;
      pushFrame(
        { lo, hi, mid, foundIndex: null, result: 'searching' },
        11,
        `"${shortTrackTitle(cur.name, 22)}" > "${targetTitle.trim()}" → discard right half, set hi = ${hi.toLocaleString()}.`,
        'probe'
      );
    }
  }

  pushFrame(
    { lo, hi, mid: null, foundIndex: null, result: 'not_found' },
    12,
    `Range exhausted after ${comparisons} comparisons. "${targetTitle.trim()}" is not in the catalog → return -1.`,
    'not_found'
  );

  return frames;
}
