export class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

/** Reverse a singly linked list and return the new head. */
export function reverseList(head) {
  // TODO: implement
  return head;
}

export const fromArray = (arr) => arr.reduceRight((next, v) => new ListNode(v, next), null);
export const toArray = (head) => {
  const out = [];
  for (let n = head; n; n = n.next) out.push(n.val);
  return out;
};
