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
        // TODO: implement recursive palindrome check using a front pointer
        let front = this.head;
        const check = (curr) => {
            if (curr === null) return true;
            if (!check(curr.next)) return false;
            if (front.value !== curr.value) return false;
            front = front.next;
            return true;
        };
        return check(this.head);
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
