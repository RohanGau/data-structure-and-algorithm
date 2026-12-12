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
        const values = [];
        let curr = this.head;
        while(curr !== null) {
            values.push(curr.value);
            curr = curr.next;
        }
        let left = 0;
        let right = values.length - 1;
        while(left < right) {
            if(values[left] !== values[right]) {
                return false;
            }
            left++;
            right--;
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
