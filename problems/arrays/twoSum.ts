/** Two Sum: return indices of the two numbers that add up to target. */
export function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    if (num === undefined) continue;
    const matchIndex = seen.get(target - num);
    if (matchIndex !== undefined) {
      return [matchIndex, i];
    }
    seen.set(num, i);
  }
  return [];
}

const result = twoSum([3, 4, 5], 5);

console.log('hello world', result);
