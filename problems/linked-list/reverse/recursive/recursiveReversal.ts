export class ListNode<T> {
    readonly value: T;
    next: ListNode<T> | null = null;

    constructor(value: T) {
        this.value = value;
    }
}

export class LinkedList<T> {
    head: ListNode<T> | null = null;
    tail: ListNode<T> | null = null;
    length: number = 0;
    constructor() {

    }

    append(value: T): void {
        const newNode = new ListNode(value);
        if(!this.head || !this.tail) {
            this.head = newNode;
            this.tail = newNode;
        } else {
            this.tail.next = newNode;
            this.tail = newNode;
        }
        this.length++;
    }

    print(): void {
        if(!this.head) return;
        let list: T[] = [];

        let curr: ListNode<T> | null = this.head;
        while(curr !== null) {
            list.push(curr.value);
            curr = curr?.next;
        }

        console.log(list.join('-->'));
    }

    recursiveReverse(node: ListNode<T> | null = this.head): ListNode<T> | null {
        if(node === null || node.next === null) {
            return node; // stop at last node
        };
        const newHead = this.recursiveReverse(node?.next); // reverse the rest
        node.next.next = node; // flip the link 
        node.next = null; // old head ends the list
        return newHead; // same new head all the way up
    }

    tailRecursiveReverse(
        curr: ListNode<T> | null = this.head,
        prev: ListNode<T> | null = null
    ): ListNode<T> | null {
        if(curr === null) {
            return prev;
        }

        const next = curr.next;
        curr.next = prev;
        return this.tailRecursiveReverse(next, curr);
    }

    reverse() {
        this.tail = this.head
        // this.head = this.recursiveReverse(this.head);
        this.head = this.tailRecursiveReverse(this.head);
    }
}

const list = new LinkedList<number>();
list.append(10);
list.append(20);
list.append(30);
list.append(40);
list.append(50);
list.append(60);
console.log("before reverse :");
list.print();
// list.reverse();
list.reverse();
console.log("after reverse :");
list.print();