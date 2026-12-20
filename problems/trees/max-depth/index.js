export class TreeNode {
  val;
  left;
  right;

  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

/** Maximum Depth of Binary Tree: number of nodes on the longest root-to-leaf path. O(n). */
export function maxDepth(root) {
  if (root === null) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
