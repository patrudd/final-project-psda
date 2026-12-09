import type {
  BstLayoutNode,
  BstOperation,
  BstOutcome,
  BstState,
  Frame,
} from '../types/visualizer';
import { shortTrackTitle, type SpotifyTrack } from '../types/spotify';

export const BST_MAX_NODES = 15;

export interface RawBstNode {
  id: number;
  value: number;
  track?: SpotifyTrack | null;
  left: RawBstNode | null;
  right: RawBstNode | null;
}

export const PSDA_W14_VALUES = [8, 3, 10, 1, 6, 14, 4, 7, 13];

export const BST_PRESETS: Array<{ id: string; label: string; values: number[] }> = [
  { id: 'psda-slide', label: 'PSDA Slide (9 nodes)', values: PSDA_W14_VALUES },
  { id: 'balanced', label: 'Balanced (7 nodes)', values: [50, 25, 75, 12, 37, 62, 87] },
  { id: 'skewed', label: 'Right-Skewed (6 nodes)', values: [10, 20, 30, 40, 50, 60] },
];

export const SPOTIFY_BST_PRESETS: Array<{ id: string; label: string }> = [
  { id: 'sp-balanced-9', label: 'Balanced Hits (9 songs)' },
  { id: 'sp-top-7', label: 'Top Chart Tree (7 songs)' },
  { id: 'sp-skewed-6', label: 'Ascending Skewed (6 songs)' },
];

export const BST_CODE_BY_OP: Record<BstOperation, string[]> = {
  insert: [
    'def bst_insert(t, key):',
    '    if t is None:',
    '        return Node(key)       # hang new leaf here',
    '    if key < t.value:',
    '        t.left = bst_insert(t.left, key)',
    '    elif key > t.value:',
    '        t.right = bst_insert(t.right, key)',
    '    return t                   # duplicates: no change',
  ],
  search: [
    'def bst_search(t, key):',
    '    while t is not None:',
    '        if key == t.value:',
    '            return t           # found!',
    '        elif key < t.value:',
    '            t = t.left         # go left',
    '        else:',
    '            t = t.right        # go right',
    '    return None                # not found',
  ],
  preorder: [
    'def preorder(t):               # N -> L -> R',
    '    if t is None:',
    '        return []',
    '    out = [t.value]            # 1. visit node',
    '    out += preorder(t.left)    # 2. left subtree',
    '    out += preorder(t.right)   # 3. right subtree',
    '    return out',
  ],
  inorder: [
    'def inorder(t):                # L -> N -> R (sorted!)',
    '    if t is None:',
    '        return []',
    '    out = inorder(t.left)      # 1. left subtree',
    '    out.append(t.value)        # 2. visit node',
    '    out += inorder(t.right)    # 3. right subtree',
    '    return out',
  ],
  postorder: [
    'def postorder(t):              # L -> R -> N',
    '    if t is None:',
    '        return []',
    '    out = postorder(t.left)    # 1. left subtree',
    '    out += postorder(t.right)  # 2. right subtree',
    '    out.append(t.value)        # 3. visit node',
    '    return out',
  ],
  levelorder: [
    'from collections import deque',
    'def level_order(t):            # BFS using FIFO queue',
    '    out, q = [], deque([t] if t else [])',
    '    while q:',
    '        node = q.popleft()     # oldest first: O(1)',
    '        out.append(node.value)',
    '        for c in (node.left, node.right):',
    '            if c: q.append(c)',
    '    return out',
  ],
};

export function cloneBst(node: RawBstNode | null): RawBstNode | null {
  if (!node) return null;
  return {
    id: node.id,
    value: node.value,
    track: node.track ?? null,
    left: cloneBst(node.left),
    right: cloneBst(node.right),
  };
}

export function countBstNodes(node: RawBstNode | null): number {
  if (!node) return 0;
  return 1 + countBstNodes(node.left) + countBstNodes(node.right);
}

export function getBstHeight(node: RawBstNode | null): number {
  if (!node) return -1;
  return 1 + Math.max(getBstHeight(node.left), getBstHeight(node.right));
}

export function getNextNodeId(root: RawBstNode | null): number {
  let maxId = 0;
  function walk(n: RawBstNode | null) {
    if (!n) return;
    if (n.id > maxId) maxId = n.id;
    walk(n.left);
    walk(n.right);
  }
  walk(root);
  return maxId + 1;
}

export function buildBstFromValues(values: number[]): RawBstNode | null {
  let root: RawBstNode | null = null;
  let nextId = 1;

  function insertSilent(node: RawBstNode | null, val: number): RawBstNode {
    if (!node) {
      return { id: nextId++, value: val, track: null, left: null, right: null };
    }
    if (val < node.value) node.left = insertSilent(node.left, val);
    else if (val > node.value) node.right = insertSilent(node.right, val);
    return node;
  }

  for (const val of values) {
    if (countBstNodes(root) >= BST_MAX_NODES) break;
    root = insertSilent(root, val);
  }
  return root;
}

export function buildBstFromTracks(tracks: SpotifyTrack[]): RawBstNode | null {
  let root: RawBstNode | null = null;
  let nextId = 1;

  function insertSilent(node: RawBstNode | null, track: SpotifyTrack): RawBstNode {
    if (!node) {
      return { id: nextId++, value: track.pop, track, left: null, right: null };
    }
    if (track.pop < node.value) node.left = insertSilent(node.left, track);
    else if (track.pop > node.value) node.right = insertSilent(node.right, track);
    return node;
  }

  for (const track of tracks) {
    if (countBstNodes(root) >= BST_MAX_NODES) break;
    root = insertSilent(root, track);
  }
  return root;
}

export function buildSpotifyBstPreset(
  presetId: string,
  featured: SpotifyTrack[]
): RawBstNode | null {
  // Featured tracks already have distinct popularities sorted descending
  const asc = [...featured].sort((a, b) => a.pop - b.pop);
  if (asc.length === 0) return null;

  if (presetId === 'sp-skewed-6') {
    const picked = [0, 5, 10, 15, 20, 25]
      .map((idx) => asc[Math.min(idx, asc.length - 1)])
      .filter(Boolean);
    return buildBstFromTracks(picked);
  }

  if (presetId === 'sp-top-7') {
    const top7 = asc.slice(-7);
    // Insert in balanced order: median first
    const order = [3, 1, 5, 0, 2, 4, 6].map((i) => top7[i]).filter(Boolean);
    return buildBstFromTracks(order);
  }

  // Default: sp-balanced-9 — 9 tracks spanning popularity range inserted in balanced order
  const step = Math.max(1, Math.floor((asc.length - 1) / 8));
  const nine = Array.from({ length: 9 }, (_, i) => asc[Math.min(i * step, asc.length - 1)]);
  const balancedOrder = [4, 1, 7, 0, 2, 3, 6, 8, 5].map((i) => nine[i]).filter(Boolean);
  return buildBstFromTracks(balancedOrder);
}

/**
 * Computes deterministic, overlap-free SVG coordinates in a 900x430 viewBox
 * using in-order horizontal ranking and depth-based vertical rows.
 */
export function layoutBst(root: RawBstNode | null): BstLayoutNode[] {
  if (!root) return [];

  const total = countBstNodes(root);
  const height = Math.max(0, getBstHeight(root));
  const width = 900;
  const padX = 64;
  const topY = 48;
  const bottomY = 370;
  const usableW = width - padX * 2;
  const rowStep = height === 0 ? 0 : Math.min(82, (bottomY - topY) / height);

  let rank = 0;
  const nodes: BstLayoutNode[] = [];

  function assign(n: RawBstNode | null, depth: number, parentId: number | null) {
    if (!n) return;
    assign(n.left, depth + 1, n.id);
    const x =
      total === 1
        ? width / 2
        : Math.round(padX + (rank / (total - 1)) * usableW);
    const y = Math.round(topY + depth * rowStep);
    rank += 1;
    nodes.push({
      id: n.id,
      value: n.value,
      track: n.track ?? null,
      x,
      y,
      leftId: n.left?.id ?? null,
      rightId: n.right?.id ?? null,
      parentId,
    });
    assign(n.right, depth + 1, n.id);
  }

  assign(root, 0, null);
  return nodes;
}

export function generateBstFrames(
  initialRoot: RawBstNode | null,
  operation: BstOperation,
  targetKey: number | null = null,
  targetTrack?: SpotifyTrack | null
): { frames: Frame<BstState>[]; nextRoot: RawBstNode | null } {
  let root = cloneBst(initialRoot);
  const frames: Frame<BstState>[] = [];

  let comparisons = 0;
  let visits = 0;
  const pathNodeIds: number[] = [];
  const visitedOrder: number[] = [];
  const visitedTracks: Array<SpotifyTrack | null> = [];
  const visitedNodeIds: number[] = [];

  const fmtNode = (n: RawBstNode) =>
    n.track ? `"${shortTrackTitle(n.track.name, 16)}" (${n.value})` : `${n.value}`;

  const pushFrame = (
    opts: {
      activeNodeId: number | null;
      queueValues?: number[];
      outcome: BstOutcome;
    },
    activeCodeLine: number,
    narration: string,
    phase: Frame<BstState>['phase']
  ) => {
    const h = getBstHeight(root);
    frames.push({
      index: frames.length,
      state: {
        nodes: layoutBst(root),
        rootId: root?.id ?? null,
        operation,
        activeNodeId: opts.activeNodeId,
        pathNodeIds: [...pathNodeIds],
        visitedOrder: [...visitedOrder],
        visitedTracks: [...visitedTracks],
        visitedNodeIds: [...visitedNodeIds],
        queueValues: opts.queueValues ? [...opts.queueValues] : [],
        targetKey,
        outcome: opts.outcome,
        height: h,
      },
      activeCodeLine,
      narration,
      phase,
      telemetry: {
        comparisons,
        swapsOrProbes: visits,
        swapsOrProbesLabel:
          operation === 'insert' || operation === 'search' ? 'Steps' : 'Visited',
        metricLabel: 'Tree Height',
        metricValue: h < 0 ? 'empty (-1)' : `${h} (${countBstNodes(root)} nodes)`,
        timeComplexity:
          operation === 'insert' || operation === 'search' ? 'O(h)' : 'O(n)',
        spaceComplexity: operation === 'levelorder' ? 'O(w)' : 'O(h)',
      },
    });
  };

  if (operation === 'insert' && targetKey !== null) {
    const insertLabel = targetTrack
      ? `"${shortTrackTitle(targetTrack.name, 18)}" (pop=${targetKey})`
      : `key ${targetKey}`;

    if (countBstNodes(root) >= BST_MAX_NODES) {
      pushFrame(
        { activeNodeId: null, outcome: 'limit_reached' },
        8,
        `Tree reached maximum display limit of ${BST_MAX_NODES} nodes. Reset or choose a preset to insert more.`,
        'not_found'
      );
      return { frames, nextRoot: root };
    }

    pushFrame(
      { activeNodeId: root?.id ?? null, outcome: 'running' },
      1,
      `Insert ${insertLabel} starting from ${root ? `root ${fmtNode(root)}` : 'empty tree'}.`,
      'init'
    );

    if (!root) {
      root = {
        id: 1,
        value: targetKey,
        track: targetTrack ?? null,
        left: null,
        right: null,
      };
      pathNodeIds.push(root.id);
      visitedNodeIds.push(root.id);
      pushFrame(
        { activeNodeId: root.id, outcome: 'inserted' },
        3,
        `Tree was empty → created root node ${insertLabel}.`,
        'found'
      );
      return { frames, nextRoot: root };
    }

    let curr: RawBstNode | null = root;
    let parent: RawBstNode = root;
    let goLeft = false;

    while (curr !== null) {
      pathNodeIds.push(curr.id);
      comparisons += 1;
      visits += 1;

      if (targetKey === curr.value) {
        pushFrame(
          { activeNodeId: curr.id, outcome: 'duplicate' },
          8,
          `Popularity key ${targetKey} already exists (${fmtNode(curr)}). Duplicates are ignored (# no change).`,
          'collision'
        );
        return { frames, nextRoot: root };
      }

      parent = curr;
      if (targetKey < curr.value) {
        goLeft = true;
        pushFrame(
          { activeNodeId: curr.id, outcome: 'running' },
          5,
          `${targetKey} < ${fmtNode(curr)} → move to left child.`,
          'compare'
        );
        curr = curr.left;
      } else {
        goLeft = false;
        pushFrame(
          { activeNodeId: curr.id, outcome: 'running' },
          7,
          `${targetKey} > ${fmtNode(curr)} → move to right child.`,
          'compare'
        );
        curr = curr.right;
      }
    }

    const newNode: RawBstNode = {
      id: getNextNodeId(root),
      value: targetKey,
      track: targetTrack ?? null,
      left: null,
      right: null,
    };
    if (goLeft) parent.left = newNode;
    else parent.right = newNode;

    pathNodeIds.push(newNode.id);
    visitedNodeIds.push(newNode.id);
    pushFrame(
      { activeNodeId: newNode.id, outcome: 'inserted' },
      3,
      `Found empty ${goLeft ? 'left' : 'right'} spot under ${fmtNode(parent)} → inserted ${insertLabel}.`,
      'found'
    );
    return { frames, nextRoot: root };
  }

  if (operation === 'search' && targetKey !== null) {
    pushFrame(
      { activeNodeId: root?.id ?? null, outcome: 'running' },
      2,
      `Search for key ${targetKey} starting at ${root ? `root ${fmtNode(root)}` : 'empty tree'}.`,
      'init'
    );

    let curr = root;
    while (curr !== null) {
      pathNodeIds.push(curr.id);
      comparisons += 1;
      visits += 1;

      if (targetKey === curr.value) {
        visitedNodeIds.push(curr.id);
        pushFrame(
          { activeNodeId: curr.id, outcome: 'found' },
          4,
          `Found ${fmtNode(curr)} in ${comparisons} comparison${comparisons === 1 ? '' : 's'}!`,
          'found'
        );
        return { frames, nextRoot: root };
      }

      if (targetKey < curr.value) {
        pushFrame(
          { activeNodeId: curr.id, outcome: 'running' },
          6,
          `${targetKey} < ${fmtNode(curr)} → follow left edge.`,
          'compare'
        );
        curr = curr.left;
      } else {
        pushFrame(
          { activeNodeId: curr.id, outcome: 'running' },
          8,
          `${targetKey} > ${fmtNode(curr)} → follow right edge.`,
          'compare'
        );
        curr = curr.right;
      }
    }

    pushFrame(
      { activeNodeId: null, outcome: 'not_found' },
      9,
      `Reached None. Key ${targetKey} is not in the BST.`,
      'not_found'
    );
    return { frames, nextRoot: root };
  }

  // Traversals
  pushFrame(
    {
      activeNodeId: root?.id ?? null,
      queueValues: root && operation === 'levelorder' ? [root.value] : [],
      outcome: 'running',
    },
    operation === 'levelorder' ? 3 : 1,
    `Starting ${operation.toUpperCase()} traversal on ${countBstNodes(root)} nodes.`,
    'init'
  );

  if (operation === 'preorder') {
    function walkPre(n: RawBstNode | null) {
      if (!n) return;
      visits += 1;
      visitedOrder.push(n.value);
      visitedTracks.push(n.track ?? null);
      visitedNodeIds.push(n.id);
      pushFrame(
        { activeNodeId: n.id, outcome: 'running' },
        4,
        `Visit ${fmtNode(n)} (Preorder N→L→R).`,
        'visit'
      );
      walkPre(n.left);
      walkPre(n.right);
    }
    walkPre(root);
  } else if (operation === 'inorder') {
    function walkIn(n: RawBstNode | null) {
      if (!n) return;
      walkIn(n.left);
      visits += 1;
      visitedOrder.push(n.value);
      visitedTracks.push(n.track ?? null);
      visitedNodeIds.push(n.id);
      pushFrame(
        { activeNodeId: n.id, outcome: 'running' },
        5,
        `Visit ${fmtNode(n)} (Inorder L→N→R — sorted ascending).`,
        'visit'
      );
      walkIn(n.right);
    }
    walkIn(root);
  } else if (operation === 'postorder') {
    function walkPost(n: RawBstNode | null) {
      if (!n) return;
      walkPost(n.left);
      walkPost(n.right);
      visits += 1;
      visitedOrder.push(n.value);
      visitedTracks.push(n.track ?? null);
      visitedNodeIds.push(n.id);
      pushFrame(
        { activeNodeId: n.id, outcome: 'running' },
        6,
        `Visit ${fmtNode(n)} (Postorder L→R→N).`,
        'visit'
      );
    }
    walkPost(root);
  } else if (operation === 'levelorder') {
    const queue: RawBstNode[] = root ? [root] : [];
    while (queue.length > 0) {
      const node = queue.shift()!;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
      visits += 1;
      visitedOrder.push(node.value);
      visitedTracks.push(node.track ?? null);
      visitedNodeIds.push(node.id);
      pushFrame(
        {
          activeNodeId: node.id,
          queueValues: queue.map((q) => q.value),
          outcome: 'running',
        },
        6,
        `Pop ${fmtNode(node)} from FIFO queue. Queue: [${queue.map((q) => q.value).join(', ')}].`,
        'visit'
      );
    }
  }

  pushFrame(
    { activeNodeId: null, queueValues: [], outcome: 'done' },
    operation === 'levelorder' ? 9 : 7,
    `${operation.toUpperCase()} complete: [${visitedOrder.join(', ')}].`,
    'done'
  );

  return { frames, nextRoot: root };
}
