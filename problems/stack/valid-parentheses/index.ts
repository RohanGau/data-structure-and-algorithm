/** Valid Parentheses: true when every bracket closes in the right order. O(n) time, O(n) space. */
export function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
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
