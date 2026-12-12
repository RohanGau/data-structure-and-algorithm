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
    constructor() {}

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

    reverseInBetween(left: number, right: number) {
        if(this.head === null) return;
        if(this.head.next === null) return;
        if(left < 1 || right > this.length || left >= right) return;
        
        let leftPreviousNode: ListNode<T> | null = null;
        let rightNextNode: ListNode<T> | null = null;

        let leftNode: ListNode<T> | null = null
        let curr: ListNode<T> | null = this.head;
        let i  = 1;
        let prev: ListNode<T> | null = null;
        while(curr !== null) {
            if(left === i) {
                leftPreviousNode = prev;
                leftNode = curr;
            }

            if(right === i) {
                rightNextNode = curr.next;
                curr.next = null;
                break;
            }
            i++;
            prev = curr;
            curr = curr.next;
        }

        prev = null;
        let tail: ListNode<T> | null = leftNode;
        curr = leftNode;
        while(curr !== null) {
            const next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }

        if(tail !== null) {
            tail.next = rightNextNode;
            if(rightNextNode === null) {
                this.tail = tail;
            }
        }

        if(leftPreviousNode !== null) {
           leftPreviousNode.next = prev; 
        } else {
            this.head = prev;
        }
    }
}

const list = new LinkedList<number>();
list.append(10);
list.append(20);
list.append(30);
list.append(40);
list.append(50);
list.append(60);
list.append(70);
console.log("before reverse :");
list.print();
list.reverseInBetween(2, 5);
console.log("after reverse :");
list.print();