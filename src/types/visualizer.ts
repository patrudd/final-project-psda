import type { SortMetric, SpotifyTrack } from './spotify';

export type ModuleId = 'quick-sort' | 'binary-search' | 'hash-table' | 'bst';

export type FramePhase =
  | 'init'
  | 'compare'
  | 'swap'
  | 'probe'
  | 'collision'
  | 'found'
  | 'not_found'
  | 'sorted'
  | 'visit'
  | 'done';

export interface Telemetry {
  comparisons: number;
  swapsOrProbes: number;
  swapsOrProbesLabel: string; // "Swaps" | "Halvings" | "Probes" | "Visits"
  metricLabel: string;        // "Call Depth" | "Active Range" | "Load Factor α" | "Tree Height"
  metricValue: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface Frame<TState> {
  index: number;
  state: TState;
  activeCodeLine: number; // 1-based line index in Python snippet
  narration: string;
  phase: FramePhase;
  telemetry: Telemetry;
}

/* ---------- Module-specific immutable snapshots ---------- */

export type PivotMode = 'last' | 'random';

export interface QuickSortState {
  values: number[];
  tracks?: SpotifyTrack[];
  sortMetric?: SortMetric;
  lo: number;
  hi: number;
  pivotIndex: number | null;
  i: number | null;
  j: number | null;
  comparing: [number, number] | null;
  swapping: [number, number] | null;
  sortedIndices: number[];
  recursionDepth: number;
  pivotMode: PivotMode;
  seed: number;
}

export interface BinarySearchState {
  mode: 'sample' | 'catalog';
  values: number[];
  tracks?: SpotifyTrack[];
  target: number;
  targetLabel?: string;
  totalCatalogSize?: number;
  loTrack?: SpotifyTrack | null;
  midTrack?: SpotifyTrack | null;
  hiTrack?: SpotifyTrack | null;
  lo: number;
  hi: number;
  mid: number | null;
  eliminatedIndices: number[];
  foundIndex: number | null;
  result: 'searching' | 'found' | 'not_found';
}

export type HashSlotStatus = 'empty' | 'occupied' | 'deleted';

export interface HashSlot {
  status: HashSlotStatus;
  key: number | string | null;
  track?: SpotifyTrack | null;
}

export type HashOperation = 'insert' | 'search' | 'delete';
export type HashKeyMode = 'string' | 'number';
export type HashOutcome =
  | 'running'
  | 'inserted'
  | 'found'
  | 'deleted'
  | 'not_found'
  | 'duplicate'
  | 'full';

export interface HashTableState {
  slots: HashSlot[];
  keyMode: HashKeyMode;
  operation: HashOperation;
  targetKey: number | string;
  targetTrack?: SpotifyTrack | null;
  hashFormula: string;
  hashIndex: number;
  currentProbeIndex: number | null;
  probeTrail: number[];
  wrapped: boolean;
  collisionIndex: number | null;
  resultIndex: number | null;
  outcome: HashOutcome;
  occupiedCount: number;
  tombstoneCount: number;
}

export type BstOperation =
  | 'insert'
  | 'search'
  | 'preorder'
  | 'inorder'
  | 'postorder'
  | 'levelorder';

export type BstOutcome =
  | 'running'
  | 'inserted'
  | 'found'
  | 'not_found'
  | 'duplicate'
  | 'limit_reached'
  | 'done';

export interface BstLayoutNode {
  id: number;
  value: number;
  track?: SpotifyTrack | null;
  x: number; // 0..900 SVG coordinate space
  y: number; // 0..430 SVG coordinate space
  leftId: number | null;
  rightId: number | null;
  parentId: number | null;
}

export interface BstState {
  nodes: BstLayoutNode[];
  rootId: number | null;
  operation: BstOperation;
  activeNodeId: number | null;
  pathNodeIds: number[];
  visitedOrder: number[];
  visitedTracks: Array<SpotifyTrack | null>;
  visitedNodeIds: number[];
  queueValues: number[];
  targetKey: number | null;
  outcome: BstOutcome;
  height: number;
}

export interface ModuleInfo {
  id: ModuleId;
  name: string;
  shortName: string;
  category: string;
  weekTag: string;
  bigO: string;
  description: string;
}

export const MODULES: ModuleInfo[] = [
  {
    id: 'quick-sort',
    name: 'Quick Sort',
    shortName: 'Quick Sort',
    category: 'Sorting',
    weekTag: 'W10',
    bigO: 'O(n log n)',
    description: 'Sort Spotify tracks by popularity or duration with Lomuto partitioning.',
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    shortName: 'Binary Search',
    category: 'Searching',
    weekTag: 'W11',
    bigO: 'O(log n)',
    description: 'Search sorted Spotify tracks—up to all 8,582 catalog songs in ≤14 steps.',
  },
  {
    id: 'hash-table',
    name: 'Hash Table',
    shortName: 'Hash Table',
    category: 'Hashing',
    weekTag: 'W12',
    bigO: 'O(1) avg',
    description: '11-slot Linear Probing using poly_hash(title) mod 11 with DEL tombstones.',
  },
  {
    id: 'bst',
    name: 'Binary Search Tree',
    shortName: 'BST & Traversals',
    category: 'Trees',
    weekTag: 'W14',
    bigO: 'O(h)',
    description: 'Rank Spotify tracks in a BST with Insert, Search, and animated DFS/BFS.',
  },
];
