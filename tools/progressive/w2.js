/* World 2 · temp (levels 11-20): making a node -- why a pointer named temp,
   malloc(sizeof(node)), the NULL check, filling it, linking it in front in
   the right order, a struct record, then taking nodes back out with free.
   Built by tools/build-progressive.js. */
'use strict';

/* Ways to write the malloc line that are just as right. */
const mallocHas = (type, ptr) => ({
  kind: 'has', text: 'temp = malloc(sizeof(' + type + '));',
  alts: ['temp = (' + ptr + ')malloc(sizeof(' + type + '));', 'temp = (' + type + '*)malloc(sizeof(' + type + '));',
         'temp = malloc(sizeof(*temp));']
});
const SIZEOF_PTR = { text: 'sizeof(LinkedList)', say: '`LinkedList` is `node*`, a POINTER: 8 bytes, room for an address only. The node itself (an int and a pointer) is `sizeof(node)`.' };
const ORDER_SLIP = { text: '*head = temp; temp->next = *head;', say: 'Wrong order, and the list is lost: after `*head = temp;`, `*head` IS temp, so `temp->next = *head;` points the node at itself. Link first (`temp->next = *head;`), then move head.' };

const INSERT_MAIN = String.raw`int main(void) {
    LinkedList head;
    int count, i, value;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%d", &value);
        insertFirst(&head, value);
    }
    displayList(head);
    freeList(&head);
    return 0;
}`;

module.exports = [
{
  n: 11, title: 'Why temp?', theme: 'nums',
  notes: `Until now every node was a variable in main. A list grows while the program runs, so
its nodes come from malloc: memory that has no variable name, only an address.

Something has to hold that address from the moment malloc gives it until the node is
linked in. In the teacher's code that pointer is always called temp. This level: make
one node from start to finish.`,
  write: [{ sig: 'LinkedList makeNode(int data)', body: String.raw`    /*Step 1: Declare temp, a LinkedList. It will hold the new node's address.*/

    /*Step 2: malloc(n) finds n free bytes and gives back their address. Ask for room for one
              node, sizeof(node) bytes, and keep the address in temp.*/

    /*Step 3: Fill the node through temp: its data is the data parameter.*/

    /*Step 4: Nothing comes after it yet: its next is NULL.*/

    /*Step 5: Give the node back to the caller. SESE: one return, at the end.*/
` }],
  main: String.raw`int main(void) {
    LinkedList a;
    LinkedList b;
    int x, y;

    scanf("%d %d", &x, &y);
    a = makeNode(x);
    b = makeNode(y);
    a->next = b;
    printf("a holds %d, then %d\n", a->data, a->next->data);
    printf("after b: %s\n", (b->next == NULL) ? "NULL" : "something");
    free(a);
    free(b);
    return 0;
}`,
  tasks: [
    { title: 'Declare temp', at: 'Step 1:', code: 'LinkedList temp;',
      instruction: 'Under Step 1, declare `temp` as a `LinkedList`.',
      why: 'malloc gives an address, and an address needs a pointer to live in. `temp` holds the new node until it is handed over or linked in.',
      pass: 'Good: `temp` is ready to hold a node\'s address. Still incomplete: there is no node yet.',
      mistakes: [{ text: 'node temp;', say: '`node temp;` is a node INSIDE this function, and it disappears when the function ends. The node must outlive the function, so it comes from malloc, and `temp` is a pointer to it: `LinkedList temp;`' }],
      hints: ['A LinkedList holds one node\'s address.', 'LinkedList temp;', null] },
    { title: 'Get room for a node', at: 'Step 2:', code: 'temp = malloc(sizeof(node));',
      checks: [mallocHas('node', 'LinkedList')],
      instruction: 'Under Step 2, `malloc` room for one node and store the address in `temp`.',
      why: '`sizeof(node)` is the size of one node in bytes. malloc\'s memory stays until it is freed, so the node outlives this function.',
      pass: 'A node exists now, but it is full of garbage. Still incomplete: fill it.',
      mistakes: [SIZEOF_PTR],
      hints: ['malloc(how many bytes), and the size of a node is sizeof(node).', 'temp = malloc(sizeof(node));', null] },
    { title: 'Store the data', at: 'Step 3:', code: 'temp->data = data;',
      instruction: 'Under Step 3, store `data` in the node through `temp`.',
      why: '`temp` is a pointer, so the arrow reaches into the node it points at.',
      pass: 'The number is in. Still incomplete: next is garbage.',
      hints: ['temp, the arrow, the field.', 'temp->data = data;', null] },
    { title: 'No next yet', at: 'Step 4:', code: 'temp->next = NULL;',
      instruction: 'Under Step 4, set the node\'s `next` to `NULL`.',
      why: 'malloc\'s memory is not cleared. A garbage next looks like an address, and following it crashes. `NULL` says "nothing after me".',
      pass: 'A clean node. Still incomplete: the caller never gets it.',
      hints: ['next gets NULL.', 'temp->next = NULL;', null] },
    { title: 'Hand it back', at: 'Step 5:', code: 'return temp;',
      instruction: 'Under Step 5, return `temp`.',
      why: '`temp` is only this function\'s variable, but the node it points at lives on. Returning the address gives main the node.',
      pass: 'A whole node, made from nothing. That is the first half of every insert.',
      hints: ['Return the pointer.', 'return temp;', null] }
  ],
  tests: [{ stdin: '7 9\n' }, { stdin: '-1 1\n' }, { stdin: '30 4\n' }]
},
{
  n: 12, title: 'malloc(sizeof(node))', theme: 'nums',
  notes: `malloc(n) takes a number of BYTES. Ask for the wrong number and you get a box too
small for the node, and writing into it tramples memory you do not own.

sizeof(node) is the struct: an int and a pointer, 16 bytes on a 64-bit machine.
sizeof(LinkedList) is only a pointer: 8 bytes. They look alike; only one fits a node.`,
  write: [{ sig: 'LinkedList makeNode(int data)', body: String.raw`    LinkedList temp;

    /*Step 1: Get room for ONE NODE (not one pointer) and keep its address in temp.*/

    /*Step 2: Store data in the new node.*/

    /*Step 3: Set its next to NULL.*/

    return temp;
` }],
  main: String.raw`int main(void) {
    LinkedList first;
    LinkedList second;
    int x, y;

    scanf("%d %d", &x, &y);
    first = makeNode(x);
    second = makeNode(y);
    first->next = second;
    printf("%d -> %d -> %s\n", first->data, first->next->data, (second->next == NULL) ? "NULL" : "?");
    free(second);
    free(first);
    return 0;
}`,
  tasks: [
    { title: 'Room for a node', at: 'Step 1:', code: 'temp = malloc(sizeof(node));',
      checks: [mallocHas('node', 'LinkedList')],
      instruction: 'Under Step 1, `malloc` room for one node into `temp`.',
      why: 'The size you ask for must be the size of what you store. A node is `sizeof(node)` bytes.',
      pass: 'Right size. Still incomplete: the node is empty.',
      mistakes: [
        SIZEOF_PTR,
        { text: 'sizeof(temp)', say: '`temp` is a pointer, so `sizeof(temp)` is the size of an address, not of a node. Ask for `sizeof(node)`.' },
        { text: 'sizeof(node*)', say: '`node*` is a pointer type: 8 bytes. The node itself is `sizeof(node)`.' }
      ],
      hints: ['The size of the struct, not of a pointer.', 'temp = malloc(sizeof(node));', null] },
    { title: 'Store the data', at: 'Step 2:', code: 'temp->data = data;',
      instruction: 'Under Step 2, store `data` in the node.',
      why: 'A fresh node holds whatever bytes were there before.',
      pass: 'Still incomplete: next.',
      hints: ['temp->data', 'temp->data = data;', null] },
    { title: 'next is NULL', at: 'Step 3:', code: 'temp->next = NULL;',
      instruction: 'Under Step 3, set `next` to `NULL`.',
      why: 'main checks `second->next` and expects `NULL` for the last node.',
      pass: 'The right box, filled. Next level: what if malloc has no box to give?',
      hints: ['temp->next', 'temp->next = NULL;', null] }
  ],
  tests: [{ stdin: '7 9\n' }, { stdin: '12 -12\n' }, { stdin: '1 2\n' }]
},
{
  n: 13, title: 'if(temp != NULL){', theme: 'nums',
  notes: `malloc gives back NULL when there is no memory left. temp->data on a NULL temp
crashes the program.

So every insert in the exam wraps its work in if(temp != NULL){ ... }: nothing is
touched unless the node really exists. It almost never happens, and the check is
always there.`,
  write: [{ sig: 'LinkedList makeNode(int data)', body: String.raw`    LinkedList temp;

    temp = malloc(sizeof(node));
    /*Step 1: Open an if: only touch the node when temp is not NULL.*/

        /*Step 2: Inside the if: store data in the node.*/

        /*Step 3: Set next to NULL, then close the if.*/

    return temp;
` }],
  main: String.raw`int main(void) {
    LinkedList a;
    int x;

    scanf("%d", &x);
    a = makeNode(x);
    if(a != NULL){
        printf("made a node holding %d, next %s\n", a->data, (a->next == NULL) ? "NULL" : "not NULL");
        free(a);
    }else{
        printf("out of memory\n");
    }
    return 0;
}`,
  tasks: [
    { title: 'Did malloc give a node?', at: 'Step 1:', code: 'if(temp != NULL){',
      instruction: 'Under Step 1, open `if(temp != NULL){`.',
      why: 'An arrow through `NULL` crashes. The if makes the filling happen only when there is something to fill.',
      pass: 'Guarded. Still incomplete: fill the node inside the if.',
      mistakes: [{ text: 'if(temp == NULL)', say: 'That runs the filling only when there is NO node. Turn it around: `!=`.' }],
      hints: ['Compare temp with NULL.', 'if(temp != NULL){', null] },
    { title: 'Store the data', at: 'Step 2:', code: '    temp->data = data;',
      instruction: 'Under Step 2, inside the `if`, store `data`.',
      why: 'Inside the if, `temp` is known to be a real node.',
      pass: 'Still incomplete: next, and the closing brace.',
      hints: ['temp->data', 'temp->data = data;', null] },
    { title: 'next, and close the if', at: 'Step 3:', code: String.raw`    temp->next = NULL;
}`,
      instruction: 'Under Step 3, set `next` to `NULL` and close the `if` with `}`.',
      why: 'The return stays outside the if: when malloc fails, `temp` is `NULL` and the caller gets `NULL`, which main checks for.',
      pass: 'That is the exam\'s malloc shape: malloc, if not NULL, fill.',
      hints: ['temp->next = NULL; then }', 'Close the if before the return.', null] }
  ],
  tests: [{ stdin: '5\n' }, { stdin: '-8\n' }, { stdin: '123\n' }]
},
{
  n: 14, title: 'insertFirst: fill the node', theme: 'nums',
  provided: ['displayList', 'freeList'],
  notes: `insertFirst puts a new node in FRONT of a list. It gets LinkedList* head: the address
of main's head, so it can change where main's list starts.

This level the linking is given (the next two levels are about it). You fill the node.
Because each new node goes in front, the list comes out in reverse order.`,
  write: [{ sig: 'void insertFirst(LinkedList* head, int data)', body: String.raw`    LinkedList temp;

    temp = malloc(sizeof(node));
    if(temp != NULL){
        /*Step 1: The new node is empty. Put the number in it.*/

        /*Given: link the node in front of the list.*/
        temp->next = *head;
        *head = temp;

        /*Step 2: Report it: print "Added: 4" with the node's data.*/
    }
` }],
  main: INSERT_MAIN,
  tasks: [
    { title: 'Fill the node', at: 'Step 1:', code: '    temp->data = data;',
      instruction: 'Under Step 1, store `data` in the new node.',
      why: 'The two given lines link the node in, but a node without its data puts garbage in the list.',
      pass: 'Good: the node carries its number. Still incomplete: the report.',
      hints: ['Through temp, with the arrow.', 'temp->data = data;', null] },
    { title: 'Report it', at: 'Step 2:', code: String.raw`    printf("Added: %d\n", temp->data);`,
      instruction: 'Under Step 2, print `Added: 4` with the node\'s data.',
      why: 'Printing through `temp` shows the node really holds the number.',
      pass: 'Every number goes in front. See how the list reads backwards?',
      hints: ['printf with %d.', 'printf("Added: %d\\n", temp->data);', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '4\n1 2 3 4\n' }]
},
{
  n: 15, title: 'temp->next = *head', theme: 'nums',
  provided: ['displayList', 'freeList'],
  notes: `To go in front, the new node's next must lead to the node that is first right now.
That node's address is in main's head, and the function reaches main's head through its
parameter: *head.

head is the address of main's pointer. *head is main's pointer: the first node.`,
  write: [{ sig: 'void insertFirst(LinkedList* head, int data)', body: String.raw`    LinkedList temp;

    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = data;
        /*Step 1: Link the new node to the node that is first right now (the one *head points at).*/

        *head = temp;
        /*Step 2: If the new node has a node after it, print "Added: 4 (before 8)", else
                  print "Added: 4 (list was empty)".*/
    }
` }],
  main: INSERT_MAIN,
  tasks: [
    { title: 'Link to the old first', at: 'Step 1:', code: '    temp->next = *head;',
      instruction: 'Under Step 1, make the new node\'s `next` point at the current first node, `*head`.',
      why: 'The new node goes in front, so everything that was the list comes after it. On an empty list `*head` is `NULL`, so next is `NULL`: still right.',
      pass: 'Linked: the new node leads to the rest of the list. Still incomplete: the report.',
      mistakes: [
        { text: 'temp->next = head;', say: '`head` is the address of main\'s pointer, not a node. The first node is what it points at: `*head`.' },
        { text: 'temp->next = NULL;', say: '`NULL` would cut the new node off from the rest, and the old nodes would be lost. Link to the current first node: `*head`.' }
      ],
      hints: ['The current first node is *head.', 'temp->next = *head;', null] },
    { title: 'Report it', at: 'Step 2:', code: String.raw`    if(temp->next != NULL){
        printf("Added: %d (before %d)\n", temp->data, temp->next->data);
    }else{
        printf("Added: %d (list was empty)\n", temp->data);
    }`,
      instruction: 'Under Step 2, print `Added: 4 (before 8)` when the new node has a node after it, else `Added: 4 (list was empty)`.',
      why: '`temp->next` is now the old first node (or `NULL`), so this shows what the link did.',
      pass: 'You can see each node land in front of the last one. Next: why the two linking lines must come in that order.',
      hints: ['if(temp->next != NULL){ ... }else{ ... }', 'The old first node\'s data is temp->next->data.', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '2\n5 5\n' }]
},
{
  n: 16, title: '*head = temp: order matters', theme: 'nums',
  provided: ['displayList', 'freeList'],
  notes: `Two lines link a node in front: temp->next = *head; then *head = temp;
The order is the whole trick. *head is the only place the old list's address is kept.
Change it first and that address is gone before temp can take it.

*head = temp changes main's head, through the pointer to it. That is why insertFirst
takes LinkedList*.`,
  write: [{ sig: 'void insertFirst(LinkedList* head, int data)', body: String.raw`    LinkedList temp;

    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = data;
        /*Step 1: Link the new node to the current first node.*/

        /*Step 2: Make the list start at the new node: change the pointer that head points at.*/

        /*Step 3: Print "First is now 4" through head.*/
    }
` }],
  main: INSERT_MAIN,
  tasks: [
    { title: 'Link first', at: 'Step 1:', code: '    temp->next = *head;',
      instruction: 'Under Step 1, link the new node to the current first node.',
      why: 'This must happen while `*head` still holds the old first node.',
      pass: 'The new node holds the rest of the list. Still incomplete: main\'s head still points at the old first node.',
      mistakes: [ORDER_SLIP, { text: 'temp->next = head;', say: '`head` is the address of main\'s pointer. The first node is `*head`.' }],
      hints: ['temp->next gets the current first node.', 'temp->next = *head;', null] },
    { title: 'Then move head', at: 'Step 2:', code: '    *head = temp;',
      instruction: 'Under Step 2, make main\'s head point at the new node.',
      why: '`*head` is main\'s own pointer. Assigning to it moves the start of main\'s list.',
      pass: 'main\'s list starts at the new node. Still incomplete: prove it.',
      mistakes: [
        { text: '; head = temp;', say: '`head` is only this function\'s copy of an ADDRESS; changing it changes nothing in main. Change what it points at: `*head = temp;`' },
        { text: '{ head = temp;', say: '`head` is only this function\'s copy of an ADDRESS; changing it changes nothing in main. Change what it points at: `*head = temp;`' }
      ],
      hints: ['Assign to *head, not head.', '*head = temp;', null] },
    { title: 'Read it back', at: 'Step 3:', code: String.raw`    printf("First is now %d\n", (*head)->data);`,
      instruction: 'Under Step 3, print `First is now 4` with `(*head)->data`.',
      why: '`*head` is main\'s pointer; it now leads to the new node.',
      pass: 'Link, then move head. That pair is in every insert you will ever write.',
      mistakes: [{ text: '*head->data', say: '`->` is done before `*`. Bracket the star: `(*head)->data`.' }],
      hints: ['(*head) first, then the arrow.', '(*head)->data', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '4\n9 7 5 3\n' }]
},
{
  n: 17, title: 'The whole insertFirst', theme: 'nums',
  provided: ['displayList', 'freeList'],
  notes: `All of it, nothing given: declare temp, malloc, the NULL check, fill, link, move head.
Six lines that every insert in the exam starts from.

Say each one's job before you write it.`,
  write: [{ sig: 'void insertFirst(LinkedList* head, int data)', body: String.raw`    /*Step 1: Declare temp.*/

    /*Step 2: Get room for one node.*/

    /*Step 3: Only go on if malloc found the room.*/

        /*Step 4: Fill the node, link it in front of the list, make it the first, and close the if.*/
` }],
  main: INSERT_MAIN,
  tasks: [
    { title: 'temp', at: 'Step 1:', code: 'LinkedList temp;',
      instruction: 'Under Step 1, declare `temp`.',
      why: 'Something must hold the new node\'s address.',
      pass: 'Still incomplete: the node.',
      mistakes: [{ text: 'node temp;', say: 'The node must outlive the function, so it comes from malloc; `temp` is a pointer to it: `LinkedList temp;`' }],
      hints: ['A LinkedList.', 'LinkedList temp;', null] },
    { title: 'malloc', at: 'Step 2:', code: 'temp = malloc(sizeof(node));',
      checks: [mallocHas('node', 'LinkedList')],
      instruction: 'Under Step 2, `malloc` one node into `temp`.',
      why: 'Room for one whole node.',
      pass: 'Still incomplete: check it.',
      mistakes: [SIZEOF_PTR],
      hints: ['sizeof(node)', 'temp = malloc(sizeof(node));', null] },
    { title: 'The NULL check', at: 'Step 3:', code: 'if(temp != NULL){',
      instruction: 'Under Step 3, open `if(temp != NULL){`.',
      why: 'No arrow on `NULL`.',
      pass: 'Still incomplete: fill and link.',
      hints: ['temp != NULL', 'if(temp != NULL){', null] },
    { title: 'Fill it', at: 'Step 4:', code: '    temp->data = data;',
      instruction: 'Under Step 4, store `data`.',
      why: 'The number goes in before the node joins the list.',
      pass: 'Still incomplete: link it in.',
      hints: ['temp->data', 'temp->data = data;', null] },
    { title: 'Link it', at: 'Step 4:', code: '    temp->next = *head;',
      instruction: 'Next, link the new node to the current first node.',
      why: '`*head` is the only place the rest of the list is kept. Take it before it changes.',
      pass: 'Still incomplete: main\'s head.',
      mistakes: [ORDER_SLIP],
      hints: ['temp->next gets *head.', 'temp->next = *head;', null] },
    { title: 'Move head', at: 'Step 4:', code: String.raw`    *head = temp;
}`,
      instruction: 'Last, make the list start at `temp`, and close the `if`.',
      why: 'Through the pointer, so main\'s head changes.',
      pass: 'insertFirst from nothing. The second half of World 2 takes nodes back out.',
      mistakes: [{ text: '; head = temp;', say: 'That changes only this function\'s copy of the address. Write through it: `*head = temp;`' }],
      hints: ['*head gets temp.', '*head = temp; then }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '5\n1 2 3 4 5\n' }]
},
{
  n: 18, title: 'insertFirst with a record', theme: 'students',
  provided: ['displayStudents', 'freeStudents'],
  notes: `The same six lines, with the exam's data: the node holds a whole Student. Two things
change. The node type is studNode, so malloc asks for sizeof(studNode). And the data
is a struct, which C copies whole with one =.

temp->data = s; copies the ID, the name and hasPaid in one go.`,
  write: [{ sig: 'void insertFirst(StudentList* head, Student s)', body: String.raw`    /*Step 1: Declare temp, a StudentList.*/

    /*Step 2: Get room for one studNode.*/

    /*Step 3: Only go on if malloc found the room.*/

        /*Step 4: Copy the whole record in, link the node in front, make it the first, and
                  close the if.*/
` }],
  main: String.raw`int main(void) {
    StudentList head;
    Student s;
    int count, i;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%8s %32s %d", s.studID, s.name, &s.hasPaid);
        insertFirst(&head, s);
    }
    displayStudents(head);
    freeStudents(&head);
    return 0;
}`,
  tasks: [
    { title: 'temp', at: 'Step 1:', code: 'StudentList temp;',
      instruction: 'Under Step 1, declare `temp` as a `StudentList`.',
      why: 'Same job as before; the pointer type follows the node type.',
      pass: 'Still incomplete: the node.',
      hints: ['The list type here is StudentList.', 'StudentList temp;', null] },
    { title: 'malloc a studNode', at: 'Step 2:', code: 'temp = malloc(sizeof(studNode));',
      checks: [mallocHas('studNode', 'StudentList')],
      instruction: 'Under Step 2, `malloc` one `studNode` into `temp`.',
      why: 'A node is the record AND the next pointer: `sizeof(studNode)`.',
      pass: 'Still incomplete: check it.',
      mistakes: [
        { text: 'sizeof(Student)', say: '`Student` is only the record. The node also holds `next`, so ask for `sizeof(studNode)`.' },
        { text: 'sizeof(StudentList)', say: '`StudentList` is a pointer: room for an address only. Ask for `sizeof(studNode)`.' }
      ],
      hints: ['The node type is studNode.', 'temp = malloc(sizeof(studNode));', null] },
    { title: 'The NULL check', at: 'Step 3:', code: 'if(temp != NULL){',
      instruction: 'Under Step 3, open `if(temp != NULL){`.',
      why: 'No arrow on `NULL`.',
      pass: 'Still incomplete: fill and link.',
      hints: ['temp != NULL', 'if(temp != NULL){', null] },
    { title: 'Copy the record', at: 'Step 4:', code: '    temp->data = s;',
      instruction: 'Under Step 4, copy the whole Student `s` into the node.',
      why: 'Structs copy with `=`: every field at once, the char arrays included.',
      pass: 'The whole record is in. Still incomplete: link it.',
      mistakes: [{ text: 'strcpy(temp->data.studID, s.studID);', say: 'Copying field by field works only if you remember every field. A struct copies whole: `temp->data = s;`' }],
      hints: ['One = copies a whole struct.', 'temp->data = s;', null] },
    { title: 'Link it', at: 'Step 4:', code: '    temp->next = *head;',
      instruction: 'Next, link the node to the current first node.',
      why: 'Before head changes, or the list is lost.',
      pass: 'Still incomplete: main\'s head.',
      mistakes: [ORDER_SLIP],
      hints: ['temp->next gets *head.', 'temp->next = *head;', null] },
    { title: 'Move head', at: 'Step 4:', code: String.raw`    *head = temp;
}`,
      instruction: 'Last, make the list start at `temp`, and close the `if`.',
      why: 'Through the pointer, so main\'s head changes.',
      pass: 'The exam\'s node type, inserted. Same six lines, any data.',
      mistakes: [{ text: '; head = temp;', say: 'That changes only this function\'s copy of the address. Write through it: `*head = temp;`' }],
      hints: ['*head gets temp.', '*head = temp; then }', null] }
  ],
  tests: [
    { stdin: '3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n' },
    { stdin: '1\nS1000 Dino 0\n' },
    { stdin: '2\nS2222 Eli 1\nS1111 Fay 1\n' }
  ]
},
{
  n: 19, title: 'Freeing needs temp', theme: 'nums', memcount: true,
  provided: ['insertFirst', 'displayList', 'freeList'],
  notes: `free(p) gives a node's memory back. After it, the node is gone: reading p->next is
reading memory you no longer own.

So deleting the first node takes three moves: keep its address in temp, move head past it
(that reads temp->next while the node still exists), THEN free temp. A memory counter is
on: main prints how many nodes are still in memory.`,
  write: [{ sig: 'void deleteFirst(LinkedList* head)', body: String.raw`    /*Step 1: Declare temp: it holds the node being deleted while head moves past it.*/

    /*Step 2: An empty list has nothing to delete. Only go on if *head is not NULL.*/

        /*Step 3: Keep the first node's address in temp.*/

        /*Step 4: Make the list start at the second node.*/

        /*Step 5: Now free the old first node, and close the if.*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;
    int count, i, value, times;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%d", &value);
        insertFirst(&head, value);
    }
    displayList(head);
    printf("Nodes in memory: %d\n", nodesInMemory);
    scanf("%d", &times);
    for(i = 0; i < times; i++){
        deleteFirst(&head);
        displayList(head);
        printf("Nodes in memory: %d\n", nodesInMemory);
    }
    freeList(&head);
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`,
  tasks: [
    { title: 'temp', at: 'Step 1:', code: 'LinkedList temp;',
      instruction: 'Under Step 1, declare `temp`.',
      why: 'Once head moves on, `temp` is the only thing that still knows where the old first node is, so it can be freed.',
      pass: 'Still incomplete: the empty list.',
      hints: ['A LinkedList.', 'LinkedList temp;', null] },
    { title: 'Anything to delete?', at: 'Step 2:', code: 'if(*head != NULL){',
      instruction: 'Under Step 2, open `if(*head != NULL){`.',
      why: 'An empty list has no first node, and `temp->next` on `NULL` crashes.',
      pass: 'Safe on an empty list. Still incomplete: the deleting.',
      mistakes: [{ text: 'if(head != NULL)', say: '`head` is the address of main\'s pointer, never NULL here. Ask about the pointer itself: `*head`.' }],
      hints: ['*head is the first node.', 'if(*head != NULL){', null] },
    { title: 'Hold the first node', at: 'Step 3:', code: '    temp = *head;',
      instruction: 'Under Step 3, keep the first node\'s address in `temp`.',
      why: 'The next line moves head, and then only `temp` remembers this node.',
      pass: 'Still incomplete: move head past it.',
      mistakes: [{ text: 'temp = head;', say: '`head` is the address of main\'s pointer. The first node is `*head`.' }],
      hints: ['temp gets *head.', 'temp = *head;', null] },
    { title: 'Move head past it', at: 'Step 4:', code: '    *head = temp->next;',
      instruction: 'Under Step 4, make the list start at the second node.',
      why: '`temp->next` is the second node. Read it now, while the node still exists.',
      pass: 'The list no longer includes the old first node. Still incomplete: it still takes memory.',
      mistakes: [{ text: 'free(temp); *head = temp->next;', say: 'After `free(temp)` the node is gone, and `temp->next` reads freed memory. Move head first, free last.' }],
      hints: ['The second node is temp->next.', '*head = temp->next;', null] },
    { title: 'Free it', at: 'Step 5:', code: String.raw`    free(temp);
}`,
      instruction: 'Under Step 5, free `temp` and close the `if`.',
      why: 'Every malloc needs exactly one free. The counter shows each delete taking one node away.',
      pass: 'Hold, move, free: the shape of every delete in World 5.',
      mistakes: [{ text: 'free(*head);', say: 'By now `*head` is the SECOND node: freeing it breaks the list. The node to free is in `temp`.' }],
      hints: ['free the node temp holds.', 'free(temp); then }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n2\n' }, { stdin: '1\n7\n3\n' }, { stdin: '0\n1\n' }]
},
{
  n: 20, title: 'BOSS: In and out, 0 left', theme: 'nums', boss: true, memcount: true,
  provided: ['displayList'],
  notes: `Boss of World 2: build a list and give every node back. insertFirst from nothing,
and freeList, which deletes the first node again and again until the list is empty.

The counter must end at 0: a node you never free is a leak.`,
  write: [
    { sig: 'void insertFirst(LinkedList* head, int data)', body: String.raw`    /*Step 1: Declare temp.*/

    /*Step 2: Get a node, and check that you got one.*/

        /*Step 3: Fill it, link it in front, make it the first, and close the if.*/
` },
    { sig: 'void freeList(LinkedList* head)', body: String.raw`    /*Step 1: Declare temp: the node about to be freed.*/

    /*Step 2: Repeat while the list still has a first node.*/

        /*Step 3: Hold the first node in temp, move head past it, free temp, and close the loop.*/
` }
  ],
  main: String.raw`int main(void) {
    LinkedList head;
    int count, i, value;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%d", &value);
        insertFirst(&head, value);
    }
    displayList(head);
    printf("Nodes in memory: %d\n", nodesInMemory);
    freeList(&head);
    displayList(head);
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`,
  tasks: [
    { title: 'insertFirst: temp', at: 'Step 1:', code: 'LinkedList temp;',
      instruction: 'In `insertFirst`, under Step 1, declare `temp`.',
      why: 'It holds the new node.',
      pass: 'Still incomplete: the node.',
      hints: ['LinkedList temp;', 'A LinkedList named temp.', null] },
    { title: 'insertFirst: malloc and check', at: 'Step 2:', code: String.raw`temp = malloc(sizeof(node));
if(temp != NULL){`,
      checks: [mallocHas('node', 'LinkedList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Under Step 2, `malloc` one node into `temp`, then open `if(temp != NULL){`.',
      why: 'Room for one node, and no arrow on `NULL`.',
      pass: 'Still incomplete: fill and link.',
      mistakes: [SIZEOF_PTR],
      hints: ['sizeof(node), then the NULL check.', 'temp = malloc(sizeof(node)); if(temp != NULL){', null] },
    { title: 'insertFirst: fill, link, move', at: 'Step 3:', code: String.raw`    temp->data = data;
    temp->next = *head;
    *head = temp;
}`,
      instruction: 'Under Step 3: store `data`, link to `*head`, make `*head` the new node, close the `if`.',
      why: 'Link first, then move head: in that order the old list is never lost.',
      pass: 'insertFirst is whole. Still incomplete: every node is still in memory at the end.',
      mistakes: [ORDER_SLIP],
      hints: ['data, then next, then head.', 'temp->data = data; temp->next = *head; *head = temp; }', null] },
    { title: 'freeList: temp', fn: 'freeList', at: 'Step 1:', code: 'LinkedList temp;',
      instruction: 'In `freeList`, under Step 1, declare `temp`.',
      why: 'Each node is held in temp while head moves past it.',
      pass: 'Still incomplete: the loop.',
      hints: ['LinkedList temp;', 'A LinkedList named temp.', null] },
    { title: 'freeList: the loop', fn: 'freeList', at: 'Step 2:', code: 'while(*head != NULL){',
      instruction: 'Under Step 2, open `while(*head != NULL){`.',
      why: 'Each pass deletes the first node, so the list gets shorter until `*head` is `NULL`.',
      pass: 'Still incomplete: the loop body.',
      mistakes: [{ text: 'while(head != NULL)', say: '`head` is the address of main\'s pointer and never becomes NULL: the loop would never end. Ask about `*head`.' }],
      hints: ['Loop while there is a first node.', 'while(*head != NULL){', null] },
    { title: 'freeList: hold, move, free', fn: 'freeList', at: 'Step 3:', code: String.raw`    temp = *head;
    *head = temp->next;
    free(temp);
}`,
      instruction: 'Under Step 3: hold the first node in `temp`, move `*head` past it, `free(temp)`, close the loop.',
      why: 'deleteFirst\'s three moves, repeated until nothing is left. The counter ends at 0.',
      pass: 'World 2 cleared: you can make nodes and give every one back. World 3: walking a list with trav.',
      mistakes: [{ text: 'free(temp); *head = temp->next;', say: 'After `free(temp)` the node is gone; read `temp->next` first. Hold, move, then free.' }],
      hints: ['temp = *head; then head moves, then free.', 'temp = *head; *head = temp->next; free(temp); }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '3\n1 1 1\n' }, { stdin: '3\n-5 0 5\n' }]
}
];
