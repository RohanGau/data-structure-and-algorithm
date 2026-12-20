/** Valid Parentheses: true when every bracket closes in the right order. O(n) time, O(n) space. */
export function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    const open = pairs[ch];
    if (open === undefined) {
      stack.push(ch);
    } else if (stack.pop() !== open) {
      return false;
    }
  }
  return stack.length === 0;
}
