/**
 * Two Sum: return indices of the two numbers that add up to target.
 * @param {number[]} nums
 * @param {number} target
 * @returns {number[]}
 */
export function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    const matchIndex = seen.get(target - num);
    if (matchIndex !== undefined) {
      return [matchIndex, i];
    }
    seen.set(num, i);
  }
  return [];
}

console.log('hello world');
