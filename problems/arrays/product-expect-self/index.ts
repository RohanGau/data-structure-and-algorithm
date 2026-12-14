function productExceptSelf(nums: number[]): number[] {
    // const ans = Array.from({ length: nums.length + 1 }, () => 0);
    // const ans = new Array(nums.length).fill(0);
    // let product = 1;
    // let zeros = 0;
    // // console.log(" ans :", ans);

    // for(const num of nums) {
    //     if(num === 0) {
    //         zeros++;
    //         continue;
    //     }
    //     product *= num;
    // }

    // if(zeros === 1) {
    //     for(let i = 0; i < nums.length; i++) {
    //         ans[i] = nums[i] === 0 ? product : 0;
    //     }
    // } else if(zeros === 0) {
    //     for(let i = 0; i < nums.length; i++) {
    //         ans[i] = Math.floor(product/nums[i]);
    //     }
    // }

    let n = nums.length;
    const ans = new Array(n).fill(1);

    let prefix = 1;
    for(let i = 0; i < n; i++) {
        ans[i] = prefix;
        prefix *=  nums[i];
    }

    let suffix = 1;
    for(let i = n-1; i >= 0; i--) {
        ans[i] *= suffix;
        suffix *= nums[i];
    }

    return ans;
};