import { describe, expect, it } from 'vitest';
import { generateQuickSortFrames } from '../quickSort';

describe('Quick Sort (Lomuto Partition)', () => {
  const slideData = [7, 2, 1, 8, 6, 3, 5, 4];

  it('sorts the PSDA W10 slide dataset correctly with Last Element Pivot', () => {
    const frames = generateQuickSortFrames(slideData, 'last');
    const last = frames[frames.length - 1];
    expect(last.state.values).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(last.phase).toBe('done');
    expect(last.state.sortedIndices).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it('is 100% deterministic with Random Pivot given the same seed', () => {
    const run1 = generateQuickSortFrames(slideData, 'random', 42);
    const run2 = generateQuickSortFrames(slideData, 'random', 42);
    expect(run1).toEqual(run2);
    expect(run1[run1.length - 1].state.values).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('handles duplicate values and reversed arrays', () => {
    const frames = generateQuickSortFrames([5, 3, 5, 1, 3, 2], 'last');
    expect(frames[frames.length - 1].state.values).toEqual([1, 2, 3, 3, 5, 5]);

    const rev = generateQuickSortFrames([90, 80, 70, 60, 50, 40], 'random', 7);
    expect(rev[rev.length - 1].state.values).toEqual([40, 50, 60, 70, 80, 90]);
  });
});
