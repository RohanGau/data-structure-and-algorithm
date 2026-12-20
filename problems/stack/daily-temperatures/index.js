/** Daily Temperatures: days to wait for a warmer day, 0 if none. Monotonic stack, O(n). */
export function dailyTemperatures(temps) {
  const answer = new Array(temps.length).fill(0);
  const stack = []; // indices with decreasing temperatures
  for (let i = 0; i < temps.length; i++) {
    const t = temps[i];
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      if (temps[top] >= t) break;
      stack.pop();
      answer[top] = i - top;
    }
    stack.push(i);
  }
  return answer;
}
