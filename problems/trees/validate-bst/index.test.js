import { describe, it, expect } from 'vitest';
import { TreeNode, isValidBST } from './index.js';

describe('isValidBST', () => {
  it('accepts an empty tree', () => expect(isValidBST(null)).toBe(true));
  it('accepts a single node', () => expect(isValidBST(new TreeNode(1))).toBe(true));
  it('accepts a valid tree', () => {
    expect(isValidBST(new TreeNode(2, new TreeNode(1), new TreeNode(3)))).toBe(true);
  });
  it('rejects a wrong child', () => {
    expect(
      isValidBST(
        new TreeNode(5, new TreeNode(1), new TreeNode(4, new TreeNode(3), new TreeNode(6)))
      )
    ).toBe(false);
  });
  it('rejects a deep node that breaks an ancestor bound', () => {
    const root = new TreeNode(
      5,
      new TreeNode(4),
      new TreeNode(6, new TreeNode(3), new TreeNode(7))
    );
    expect(isValidBST(root)).toBe(false);
  });
  it('rejects duplicates', () => {
    expect(isValidBST(new TreeNode(2, new TreeNode(2), null))).toBe(false);
    expect(isValidBST(new TreeNode(2, null, new TreeNode(2)))).toBe(false);
  });
  it('accepts extreme values', () => {
    expect(
      isValidBST(new TreeNode(Number.MAX_SAFE_INTEGER, new TreeNode(Number.MIN_SAFE_INTEGER)))
    ).toBe(true);
  });
});
