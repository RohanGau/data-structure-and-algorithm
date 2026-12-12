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

    reverseKNode(k) {
        if(!this.head || k <= 1) return;
        let i = 1;
        let newNode = null;
        let curr = this.head;
        let head = this.head;
        let prevGroupTail = null;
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

        function reverse(node = null) {
            if(node === null || node.next === null) return node;
            const newNode = reverse(node.next);
            node.next.next = node;
            node.next = null;
            return newNode;
        }

        if(newNode !== null) {
            this.head = newNode;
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
// console.log("before reverse :");
// list.print();
list.reverseKNode(2);
// console.log("after reverse :");
list.print();
