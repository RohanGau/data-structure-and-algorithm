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

    get size() {
        return this.length;
    }

    isEmpty() {
        return this.length === 0;
    }

    prepend(value) {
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

    append(value) {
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

    insertAt(index, value) {
        // O(n)
        if(index < 0 || index > this.length) return false;

        if(index === 0) {
            this.prepend(value);
            return true;
        }

        const newNode = new ListNode(value);
        let curr = this.head;
        let prev = null;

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

    print() {
        let node = this.head;
        const values = [];
        while(node !== null) {
            values.push(node.value);
            node = node.next;
        }
        console.log(values.join('-->'));
    }

    removeFirst() {
        if(!this.head) return false;
        this.head = this.head.next;
        this.length--;
        if(!this.head) this.tail = null;
        return true;
    }

    removeLast() {
        if(!this.head) return false;
        if(!this.head.next) return this.removeFirst();

        let curr = this.head;
        let prev = null;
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

    removeAt(index) {
        if(index < 0 || index >= this.length) return false;

        if(index === 0) return this.removeFirst();
        if(index === this.length-1) return this.removeLast();

        let curr = this.head;
        for(let i = 0; i < index-1; i++) {
            if(!curr) return false;
            curr = curr.next;
        }
        if(!curr || !curr.next) return false;
        curr.next = curr?.next?.next;
        this.length--;

        return true;
    }

    removeValue(value) {
        if(!this.head) return false;
        if(this.head.value === value) return this.removeFirst();
        if(!this.tail || this.tail.value === value) return this.removeLast();

        let prev = null;
        let curr = this.head.next;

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

    getNodeAt(index) {
        if(index < 0 || index >= this.size) return null;
        let curr = this.head;
        for(let i = 0; i < index; i++) {
            if(!curr) return null;
            curr = curr?.next;
        }
        return curr;
    }

    get(index) {
        const node = this.getNodeAt(index);
        return node ? node.value : null;
    }

    indexOf(value) {
        let index = 0;
        if(!this.head) return 'EMPTY LIST';
        let curr = this.head;
        while(curr !== null && curr.value !== value) {
            curr = curr.next;
            index++;
        }
        return index > this.size ? 'NOT FOUND' : index;
    }

    // reverse the list in place O(n)
    reverse() {
        if(!this.head || !this.tail) return;
        if(this.head === this.tail) return;
        if(this.size === 2) {
            let value = this.head.value;
            this.head.value = this.tail.value;
            this.tail.value = value;
        } else {
            let curr = this.head;
            this.tail = this.head;
            let prev = null;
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
    toArray() {
        let array = [];
        let curr = this.head;
        while(curr !== null) {
            array.push(curr.value);
            curr = curr.next;
        }
        return array;
    }

    // wipe the list O(1)
    clear() {
        this.head = null;
        this.tail = null;
        this.length = 0;
    }
}

const value = 35;
const index = 4;
const list = new LinkedList();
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
