export class ListNode<T> {
  value: T;
  next: ListNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class LinkedList<T> {
  head: ListNode<T> | null = null;

  constructor() {}

  append(value: T): void {
    const newNode = new ListNode(value);
    if (this.head === null) {
      this.head = newNode;
      return;
    }

    let curr = this.head;
    while (curr.next !== null) {
      curr = curr.next;
    }
    curr.next = newNode;
  }

  print(): void {
    const list: T[] = [];
    let curr = this.head;
    while (curr !== null) {
      list.push(curr.value);
      curr = curr.next;
    }

    console.log(list.join('-->'));
  }

  isPalindrome(): boolean {
    if (this.head === null) return true;
    // find out he mid variable using slow and fast
    let slow: ListNode<T> | null = this.head;
    let fast: ListNode<T> | null = this.head;
    while (slow !== null && fast !== null && fast.next !== null) {
      slow = slow.next;
      fast = fast.next.next;
    }
    // console.log("slow :", slow);

    // reverse it from the mid one
    let prev: ListNode<T> | null = null;
    let curr: ListNode<T> | null = slow;
    while (curr !== null) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
    }
    // console.log("prev :", prev);

    // compare the left and right node
    let result = true;
    let left: ListNode<T> | null = this.head;
    let right: ListNode<T> | null = prev;
    while (right !== null && left !== null) {
      if (right.value !== left.value) {
        result = false;
        break;
      }
      left = left.next;
      right = right.next;
    }

    // restore the second half so the list is unchanged
    curr = prev;
    prev = null;
    while (curr !== null) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
    }

    return result;
  }
}

const list = new LinkedList<number>();
list.append(10);
list.append(20);
list.append(30);
list.append(20);
list.append(10);
list.print();
console.log('is Palindrome :', list.isPalindrome());
