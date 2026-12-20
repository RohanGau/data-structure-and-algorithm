/** Search in Rotated Sorted Array (distinct values): index of target or -1. O(log n). */
export function searchRotated(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const value = nums[mid] as number;
    if (value === target) return mid;
    const first = nums[lo] as number;
    if (first <= value) {
      // left half is sorted
      if (first <= target && target < value) hi = mid - 1;
      else lo = mid + 1;
    } else {
      // right half is sorted
      const last = nums[hi] as number;
      if (value < target && target <= last) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
