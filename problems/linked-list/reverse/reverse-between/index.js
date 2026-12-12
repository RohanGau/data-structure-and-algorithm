export class ListNode {
    value;
    next = null;

    constructor(value) {
        this.value = value;
    }
}

export class LinkedList {
    head = null;
    tail = null;
    length = 0;
    constructor() {}

    append(value) {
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

    print() {
        if(!this.head) return;
        let list = [];

        let curr = this.head;
        while(curr !== null) {
            list.push(curr.value);
            curr = curr?.next;
        }

        console.log(list.join('-->'));
    }

    reverseInBetween(left, right) {
        if(this.head === null) return;
        if(this.head.next === null) return;
        if(left < 1 || right > this.length || left >= right) return;

        let leftPreviousNode = null;
        let rightNextNode = null;

        let leftNode = null;
        let curr = this.head;
        let i = 1;
        let prev = null;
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
        let tail = leftNode;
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

const list = new LinkedList();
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
