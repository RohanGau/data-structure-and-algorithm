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
        let front: ListNode<T> | null = this.head;
        function check(curr: ListNode<T> | null): boolean {
            if(curr === null) return true;
            
            // Recurse all the way to the tail first
            if(!check(curr.next)) return false;
            
            // Compare tail-side node with front-side node as stack unwinds
            if(curr.value !== front?.value) return false;

            front = front!.next;
            return true;
        }
        return check(front);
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
