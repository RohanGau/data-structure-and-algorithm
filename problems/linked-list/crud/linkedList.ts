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

    get size(): number {
        return this.length;
    }

    isEmpty(): boolean {
        return this.length === 0;
    }

    prepend(value: T) {
        // O(1)
        const newNode = new ListNode(value);
        if(!this.tail) {
            this.head = newNode;
            this.tail = newNode;
        } else {
            newNode.next = this.head;
            this.head = newNode;    
        }
        this.length++;
    }

    append(value: T): void {
        // O(n)
        const newNode = new ListNode(value);
        // if(this.head === null) {
        //     this.head = newNode;
        // } else {
        //     let node = this.head;
        //     while(node.next !== null) {
        //         node = node.next;
        //     }
        //     node.next = newNode;
        // }

        // O(1)
        if(!this.head || !this.tail) {
            this.head = newNode;
            this.tail = newNode;
        } else {
            this.tail.next = newNode;
            this.tail = newNode;
        }
        this.length++;
    }

    insertAt(index: number, value: T): boolean {
        // O(n)
        if(index < 0 || index > this.length) return false;

        if(index === 0) {
            this.prepend(value);
            return true;
        }

        const newNode = new ListNode(value);
        let curr: ListNode<T> | null = this.head;
        let prev: ListNode<T> | null = null;

        for(let i = 0; i < index-1; i++) {
            if(!curr) return false;
            prev = curr;
            curr = curr.next;
        }

        if(!prev) return false;
        
        newNode.next = curr;
        prev.next = newNode;

        return true;
    }

    print(): void {
        let node = this.head;
        const values: T[] = []
        while(node !== null) {
            values.push(node.value);
            node = node.next;
        }
        console.log(values.join('-->'));
    }

    removeFirst(): boolean{
        if(!this.head) return false;
        this.head = this.head.next;
        this.length--;
        if(!this.head) this.tail = null;
        return true;
    }

    removeLast(): boolean {
        if(!this.head) return false;
        if(!this.head.next) return this.removeFirst();
    
        let curr: ListNode<T> | null = this.head;
        let prev: ListNode<T> | null = null;
        while(curr !== null && curr.next !== null) {
            prev = curr;
            curr = curr.next;
        }
        if(!prev) return false;
        prev.next = null;
        this.tail = prev;
        this.length--;
        return true;
    }
    
    
    removeAt(index: number): boolean {
        if(index < 0 || index >= this.length) return false;

        if(index === 0) return this.removeFirst();
        if(index === this.length-1) return this.removeLast();

        let curr: ListNode<T> | null = this.head;
        for(let i = 0; i < index-1; i++) {
            if(!curr) return false;
            curr = curr.next;
        }
        if(!curr || !curr.next) return false;
        curr.next = curr?.next?.next;
        this.length--;

        return true;
    }

    removeValue(value: T): boolean {
        if(!this.head) return false;
        if(this.head.value === value) return this.removeFirst();
        if(!this.tail || this.tail.value === value) return this.removeLast();

        let prev: ListNode<T> | null = null;
        let curr: ListNode<T> | null = this.head.next;
        
        while(curr !== null) {
            if(curr.value === value) {
                prev = curr.next;
                if(curr === this.tail) {
                    this.tail = prev;
                }
                this.length--;
                return true;
            }
            prev = curr;
            curr = curr.next;
        }
        return true;
    }

    private getNodeAt(index: number): ListNode<T> | null {
        if(index < 0 || index >= this.size) return null;
        let curr: ListNode<T> | null = this.head;
        for(let i = 0; i < index; i++) {
            if(!curr) return null;
            curr = curr?.next;
        }
        return curr;
    }

    get(index: number): T | null {
        const node = this.getNodeAt(index);
        return node ? node.value : null;
    }

    indexOf(value: T): number | string {
        let index = 0;
        if(!this.head) return 'EMPTY LIST'; 
        let curr: ListNode<T> | null = this.head;
        while(curr !== null && curr.value !== value) {
            curr = curr.next;
            index++;
        }
        return index > this.size ? 'NOT FOUND': index;
    }

    // reverse the list in place O(n)
    reverse(): void {
        if(!this.head || !this.tail) return;
        if(this.head === this.tail) return;
        if(this.size === 2) {
            let value = this.head.value;
            this.head.value = this.tail.value;
            this.tail.value = value;
        } else {
            let curr: ListNode<T> | null = this.head;
            this.tail = this.head;
            let prev: ListNode<T> | null = null;
            while(curr !== null) {
                const next = curr.next;
                curr.next = prev;
                prev = curr;
                curr = next;
            }
            this.head = prev; 
        }
    }

    // convert list to standard array - O(n)
    toArray(): T[] {
        let array: T[] = [];
        let curr: ListNode<T> | null = this.head;
        while(curr !== null) {
            array.push(curr.value);
            curr = curr.next;
        }
        return array;
    }


    // wipe the list O(1)
    clear(): void {
        this.head = null;
        this.tail = null;
        this.length = 0;
    }
}

const value = 35;
const index = 4;
const list = new LinkedList<number>();
list.append(10);
list.append(20);
list.append(30);
list.append(40);
list.append(50);
list.prepend(5);
list.append(60);
list.insertAt(index, 35);
// console.log("remove at index :", list.removeAt(3));
// console.log("index of  :", list.indexOf(50));
// console.log(`index of ${value} :`, list.indexOf(value));
// console.log(`node of ${index} :`, list.get(index));
// console.log("pop :", list.removeLast());
// console.log("pop :", list.removeLast());
// list.removeLast();
console.log("before reverse :");
list.print();
list.reverse();
console.log("after reverse :");
list.print();
// console.log("converted into the array :", list.toArray());
// console.log(" Is List Empty :", list.isEmpty());
// console.log(" List Size :", list.size);