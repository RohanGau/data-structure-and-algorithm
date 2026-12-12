export class ListNode<T> {
    value: T;
    next: ListNode<T> | null = null

    constructor(value: T) {
        this.value = value
    }
}

export class LinkedList<T> {
    head: ListNode<T> | null = null;

    constructor() {}

    append(value: T): void {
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

    print(): void {
        const list: T[] = [];
        let curr = this.head;
        while(curr !== null) {
            list.push(curr.value);
            curr = curr.next;
        }

        console.log(list.join("-->"));
    }

    isPalindrome(): boolean {
        const values: T[] = [];
        let curr: ListNode<T> | null = this.head;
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

const list = new LinkedList<number>();
list.append(10);
list.append(20);
list.append(30);
list.append(20);
list.append(10);
list.print();
console.log("is Palindrome :", list.isPalindrome());
