import { describe, expect, it } from 'vitest';
import {
  BST_MAX_NODES,
  buildBstFromValues,
  countBstNodes,
  generateBstFrames,
  getBstHeight,
  PSDA_W14_VALUES,
} from '../bst';

describe('Binary Search Tree & Traversals (PSDA W14)', () => {
  const slideTree = buildBstFromValues(PSDA_W14_VALUES);

  it('builds the PSDA W14 slide tree with height 3 and 9 nodes', () => {
    expect(countBstNodes(slideTree)).toBe(9);
    expect(getBstHeight(slideTree)).toBe(3);
  });

  it('produces exact Inorder (sorted) and Level-order sequences matching PSDA W14', () => {
    const inorder = generateBstFrames(slideTree, 'inorder').frames;
    expect(inorder[inorder.length - 1].state.visitedOrder).toEqual([
      1, 3, 4, 6, 7, 8, 10, 13, 14,
    ]);

    const level = generateBstFrames(slideTree, 'levelorder').frames;
    expect(level[level.length - 1].state.visitedOrder).toEqual([
      8, 3, 10, 1, 6, 14, 4, 7, 13,
    ]);

    const preorder = generateBstFrames(slideTree, 'preorder').frames;
    expect(preorder[preorder.length - 1].state.visitedOrder).toEqual([
      8, 3, 1, 6, 4, 7, 10, 14, 13,
    ]);

    const postorder = generateBstFrames(slideTree, 'postorder').frames;
    expect(postorder[postorder.length - 1].state.visitedOrder).toEqual([
      1, 4, 7, 6, 3, 13, 14, 10, 8,
    ]);
  });

  it('ignores duplicate keys on insert and enforces the 15-node limit', () => {
    const dup = generateBstFrames(slideTree, 'insert', 6);
    expect(dup.frames[dup.frames.length - 1].state.outcome).toBe('duplicate');
    expect(countBstNodes(dup.nextRoot)).toBe(9);

    const fullTree = buildBstFromValues([
      50, 25, 75, 12, 37, 62, 87, 6, 18, 31, 43, 56, 68, 81, 93,
    ]);
    expect(countBstNodes(fullTree)).toBe(BST_MAX_NODES);
    const over = generateBstFrames(fullTree, 'insert', 99);
    expect(over.frames[over.frames.length - 1].state.outcome).toBe('limit_reached');
  });

  it('handles search found and not_found paths', () => {
    const found = generateBstFrames(slideTree, 'search', 7);
    expect(found.frames[found.frames.length - 1].state.outcome).toBe('found');

    const missing = generateBstFrames(slideTree, 'search', 5);
    expect(missing.frames[missing.frames.length - 1].state.outcome).toBe('not_found');
  });
});
