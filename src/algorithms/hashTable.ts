import type {
  Frame,
  HashKeyMode,
  HashOperation,
  HashOutcome,
  HashSlot,
  HashTableState,
} from '../types/visualizer';
import type { SpotifyTrack } from '../types/spotify';

export const HASH_TABLE_SIZE = 11;

export function hashKey(key: number, m = HASH_TABLE_SIZE): number {
  return ((key % m) + m) % m;
}

/**
 * Polynomial rolling hash (Horner's rule) — exact match to PSDA W12 p.13:
 * def poly_hash(s, b=31, m=101):
 *     h = 0
 *     for ch in s: h = (h * b + ord(ch)) % m
 *     return h
 */
export function polyHash(s: string, base = 31, m = HASH_TABLE_SIZE): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * base + s.charCodeAt(i)) % m;
  }
  return h;
}

export function computeSlotHash(
  key: number | string,
  keyMode: HashKeyMode,
  m = HASH_TABLE_SIZE
): { hashIndex: number; formula: string } {
  if (keyMode === 'string') {
    const normalized = String(key).trim().toLowerCase();
    const h = polyHash(normalized, 31, m);
    return {
      hashIndex: h,
      formula: `poly_hash("${normalized}", b=31, m=${m}) = ${h}`,
    };
  }
  const num = Number(key);
  const h = hashKey(num, m);
  return {
    hashIndex: h,
    formula: `h(${num}) = ${num} mod ${m} = ${h}`,
  };
}

export function createEmptyHashTable(size = HASH_TABLE_SIZE): HashSlot[] {
  return Array.from({ length: size }, () => ({ status: 'empty', key: null, track: null }));
}

export function cloneSlots(slots: HashSlot[]): HashSlot[] {
  return slots.map((s) => ({ ...s }));
}

export const HASH_CODE_BY_OP: Record<HashOperation, string[]> = {
  insert: [
    'def lp_insert(table, key):        # m = 11, h(k) = k % 11',
    '    h = key % len(table)',
    '    first_del = None',
    '    for step in range(len(table)):',
    '        idx = (h + step) % len(table)',
    '        if table[idx] == key: return -1  # duplicate key',
    '        if table[idx] == "DEL" and first_del is None:',
    '            first_del = idx              # remember tombstone',
    '        elif table[idx] is None:',
    '            pos = first_del if first_del is not None else idx',
    '            table[pos] = key; return pos',
    '    if first_del is not None:',
    '        table[first_del] = key; return first_del',
    '    return -1                            # table is full',
  ],
  search: [
    'def lp_search(table, key):        # m = 11, h(k) = k % 11',
    '    h = key % len(table)',
    '    for step in range(len(table)):',
    '        idx = (h + step) % len(table)',
    '        if table[idx] is None:',
    '            return -1             # empty slot stops probe',
    '        if table[idx] == "DEL":',
    '            continue              # tombstone: keep probing',
    '        if table[idx] == key:',
    '            return idx            # key found',
    '    return -1                     # full cycle, not found',
  ],
  delete: [
    'def lp_delete(table, key):        # leave DEL tombstone',
    '    h = key % len(table)',
    '    for step in range(len(table)):',
    '        idx = (h + step) % len(table)',
    '        if table[idx] is None:',
    '            return False          # empty slot stops probe',
    '        if table[idx] == "DEL":',
    '            continue              # skip existing tombstone',
    '        if table[idx] == key:',
    '            table[idx] = "DEL"    # mark tombstone',
    '            return True',
    '    return False                  # not found',
  ],
};

export const HASH_STRING_CODE_BY_OP: Record<HashOperation, string[]> = {
  insert: [
    'def poly_hash(s, b=31, m=11):     # Horner rule (PSDA W12)',
    '    h = 0',
    '    for ch in s.strip().lower(): h = (h * b + ord(ch)) % m',
    '    return h',
    'def lp_insert(table, title):',
    '    h, first_del = poly_hash(title, 31, len(table)), None',
    '    for step in range(len(table)):',
    '        idx = (h + step) % len(table)',
    '        if table[idx] == title: return -1  # duplicate',
    '        if table[idx] == "DEL" and first_del is None:',
    '            first_del = idx                # remember DEL',
    '        elif table[idx] is None:',
    '            pos = first_del if first_del is not None else idx',
    '            table[pos] = title; return pos',
    '    return -1                              # table full',
  ],
  search: [
    'def poly_hash(s, b=31, m=11):     # Horner rule (PSDA W12)',
    '    h = 0',
    '    for ch in s.strip().lower(): h = (h * b + ord(ch)) % m',
    '    return h',
    'def lp_search(table, title):',
    '    h = poly_hash(title, 31, len(table))',
    '    for step in range(len(table)):',
    '        idx = (h + step) % len(table)',
    '        if table[idx] is None: return -1   # stop at empty',
    '        if table[idx] == "DEL": continue   # pass DEL',
    '        if table[idx] == title: return idx # match!',
    '    return -1',
  ],
  delete: [
    'def poly_hash(s, b=31, m=11):     # Horner rule (PSDA W12)',
    '    h = 0',
    '    for ch in s.strip().lower(): h = (h * b + ord(ch)) % m',
    '    return h',
    'def lp_delete(table, title):',
    '    h = poly_hash(title, 31, len(table))',
    '    for step in range(len(table)):',
    '        idx = (h + step) % len(table)',
    '        if table[idx] is None: return False',
    '        if table[idx] == "DEL": continue',
    '        if table[idx] == title:',
    '            table[idx] = "DEL"; return True',
    '    return False',
  ],
};

function keysEqual(a: number | string | null, b: number | string, mode: HashKeyMode): boolean {
  if (a === null) return false;
  if (mode === 'string') {
    return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  }
  return Number(a) === Number(b);
}

/**
 * Helper to apply an insert silently (for building presets).
 */
export function applyHashInsertSilent(
  slots: HashSlot[],
  key: number | string,
  keyMode: HashKeyMode = 'number',
  track?: SpotifyTrack | null
): HashSlot[] {
  const frames = generateHashOperationFrames(slots, 'insert', key, keyMode, track);
  return cloneSlots(frames[frames.length - 1].state.slots);
}

export function applyHashDeleteSilent(
  slots: HashSlot[],
  key: number | string,
  keyMode: HashKeyMode = 'number'
): HashSlot[] {
  const frames = generateHashOperationFrames(slots, 'delete', key, keyMode);
  return cloneSlots(frames[frames.length - 1].state.slots);
}

export const PSDA_W12_KEYS = [54, 26, 93, 17, 77, 31, 44, 55, 20];

export function buildPresetHashTable(presetId: string): {
  slots: HashSlot[];
  demoOp: HashOperation;
  demoKey: number;
} {
  if (presetId === 'psda-slide') {
    let table = createEmptyHashTable();
    for (const k of PSDA_W12_KEYS.slice(0, 8)) {
      table = applyHashInsertSilent(table, k, 'number');
    }
    return { slots: table, demoOp: 'insert', demoKey: 20 };
  }

  if (presetId === 'collision-cluster') {
    let table = createEmptyHashTable();
    for (const k of [11, 22, 33, 44]) {
      table = applyHashInsertSilent(table, k, 'number');
    }
    return { slots: table, demoOp: 'insert', demoKey: 55 };
  }

  if (presetId === 'tombstone-demo') {
    let table = createEmptyHashTable();
    for (const k of PSDA_W12_KEYS) {
      table = applyHashInsertSilent(table, k, 'number');
    }
    table = applyHashDeleteSilent(table, 44, 'number');
    return { slots: table, demoOp: 'search', demoKey: 55 };
  }

  return { slots: createEmptyHashTable(), demoOp: 'insert', demoKey: 54 };
}

export function buildSpotifyHashPreset(
  presetId: string,
  featured: SpotifyTrack[]
): {
  slots: HashSlot[];
  demoOp: HashOperation;
  demoTrack: SpotifyTrack | null;
} {
  const pool = featured.slice(0, 12);
  if (pool.length === 0 || presetId === 'sp-empty') {
    return { slots: createEmptyHashTable(), demoOp: 'insert', demoTrack: pool[0] ?? null };
  }

  if (presetId === 'sp-tombstone') {
    let table = createEmptyHashTable();
    const initial = pool.slice(0, 8);
    for (const t of initial) {
      table = applyHashInsertSilent(table, t.name, 'string', t);
    }
    // Delete a track that sits before another colliding track if possible
    const toDelete = initial[2] ?? initial[0];
    const toSearch = initial[initial.length - 1] ?? initial[0];
    table = applyHashDeleteSilent(table, toDelete.name, 'string');
    return { slots: table, demoOp: 'search', demoTrack: toSearch };
  }

  // Default: sp-hits-collision — insert 7 tracks, demo inserting the 8th (high chance of collision/probe!)
  let table = createEmptyHashTable();
  const baseTracks = pool.slice(0, 7);
  for (const t of baseTracks) {
    table = applyHashInsertSilent(table, t.name, 'string', t);
  }
  return { slots: table, demoOp: 'insert', demoTrack: pool[7] ?? pool[0] };
}

export const HASH_PRESETS: Array<{ id: string; label: string }> = [
  { id: 'psda-slide', label: 'PSDA Slide (Insert 20 Wrap)' },
  { id: 'tombstone-demo', label: 'Tombstone DEL (Search 55)' },
  { id: 'collision-cluster', label: 'Trigger Collision Cluster' },
  { id: 'empty', label: 'Empty Table (m = 11)' },
];

export const SPOTIFY_HASH_PRESETS: Array<{ id: string; label: string }> = [
  { id: 'sp-hits-collision', label: 'Spotify Hits (Probe Demo)' },
  { id: 'sp-tombstone', label: 'Tombstone DEL Search' },
  { id: 'sp-empty', label: 'Empty 11-Slot Table' },
];

export function generateHashOperationFrames(
  initialSlots: HashSlot[],
  operation: HashOperation,
  targetKey: number | string,
  keyMode: HashKeyMode = 'number',
  targetTrack?: SpotifyTrack | null
): Frame<HashTableState>[] {
  const slots = cloneSlots(initialSlots);
  const m = slots.length;
  const { hashIndex: h, formula } = computeSlotHash(targetKey, keyMode, m);
  const frames: Frame<HashTableState>[] = [];

  let comparisons = 0;
  let probes = 0;
  const probeTrail: number[] = [];
  let wrapped = false;

  const isStr = keyMode === 'string';
  const displayKey = isStr ? `"${String(targetKey).trim()}"` : String(targetKey);

  // Line mapping differs slightly between numeric snippet and poly_hash snippet
  const line = (numLine: number, strLine: number) => (isStr ? strLine : numLine);

  const countStats = () => {
    let occupiedCount = 0;
    let tombstoneCount = 0;
    for (const s of slots) {
      if (s.status === 'occupied') occupiedCount++;
      else if (s.status === 'deleted') tombstoneCount++;
    }
    return { occupiedCount, tombstoneCount };
  };

  const pushFrame = (
    opts: {
      currentProbeIndex: number | null;
      collisionIndex: number | null;
      resultIndex: number | null;
      outcome: HashOutcome;
    },
    activeCodeLine: number,
    narration: string,
    phase: Frame<HashTableState>['phase']
  ) => {
    const { occupiedCount, tombstoneCount } = countStats();
    const alpha = (occupiedCount / m).toFixed(2);
    frames.push({
      index: frames.length,
      state: {
        slots: cloneSlots(slots),
        keyMode,
        operation,
        targetKey,
        targetTrack: targetTrack ?? null,
        hashFormula: formula,
        hashIndex: h,
        currentProbeIndex: opts.currentProbeIndex,
        probeTrail: [...probeTrail],
        wrapped,
        collisionIndex: opts.collisionIndex,
        resultIndex: opts.resultIndex,
        outcome: opts.outcome,
        occupiedCount,
        tombstoneCount,
      },
      activeCodeLine,
      narration,
      phase,
      telemetry: {
        comparisons,
        swapsOrProbes: probes,
        swapsOrProbesLabel: 'Probes',
        metricLabel: 'Load Factor α',
        metricValue: `${alpha} (${occupiedCount}/${m})`,
        timeComplexity: 'O(1) avg',
        spaceComplexity: `O(m = ${m})`,
      },
    });
  };

  pushFrame(
    {
      currentProbeIndex: null,
      collisionIndex: null,
      resultIndex: null,
      outcome: 'running',
    },
    line(2, 6),
    `Compute ${formula} for ${operation.toUpperCase()}.`,
    'init'
  );

  if (operation === 'insert') {
    let firstDel: number | null = null;

    for (let step = 0; step < m; step++) {
      const idx = (h + step) % m;
      if (h + step >= m) wrapped = true;
      probes += 1;
      comparisons += 1;
      probeTrail.push(idx);

      const slot = slots[idx];

      if (slot.status === 'occupied' && keysEqual(slot.key, targetKey, keyMode)) {
        pushFrame(
          {
            currentProbeIndex: idx,
            collisionIndex: idx,
            resultIndex: idx,
            outcome: 'duplicate',
          },
          line(6, 9),
          `Slot ${idx} already contains ${displayKey}. Duplicate ignored.`,
          'collision'
        );
        return frames;
      }

      if (slot.status === 'deleted') {
        if (firstDel === null) firstDel = idx;
        pushFrame(
          {
            currentProbeIndex: idx,
            collisionIndex: null,
            resultIndex: null,
            outcome: 'running',
          },
          line(8, 11),
          `Slot ${idx} is DEL tombstone (remember first_del=${firstDel}); keep scanning to ensure no duplicate exists.`,
          'probe'
        );
        continue;
      }

      if (slot.status === 'empty') {
        const targetPos = firstDel !== null ? firstDel : idx;
        slots[targetPos] = {
          status: 'occupied',
          key: isStr ? String(targetKey).trim() : Number(targetKey),
          track: targetTrack ?? null,
        };
        pushFrame(
          {
            currentProbeIndex: targetPos,
            collisionIndex: null,
            resultIndex: targetPos,
            outcome: 'inserted',
          },
          line(11, 14),
          firstDel !== null
            ? `Reached EMPTY at slot ${idx}. No duplicate found → insert ${displayKey} into recycled DEL slot ${targetPos}.`
            : `Slot ${idx} is EMPTY → insert ${displayKey} at slot ${idx}.`,
          'found'
        );
        return frames;
      }

      pushFrame(
        {
          currentProbeIndex: idx,
          collisionIndex: idx,
          resultIndex: null,
          outcome: 'running',
        },
        line(5, 8),
        `Collision at slot ${idx} (holds ${slot.key})${wrapped ? ' [wrapped]' : ''}. Probe slot ${(idx + 1) % m}.`,
        'collision'
      );
    }

    if (firstDel !== null) {
      slots[firstDel] = {
        status: 'occupied',
        key: isStr ? String(targetKey).trim() : Number(targetKey),
        track: targetTrack ?? null,
      };
      pushFrame(
        {
          currentProbeIndex: firstDel,
          collisionIndex: null,
          resultIndex: firstDel,
          outcome: 'inserted',
        },
        line(13, 14),
        `Scanned all ${m} slots with no duplicate. Insert ${displayKey} into tombstone slot ${firstDel}.`,
        'found'
      );
      return frames;
    }

    pushFrame(
      {
        currentProbeIndex: null,
        collisionIndex: null,
        resultIndex: null,
        outcome: 'full',
      },
      line(14, 15),
      `Table is full (${m}/${m} occupied). Cannot insert ${displayKey}.`,
      'not_found'
    );
    return frames;
  }

  if (operation === 'search') {
    for (let step = 0; step < m; step++) {
      const idx = (h + step) % m;
      if (h + step >= m) wrapped = true;
      probes += 1;
      comparisons += 1;
      probeTrail.push(idx);

      const slot = slots[idx];

      if (slot.status === 'empty') {
        pushFrame(
          {
            currentProbeIndex: idx,
            collisionIndex: null,
            resultIndex: null,
            outcome: 'not_found',
          },
          line(6, 9),
          `Slot ${idx} is EMPTY → probe chain ends. ${displayKey} not found (-1).`,
          'not_found'
        );
        return frames;
      }

      if (slot.status === 'deleted') {
        pushFrame(
          {
            currentProbeIndex: idx,
            collisionIndex: null,
            resultIndex: null,
            outcome: 'running',
          },
          line(8, 10),
          `Slot ${idx} is DEL tombstone → keep probing past tombstone to slot ${(idx + 1) % m}.`,
          'probe'
        );
        continue;
      }

      if (keysEqual(slot.key, targetKey, keyMode)) {
        pushFrame(
          {
            currentProbeIndex: idx,
            collisionIndex: null,
            resultIndex: idx,
            outcome: 'found',
          },
          line(10, 11),
          `Found ${displayKey} at slot ${idx} after ${probes} probe${probes === 1 ? '' : 's'}!`,
          'found'
        );
        return frames;
      }

      pushFrame(
        {
          currentProbeIndex: idx,
          collisionIndex: idx,
          resultIndex: null,
          outcome: 'running',
        },
        line(9, 11),
        `Slot ${idx} holds "${slot.key}" != ${displayKey}${wrapped ? ' [wrapped]' : ''}. Probe slot ${(idx + 1) % m}.`,
        'collision'
      );
    }

    pushFrame(
      {
        currentProbeIndex: null,
        collisionIndex: null,
        resultIndex: null,
        outcome: 'not_found',
      },
      line(11, 12),
      `Checked all ${m} slots. ${displayKey} not found (-1).`,
      'not_found'
    );
    return frames;
  }

  // Delete operation (marks DEL tombstone)
  for (let step = 0; step < m; step++) {
    const idx = (h + step) % m;
    if (h + step >= m) wrapped = true;
    probes += 1;
    comparisons += 1;
    probeTrail.push(idx);

    const slot = slots[idx];

    if (slot.status === 'empty') {
      pushFrame(
        {
          currentProbeIndex: idx,
          collisionIndex: null,
          resultIndex: null,
          outcome: 'not_found',
        },
        line(6, 9),
        `Slot ${idx} is EMPTY → ${displayKey} is not in table.`,
        'not_found'
      );
      return frames;
    }

    if (slot.status === 'deleted') {
      pushFrame(
        {
          currentProbeIndex: idx,
          collisionIndex: null,
          resultIndex: null,
          outcome: 'running',
        },
        line(8, 10),
        `Slot ${idx} is DEL tombstone → continue probing to slot ${(idx + 1) % m}.`,
        'probe'
      );
      continue;
    }

    if (keysEqual(slot.key, targetKey, keyMode)) {
      slots[idx] = { status: 'deleted', key: null, track: null };
      pushFrame(
        {
          currentProbeIndex: idx,
          collisionIndex: null,
          resultIndex: idx,
          outcome: 'deleted',
        },
        line(10, 12),
        `Deleted ${displayKey} at slot ${idx} and left a DEL tombstone so probe chains stay intact.`,
        'done'
      );
      return frames;
    }

    pushFrame(
      {
        currentProbeIndex: idx,
        collisionIndex: idx,
        resultIndex: null,
        outcome: 'running',
      },
      line(9, 11),
      `Slot ${idx} holds "${slot.key}" != ${displayKey}. Continue to slot ${(idx + 1) % m}.`,
      'collision'
    );
  }

  pushFrame(
    {
      currentProbeIndex: null,
      collisionIndex: null,
      resultIndex: null,
      outcome: 'not_found',
    },
    line(12, 13),
    `Checked all ${m} slots. ${displayKey} not found.`,
    'not_found'
  );
  return frames;
}
