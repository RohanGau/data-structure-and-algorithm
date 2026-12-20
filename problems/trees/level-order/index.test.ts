import { describe, it, expect } from 'vitest';
import { TreeNode, levelOrder } from './index.ts';

describe('levelOrder', () => {
  it('returns [] for an empty tree', () => expect(levelOrder(null)).toEqual([]));
  it('returns one level for a single node', () => {
    expect(levelOrder(new TreeNode(1))).toEqual([[1]]);
  });
  it('groups a balanced tree by level', () => {
    const root = new TreeNode(
      3,
      new TreeNode(9),
      new TreeNode(20, new TreeNode(15), new TreeNode(7))
    );
    expect(levelOrder(root)).toEqual([[3], [9, 20], [15, 7]]);
  });
  it('handles a skewed tree', () => {
    const root = new TreeNode(1, null, new TreeNode(2, null, new TreeNode(3)));
    expect(levelOrder(root)).toEqual([[1], [2], [3]]);
  });
  it('keeps left before right when a child is missing', () => {
    const root = new TreeNode(1, new TreeNode(2, null, new TreeNode(4)), new TreeNode(3));
    expect(levelOrder(root)).toEqual([[1], [2, 3], [4]]);
  });
});
