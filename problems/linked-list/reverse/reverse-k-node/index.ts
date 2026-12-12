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

    reverseKNode(k: number) {
        if(!this.head || k <= 1) return;
        let i = 1; 
        let newNode: ListNode<T> | null = null;
        let curr: ListNode<T> | null = this.head;
        let head: ListNode<T> | null = this.head;
        let prevGroupTail: ListNode<T> | null = null;
        while(curr !== null) {
            if(i === k) {
                const next = curr.next;
                curr.next = null;
                const node = reverse(head);
                if(prevGroupTail === null) {
                    newNode = node;
                } else {
                    prevGroupTail.next = node;
                }
                head.next = next;
                prevGroupTail = head;
                i = 1;
                head = next;
                curr = next;

            } else {
                i++;
                curr = curr.next;
            }
        }
        
        function reverse(node: ListNode<T> | null = null): ListNode<T> | null {
            if(node === null || node.next === null) return node;
            const newNode = reverse(node.next);
            node.next.next = node;
            node.next = null
            return newNode;
        }

        if(newNode !== null) {
            this.head = newNode;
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
// console.log("before reverse :");
// list.print();
list.reverseKNode(2);
// console.log("after reverse :");
list.print();