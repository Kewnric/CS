/* World 4 · trav², the pointer to the link (levels 33-46): LinkedList* trav
   holds the address of a POINTER (head, or a node's next field), so the
   code can change that pointer -- insertLast and insertSorted with no
   special case for the first node. The step &(*trav)->next is built a piece
   at a time. Built by tools/build-progressive.js. */
'use strict';

const WALK2 = 'for(trav = head; *trav != NULL; trav = &(*trav)->next){';
const LINK = String.raw`temp->next = *trav;
*trav = temp;`;
const LINK_SLIP = { text: '*trav = temp; temp->next = *trav;', say: 'Wrong order: after `*trav = temp;`, `*trav` IS temp, so `temp->next = *trav;` points the node at itself and the rest of the list is lost. Take the rest first: `temp->next = *trav;`, then `*trav = temp;`.' };
const NO_STAR = [
  { text: '; trav != NULL', say: 'trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: `*trav != NULL`.' },
  { text: '(trav != NULL', say: 'trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: `*trav != NULL`.' }
];
const NO_AMP = { text: 'trav = (*trav)->next', say: '`(*trav)->next` is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: `&(*trav)->next`.' };
const MALLOC = 'temp = malloc(sizeof(node));';
const mallocAlts = (type, ptr) => ({ kind: 'has', text: 'temp = malloc(sizeof(' + type + '));',
  alts: ['temp = (' + ptr + ')malloc(sizeof(' + type + '));', 'temp = (' + type + '*)malloc(sizeof(' + type + '));', 'temp = malloc(sizeof(*temp));'] });

const NUMS_LIB = ['readList', 'displayList', 'freeList'];
const insertMain = (fn) => String.raw`int main(void) {
    LinkedList head;
    int count, i, value;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%d", &value);
        ` + fn + String.raw`(&head, value);
    }
    displayList(head);
    freeList(&head);
    return 0;
}`;
const studentInsertMain = String.raw`int main(void) {
    StudentList head;
    Student s;
    int count, i;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%8s %32s %d", s.studID, s.name, &s.hasPaid);
        insertSorted(&head, s);
    }
    displayStudents(head);
    freeStudents(&head);
    return 0;
}`;
/* Two students with the same ID: a <= keeps them in the order they came. */
const SAME_ID = '5\nS2410 Carla 1\nS2401 Ana 1\nS2399 Ben 0\nS2401 Abe 0\nS2405 Dan 1\n';

module.exports = [
{
  n: 33, title: 'LinkedList* trav: why the star', theme: 'nums', provided: NUMS_LIB,
  notes: `World 3's trav held a NODE's address. World 4's holds the address of a POINTER: of head,
or of some node's next field. That is LinkedList*, one star more.

Why: to put a node in or take one out you must CHANGE a pointer (head, or a next). To
change a pointer from where you stand, you need its address. trav² carries it.`,
  write: [{ sig: 'void peek(LinkedList head)', body: String.raw`    /*Step 1: Declare trav as a LinkedList*: it holds the ADDRESS OF A POINTER, not of a node.*/

    /*Step 2: head is a pointer. Store ITS address in trav.*/

    /*Step 3: *trav is now head itself. If it is NULL print "*trav is NULL: empty list", else
              print "*trav leads to 4".*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    peek(head);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'One star more', at: 'Step 1:', code: 'LinkedList* trav;',
      instruction: 'Under Step 1, declare `trav` as a `LinkedList*`.',
      why: 'A `LinkedList` holds a node\'s address. A `LinkedList*` holds the address of a LinkedList: of a pointer.',
      pass: 'Good: trav can hold the address of a pointer. Still incomplete: which pointer?',
      mistakes: [{ text: 'LinkedList trav;', say: '`LinkedList trav` holds a NODE\'s address. This trav holds the address of a POINTER: `LinkedList* trav;`' }],
      hints: ['LinkedList, then a star.', 'LinkedList* trav;', null] },
    { title: 'The address of head', at: 'Step 2:', code: 'trav = &head;',
      instruction: 'Under Step 2, store the address of `head` in `trav`.',
      why: '`&head` is where the pointer head lives. Through it, code could change head itself.',
      pass: 'trav leads to head. Still incomplete: follow it.',
      mistakes: [{ text: 'trav = head;', say: 'Here head is a LinkedList, a node\'s address. trav wants the address of the POINTER head: `&head`.' }],
      hints: ['& gives an address.', 'trav = &head;', null] },
    { title: 'Follow it', at: 'Step 3:', code: String.raw`if(*trav == NULL){
    printf("*trav is NULL: empty list\n");
}else{
    printf("*trav leads to %d\n", (*trav)->data);
}`,
      instruction: 'Under Step 3, print `*trav is NULL: empty list` when `*trav` is `NULL`, else `*trav leads to 4`.',
      why: 'One star takes you from trav to the pointer it holds the address of: `*trav` is head. Then the arrow reads the node.',
      pass: '`*trav` is a pointer, `(*trav)->data` is its node\'s data. Next: trav = head.',
      mistakes: [{ text: '*trav->data', say: '`->` is done before `*`. Bracket the star: `(*trav)->data`.' }],
      hints: ['if(*trav == NULL){ ... }else{ ... }', '(*trav)->data', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '1\n42\n' }]
},
{
  n: 34, title: 'trav = head (no &)', theme: 'nums', provided: ['readList', 'freeList'],
  notes: `List functions that change the list take LinkedList* head: the address of main's head.
That is already what trav² holds, so the walk starts with trav = head, with no &.

&head here would be the address of this function's own parameter: one star too many.`,
  write: [{ sig: 'void walkVia(LinkedList* head)', body: String.raw`    LinkedList* trav;

    /*Step 1: head is ALREADY the address of main's head pointer. Start trav there.*/

    /*Given: walk the list through trav (levels 35-38 take this loop apart).*/
    while(*trav != NULL){
        printf("%d ", (*trav)->data);
        trav = &(*trav)->next;
    }
    printf("\n");

    /*Step 2: The walk is over: trav holds the address of the LAST next field (or of main's head
              when the list is empty), and that pointer is NULL. Check it: if *trav is NULL,
              print "trav ends on a NULL link".*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    walkVia(&head);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Start at head', at: 'Step 1:', code: 'trav = head;',
      instruction: 'Under Step 1, start `trav` at `head`.',
      why: 'head is a LinkedList*, the same type as trav: it already holds the address of main\'s pointer.',
      pass: 'trav starts on main\'s head pointer. Still incomplete: see where the walk ends.',
      mistakes: [{ text: 'trav = &head;', say: 'head is already a LinkedList*. `&head` is the address of this function\'s own parameter (a LinkedList**): one star too many.' }],
      hints: ['No & this time.', 'trav = head;', null] },
    { title: 'A NULL link', at: 'Step 2:', code: String.raw`if(*trav == NULL){
    printf("trav ends on a NULL link\n");
}`,
      instruction: 'Under Step 2, print `trav ends on a NULL link` when `*trav` is `NULL`.',
      why: 'The walk ends with trav on the link that is NULL: the end of the list. A new last node goes exactly there (level 40).',
      pass: 'trav stops ON the NULL link, not on a node. That is the whole idea of insertLast.',
      hints: ['if(*trav == NULL){ ... }', 'printf("trav ends on a NULL link\\n");', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '1\n42\n' }]
},
{
  n: 35, title: 'The stop: *trav != NULL', theme: 'nums', provided: NUMS_LIB,
  notes: `trav² is never NULL: it always holds the address of some pointer. What becomes NULL is
the pointer it leads to, at the end of the list. So the stop is *trav != NULL.

Read it as "the link trav is on leads to a node".`,
  write: [{ sig: 'int countVia(LinkedList* head)', body: String.raw`    LinkedList* trav;
    int count;

    count = 0;
    /*Step 1: Count the nodes, walking with trav². Start at head; stop when the link trav is on
              is NULL.*/

    return count;
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    printf("Count: %d\n", countVia(&head));
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'The start', at: 'Step 1:', code: 'for(trav = head;',
      instruction: 'Under Step 1, open the for with its start: `for(trav = head;`',
      why: 'As in level 34: head is already a LinkedList*.',
      pass: 'Still incomplete: the stop.',
      mistakes: [{ text: 'trav = &head', say: 'head is already a LinkedList*: `trav = head`.' }],
      hints: ['No &.', 'for(trav = head;', null] },
    { title: 'The stop', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL;',
      instruction: 'Add the stop: `*trav != NULL;`',
      why: 'The pointer trav leads to is NULL only at the end of the list.',
      pass: 'Still incomplete: the step and the counting.',
      mistakes: NO_STAR,
      hints: ['Ask about the pointer trav leads to.', 'for(trav = head; *trav != NULL;', null] },
    { title: 'Step and count', at: 'Step 1:', grow: true, code: String.raw`for(trav = head; *trav != NULL; trav = &(*trav)->next){
    count++;
}`,
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL; trav = &(*trav)->next){' },
               { kind: 'has', text: 'count++;', alts: ['count = count + 1;', 'count += 1;', '++count;'] }],
      instruction: 'Finish the line with the step `trav = &(*trav)->next` (levels 36-38 take it apart), add 1 to `count` in the body, and close the loop.',
      why: 'One pass per node, as before; only the walker changed.',
      pass: 'A trav² walk. Next: what `(*trav)` is.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){', 'count++; then }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '5\n1 2 3 4 5\n' }]
},
{
  n: 36, title: '(*trav)->data.studID', theme: 'students', provided: ['readStudents', 'freeStudents'],
  notes: `*trav is the pointer trav leads to: a node pointer. So (*trav)->data is that node's
record, and (*trav)->data.studID one of its fields. The brackets matter: -> is done before *.

This is the exact shape of the exam's search: strcmp((*trav)->data.studID, id).
The loop is given; this level builds one line of its body, piece by piece.`,
  write: [{ sig: 'void listIDs(StudentList* head)', body: String.raw`    StudentList* trav;

    for(trav = head; *trav != NULL; trav = &(*trav)->next){
        /*Step 1: Print each student as "S2401 Ana" with printf("%s %s\n", ...). The node
                  pointer is (*trav); its record is (*trav)->data.*/
    }
` }],
  main: String.raw`int main(void) {
    StudentList head;

    readStudents(&head);
    listIDs(&head);
    freeStudents(&head);
    return 0;
}`,
  tasks: [
    { title: 'The node pointer', at: 'Step 1:', code: String.raw`    printf("%s %s\n", (*trav)`,
      instruction: 'Under Step 1, start the line: `printf("%s %s\n", (*trav)` -- just the node pointer so far.',
      why: '`*trav` is the pointer trav leads to, a StudentList. The brackets keep the star with trav.',
      pass: 'That is the node pointer. Still incomplete: get to its record.',
      hints: ['One star, in brackets.', String.raw`printf("%s %s\n", (*trav)`, null] },
    { title: 'Its record\'s ID', at: 'Step 1:', grow: true, code: String.raw`    printf("%s %s\n", (*trav)->data.studID`,
      instruction: 'Grow the first argument: `(*trav)->data.studID`',
      why: 'Arrow after the pointer (into the node), dot after the struct (into the record).',
      pass: 'The ID. Still incomplete: the name.',
      mistakes: [
        { text: '*trav->data', say: '`->` is done before `*`, so `*trav->data` means `*(trav->data)`, and trav has no data: it is the address of a pointer. Bracket the star: `(*trav)->data`.' },
        { text: 'trav->data', say: 'trav holds the address of a POINTER, not of a node. One star first: `(*trav)->data`.' }
      ],
      hints: ['->data, then .studID', String.raw`printf("%s %s\n", (*trav)->data.studID`, null] },
    { title: 'And the name', at: 'Step 1:', grow: true, code: String.raw`    printf("%s %s\n", (*trav)->data.studID, (*trav)->data.name);`,
      instruction: 'Finish the line: a second argument `(*trav)->data.name`, then `);`',
      why: 'Same path, another field.',
      pass: '`(*trav)->data.<field>`: you will write it in every exam function.',
      hints: ['(*trav)->data.name', String.raw`printf("%s %s\n", (*trav)->data.studID, (*trav)->data.name);`, null] }
  ],
  tests: [
    { stdin: '3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n' },
    { stdin: '1\nS1000 Dino 0\n' },
    { stdin: '0\n' }
  ]
},
{
  n: 37, title: '(*trav)->next', theme: 'nums', provided: NUMS_LIB,
  notes: `(*trav)->next is the next field of the node *trav leads to: the pointer to the FOLLOWING
node. It is NULL on the last node.

Level 38 takes its address to make the step. Here, read it: which node comes after
which.`,
  write: [{ sig: 'void showPairs(LinkedList* head)', body: String.raw`    LinkedList* trav;

    for(trav = head; *trav != NULL; trav = &(*trav)->next){
        /*Step 1: If this node has a node after it, print "4 comes before 8", else print
                  "15 is the last".*/
    }
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    showPairs(&head);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'The node pointer', at: 'Step 1:', code: '    if((*trav)',
      instruction: 'Under Step 1, start the if with the node pointer: `if((*trav)`',
      why: '`(*trav)` is the node trav\'s link leads to.',
      pass: 'Still incomplete: its next field.',
      hints: ['if((*trav)', 'One star, in brackets.', null] },
    { title: 'Its next', at: 'Step 1:', grow: true, code: '    if((*trav)->next != NULL){',
      instruction: 'Grow it: `if((*trav)->next != NULL){`',
      why: '`(*trav)->next` points at the node after this one, or is NULL on the last node.',
      pass: 'Still incomplete: what to print.',
      mistakes: [{ text: '*trav->next', say: '`->` is done before `*`. Bracket the star: `(*trav)->next`.' }],
      hints: ['->next, then != NULL', 'if((*trav)->next != NULL){', null] },
    { title: 'Print the pair', at: 'Step 1:', code: String.raw`        printf("%d comes before %d\n", (*trav)->data, (*trav)->next->data);
    }else{
        printf("%d is the last\n", (*trav)->data);
    }`,
      instruction: 'Print `4 comes before 8` (the second number is `(*trav)->next->data`), else `15 is the last`.',
      why: '`(*trav)->next->data` is the data one node ahead, safe because the if checked that next is not NULL.',
      pass: 'You can read the next field through trav². Next: take its address.',
      hints: ['(*trav)->next->data', '}else{ printf("%d is the last\\n", (*trav)->data); }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '0\n' }]
},
{
  n: 38, title: 'The step: &(*trav)->next', theme: 'nums', provided: NUMS_LIB,
  notes: `trav must move to the NEXT LINK: the next field inside the node it leads to. That field
is (*trav)->next, and its address is &(*trav)->next. The -> is done before the &, so &
takes the address of the whole (*trav)->next.

Without the &, you get the next NODE's address: a LinkedList, the wrong kind for trav.`,
  write: [{ sig: 'int sumVia(LinkedList* head)', body: String.raw`    LinkedList* trav;
    int sum;

    sum = 0;
    /*Step 1: Add up the nodes, walking with trav². Build the step a piece at a time.*/

    return sum;
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    printf("Sum: %d\n", sumVia(&head));
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Start and stop', at: 'Step 1:', code: 'for(trav = head; *trav != NULL;',
      instruction: 'Under Step 1, write the start and the stop: `for(trav = head; *trav != NULL;`',
      why: 'As in level 35.',
      pass: 'Still incomplete: the step.',
      mistakes: NO_STAR,
      hints: ['for(trav = head; *trav != NULL;', 'The stop asks about *trav.', null] },
    { title: 'The & of a link', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL; trav = &(*trav)',
      instruction: 'Start the step: `trav = &(*trav)` -- on its own that is just trav again, since & undoes *.',
      why: 'trav must always hold the address of a pointer. & makes an address; next you choose WHICH pointer.',
      pass: 'Still incomplete: point it one link on.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)', 'The & comes first.', null] },
    { title: 'The next link', at: 'Step 1:', grow: true, code: String.raw`for(trav = head; *trav != NULL; trav = &(*trav)->next){
    sum = sum + (*trav)->data;
}`,
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL; trav = &(*trav)->next){' },
               { kind: 'has', text: 'sum = sum + (*trav)->data;', alts: ['sum += (*trav)->data;'] }],
      instruction: 'Add `->next` inside the step: `trav = &(*trav)->next){`. In the body add `(*trav)->data` to `sum`, and close the loop.',
      why: '`&(*trav)->next` is the address of the next field of the node trav leads to: the next link.',
      pass: 'The step that every exam loop uses. Next: insertLast.',
      mistakes: [NO_AMP],
      hints: ['&(*trav)->next', 'sum = sum + (*trav)->data; then }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '4\n-1 -2 10 3\n' }]
},
{
  n: 39, title: 'insertLast: walk to the end', theme: 'nums', provided: ['displayList', 'freeList'],
  notes: `To add at the end, walk trav² until the link it is on is NULL: that NULL is the end of
the list, and the new node goes exactly there. The loop has nothing to do on the way, so
its body is empty.

Then *trav = temp hangs the node on that link (given here; level 40 is about it).`,
  write: [{ sig: 'void insertLast(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    /*Step 1: Walk trav to the NULL link at the end of the list. Empty body.*/

    /*Given: make the node and hang it on that link.*/
    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = data;
        temp->next = NULL;
        *trav = temp;
    }
` }],
  main: insertMain('insertLast'),
  tasks: [
    { title: 'Start and stop', at: 'Step 1:', code: 'for(trav = head; *trav != NULL;',
      instruction: 'Under Step 1, write the start and the stop.',
      why: 'Stop when the link trav is on is NULL: the end.',
      pass: 'Still incomplete: the step and the empty body.',
      mistakes: NO_STAR.concat([{ text: '(*trav)->next != NULL', say: 'That stops ON the last node, and on an empty list `(*trav)->next` reads through NULL. For insertLast, walk all the way to the NULL link: `*trav != NULL`.' }]),
      hints: ['for(trav = head; *trav != NULL;', 'No & before head.', null] },
    { title: 'Step, empty body', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL; trav = &(*trav)->next){}', alts: ['for(trav = head; *trav != NULL; trav = &(*trav)->next);'] }],
      instruction: 'Finish with the step and an empty body: `trav = &(*trav)->next){}`',
      why: 'Nothing to do at each node: the loop only has to get trav to the end.',
      pass: 'trav ends on the NULL link and the given lines hang the node there. Next: that line.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){}', 'The body is {}.', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '1\n42\n' }]
},
{
  n: 40, title: 'Linking at *trav', theme: 'nums', provided: ['displayList', 'freeList'],
  notes: `After the walk, *trav is the NULL pointer at the end: the last node's next, or main's
head on an empty list. Assigning to it hangs the new node there: *trav = temp.

There is no node at the end to call ->next on. The link itself is what changes.`,
  write: [{ sig: 'void insertLast(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    for(trav = head; *trav != NULL; trav = &(*trav)->next){}
    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = data;
        /*Step 1: The new node will be the last: nothing after it.*/

        /*Step 2: Hang it on the NULL link trav is on.*/
    }
` }],
  main: insertMain('insertLast'),
  tasks: [
    { title: 'Nothing after it', at: 'Step 1:', code: '        temp->next = NULL;',
      checks: [{ kind: 'has', text: 'temp->next = NULL;', alts: ['temp->next = *trav;'] }],
      instruction: 'Under Step 1, set the new node\'s `next` to `NULL`.',
      why: 'It goes at the end. (`*trav` is NULL here too, so `temp->next = *trav;` is the same thing.)',
      pass: 'Still incomplete: hang it on.',
      hints: ['temp->next = NULL;', 'The last node\'s next is NULL.', null] },
    { title: 'Hang it on the link', at: 'Step 2:', code: '        *trav = temp;',
      instruction: 'Under Step 2, make the link trav is on point at `temp`.',
      why: '`*trav` is the NULL pointer at the end of the list. Giving it temp\'s address joins temp to the list.',
      pass: 'insertLast is whole. Try it on an empty list (test 2): no special case needed. Level 41 says why.',
      mistakes: [
        { text: '(*trav)->next = temp;', say: '`*trav` is NULL at the end of the walk: there is no node there to have a next. The NULL link itself takes temp: `*trav = temp;`' },
        { text: '; trav = temp;', say: 'trav is the walker (a LinkedList*); changing it changes nothing in the list. Write through it: `*trav = temp;`' }
      ],
      hints: ['Assign through trav.', '*trav = temp;', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '2\n9 1\n' }]
},
{
  n: 41, title: 'Why it works on an empty list', theme: 'nums', provided: ['displayList', 'freeList'],
  notes: `On an empty list, trav = head makes trav the address of main's head, and *head is NULL.
The loop runs zero times, and *trav = temp sets main's head to the new node.

So one function covers both cases: the first node and every node after it. That is what
trav² buys you, and why the exam code has no "if the list is empty" branch.`,
  write: [{ sig: 'void insertLast(LinkedList* head, int data)', body: String.raw`    /*Step 1: Declare temp and trav.*/

    /*Step 2: Walk trav to the NULL link.*/

    /*Step 3: Make a node and check it.*/

        /*Step 4: Fill it, hang it on the link, and close the if.*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;
    int count, i, value;

    head = NULL;
    displayList(head);
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%d", &value);
        insertLast(&head, value);
        displayList(head);
    }
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'temp and trav', at: 'Step 1:', code: String.raw`LinkedList temp;
LinkedList* trav;`,
      instruction: 'Under Step 1, declare `temp` (the new node) and then `trav` (the walker, a pointer to a link).',
      why: 'Two pointers, two jobs: temp holds the node, trav finds where it goes.',
      pass: 'Still incomplete: the walk.',
      hints: ['LinkedList temp; then LinkedList* trav;', 'One star on trav only.', null] },
    { title: 'Walk to the end', at: 'Step 2:', code: 'for(trav = head; *trav != NULL; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL; trav = &(*trav)->next){}', alts: ['for(trav = head; *trav != NULL; trav = &(*trav)->next);'] }],
      instruction: 'Under Step 2, walk trav to the NULL link, empty body.',
      why: 'On an empty list this loop runs zero times, and trav stays on main\'s head.',
      pass: 'Still incomplete: the node.',
      mistakes: NO_STAR.concat([NO_AMP]),
      hints: ['for(trav = head; *trav != NULL; trav = &(*trav)->next){}', 'Empty body.', null] },
    { title: 'A node', at: 'Step 3:', code: String.raw`temp = malloc(sizeof(node));
if(temp != NULL){`,
      checks: [mallocAlts('node', 'LinkedList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Under Step 3, malloc a node into `temp` and open `if(temp != NULL){`.',
      why: 'As in World 2.',
      pass: 'Still incomplete: fill it and hang it on.',
      hints: [MALLOC, 'if(temp != NULL){', null] },
    { title: 'Fill and hang', at: 'Step 4:', code: String.raw`    temp->data = data;
    temp->next = NULL;
    *trav = temp;
}`,
      checks: [{ kind: 'has', text: 'temp->data = data;' }, { kind: 'has', text: 'temp->next = NULL;', alts: ['temp->next = *trav;'] }, { kind: 'has', text: '*trav = temp;' }],
      instruction: 'Under Step 4: store `data`, set `next` to `NULL`, hang it with `*trav = temp;`, and close the `if`.',
      why: 'On the first call `*trav` IS main\'s head: the first node lands in the same line as every other.',
      pass: 'One function, no special case. Next: inserting in the middle, in order.',
      hints: ['data, next, then *trav = temp;', 'Close the if with }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '0\n' }]
},
{
  n: 42, title: 'insertSorted: <=, not <', theme: 'nums', provided: ['displayList', 'freeList'],
  notes: `A sorted insert walks past every node that should stay IN FRONT of the new one, and
puts the new node on the link where it stops: before the first bigger node, or at the end.

Walk past the nodes whose data is <= data, not just <: equal values then keep the order
they came in, first come first served. With plain numbers you cannot see the difference;
with records (level 43) you can.`,
  write: [{ sig: 'void insertSorted(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    /*Step 1: Walk past every node whose data is <= data. The walk stops at the first bigger node
              (or at the end).*/

    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = data;
        /*Step 2: Link it in at *trav: its next takes the rest of the list (*trav), then *trav
                  takes temp.*/
    }
` }],
  main: insertMain('insertSorted'),
  tasks: [
    { title: 'Start and the NULL check', at: 'Step 1:', code: 'for(trav = head; *trav != NULL',
      instruction: 'Under Step 1, start the line: `for(trav = head; *trav != NULL`',
      why: 'The first part of the stop: there is a node to look at.',
      pass: 'Still incomplete: the comparison.',
      mistakes: NO_STAR,
      hints: ['for(trav = head; *trav != NULL', 'No semicolon yet: the stop has a second part.', null] },
    { title: 'Walk past the smaller and the equal', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL && (*trav)->data <= data;',
      instruction: 'Add the second part: `&& (*trav)->data <= data;`',
      why: 'Every node that is smaller or equal stays in front of the new one, so the walk goes past it.',
      pass: 'Still incomplete: the step.',
      mistakes: [
        { text: '(*trav)->data < data', say: 'With `<`, a new 8 goes IN FRONT of the 8s already there. With `<=` it goes after them: first come, first served, the order a waitlist keeps.' },
        { text: '(*trav)->data <= data && *trav != NULL', say: '`&&` goes left to right: at the end of the list `(*trav)->data` reads through NULL before the check. NULL check first.' },
        { text: '(*trav)->data >= data', say: 'That walks past the BIGGER nodes: the list comes out largest first. Smallest first walks past `<= data`.' }
      ],
      hints: ['&& (*trav)->data <= data;', 'The NULL check stays first.', null] },
    { title: 'Step, empty body', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}', alts: ['for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next);'] }],
      instruction: 'Finish with the step and an empty body.',
      why: 'trav ends on the link where the new node belongs.',
      pass: 'Still incomplete: link it in.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){}', 'Empty body.', null] },
    { title: 'Link it in', at: 'Step 2:', code: String.raw`    temp->next = *trav;
    *trav = temp;`,
      instruction: 'Under Step 2: `temp->next = *trav;` then `*trav = temp;`',
      why: '`*trav` is the rest of the list from here on (or NULL at the end). temp takes it, then the link takes temp: the insertFirst pair, at any link.',
      pass: 'A sorted insert. With trav² the front, the middle and the end are the same two lines.',
      mistakes: [LINK_SLIP],
      hints: ['The rest first, then the link.', 'temp->next = *trav; *trav = temp;', null] }
  ],
  tests: [{ stdin: '5\n8 3 15 4 8\n' }, { stdin: '0\n' }, { stdin: '4\n4 3 2 1\n' }, { stdin: '3\n1 2 3\n' }]
},
{
  n: 43, title: 'Sorted by ID: strcmp(...) <= 0', theme: 'students', provided: ['displayStudents', 'freeStudents'],
  notes: `Sorting by a string is the same walk with strcmp: walk past every node whose ID comes
before the new one or is the same: strcmp(theirs, new) <= 0.

Test 1 has two students with the ID S2401. With <= 0, Ana (who came first) stays in front
of Abe. With < 0 they would swap.`,
  write: [{ sig: 'void insertSorted(StudentList* head, Student s)', body: String.raw`    StudentList temp;
    StudentList* trav;

    /*Step 1: Walk past every student whose studID comes before s.studID or is the same.*/

    temp = malloc(sizeof(studNode));
    if(temp != NULL){
        temp->data = s;
        temp->next = *trav;
        *trav = temp;
    }
` }],
  main: studentInsertMain,
  tasks: [
    { title: 'Start and the NULL check', at: 'Step 1:', code: 'for(trav = head; *trav != NULL',
      instruction: 'Under Step 1, start the line: `for(trav = head; *trav != NULL`',
      why: 'A node to compare first.',
      pass: 'Still incomplete: the comparison.',
      mistakes: NO_STAR,
      hints: ['for(trav = head; *trav != NULL', 'The stop has a second part.', null] },
    { title: 'Compare the IDs', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0;',
      instruction: 'Add `&& strcmp((*trav)->data.studID, s.studID) <= 0;`',
      why: 'strcmp is below 0 when theirs comes first, 0 when equal. `<= 0` walks past both.',
      pass: 'Still incomplete: the step.',
      mistakes: [
        { text: 'strcmp((*trav)->data.studID, s.studID) < 0', say: 'With `< 0`, the second S2401 goes in FRONT of the first: run test 1 and Ana and Abe swap. `<= 0` keeps them in the order they came.' },
        { text: '(*trav)->data.studID <= s.studID', say: '`<=` on two char arrays compares their addresses. Compare the letters: `strcmp(...) <= 0`.' },
        { text: 'strcmp(s.studID, (*trav)->data.studID) <= 0', say: 'The arguments are swapped, which turns the order around. Theirs first, the new one second: `strcmp((*trav)->data.studID, s.studID)`.' }
      ],
      hints: ['strcmp((*trav)->data.studID, s.studID) <= 0', 'Theirs first, the new one second.', null] },
    { title: 'Step, empty body', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}',
                 alts: ['for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next);'] }],
      instruction: 'Finish with the step and an empty body.',
      why: 'trav ends on the link where s belongs; the given lines link it there.',
      pass: 'The exam sorts the waitlist exactly like this.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){}', 'Empty body.', null] }
  ],
  tests: [{ stdin: SAME_ID }, { stdin: '1\nS1000 Dino 0\n' }, { stdin: '3\nS3 Cy 1\nS2 Bo 1\nS1 Al 0\n' }]
},
{
  n: 44, title: 'Sorted by an int field', theme: 'board', provided: ['displayBoard', 'freeBoard'],
  notes: `A leaderboard keeps the highest score first. The walk goes past every entry that should
stay in front: those with a score >= the new one. Ties keep their order of arrival.

Same loop, a struct's int field, and the comparison turned around for "highest first".`,
  write: [{ sig: 'void insertSorted(Board* head, Entry e)', body: String.raw`    Board temp;
    Board* trav;

    /*Step 1: Walk past every entry whose score is >= e.score. Empty body.*/

    temp = malloc(sizeof(entryNode));
    if(temp != NULL){
        temp->data = e;
        /*Step 2: Link it in at *trav.*/
    }
` }],
  main: String.raw`int main(void) {
    Board head;
    Entry e;
    int count, i;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%20s %d", e.name, &e.score);
        insertSorted(&head, e);
    }
    displayBoard(head);
    freeBoard(&head);
    return 0;
}`,
  tasks: [
    { title: 'Highest first', at: 'Step 1:', code: 'for(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next){}',
                 alts: ['for(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next);'] }],
      instruction: 'Under Step 1, write the whole walk: past every entry whose `score` is `>= e.score`, empty body.',
      why: 'Higher and equal scores stay in front of the new entry.',
      pass: 'Still incomplete: link it in.',
      mistakes: [
        { text: '(*trav)->data.score > e.score', say: 'With `>`, a new 90 goes in FRONT of the 90s already on the board. `>=` keeps ties in the order they came.' },
        { text: '(*trav)->data.score <= e.score', say: 'That sorts LOWEST first. A leaderboard walks past the higher and equal scores: `>= e.score`.' }
      ].concat(NO_STAR),
      hints: ['(*trav)->data.score >= e.score', 'for(trav = head; *trav != NULL && ...; trav = &(*trav)->next){}', null] },
    { title: 'Link it in', at: 'Step 2:', code: String.raw`    temp->next = *trav;
    *trav = temp;`,
      instruction: 'Under Step 2, link the new entry in at `*trav`.',
      why: 'The same two lines as every insert: the rest first, then the link.',
      pass: 'Any field, any direction: the walk decides where, the two lines link.',
      mistakes: [LINK_SLIP],
      hints: ['temp->next = *trav;', '*trav = temp;', null] }
  ],
  tests: [{ stdin: '4\nAna 90\nBen 75\nCy 90\nDee 100\n' }, { stdin: '1\nSolo 5\n' }, { stdin: '3\nA 1\nB 2\nC 3\n' }]
},
{
  n: 45, title: 'insertSorted from scratch', theme: 'nums', provided: ['displayList', 'freeList'],
  notes: `Nothing given: the whole sorted insert. Declarations, the walk with its two-part stop,
the node, the two linking lines.

Say what each line is for before you write it.`,
  write: [{ sig: 'void insertSorted(LinkedList* head, int data)', body: String.raw`    /*Step 1: Declare temp and trav.*/

    /*Step 2: Walk past every node whose data is <= data.*/

    /*Step 3: Make a node and check it.*/

        /*Step 4: Fill it, link it in at *trav, and close the if.*/
` }],
  main: insertMain('insertSorted'),
  tasks: [
    { title: 'temp and trav', at: 'Step 1:', code: String.raw`LinkedList temp;
LinkedList* trav;`,
      instruction: 'Under Step 1, declare `temp`, then `trav`.',
      why: 'The node, and the pointer to the link it will hang on.',
      pass: 'Still incomplete: the walk.',
      hints: ['LinkedList temp;', 'LinkedList* trav;', null] },
    { title: 'The walk', at: 'Step 2:', code: 'for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}', alts: ['for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next);'] }],
      instruction: 'Under Step 2, the sorted walk, empty body.',
      why: 'It stops on the link where data belongs.',
      pass: 'Still incomplete: the node.',
      mistakes: NO_STAR.concat([NO_AMP, { text: '(*trav)->data < data', say: '`<=` keeps equal values in the order they came.' }]),
      hints: ['*trav != NULL && (*trav)->data <= data', 'Step: trav = &(*trav)->next', null] },
    { title: 'A node', at: 'Step 3:', code: String.raw`temp = malloc(sizeof(node));
if(temp != NULL){`,
      checks: [mallocAlts('node', 'LinkedList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Under Step 3, malloc a node and open `if(temp != NULL){`.',
      why: 'No arrow on NULL.',
      pass: 'Still incomplete: fill and link.',
      hints: [MALLOC, 'if(temp != NULL){', null] },
    { title: 'Fill and link', at: 'Step 4:', code: String.raw`    temp->data = data;
    temp->next = *trav;
    *trav = temp;
}`,
      instruction: 'Under Step 4: store `data`, then the two linking lines, then close the `if`.',
      why: 'The rest first, then the link.',
      pass: 'Sorted insert from nothing. Boss next.',
      mistakes: [LINK_SLIP],
      hints: ['temp->data = data;', 'temp->next = *trav; *trav = temp; }', null] }
  ],
  tests: [{ stdin: '5\n8 3 15 4 8\n' }, { stdin: '0\n' }, { stdin: '6\n6 5 4 3 2 1\n' }]
},
{
  n: 46, title: 'BOSS: The sorted roster', theme: 'students', boss: true, memcount: true, provided: ['freeStudents'],
  notes: `Boss of World 4: keep a class roster sorted by ID as students arrive, and print it. Two
functions, nothing given: insertSorted with trav² and strcmp, and a printing walk.

The memory counter is on: every student you add must be freed by the end (main does it).`,
  write: [
    { sig: 'void insertSorted(StudentList* head, Student s)', body: String.raw`    /*Step 1: Declare temp and trav.*/

    /*Step 2: Walk past every student whose ID comes before s's or is the same.*/

    /*Step 3: Make a node and check it.*/

        /*Step 4: Copy the record in, link it at *trav, and close the if.*/
` },
    { sig: 'void printRoster(StudentList head)', body: String.raw`    /*Step 1: Declare trav (a plain walker: nothing changes here).*/

    /*Step 2: Print every student as "S2401 Ana (paid)" or "S2399 Ben (unpaid)".*/
` }
  ],
  main: String.raw`int main(void) {
    StudentList head;
    Student s;
    int count, i;

    head = NULL;
    scanf("%d", &count);
    for(i = 0; i < count; i++){
        scanf("%8s %32s %d", s.studID, s.name, &s.hasPaid);
        insertSorted(&head, s);
    }
    printRoster(head);
    printf("Nodes in memory: %d\n", nodesInMemory);
    freeStudents(&head);
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`,
  tasks: [
    { title: 'temp and trav', at: 'Step 1:', code: String.raw`StudentList temp;
StudentList* trav;`,
      instruction: 'In `insertSorted`, under Step 1, declare `temp` and `trav`.',
      why: 'The node, and the pointer to its link.',
      pass: 'Still incomplete: the walk.',
      hints: ['StudentList temp;', 'StudentList* trav;', null] },
    { title: 'The sorted walk', at: 'Step 2:', code: 'for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}',
                 alts: ['for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next);'] }],
      instruction: 'Under Step 2, walk past every ID that comes before `s.studID` or equals it.',
      why: '`strcmp(...) <= 0`, NULL check first, step to the next link.',
      pass: 'Still incomplete: the node.',
      mistakes: NO_STAR.concat([NO_AMP, { text: 'strcmp((*trav)->data.studID, s.studID) < 0', say: '`< 0` puts a repeated ID in front of the first. `<= 0` keeps arrival order.' }]),
      hints: ['strcmp((*trav)->data.studID, s.studID) <= 0', 'for(trav = head; *trav != NULL && ...; trav = &(*trav)->next){}', null] },
    { title: 'A node', at: 'Step 3:', code: String.raw`temp = malloc(sizeof(studNode));
if(temp != NULL){`,
      checks: [mallocAlts('studNode', 'StudentList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Under Step 3, malloc a `studNode` and open `if(temp != NULL){`.',
      why: 'A node holds the record and next.',
      pass: 'Still incomplete: fill and link.',
      mistakes: [{ text: 'sizeof(Student)', say: 'Room for the record only; a node also holds next: `sizeof(studNode)`.' }],
      hints: ['temp = malloc(sizeof(studNode));', 'if(temp != NULL){', null] },
    { title: 'Copy and link', at: 'Step 4:', code: String.raw`    temp->data = s;
    temp->next = *trav;
    *trav = temp;
}`,
      instruction: 'Under Step 4: `temp->data = s;`, the two linking lines, close the `if`.',
      why: 'The whole record in one `=`, then the rest first, then the link.',
      pass: 'insertSorted done. Still incomplete: the roster.',
      mistakes: [LINK_SLIP],
      hints: ['temp->data = s;', 'temp->next = *trav; *trav = temp; }', null] },
    { title: 'printRoster: trav', fn: 'printRoster', at: 'Step 1:', code: 'StudentList trav;',
      instruction: 'In `printRoster`, under Step 1, declare a plain `trav`.',
      why: 'Printing changes no pointer, so World 3\'s walker is enough.',
      pass: 'Still incomplete: the walk.',
      hints: ['No star this time.', 'StudentList trav;', null] },
    { title: 'printRoster: the walk', fn: 'printRoster', at: 'Step 2:', code: String.raw`for(trav = head; trav != NULL; trav = trav->next){
    printf("%s %s (%s)\n", trav->data.studID, trav->data.name, (trav->data.hasPaid == 1) ? "paid" : "unpaid");
}`,
      checks: [{ kind: 'has', text: 'for(trav = head; trav != NULL; trav = trav->next){' },
               { kind: 'has', text: String.raw`printf("%s %s (%s)\n", trav->data.studID, trav->data.name, (trav->data.hasPaid == 1) ? "paid" : "unpaid");`,
                 alts: [String.raw`printf("%s %s (%s)\n", trav->data.studID, trav->data.name, trav->data.hasPaid == 1 ? "paid" : "unpaid");`,
                        String.raw`printf("%s %s (%s)\n", trav->data.studID, trav->data.name, trav->data.hasPaid ? "paid" : "unpaid");`] }],
      instruction: 'Under Step 2, print every student as `S2401 Ana (paid)` or `(unpaid)`, and close the loop.',
      why: '`?:` picks the word from the flag.',
      pass: 'World 4 cleared: you can put a node anywhere. World 5: taking them out.',
      hints: ['for(trav = head; trav != NULL; trav = trav->next){', '(trav->data.hasPaid == 1) ? "paid" : "unpaid"', null] }
  ],
  tests: [{ stdin: SAME_ID }, { stdin: '0\n' }, { stdin: '3\nS3 Cy 1\nS2 Bo 1\nS1 Al 0\n' }]
}
];
