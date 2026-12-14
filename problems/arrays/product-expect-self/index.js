/**
 * Product of Array Except Self: return an array where answer[i] is the product of
 * every element of nums except nums[i]. No division, O(n) time.
 *
 * Two passes over one output array (O(1) extra space, the output does not count):
 *   pass 1 (left to right): result[i] = product of everything LEFT of i
 *   pass 2 (right to left): result[i] *= product of everything RIGHT of i
 *
 * See product-except-self-approach.md for the walkthrough and alternatives.
 *
 * @param {number[]} nums
 * @returns {number[]}
 */
export function productExceptSelf(nums) {
  const n = nums.length;
  const result = new Array(n).fill(1);

  // Pass 1: prefix products. prefix = product of nums[0..i-1].
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    result[i] = prefix;
    prefix *= nums[i];
  }

  // Pass 2: fold in suffix products. suffix = product of nums[i+1..n-1].
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    result[i] = result[i] * suffix;
    suffix *= nums[i];
  }

  return result;
}
