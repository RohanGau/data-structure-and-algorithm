import { describe, it, expect } from 'vitest';
import { TreeNode, maxDepth } from './index.ts';

describe('maxDepth', () => {
  it('is 0 for an empty tree', () => expect(maxDepth(null)).toBe(0));
  it('is 1 for a single node', () => expect(maxDepth(new TreeNode(1))).toBe(1));
  it('handles a balanced tree', () => {
    const root = new TreeNode(
      3,
      new TreeNode(9),
      new TreeNode(20, new TreeNode(15), new TreeNode(7))
    );
    expect(maxDepth(root)).toBe(3);
  });
  it('handles a left-skewed tree', () => {
    const root = new TreeNode(1, new TreeNode(2, new TreeNode(3, new TreeNode(4))));
    expect(maxDepth(root)).toBe(4);
  });
  it('handles a right-skewed tree', () => {
    const root = new TreeNode(1, null, new TreeNode(2, null, new TreeNode(3)));
    expect(maxDepth(root)).toBe(3);
  });
});
