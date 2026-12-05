/* World 1 · Read the Map (levels 1-10): what a node is and every way to reach
   into one -- the dot, a pointer, (*p).x, the arrow, LinkedList, next, a struct
   inside a node, strcmp, a pointer to a pointer. Built by tools/build-progressive.js. */
'use strict';

module.exports = [
{
  n: 1, title: 'A node is a struct', theme: 'nums',
  reqs: ['function'],          // the whole point: a node reached with the dot, no pointer yet
  notes: `A linked list is made of NODES. A node is a struct with two parts: data (the
number it holds) and next (where the next node is).

This level: reach into a node with the dot. n.data is the number, n.next the link.
When: every time you have a whole node (not a pointer to one) in a variable.`,
  write: [{ sig: 'void showNode(node n)', body: String.raw`    /*Step 1: n is a whole node, a struct, so its parts are reached with a dot: n.data and
              n.next. Print its data as "data: 7".*/

    /*Step 2: next is the address of the node after this one, or NULL when there is none.
              If n.next is NULL, print "next: NULL".*/

    /*Step 3: Otherwise print "next: another node".*/
` }],
  main: String.raw`int main(void) {
    node first;
    node second;

    /*Two nodes linked by hand: first.next holds the address of second.*/
    scanf("%d %d", &first.data, &second.data);
    first.next = &second;
    second.next = NULL;

    showNode(first);
    showNode(second);
    return 0;
}`,
  tasks: [
    { title: 'Print the data', at: 'Step 1:', code: String.raw`printf("data: %d\n", n.data);`,
      instruction: 'Under Step 1, print the node\'s data as `data: 7` (then a newline).',
      why: 'A struct keeps several values under one name. The dot picks one of them out: `n.data` is the int stored in this node.',
      pass: 'Good: `n.data` is the number inside the node. Still incomplete: a node has a second part, `next`.',
      mistakes: [{ text: 'n->data', say: '`n` is a whole node, not a pointer, so it takes a dot: `n.data`. The arrow is for pointers (level 4).' }],
      hints: ['The parts of a struct variable are reached with a dot.', 'printf with `%d`, and `n.data` as the value.', null] },
    { title: 'Is next NULL?', at: 'Step 2:', code: String.raw`if(n.next == NULL){
    printf("next: NULL\n");`,
      instruction: 'Under Step 2, open an `if` that asks whether `n.next` is `NULL`, and print `next: NULL` inside it.',
      why: '`next` is how a node finds the one after it. `NULL` is the address of nothing, so a `NULL` next marks the LAST node of a list.',
      pass: 'Right: a `NULL` next means this is the last node. Still incomplete: the other case.',
      mistakes: [{ text: 'if(n.next = NULL)', say: 'One `=` STORES NULL in n.next. To ask whether it IS NULL, compare with `==`.' }],
      hints: ['Compare `n.next` with `NULL`.', 'if(n.next == NULL){ ... }', null] },
    { title: 'Otherwise', at: 'Step 3:', code: String.raw`}else{
    printf("next: another node\n");
}`,
      instruction: 'Under Step 3, close the `if` with an `else` that prints `next: another node`.',
      why: 'Every node is either the last one or has a node after it. `else` covers the second case, so exactly one line prints.',
      pass: 'Both cases covered. That is a whole node: data, and a link to the next one. Level cleared once the tests pass.',
      hints: ['`}else{` follows the closing brace of the if.', 'Print the text, then close the else with `}`.', null] }
  ],
  tests: [{ stdin: '7 9\n' }, { stdin: '0 -4\n' }, { stdin: '100 100\n' }]
},
{
  n: 2, title: 'A pointer to a node', theme: 'nums',
  notes: `A pointer holds an ADDRESS: where something is, not the thing itself. A node*
holds the address of a node. & gives a variable's address.

Linked lists are made of pointers: head points at the first node, each next points
at the one after. This level: declare one and fill it.`,
  write: [{ sig: 'void pointAt(node n)', body: String.raw`    /*Step 1: Declare p, a pointer to a node. The star makes it a pointer: it will hold an
              ADDRESS, not a second node.*/

    /*Step 2: Store the address of n in p. & in front of a variable gives its address.*/

    /*Step 3: p now holds n's address. Check it: if p == &n, print
              "p holds the address of n, which holds 5".*/
` }],
  main: String.raw`int main(void) {
    node n;

    scanf("%d", &n.data);
    n.next = NULL;
    pointAt(n);
    return 0;
}`,
  tasks: [
    { title: 'Declare p', at: 'Step 1:', code: 'node* p;',
      instruction: 'Under Step 1, declare `p` as a pointer to a node.',
      why: 'A list is a chain of addresses. Before you can follow one, you need a variable that can hold one: a pointer.',
      pass: 'Good: `p` can hold the address of a node. Right now it holds nothing useful, so fill it next.',
      mistakes: [{ text: 'node p;', say: '`node p;` is a second whole node, a copy. A pointer has a star: `node* p;`' }],
      hints: ['A pointer type is the type it points at, then a star.', 'node* p;', null] },
    { title: 'Point it at n', at: 'Step 2:', code: 'p = &n;',
      instruction: 'Under Step 2, store the address of `n` in `p`.',
      why: '`&n` is where `n` lives in memory. A pointer is only useful once it holds a real address.',
      pass: 'Now `p` points at `n`. Still incomplete: check that it does.',
      mistakes: [{ text: 'p = n;', say: '`p` wants an ADDRESS and `n` is a whole node. `&n` is its address.' }],
      hints: ['& gives an address.', 'p = &n;', null] },
    { title: 'Check the address', at: 'Step 3:', code: String.raw`if(p == &n){
    printf("p holds the address of n, which holds %d\n", n.data);
}`,
      instruction: 'Under Step 3, if `p == &n`, print `p holds the address of n, which holds 5` (with `n.data`).',
      why: 'Two pointers are equal when they hold the same address. That is how you will later ask "is this the node I want?"',
      pass: 'That is a pointer: an address you can store, compare and (next level) follow.',
      hints: ['Compare `p` with `&n` in an if.', 'Print with `%d` and `n.data`.', null] }
  ],
  tests: [{ stdin: '5\n' }, { stdin: '-12\n' }, { stdin: '0\n' }]
},
{
  n: 3, title: 'Through the pointer: (*p).data', theme: 'nums',
  notes: `p holds an address. *p means "the node AT that address", so the node's data
is (*p).data. The brackets matter: the dot is done before the star.

Why: a function that gets a pointer can read AND change the caller's node. That is how
insertFirst will change main's list later.`,
  write: [{ sig: 'void addOne(node* p)', body: String.raw`    /*Step 1: *p is the node p points at, so its data is (*p).data. Print it as "before: 7".*/

    /*Step 2: Change the node through p: add 1 to (*p).data. The node lives in main, and main
              will see the change -- that is what passing a pointer is for.*/
` }],
  main: String.raw`int main(void) {
    node n;

    scanf("%d", &n.data);
    n.next = NULL;
    addOne(&n);
    printf("after: %d\n", n.data);
    return 0;
}`,
  tasks: [
    { title: 'Read through p', at: 'Step 1:', code: String.raw`printf("before: %d\n", (*p).data);`,
      instruction: 'Under Step 1, print `before: 7` using `(*p).data`.',
      why: '`p` itself is only an address. The star goes to that address and gives you the node; the dot then picks its data.',
      pass: 'Good: `(*p).data` reads main\'s node from inside the function. Still incomplete: change it.',
      mistakes: [{ text: '*p.data', say: 'The dot is done before the star, so `*p.data` means `*(p.data)`, and a pointer has no `.data`. Bracket the star: `(*p).data`.' }],
      hints: ['Star first, in brackets, then the dot.', '(*p).data', null] },
    { title: 'Change it through p', at: 'Step 2:', code: '(*p).data = (*p).data + 1;',
      checks: [{ kind: 'has', text: '(*p).data = (*p).data + 1;', alts: ['(*p).data += 1;', '(*p).data++;', '++(*p).data;'] }],
      instruction: 'Under Step 2, add 1 to the node\'s data through `p`.',
      why: 'The node is main\'s, not a copy. Writing through the pointer changes main\'s node, and main prints the new value.',
      pass: 'main sees the change: that is why lists pass pointers around.',
      hints: ['Assign to `(*p).data`.', '(*p).data = (*p).data + 1;', null] }
  ],
  tests: [{ stdin: '7\n' }, { stdin: '-1\n' }, { stdin: '99\n' }]
},
{
  n: 4, title: 'The arrow: p->data', theme: 'nums',
  notes: `p->data means exactly (*p).data. The arrow is the short way, and it is what every
list function uses: temp->data, trav->next, (*trav)->next.

Rule: a dot after a STRUCT, an arrow after a POINTER to one.`,
  write: [{ sig: 'void doubleIt(node* p)', body: String.raw`    /*Step 1: Print "data: 7" with the arrow: p->data.*/

    /*Step 2: Double the data, through the arrow.*/

    /*Step 3: p->next is a pointer too. If it is not NULL print "and a node follows", else
              print "and nothing follows".*/
` }],
  main: String.raw`int main(void) {
    node a;
    node b;

    scanf("%d %d", &a.data, &b.data);
    a.next = &b;
    b.next = NULL;
    doubleIt(&a);
    doubleIt(&b);
    printf("now: %d %d\n", a.data, b.data);
    return 0;
}`,
  tasks: [
    { title: 'Print with the arrow', at: 'Step 1:', code: String.raw`printf("data: %d\n", p->data);`,
      instruction: 'Under Step 1, print `data: 7` using `p->data`.',
      why: '`p->data` is `(*p).data` written shorter. You will write it hundreds of times, so it pays to be fluent.',
      pass: 'Same as `(*p).data`, fewer brackets. Still incomplete: Steps 2 and 3.',
      mistakes: [{ text: 'p.data', say: '`p` is a pointer, and the dot only works on a struct. After a pointer use the arrow: `p->data`.' }],
      hints: ['Pointer, then `->`, then the field.', 'p->data', null] },
    { title: 'Double it', at: 'Step 2:', code: 'p->data = p->data * 2;',
      checks: [{ kind: 'has', text: 'p->data = p->data * 2;', alts: ['p->data *= 2;', 'p->data = 2 * p->data;', 'p->data = p->data + p->data;'] }],
      instruction: 'Under Step 2, double the data through the arrow.',
      why: 'Writing through the arrow changes the caller\'s node, the same as with `(*p).data`.',
      pass: 'main\'s nodes changed. Still incomplete: look at `p->next`.',
      hints: ['Assign to `p->data`.', 'p->data = p->data * 2;', null] },
    { title: 'Does a node follow?', at: 'Step 3:', code: String.raw`if(p->next != NULL){
    printf("and a node follows\n");
}else{
    printf("and nothing follows\n");
}`,
      instruction: 'Under Step 3, print `and a node follows` when `p->next` is not `NULL`, else `and nothing follows`.',
      why: '`p->next` is the pointer stored inside the node. Checking it against `NULL` is how every list loop knows where to stop.',
      pass: 'You can read a node\'s link now. Next level: the name the teacher gives to `node*`.',
      hints: ['if(p->next != NULL){ ... }else{ ... }', 'Two printf lines, one in each branch.', null] }
  ],
  tests: [{ stdin: '7 9\n' }, { stdin: '0 -3\n' }, { stdin: '21 21\n' }]
},
{
  n: 5, title: 'LinkedList is a node*', theme: 'nums',
  provided: ['readList', 'displayList', 'freeList'],
  notes: `Look at linkedList.h: typedef struct node {...} node, *LinkedList; That last part
makes LinkedList another name for node* -- a pointer to a node.

So a LinkedList variable is not a list of anything: it is ONE address, the first node's.
An empty list is a LinkedList that is NULL. Every list function starts from one.`,
  write: [{ sig: 'void showFirst(LinkedList head)', body: String.raw`    /*Step 1: Declare first, a LinkedList (a node*).*/

    /*Step 2: The list starts where head points. Make first point there too.*/

    /*Step 3: An empty list is a NULL head. If first is NULL, print "empty list".*/

    /*Step 4: Otherwise print "first: 4" with the arrow.*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    showFirst(head);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Declare first', at: 'Step 1:', code: 'LinkedList first;',
      instruction: 'Under Step 1, declare `first` as a `LinkedList`.',
      why: '`LinkedList` already has the star in it (`node*`), so a `LinkedList` variable holds one node\'s address.',
      pass: 'Good: `first` can hold a node\'s address. Still incomplete: point it somewhere.',
      mistakes: [{ text: 'LinkedList* first;', say: '`LinkedList` already means `node*`. `LinkedList*` is a pointer to a pointer, two levels deep. Here you need one: `LinkedList first;`' }],
      hints: ['The type is LinkedList, no extra star.', 'LinkedList first;', null] },
    { title: 'Start at head', at: 'Step 2:', code: 'first = head;',
      instruction: 'Under Step 2, make `first` point where `head` points.',
      why: 'Copying a pointer copies the ADDRESS: both now lead to the same first node. No node is copied.',
      pass: 'Both point at the first node now. Still incomplete: an empty list.',
      hints: ['Assign one pointer to the other.', 'first = head;', null] },
    { title: 'Empty list?', at: 'Step 3:', code: String.raw`if(first == NULL){
    printf("empty list\n");`,
      instruction: 'Under Step 3, if `first` is `NULL`, print `empty list`.',
      why: 'An empty list has no first node, so `first->data` would read through `NULL` and crash. Always check before the arrow.',
      pass: 'Safe now: no arrow on a `NULL` pointer. Still incomplete: the non-empty case.',
      hints: ['Compare with NULL.', 'if(first == NULL){ ... }', null] },
    { title: 'Print the first', at: 'Step 4:', code: String.raw`}else{
    printf("first: %d\n", first->data);
}`,
      instruction: 'Under Step 4, in an `else`, print `first: 4` with `first->data`.',
      why: 'Here `first` is not `NULL`, so the arrow is safe.',
      pass: 'A LinkedList is just an address. Next: follow `next` to the second node.',
      hints: ['}else{ ... }', 'first->data', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '1\n42\n' }]
},
{
  n: 6, title: 'Following next', theme: 'nums',
  provided: ['readList', 'displayList', 'freeList'],
  notes: `head->next is the pointer stored in the first node: the second node's address. So
head->next->data is the second node's data. Each ->next is one step down the chain.

But every arrow needs a non-NULL pointer in front of it. Check before you step.`,
  write: [{ sig: 'void showSecond(LinkedList head)', body: String.raw`    /*Step 1: There is a second node only if the list is not empty AND the first node's next is
              not NULL. Check both, in that order.*/

    /*Step 2: The second node's data is head->next->data. Print "second: 8".*/

    /*Step 3: Otherwise print "no second node".*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    showSecond(head);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Is there a second node?', at: 'Step 1:', code: 'if(head != NULL && head->next != NULL){',
      instruction: 'Under Step 1, open an `if` that checks `head != NULL` and then `head->next != NULL`.',
      why: '`&&` tests left to right and stops at the first false. So when `head` is `NULL`, `head->next` is never read.',
      pass: 'Both checks, in the safe order. Still incomplete: print the second node.',
      mistakes: [
        { text: 'if(head->next != NULL)', say: 'On an empty list `head` is `NULL`, and `head->next` reads through `NULL`: a crash. Check `head != NULL` first.' },
        { text: 'if(head->next != NULL && head != NULL)', say: 'Right checks, wrong order: `&&` goes left to right, so `head->next` is read before you know `head` is not `NULL`. Swap them.' }
      ],
      hints: ['Two conditions joined by `&&`.', 'head != NULL first, then head->next != NULL.', null] },
    { title: 'Print the second', at: 'Step 2:', code: String.raw`    printf("second: %d\n", head->next->data);`,
      instruction: 'Under Step 2, inside the `if`, print `second: 8` with `head->next->data`.',
      why: '`head->next` is the second node\'s address; one more arrow gets its data.',
      pass: 'Two arrows, two steps down the chain. Still incomplete: the else.',
      hints: ['Chain the arrows.', 'head->next->data', null] },
    { title: 'No second node', at: 'Step 3:', code: String.raw`}else{
    printf("no second node\n");
}`,
      instruction: 'Under Step 3, in an `else`, print `no second node`.',
      why: 'Lists of length 0 and 1 have no second node; they must print something too.',
      pass: 'That is walking a list by hand. World 3 does it with a loop.',
      hints: ['}else{ ... }', 'Close the else with }.', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '0\n' }]
},
{
  n: 7, title: 'A struct inside a node', theme: 'students',
  provided: ['readStudents', 'displayStudents', 'freeStudents'],
  notes: `In the exam, a node's data is not an int but a whole struct: a Student (open
students.h). So head->data is a Student, and head->data.studID is one field of it.

Read it left to right: head (a pointer) -> data (a struct, in the node) . studID (a field).
Arrow after the pointer, dot after the struct.`,
  write: [{ sig: 'void showFirstStudent(StudentList head)', body: String.raw`    /*Step 1: Only read the first node if there is one.*/

    /*Step 2: head->data is the first Student; head->data.studID is its ID. Print "ID: S2401".*/

    /*Step 3: Print "Name: Ana" the same way, with .name.*/

    /*Step 4: An empty list prints "(empty)".*/
` }],
  main: String.raw`int main(void) {
    StudentList head;

    readStudents(&head);
    displayStudents(head);
    showFirstStudent(head);
    freeStudents(&head);
    return 0;
}`,
  tasks: [
    { title: 'Is there a first student?', at: 'Step 1:', code: 'if(head != NULL){',
      instruction: 'Under Step 1, open `if(head != NULL){`.',
      why: 'Same rule as always: no arrow on a `NULL` pointer.',
      pass: 'Safe. Still incomplete: print the first student.',
      hints: ['Compare head with NULL.', 'if(head != NULL){', null] },
    { title: 'Print the ID', at: 'Step 2:', code: String.raw`    printf("ID: %s\n", head->data.studID);`,
      instruction: 'Under Step 2, print `ID: S2401` with `head->data.studID`.',
      why: 'The node holds a Student in `data`; the ID is a field of that Student. Arrow to get into the node, dot to get into the struct.',
      pass: 'Arrow, then dot. Still incomplete: the name.',
      mistakes: [{ text: 'head->studID', say: 'The node has two parts, `data` and `next`. `studID` is inside `data`: `head->data.studID`.' }],
      hints: ['`%s` prints a string.', 'head->data.studID', null] },
    { title: 'Print the name', at: 'Step 3:', code: String.raw`    printf("Name: %s\n", head->data.name);`,
      instruction: 'Under Step 3, print `Name: Ana` with `head->data.name`.',
      why: 'Same path, another field.',
      pass: 'Still incomplete: the empty list.',
      hints: ['Same as the ID, with .name.', 'head->data.name', null] },
    { title: 'Empty list', at: 'Step 4:', code: String.raw`}else{
    printf("(empty)\n");
}`,
      instruction: 'Under Step 4, in an `else`, print `(empty)`.',
      why: 'Every case prints something, so the output always says what happened.',
      pass: 'You can read the exam\'s records now: `->data.studID`.',
      hints: ['}else{ ... }', 'printf("(empty)\\n");', null] }
  ],
  tests: [
    { stdin: '3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n' },
    { stdin: '0\n' },
    { stdin: '1\nS1000 Dino 0\n' }
  ]
},
{
  n: 8, title: 'strcmp: =, <, >', theme: 'students',
  provided: ['readStudents', 'displayStudents', 'freeStudents'],
  notes: `Strings are char arrays, and == on two arrays compares their ADDRESSES, never their
letters. To compare letters use strcmp(a, b) from string.h:
  0 when they are the same, below 0 when a comes first, above 0 when b comes first.

The exam searches and sorts by studID, so every search loop there uses strcmp.`,
  write: [{ sig: 'void compareFirstTwo(StudentList head)', body: String.raw`    /*Step 1: If the first two IDs are the same (strcmp gives 0), print "same ID".*/

    /*Step 2: Else, if the first ID comes first (strcmp below 0), print "S2399 comes first"
              with the first node's ID.*/

    /*Step 3: Otherwise the second ID comes first: print it the same way.*/
` }],
  main: String.raw`int main(void) {
    StudentList head;

    readStudents(&head);
    displayStudents(head);
    if(head != NULL && head->next != NULL){
        compareFirstTwo(head);
    }
    freeStudents(&head);
    return 0;
}`,
  tasks: [
    { title: 'Same ID?', at: 'Step 1:', code: String.raw`if(strcmp(head->data.studID, head->next->data.studID) == 0){
    printf("same ID\n");`,
      instruction: 'Under Step 1, use `strcmp` on the first two IDs; when it gives `0`, print `same ID`.',
      why: '`strcmp` walks both strings letter by letter. `0` means no difference was found.',
      pass: 'Good: `== 0` means equal. Still incomplete: which comes first.',
      mistakes: [{ text: 'head->data.studID == head->next->data.studID', say: '`==` on two char arrays compares where they are in memory, and two different arrays never share an address. `strcmp(a, b) == 0` compares the letters.' }],
      hints: ['strcmp(first ID, second ID) == 0', 'The second ID is head->next->data.studID.', null] },
    { title: 'The first comes first', at: 'Step 2:', code: String.raw`}else if(strcmp(head->data.studID, head->next->data.studID) < 0){
    printf("%s comes first\n", head->data.studID);`,
      instruction: 'Under Step 2, `else if` strcmp is below `0`, print `S2399 comes first` with the first ID.',
      why: 'Below 0 means the first string sorts before the second. A sorted insert asks exactly this.',
      pass: 'Still incomplete: the last case.',
      hints: ['}else if(strcmp(...) < 0){', 'Print head->data.studID with %s.', null] },
    { title: 'The second comes first', at: 'Step 3:', code: String.raw`}else{
    printf("%s comes first\n", head->next->data.studID);
}`,
      instruction: 'Under Step 3, `else` print the second node\'s ID the same way.',
      why: 'Not equal and not below 0 leaves one case: above 0.',
      pass: 'Equal, before, after: everything a search or a sort needs to ask.',
      hints: ['}else{ ... }', 'head->next->data.studID', null] }
  ],
  tests: [
    { stdin: '2\nS2399 Ben 0\nS2401 Ana 1\n' },
    { stdin: '2\nS2401 Ana 1\nS2399 Ben 0\n' },
    { stdin: '3\nS2401 Ana 1\nS2401 Eli 0\nS1000 Gil 1\n' },
    { stdin: '1\nS1000 Dino 0\n' }
  ]
},
{
  n: 9, title: 'A pointer to a pointer', theme: 'nums',
  provided: ['readList', 'displayList', 'freeList'],
  notes: `A LinkedList* holds the address of a POINTER: of head, or of some node's next field.
So *pp is that pointer itself, and (*pp)->data is the data of the node it points at.

Why it matters: to change a list -- put a node in, take one out -- you change one of its
pointers. A LinkedList* is how you reach that pointer. Worlds 4 and 5 run on this.`,
  write: [{ sig: 'void showAt(LinkedList* pp)', body: String.raw`    /*Step 1: *pp is the pointer pp leads to. If it is NULL, print "NULL".*/

    /*Step 2: Otherwise *pp points at a node: print "-> 8" with (*pp)->data.*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    /*&head is the address of head; &head->next is the address of the first node's next.*/
    showAt(&head);
    if(head != NULL){
        showAt(&head->next);
    }
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Where does *pp lead?', at: 'Step 1:', code: String.raw`if(*pp == NULL){
    printf("NULL\n");`,
      instruction: 'Under Step 1, if `*pp` is `NULL`, print `NULL`.',
      why: '`pp` is never NULL here: it is the address of head or of a next field. The pointer it leads to, `*pp`, can be.',
      pass: 'Good: `*pp` is the pointer, and you checked it. Still incomplete: the node it points at.',
      mistakes: [{ text: 'if(pp == NULL)', say: '`pp` holds the address of a pointer, so it is not NULL here. Ask about the pointer it leads to: `*pp`.' }],
      hints: ['One star gets the pointer pp leads to.', 'if(*pp == NULL){', null] },
    { title: 'Read the node', at: 'Step 2:', code: String.raw`}else{
    printf("-> %d\n", (*pp)->data);
}`,
      instruction: 'Under Step 2, in an `else`, print `-> 8` with `(*pp)->data`.',
      why: '`*pp` is a node pointer; the arrow then reads its node. The brackets make the star happen first.',
      pass: '`(*pp)->data` is the exact shape of the exam\'s `(*trav)->data.studID`.',
      mistakes: [{ text: '*pp->data', say: '`->` is done before `*`, so `*pp->data` means `*(pp->data)`. Bracket the star: `(*pp)->data`.' }],
      hints: ['(*pp) first, then the arrow.', '(*pp)->data', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '0\n' }]
},
{
  n: 10, title: 'BOSS: Read the chain', theme: 'nums', boss: true,
  provided: ['readList', 'displayList', 'freeList'],
  notes: `Boss of World 1. Everything at once: arrows down a chain of three nodes, a pointer
to a pointer, and a NULL check at the end.

No new ideas, only the ones you have. Read each line out loud: "head, its next, its next,
its data".`,
  write: [{ sig: 'void readChain(LinkedList head)', body: String.raw`    /*Step 1: Declare pp, a LinkedList* (the address of a pointer).*/

    /*Step 2: Print "1st: 4" and "2nd: 8" using only head and arrows.*/

    /*Step 3: Print "3rd: 15".*/

    /*Step 4: Make pp hold the address of the second node's next (the pointer to the third node),
              and print "(*pp)->data: 15".*/

    /*Step 5: If the third node is the last one print "end of chain", else
              "the chain goes on".*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    if(head != NULL && head->next != NULL && head->next->next != NULL){
        readChain(head);
    }else{
        printf("need three nodes\n");
    }
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Declare pp', at: 'Step 1:', code: 'LinkedList* pp;',
      instruction: 'Under Step 1, declare `pp` as a `LinkedList*`.',
      why: 'A `LinkedList*` can hold the address of any pointer in the list: head, or a next field.',
      pass: 'Declared. Now the chain.',
      hints: ['LinkedList, then a star.', 'LinkedList* pp;', null] },
    { title: '1st and 2nd', at: 'Step 2:', code: String.raw`printf("1st: %d\n", head->data);
printf("2nd: %d\n", head->next->data);`,
      instruction: 'Under Step 2, print `1st: 4` and `2nd: 8`.',
      why: 'Each `->next` is one step down the chain.',
      pass: 'Two down. Still incomplete: the third.',
      hints: ['head->data, then head->next->data.', 'Two printf lines.', null] },
    { title: '3rd', at: 'Step 3:', code: String.raw`printf("3rd: %d\n", head->next->next->data);`,
      instruction: 'Under Step 3, print `3rd: 15`.',
      why: 'Two steps from the first node is the third node.',
      pass: 'Still incomplete: reach the same node through `pp`.',
      hints: ['One more ->next.', 'head->next->next->data', null] },
    { title: 'Through pp', at: 'Step 4:', code: String.raw`pp = &head->next->next;
printf("(*pp)->data: %d\n", (*pp)->data);`,
      instruction: 'Under Step 4, set `pp` to `&head->next->next` and print `(*pp)->data: 15`.',
      why: '`head->next->next` is the pointer that leads to the third node; `&` gives that pointer\'s address. `(*pp)->data` follows it.',
      pass: '`pp` holds the address of a link. That is exactly what trav will be in World 4.',
      mistakes: [{ text: 'pp = head->next->next;', say: 'That is the third node\'s address (a LinkedList). `pp` wants the address of the POINTER: `&head->next->next`.' }],
      hints: ['& in front of the pointer you want.', 'pp = &head->next->next;', null] },
    { title: 'The end of the chain', at: 'Step 5:', code: String.raw`if(head->next->next->next == NULL){
    printf("end of chain\n");
}else{
    printf("the chain goes on\n");
}`,
      instruction: 'Under Step 5, print `end of chain` if the third node\'s next is `NULL`, else `the chain goes on`.',
      why: 'A `NULL` next is the end of a list. A loop asks this every step.',
      pass: 'World 1 cleared: you can read any node of a chain. World 2 makes new nodes.',
      hints: ['The third node\'s next: head->next->next->next', 'if(... == NULL){ ... }else{ ... }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '5\n1 2 3 4 5\n' }, { stdin: '2\n1 2\n' }]
}
];
