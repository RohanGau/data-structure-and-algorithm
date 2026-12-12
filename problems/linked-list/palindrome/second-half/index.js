export class ListNode {
    constructor(value) {
        this.value = value;
        this.next = null;
    }
}

export class LinkedList {
    head = null;

    constructor() {}

    append(value) {
        const newNode = new ListNode(value);
        if(this.head === null) {
            this.head = newNode;
            return;
        }

        let curr = this.head;
        while(curr.next !== null) {
            curr = curr.next;
        }
        curr.next = newNode;
    }

    print() {
        const list = [];
        let curr = this.head;
        while(curr !== null) {
            list.push(curr.value);
            curr = curr.next;
        }

        console.log(list.join("-->"));
    }

    isPalindrome() {
        if(this.head === null) return false;
        // find out the mid variable using slow and fast
        let slow = this.head;
        let fast = this.head;
        while(fast !== null && fast.next !== null) {
            slow = slow?.next;
            fast = fast.next.next;
        }

        // reverse it from the mid one
        let prev = null;
        let curr = slow;
        while(curr !== null) {
            const next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }

        // compare the left and right node
        let left = this.head;
        let right = prev;
        while(right !== null && left !== null) {
            if(right.value !== left.value) {
                return false;
            }
            left = left.next;
            right = right.next;
        }

        return true;
    }
}

const list = new LinkedList();
list.append(10);
list.append(20);
list.append(30);
list.append(20);
list.append(10);
list.print();
console.log("is Palindrome :", list.isPalindrome());
