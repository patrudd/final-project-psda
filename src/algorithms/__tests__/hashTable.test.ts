import { describe, expect, it } from 'vitest';
import {
  applyHashDeleteSilent,
  applyHashInsertSilent,
  createEmptyHashTable,
  generateHashOperationFrames,
  PSDA_W12_KEYS,
} from '../hashTable';

describe('Hash Table Linear Probing (PSDA W12, m = 11)', () => {
  it('reproduces the exact PSDA W12 slide table and wrap-around for key 20', () => {
    let table = createEmptyHashTable();
    for (const k of PSDA_W12_KEYS) {
      table = applyHashInsertSilent(table, k);
    }

    const keys = table.map((s) => (s.status === 'occupied' ? s.key : null));
    expect(keys).toEqual([77, 44, 55, 20, 26, 93, 17, null, null, 31, 54]);

    const search20 = generateHashOperationFrames(table, 'search', 20);
    const last20 = search20[search20.length - 1];
    expect(last20.state.outcome).toBe('found');
    expect(last20.state.resultIndex).toBe(3);
    expect(last20.state.wrapped).toBe(true);

    const search99 = generateHashOperationFrames(table, 'search', 99);
    expect(search99[search99.length - 1].state.outcome).toBe('not_found');
  });

  it('searches past DEL tombstones and stops at true EMPTY slots', () => {
    let table = createEmptyHashTable();
    for (const k of PSDA_W12_KEYS) {
      table = applyHashInsertSilent(table, k);
    }
    table = applyHashDeleteSilent(table, 44);
    expect(table[1].status).toBe('deleted');

    // 55 hashes to 0 -> probes 0 (77) -> 1 (DEL, keep going) -> 2 (55, found!)
    const search55 = generateHashOperationFrames(table, 'search', 55);
    const last = search55[search55.length - 1];
    expect(last.state.outcome).toBe('found');
    expect(last.state.resultIndex).toBe(2);
    expect(last.state.probeTrail).toEqual([0, 1, 2]);
  });

  it('prevents duplicate inserts even when an earlier DEL tombstone exists', () => {
    let table = createEmptyHashTable();
    for (const k of [77, 44, 55]) {
      table = applyHashInsertSilent(table, k);
    }
    table = applyHashDeleteSilent(table, 44); // slot 1 becomes DEL, slot 2 has 55

    const dupFrames = generateHashOperationFrames(table, 'insert', 55);
    const last = dupFrames[dupFrames.length - 1];
    expect(last.state.outcome).toBe('duplicate');
    // Slot 1 must still be DEL (55 was NOT duplicated into slot 1)
    expect(last.state.slots[1].status).toBe('deleted');
    expect(last.state.slots[2].key).toBe(55);
  });

  it('terminates safely with outcome="full" when all 11 slots are occupied', () => {
    let table = createEmptyHashTable();
    for (let k = 1; k <= 11; k++) {
      table = applyHashInsertSilent(table, k);
    }
    const fullFrames = generateHashOperationFrames(table, 'insert', 99);
    const last = fullFrames[fullFrames.length - 1];
    expect(last.state.outcome).toBe('full');
    expect(last.state.probeTrail.length).toBe(11);
  });
});
