export class ListNode {
    constructor(value) {
        this.value = value;
        this.next = null;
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

    recursiveReverse(node = this.head) {
        if(node === null || node.next === null) {
            return node; // stop at last node
        }
        const newHead = this.recursiveReverse(node?.next); // reverse the rest
        node.next.next = node; // flip the link
        node.next = null; // old head ends the list
        return newHead; // same new head all the way up
    }

    tailRecursiveReverse(curr = this.head, prev = null) {
        if(curr === null) {
            return prev;
        }

        const next = curr.next;
        curr.next = prev;
        return this.tailRecursiveReverse(next, curr);
    }

    reverse() {
        this.tail = this.head;
        this.head = this.recursiveReverse(this.head);
    }
}

const list = new LinkedList();
list.append(10);
list.append(20);
list.append(30);
list.append(40);
list.append(50);
list.append(60);
console.log("before reverse :");
list.print();
list.reverse();
console.log("after reverse :");
list.print();
