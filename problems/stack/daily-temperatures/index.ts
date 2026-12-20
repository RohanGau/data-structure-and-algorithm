/** Daily Temperatures: days to wait for a warmer day, 0 if none. Monotonic stack, O(n). */
export function dailyTemperatures(temps: number[]): number[] {
  const answer: number[] = new Array<number>(temps.length).fill(0);
  const stack: number[] = []; // indices with decreasing temperatures
  for (let i = 0; i < temps.length; i++) {
    const t = temps[i] as number;
    while (stack.length > 0) {
      const top = stack[stack.length - 1] as number;
      if ((temps[top] as number) >= t) break;
      stack.pop();
      answer[top] = i - top;
    }
    stack.push(i);
  }
  return answer;
}
