/* World 6 · Decide (levels 63-74): every level gives a goal and an EMPTY function -- no Step
   comments -- and the first task asks the decision before any line: is temp needed? trav? which
   trav? which stop? move or stay? print before or after free? where does the list start? where
   does the count change? search-then-insert as one if/else, an early return turned into if/else,
   and a boss that picks and builds insertSorted and deleteElem on records.

   The body is empty, so every task's code goes into the one slot (`at: ''`), in order.
   Built by tools/build-progressive.js. */
'use strict';

const AT = '';

const NO_STAR = [
  { text: '; trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' },
  { text: '(trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' }
];
const NO_AMP = { text: 'trav = (*trav)->next', say: '`(*trav)->next` is a node pointer, but trav holds the address of a POINTER. Take the address of that next field: `&(*trav)->next`.' };
const FREE_FIRST = (lhs) => ({ text: 'free(temp); ' + lhs + ' = temp->next;', say: 'After `free(temp)` the node is gone, and `temp->next` reads freed memory. Unlink first, free last.' });
const FREE_WRONG = (p) => ({ text: 'free(' + p + ');', say: 'By now `' + p + '` leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in `temp`.' });
const UNLINK = (lhs) => ({ kind: 'has', text: lhs + ' = temp->next;', alts: [lhs + ' = (' + lhs + ')->next;'] });
const STEP_IN_HEADER = { text: '*trav != NULL; trav = &(*trav)->next)', say: 'No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps.' };
const STAYS = [
  { text: 'free(temp); trav = &(*trav)->next;', say: 'After a delete, `*trav` ALREADY leads to the node after the deleted one. Stepping now skips that node. Step only in the `else`.' },
  { text: 'free(temp); } trav = &(*trav)->next;', say: 'A step after the if runs after a delete too, and skips the node that slid into place. Put it in an `else`: trav moves only past a node it keeps.' }
];
const ELSE_STEP = String.raw`    }else{
        trav = &(*trav)->next;
    }
}`;
const DELETE3 = String.raw`        temp = *trav;
        *trav = temp->next;
        free(temp);`;
const del3Checks = [{ kind: 'has', text: 'temp = *trav;' }, UNLINK('*trav'), { kind: 'has', text: 'free(temp);' }];
const mallocAlts = (type, ptr) => ({ kind: 'has', text: 'temp = malloc(sizeof(' + type + '));',
  alts: ['temp = (' + ptr + ')malloc(sizeof(' + type + '));', 'temp = (' + type + '*)malloc(sizeof(' + type + '));', 'temp = malloc(sizeof(*temp));'] });
const sizeofPtr = (ptr, node) => ({ text: 'sizeof(' + ptr + ')', say: '`' + ptr + '` is a POINTER: room for an address only. The node itself is `sizeof(' + node + ')`.' });
const NEXT_ALTS = { kind: 'has', text: 'temp->next = *trav;', alts: ['temp->next = NULL;'] };
const COUNT_UP = (lv) => ({ kind: 'has', text: lv + '++;', alts: ['++' + lv + ';', lv + ' += 1;', lv + ' = ' + lv + ' + 1;'] });
const SEARCH_ALTS = (line) => ({ kind: 'has', text: line, alts: [line.replace(/\{\}$/, ';')] });

const counts = (freeCall) => String.raw`    printf("Nodes in memory: %d\n", nodesInMemory);
    ` + freeCall + String.raw`;
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`;
const NUMS_LIB = ['readList', 'displayList', 'freeList'];
const STU_LIB = ['readStudents', 'displayStudents', 'freeStudents'];
const CLASS = '3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n';
const MEMNOTE = 'The memory counter is on: main prints how many nodes are still in memory.';
const DECIDE = `Nothing is given but the goal and an empty function. Before writing a line, decide what
it needs; the first task asks.`;

module.exports = [
{
  n: 63, title: 'Decide: is temp needed?', theme: 'nums', provided: NUMS_LIB,
  notes: `Goal: count the numbers in the list that are greater than x.

` + DECIDE + `

temp exists for a node being MADE (malloc) or GIVEN BACK (free). A function that only reads the
list has nothing for temp to hold. Ask "does this function make or free a node?" first.`,
  write: [{ sig: 'int countAbove(LinkedList head, int x)', body: '' }],
  main: String.raw`int main(void) {
    LinkedList head;
    int x;

    readList(&head);
    scanf("%d", &x);
    displayList(head);
    printf("Above %d: %d\n", x, countAbove(head, x));
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Decide: is temp needed?', at: AT, code: 'int count = 0;\nLinkedList trav;',
      checks: [{ kind: 'has', text: 'int count = 0;' }, { kind: 'has', text: 'LinkedList trav;' }],
      instruction: 'Decide what `countAbove` needs, and declare only that: `count` starting at 0, then a walker `trav`. Is `temp` one of them?',
      why: '`temp` holds a node being made (malloc) or freed (free). Counting reads the list and changes nothing, so there is nothing for temp to hold.',
      pass: 'No temp: nothing is made or freed. Still incomplete: the walk.',
      not: [{ text: 'LinkedList temp;', say: 'No temp here: it holds a node being made (malloc) or freed (free), and counting does neither. A variable nothing uses is noise (gcc warns about it).' }],
      mistakes: [{ text: 'LinkedList* trav;', say: 'Counting changes no link, so the walker stands on the nodes themselves: `LinkedList trav;`. (Level 65 is this choice.)' }],
      hints: ['A count that starts at 0, and a walker. Nothing else.', 'int count = 0; LinkedList trav;', null] },
    { title: 'The walk', at: AT, code: String.raw`
for(trav = head; trav != NULL; trav = trav->next){
    if(trav->data > x){
        count++;
    }
}`,
      checks: [{ kind: 'has', text: 'for(trav = head; trav != NULL; trav = trav->next){' }, { kind: 'has', text: 'if(trav->data > x){' }, COUNT_UP('count')],
      instruction: 'Walk every node; when its `data` is greater than `x`, add one to `count`.',
      why: 'Every node has to be looked at, so the loop runs to the end: no extra stop.',
      pass: 'Still incomplete: the answer.',
      mistakes: [{ text: 'trav->data >= x', say: '"Greater than" leaves x itself out: `>`. With `>=` a node holding x counts too.' }],
      hints: ['The level-23 walk, with an if in the body.', 'for(trav = head; trav != NULL; trav = trav->next){ if(trav->data > x){ count++; } }', null] },
    { title: 'One return', at: AT, code: '\nreturn count;',
      instruction: 'Return `count`, once, at the end.',
      why: 'SESE: one way out, after the loop.',
      pass: 'No temp, a plain walker, one return. The decision came first; the code followed.',
      hints: ['return count;', null, null] }
  ],
  tests: [{ stdin: '5\n4 8 15 16 23\n10\n' }, { stdin: '4\n10 11 10 9\n10\n' }, { stdin: '3\n1 2 3\n0\n' }, { stdin: '0\n7\n' }]
},
{
  n: 64, title: 'Decide: is trav needed?', theme: 'students', provided: STU_LIB,
  notes: `Goal: put a new student at the FRONT of the list.

` + DECIDE + `

trav is a walker: you need it when the place to work is somewhere along the list. The front
is not somewhere along: it is *head, and you already have head. A new node does need temp.`,
  write: [{ sig: 'void addFront(StudentList* head, Student s)', body: '' }],
  main: String.raw`int main(void) {
    StudentList head;
    Student s;

    readStudents(&head);
    displayStudents(head);
    scanf("%8s %32s %d", s.studID, s.name, &s.hasPaid);
    addFront(&head, s);
    displayStudents(head);
    freeStudents(&head);
    return 0;
}`,
  tasks: [
    { title: 'Decide: temp? trav?', at: AT, code: 'StudentList temp;',
      instruction: 'Decide what `addFront` needs and declare it. A new node is made here; is there anything to walk to?',
      why: 'temp holds the node malloc makes until it is linked. No walk is needed: the front is `*head`.',
      pass: 'temp yes, trav no. Still incomplete: the node.',
      not: [{ text: 'StudentList trav;', say: 'The front is `*head`, which you already have: no walk, so no trav.' },
            { text: 'StudentList* trav;', say: 'The front is `*head`, which you already have: no walk, so no trav.' }],
      hints: ['One variable: the node being made.', 'StudentList temp;', null] },
    { title: 'The node', at: AT, code: '\ntemp = malloc(sizeof(studNode));\nif(temp != NULL){',
      checks: [mallocAlts('studNode', 'StudentList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Make the node with `malloc`, and open the check that it worked.',
      why: 'malloc can fail and give NULL; everything after it uses `temp->`.',
      pass: 'Still incomplete: fill and link.',
      mistakes: [sizeofPtr('StudentList', 'studNode')],
      hints: ['temp = malloc(sizeof(studNode)); if(temp != NULL){', null, null] },
    { title: 'Fill and link', at: AT, code: String.raw`    temp->data = s;
    temp->next = *head;
    *head = temp;
}`,
      checks: [{ kind: 'has', text: 'temp->data = s;' }, { kind: 'has', text: 'temp->next = *head;' }, { kind: 'has', text: '*head = temp;' }],
      instruction: 'Put `s` in the node, point it at the old first node, make it the first. Close the if.',
      why: 'Link first, then move head: the other order loses the list.',
      pass: 'insertFirst, decided rather than copied: temp because a node is made, no trav because the place is head.',
      mistakes: [{ text: '*head = temp; temp->next = *head;', say: 'After `*head = temp;`, `*head` IS temp: the node then points at itself and the list is lost. Link first, then move head.' },
                 { text: '; head = temp;', say: '`head` is main\'s address, a copy; changing it does nothing to main. Change what it points at: `*head = temp;`.' }],
      hints: ['temp->data = s; temp->next = *head; *head = temp;', null, null] }
  ],
  tests: [{ stdin: CLASS + 'S2500 Zed 1\n' }, { stdin: '0\nS1000 Solo 0\n' }, { stdin: '1\nS2401 Ana 1\nS2300 Bo 0\n' }]
},
{
  n: 65, title: 'Decide: which trav? (looking)', theme: 'nums', provided: NUMS_LIB,
  notes: `Goal: member() -- is the number in the list? 1 or 0.

` + DECIDE + `

Two walkers exist. LinkedList trav stands ON a node: enough to look. LinkedList* trav stands
on a LINK (the address of a pointer): needed only when a link must change. member changes
nothing, and head here is the first node itself, not its address.`,
  write: [{ sig: 'int member(LinkedList head, int data)', body: '' }],
  main: String.raw`int main(void) {
    LinkedList head;
    int k, i, x;

    readList(&head);
    displayList(head);
    scanf("%d", &k);
    for(i = 0; i < k; i++){
        scanf("%d", &x);
        printf("%d: %s\n", x, member(head, x) ? "yes" : "no");
    }
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Decide: which trav?', at: AT, code: 'LinkedList trav;',
      instruction: 'Declare the walker `member` needs. It only looks: which kind of trav is that?',
      why: 'A plain walker stands on the nodes, which is all looking needs.',
      pass: 'A plain walker: nothing changes, so nothing needs a link\'s address. Still incomplete: the search.',
      not: [{ text: 'LinkedList* trav;', say: 'member only LOOKS: it changes no link. trav² (the address of a link) is for linking or unlinking. Here `head` is the first node itself, not its address, and a plain walker is all you need: `LinkedList trav;`.' },
            { text: 'LinkedList temp;', say: 'Nothing is made or freed: no temp.' }],
      hints: ['Looking needs the nodes, not the links.', 'LinkedList trav;', null] },
    { title: 'The search', at: AT, code: '\nfor(trav = head; trav != NULL && trav->data != data; trav = trav->next){}',
      checks: [SEARCH_ALTS('for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}')],
      instruction: 'Walk while there is a node AND it is not the one you want. Empty body.',
      why: 'The loop stops on the match, or at NULL when there is none.',
      pass: 'Still incomplete: the answer.',
      mistakes: [{ text: 'trav->data != data && trav != NULL', say: 'Ask "is there a node?" FIRST: `&&` stops at the first false, so `trav != NULL` must guard `trav->data`.' }],
      hints: ['for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}', null, null] },
    { title: 'The answer', at: AT, code: '\nreturn (trav == NULL) ? 0 : 1;',
      checks: [{ kind: 'has', text: 'return (trav == NULL) ? 0 : 1;',
                 alts: ['return trav == NULL ? 0 : 1;', 'return (trav != NULL) ? 1 : 0;', 'return trav != NULL ? 1 : 0;'] }],
      instruction: 'One return: `0` when trav is `NULL`, else `1`.',
      why: 'trav already holds the answer: NULL means the search found nothing.',
      pass: 'member(), decided: a plain walker, because it only looks.',
      mistakes: [{ text: '(trav == NULL) ? 1 : 0', say: 'Backwards: trav is NULL when the search found NOTHING. NULL gives 0.' }],
      hints: ['return (trav == NULL) ? 0 : 1;', null, null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n3\n8 5 15\n' }, { stdin: '0\n1\n3\n' }, { stdin: '2\n1 2\n2\n2 1\n' }]
},
{
  n: 66, title: 'Decide: which trav? (linking)', theme: 'nums', provided: NUMS_LIB,
  notes: `Goal: insertLast -- put a number at the END of the list.

` + DECIDE + `

This time a link changes: the NULL in the last node (or main's head, when the list is empty)
must point at the new node. Changing a pointer needs its address. And where does the walk
stop: on the last node, or on the NULL after it?`,
  write: [{ sig: 'void insertLast(LinkedList* head, int data)', body: '' }],
  main: String.raw`int main(void) {
    LinkedList head;
    int m, i, value;

    readList(&head);
    displayList(head);
    scanf("%d", &m);
    for(i = 0; i < m; i++){
        scanf("%d", &value);
        insertLast(&head, value);
    }
    displayList(head);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'Decide: which trav?', at: AT, code: 'LinkedList temp;\nLinkedList* trav;',
      checks: [{ kind: 'has', text: 'LinkedList temp;' }, { kind: 'has', text: 'LinkedList* trav;' }],
      instruction: 'Declare what `insertLast` needs: `temp`, then the walker. A link will change: which trav is that?',
      why: 'The new node is linked by CHANGING a pointer, so trav must hold that pointer\'s address.',
      pass: 'temp for the new node, trav² for the link. Still incomplete: the walk.',
      mistakes: [{ text: 'LinkedList trav;', say: 'A plain walker stands on a node and can\'t change the link that led to it, and on an empty list there is no node at all. The link to change is a pointer: hold its address, `LinkedList* trav;`.' }],
      hints: ['A node is made, and a link changes.', 'LinkedList temp; LinkedList* trav;', null] },
    { title: 'Decide: which stop?', at: AT, code: '\nfor(trav = head; *trav != NULL; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = head; *trav != NULL; trav = &(*trav)->next){}')],
      instruction: 'Walk trav to the NULL at the end. Empty body.',
      why: 'The NULL at the end IS the link to change. Stopping on it also works on an empty list: trav is then head itself.',
      pass: 'Still incomplete: the node.',
      mistakes: NO_STAR.concat([NO_AMP,
        { text: '(*trav)->next != NULL', say: 'That stops ON the last node\'s link (deleteLast\'s stop, level 67), and on an empty list `(*trav)->next` reads through NULL. To insert, go one further: to the NULL itself, `*trav != NULL`.' }]),
      hints: ['for(trav = head; *trav != NULL; trav = &(*trav)->next){}', null, null] },
    { title: 'The node', at: AT, code: 'temp = malloc(sizeof(node));\nif(temp != NULL){',
      checks: [mallocAlts('node', 'LinkedList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Make the node and open the check that malloc worked.',
      why: 'malloc can give NULL.',
      pass: 'Still incomplete: link it at *trav.',
      mistakes: [sizeofPtr('LinkedList', 'node')],
      hints: ['temp = malloc(sizeof(node)); if(temp != NULL){', null, null] },
    { title: 'Link at *trav', at: AT, code: String.raw`    temp->data = data;
    temp->next = *trav;
    *trav = temp;
}`,
      checks: [{ kind: 'has', text: 'temp->data = data;' }, NEXT_ALTS, { kind: 'has', text: '*trav = temp;' }],
      instruction: 'Fill the node, point it at `*trav` (NULL here), and make the link at `*trav` lead to it. Close the if.',
      why: 'The same two linking lines as insertFirst and insertSorted, at the link trav found.',
      pass: 'insertLast, decided: trav² because a link changes, and the stop on the NULL itself.',
      mistakes: [{ text: '*trav = temp; temp->next = *trav;', say: 'After `*trav = temp;`, `*trav` IS temp: the node points at itself. Point the node first, then the link.' },
                 { text: '; trav = temp;', say: '`trav = temp` moves the walker (and is the wrong type). Change the link it holds: `*trav = temp;`.' }],
      hints: ['temp->data = data; temp->next = *trav; *trav = temp;', null, null] }
  ],
  tests: [{ stdin: '2\n4 8\n2\n15 16\n' }, { stdin: '0\n3\n1 2 3\n' }, { stdin: '1\n5\n1\n6\n' }]
},
{
  n: 67, title: 'Decide: which stop?', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `Goal: deleteLast -- take the last node off, as many times as main asks.

` + DECIDE + `

Level 66 walked to the NULL at the end. Here that is too far: the link to cut is the one that
leads TO the last node, and the node to free is the one it leads to. Which condition stops
there? And is temp needed, when *trav already holds the node? ` + MEMNOTE,
  write: [{ sig: 'void deleteLast(LinkedList* head)', body: '' }],
  main: String.raw`int main(void) {
    LinkedList head;
    int times, i;

    readList(&head);
    displayList(head);
    scanf("%d", &times);
    for(i = 0; i < times; i++){
        deleteLast(&head);
        displayList(head);
    }
` + counts('freeList(&head)'),
  tasks: [
    { title: 'Decide: which trav?', at: AT, code: 'LinkedList* trav;',
      instruction: 'Declare the walker. The link that leads to the last node must become NULL: which trav?',
      why: 'A link changes, so trav holds a link\'s address. temp is not needed: `*trav` is the node itself, and nothing after it has to be kept.',
      pass: 'Still incomplete: the guard.',
      mistakes: [{ text: 'LinkedList trav;', say: 'The link that led to the last node must become NULL. Changing a pointer needs its address: `LinkedList* trav;`.' }],
      hints: ['LinkedList* trav;', null, null] },
    { title: 'The guard', at: AT, code: '\nif(*head != NULL){',
      instruction: 'Only go on when the list has a node.',
      why: 'An empty list has no last node, and the stop below reads `(*trav)->next`.',
      pass: 'Still incomplete: the walk.',
      mistakes: [{ text: '(head != NULL', say: '`head` is the address of main\'s pointer, never NULL. Ask about the pointer: `*head`.' }],
      hints: ['if(*head != NULL){', null, null] },
    { title: 'Decide: which stop?', at: AT, code: '    for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}')],
      instruction: 'Walk trav to the link that leads to the LAST node. Empty body.',
      why: 'The last node is the one whose `next` is NULL. Keep going while the node `*trav` leads to still has a next.',
      pass: 'Still incomplete: free it and cut the link.',
      mistakes: [NO_AMP, { text: 'head; *trav != NULL;', say: 'That walks past the last node to the NULL after it: nothing there to free, and the link to cut is behind you. Stop one earlier: `(*trav)->next != NULL`.' }],
      hints: ['Ask about the node ahead: (*trav)->next.', 'for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}', null] },
    { title: 'Free and cut', at: AT, code: String.raw`    free(*trav);
    *trav = NULL;
}`,
      checks: [{ kind: 'has', text: 'free(*trav);' }, { kind: 'has', text: '*trav = NULL;' }],
      instruction: 'Free the last node, then make the link that led to it NULL. Close the if.',
      why: 'The link still holds the freed node\'s address until it is cut: it becomes the new end.',
      pass: 'deleteLast, decided: the stop asks about the node ahead, and no temp is needed.',
      mistakes: [{ text: '*trav = NULL; free(*trav);', say: 'Cutting first loses the node: `free(*trav)` then frees NULL and the node leaks (the counter shows it). Free first, then cut.' },
                 { text: 'free(trav);', say: 'trav is the address of a next FIELD (or of head), not something malloc gave. Free the node: `free(*trav);`.' }],
      hints: ['free(*trav); *trav = NULL;', null, null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n2\n' }, { stdin: '1\n9\n1\n' }, { stdin: '2\n1 2\n3\n' }, { stdin: '0\n1\n' }]
},
{
  n: 68, title: 'Decide: move or stay?', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `Goal: delete every number greater than x.

` + DECIDE + `

After a delete, *trav already leads to the node that came next. Does trav move then, or stay?
And who moves it: the loop's header, or the body? ` + MEMNOTE,
  write: [{ sig: 'void deleteAbove(LinkedList* head, int x)', body: '' }],
  main: String.raw`int main(void) {
    LinkedList head;
    int x;

    readList(&head);
    scanf("%d", &x);
    displayList(head);
    printf("Delete above %d\n", x);
    deleteAbove(&head, x);
    displayList(head);
` + counts('freeList(&head)'),
  tasks: [
    { title: 'temp and trav', at: AT, code: 'LinkedList temp;\nLinkedList* trav;',
      checks: [{ kind: 'has', text: 'LinkedList temp;' }, { kind: 'has', text: 'LinkedList* trav;' }],
      instruction: 'Declare `temp`, then `trav`. (Nodes are freed and links change: you can say why each.)',
      why: 'temp holds each node being freed; trav² holds the link that skips it.',
      pass: 'Still incomplete: the loop.',
      hints: ['LinkedList temp; LinkedList* trav;', null, null] },
    { title: 'Decide: does the header step?', at: AT, code: '\nfor(trav = head; *trav != NULL;){',
      instruction: 'Open the loop over every link. Decide whether its header has a step.',
      why: 'Only the body knows whether this node was deleted, so only the body can decide whether trav moves.',
      pass: 'No step in the header. Still incomplete: the delete.',
      not: [STEP_IN_HEADER],
      mistakes: NO_STAR,
      hints: ['for(trav = head; *trav != NULL;){', null, null] },
    { title: 'Delete a match', at: AT, code: String.raw`    if((*trav)->data > x){
` + DELETE3,
      checks: [{ kind: 'has', text: 'if((*trav)->data > x){' }].concat(del3Checks),
      instruction: 'When the node holds a number greater than `x`: hold it, unlink it, free it.',
      why: 'The three moves of every delete, at the link trav is on.',
      pass: 'Still incomplete: what trav does next.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav'),
                 { text: '(*trav)->data >= x', say: '"Greater than" keeps x itself: `>`.' }],
      hints: ['if((*trav)->data > x){ temp = *trav; *trav = temp->next; free(temp);', null, null] },
    { title: 'Decide: move or stay?', at: AT, code: ELSE_STEP,
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Decide when trav moves, and write it. Close the loop.',
      why: 'After a delete `*trav` already leads to the next node, which has not been checked: stay. Past a node you keep: move.',
      pass: 'deleteAll, decided: trav stays after a delete, and moves only in the else.',
      not: STAYS,
      hints: ['It moves only past a node it keeps.', '}else{ trav = &(*trav)->next; } }', null] }
  ],
  tests: [{ stdin: '6\n9 3 12 15 4 20\n10\n' }, { stdin: '3\n1 2 3\n9\n' }, { stdin: '3\n50 60 70\n10\n' }, { stdin: '0\n1\n' }]
},
{
  n: 69, title: 'Decide: print before or after free?', theme: 'board', memcount: true, provided: ['readBoard', 'displayBoard', 'freeBoard'],
  notes: `Goal: drop every entry whose score is below min, and say who was dropped.

` + DECIDE + `

The line that says who was dropped reads the entry. Where does it go: before free, or after?
And through which pointer: temp, or *trav? ` + MEMNOTE,
  write: [{ sig: 'void dropBelow(Board* head, int min)', body: '' }],
  main: String.raw`int main(void) {
    Board head;
    int min;

    readBoard(&head);
    scanf("%d", &min);
    displayBoard(head);
    printf("Drop below %d\n", min);
    dropBelow(&head, min);
    displayBoard(head);
` + counts('freeBoard(&head)'),
  tasks: [
    { title: 'temp and trav', at: AT, code: 'Board temp;\nBoard* trav;',
      checks: [{ kind: 'has', text: 'Board temp;' }, { kind: 'has', text: 'Board* trav;' }],
      instruction: 'Declare `temp`, then `trav`, in the board\'s own types.',
      why: 'Entries are freed (temp) and links change (trav²).',
      pass: 'Still incomplete: the loop.',
      hints: ['Board temp; Board* trav;', null, null] },
    { title: 'The loop and the test', at: AT, code: '\nfor(trav = head; *trav != NULL;){\n    if((*trav)->data.score < min){',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL;){' }, { kind: 'has', text: 'if((*trav)->data.score < min){' }],
      instruction: 'The loop with no step, and the test: the entry\'s `score` is below `min`.',
      why: 'The same loop as level 68: the body decides when trav moves.',
      pass: 'Still incomplete: the delete.',
      not: [STEP_IN_HEADER],
      mistakes: NO_STAR.concat([{ text: '(*trav)->data.score <= min', say: '"Below min" keeps a score of exactly min: `<`.' }]),
      hints: ['for(trav = head; *trav != NULL;){ if((*trav)->data.score < min){', null, null] },
    { title: 'Hold and unlink', at: AT, code: '        temp = *trav;\n        *trav = temp->next;',
      checks: [{ kind: 'has', text: 'temp = *trav;' }, UNLINK('*trav')],
      instruction: 'Hold the entry in temp, and unlink it.',
      why: 'From here on, `*trav` leads to the next entry, and only temp knows the dropped one.',
      pass: 'Still incomplete: say who it was, and free it.',
      hints: ['temp = *trav; *trav = temp->next;', null, null] },
    { title: 'Decide: print, then free', at: AT, code: String.raw`        printf("Dropped: %s %d\n", temp->data.name, temp->data.score);
        free(temp);`,
      checks: [{ kind: 'has', text: String.raw`printf("Dropped: %s %d\n", temp->data.name, temp->data.score);` }, { kind: 'has', text: 'free(temp);' }],
      instruction: 'Print `Dropped: <name> <score>` from the entry, and free it. Decide the order, and which pointer to read.',
      why: 'Print while the entry still exists, through temp: `*trav` already leads to the next one.',
      pass: 'Still incomplete: the else.',
      mistakes: [{ text: 'free(temp); printf(', say: 'After `free(temp)` the entry is gone: `temp->data.name` reads freed memory. Print first, then free.' },
                 { text: '(*trav)->data.name', say: 'After the unlink, `*trav` leads to the NEXT entry. The one being dropped is in `temp`.' }],
      hints: ['Read through temp, before free.', String.raw`printf("Dropped: %s %d\n", temp->data.name, temp->data.score); free(temp);`, null] },
    { title: 'Move or stay', at: AT, code: ELSE_STEP,
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Step past an entry you keep, and close the loop.',
      why: 'After a drop, trav stays on the link: the next entry slid into it.',
      pass: 'Print before free, through temp. Every delete that reports what it removed does it this way.',
      not: STAYS,
      hints: ['}else{ trav = &(*trav)->next; } }', null, null] }
  ],
  tests: [{ stdin: '5\nAna 90\nCy 75\nEve 60\nBen 40\nDee 30\n50\n' }, { stdin: '2\nAl 10\nBo 20\n50\n' }, { stdin: '2\nAl 70\nBo 80\n50\n' }, { stdin: '0\n50\n' }]
},
{
  n: 70, title: 'Decide: where does the list start?', theme: 'playlist', provided: ['displayPlaylist', 'freeSongs'],
  notes: `Goal: add a song at the END of a playlist, and count it.

` + DECIDE + `

New here: the list is not main's head. It lives INSIDE a struct: pl->songs is the pointer to
the first song, and pl->songCount is a number the struct keeps by hand. So where does trav
start? (The exam's Post is this shape: &p->comments.)`,
  write: [{ sig: 'void addSong(Playlist* pl, Song s)', body: '' }],
  main: String.raw`int main(void) {
    Playlist pl;
    Song s;
    int n, i;

    strcpy(pl.name, "Roadtrip");
    pl.songs = NULL;
    pl.songCount = 0;
    scanf("%d", &n);
    for(i = 0; i < n; i++){
        scanf("%20s %d", s.title, &s.seconds);
        addSong(&pl, s);
    }
    displayPlaylist(pl);
    freeSongs(&pl);
    return 0;
}`,
  tasks: [
    { title: 'temp and trav', at: AT, code: 'SongList temp;\nSongList* trav;',
      checks: [{ kind: 'has', text: 'SongList temp;' }, { kind: 'has', text: 'SongList* trav;' }],
      instruction: 'Declare `temp`, then `trav`, in the song list\'s types.',
      why: 'A node is made; a link (the NULL at the end) changes.',
      pass: 'Still incomplete: the walk.',
      hints: ['SongList temp; SongList* trav;', null, null] },
    { title: 'Decide: where does it start?', at: AT, code: '\nfor(trav = &pl->songs; *trav != NULL; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = &pl->songs; *trav != NULL; trav = &(*trav)->next){}')],
      instruction: 'Walk trav to the NULL at the end. Decide where it starts: there is no `head`.',
      why: 'The list\'s first pointer is the one inside the playlist, `pl->songs`. trav holds a pointer\'s address: `&pl->songs`.',
      pass: 'Still incomplete: the node.',
      mistakes: NO_STAR.concat([NO_AMP,
        { text: '(trav = pl->songs;', say: '`pl->songs` is the first SONG (a SongList). trav holds the address of a POINTER: start at the pointer inside the playlist, `&pl->songs`.' },
        { text: '(trav = head;', say: 'There is no head: the list lives inside the playlist. Its first pointer is `pl->songs`, so trav starts at `&pl->songs`.' },
        { text: '(trav = &pl;', say: '`&pl` is the address of the pointer to the PLAYLIST, not a link in the list. Start at `&pl->songs`.' }]),
      hints: ['The first link is pl->songs. trav holds its address.', 'for(trav = &pl->songs; *trav != NULL; trav = &(*trav)->next){}', null] },
    { title: 'The node', at: AT, code: 'temp = malloc(sizeof(songNode));\nif(temp != NULL){',
      checks: [mallocAlts('songNode', 'SongList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Make the node and check malloc.',
      why: 'As always: malloc can give NULL.',
      pass: 'Still incomplete: link and count.',
      mistakes: [sizeofPtr('SongList', 'songNode')],
      hints: ['temp = malloc(sizeof(songNode)); if(temp != NULL){', null, null] },
    { title: 'Link, and count it', at: AT, code: String.raw`    temp->data = s;
    temp->next = *trav;
    *trav = temp;
    pl->songCount++;
}`,
      checks: [{ kind: 'has', text: 'temp->data = s;' }, NEXT_ALTS, { kind: 'has', text: '*trav = temp;' }, COUNT_UP('pl->songCount')],
      instruction: 'Fill and link the node, then add one to the playlist\'s `songCount`. Close the if.',
      why: 'Nothing counts the songs for you: the struct only knows what you tell it. Count inside the if: only a song that was added.',
      pass: 'A list inside a struct: start at `&pl->songs`, count by hand. That is the exam\'s addComment.',
      mistakes: [{ text: '} pl->songCount++;', say: 'After the if, the count goes up even when malloc failed and nothing was added. Count inside, right after linking.' },
                 { text: 'pl.songCount', say: '`pl` is a pointer to the playlist: its fields are `pl->songCount`.' }],
      hints: ['temp->data = s; temp->next = *trav; *trav = temp; pl->songCount++;', null, null] }
  ],
  tests: [{ stdin: '3\nIntro 95\nDrive 241\nHome 180\n' }, { stdin: '0\n' }, { stdin: '1\nSolo 60\n' }]
},
{
  n: 71, title: 'Decide: where does the count change?', theme: 'playlist', memcount: true, provided: ['addSong', 'displayPlaylist', 'freeSongs'],
  notes: `Goal: remove the song with a given title, and keep songCount right.

` + DECIDE + `

Level 70 counted up inside the if that made the node. Removing counts down: where exactly?
After the loop? In the found branch? A title that is not in the playlist is the test.
addSong is level 70's answer, given. ` + MEMNOTE,
  write: [{ sig: 'void removeSong(Playlist* pl, char title[])', body: '' }],
  main: String.raw`int main(void) {
    Playlist pl;
    Song s;
    char title[21];
    int n, i;

    strcpy(pl.name, "Roadtrip");
    pl.songs = NULL;
    pl.songCount = 0;
    scanf("%d", &n);
    for(i = 0; i < n; i++){
        scanf("%20s %d", s.title, &s.seconds);
        addSong(&pl, s);
    }
    scanf("%20s", title);
    displayPlaylist(pl);
    printf("Remove %s\n", title);
    removeSong(&pl, title);
    displayPlaylist(pl);
` + counts('freeSongs(&pl)'),
  tasks: [
    { title: 'temp and trav', at: AT, code: 'SongList temp;\nSongList* trav;',
      checks: [{ kind: 'has', text: 'SongList temp;' }, { kind: 'has', text: 'SongList* trav;' }],
      instruction: 'Declare `temp`, then `trav`.',
      why: 'A node is freed; the link before it changes.',
      pass: 'Still incomplete: the search.',
      hints: ['SongList temp; SongList* trav;', null, null] },
    { title: 'Search by title', at: AT, code: '\nfor(trav = &pl->songs; *trav != NULL && strcmp((*trav)->data.title, title) != 0; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = &pl->songs; *trav != NULL && strcmp((*trav)->data.title, title) != 0; trav = &(*trav)->next){}')],
      instruction: 'Starting at the playlist\'s own link, walk past every song whose `title` is not `title`. Empty body.',
      why: 'deleteElem\'s search, in a list that lives in a struct.',
      pass: 'Still incomplete: the delete.',
      mistakes: NO_STAR.concat([NO_AMP,
        { text: '(*trav)->data.title != title', say: '`!=` on char arrays compares addresses. Compare letters: `strcmp((*trav)->data.title, title) != 0`.' },
        { text: '(trav = pl->songs;', say: 'trav holds a pointer\'s ADDRESS: `&pl->songs`.' }]),
      hints: ['for(trav = &pl->songs; *trav != NULL && strcmp(...) != 0; trav = &(*trav)->next){}', null, null] },
    { title: 'Found? Then delete', at: AT, code: String.raw`if(*trav != NULL){
    temp = *trav;
    *trav = temp->next;
    free(temp);`,
      checks: [{ kind: 'has', text: 'if(*trav != NULL){' }].concat(del3Checks),
      instruction: 'If the search stopped on a song: hold, unlink, free.',
      why: 'Only delete what the search found.',
      pass: 'Still incomplete: the count.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav')],
      hints: ['if(*trav != NULL){ temp = *trav; *trav = temp->next; free(temp);', null, null] },
    { title: 'Decide: where does count-- go?', at: AT, code: '    pl->songCount--;\n}',
      checks: [{ kind: 'has', text: 'pl->songCount--;', alts: ['--pl->songCount;', 'pl->songCount -= 1;', 'pl->songCount = pl->songCount - 1;'] }],
      instruction: 'Take one off `songCount` where it is true that a song left, and close the if.',
      why: 'Only the found branch removed a song. A title that is not there must leave the count alone.',
      pass: 'The count changes with the node: up where one is linked, down where one is freed. The exam\'s deleteFlagged does exactly this.',
      mistakes: [{ text: '} pl->songCount--;', say: 'After the if, the count goes down even when no song had that title. It belongs with the delete, inside the if.' }],
      hints: ['Right after free(temp), inside the if.', null, null] }
  ],
  tests: [{ stdin: '3\nIntro 95\nDrive 241\nHome 180\nDrive\n' }, { stdin: '2\nIntro 95\nHome 180\nNope\n' }, { stdin: '1\nSolo 60\nSolo\n' }, { stdin: '3\nA 1\nB 2\nC 3\nC\n' }]
},
{
  n: 72, title: 'Decide: search, then insert -- one if/else', theme: 'students', provided: STU_LIB,
  notes: `Goal: add a student only if their ID is not on the list yet; otherwise say so.

` + DECIDE + `

Two jobs: a search, then (maybe) an insert. SESE has no early return, so "already there" and
"insert" are the two branches of ONE if/else. And look where a search that found nothing
leaves trav: on the NULL at the end, exactly where a new student goes.`,
  write: [{ sig: 'void addUnique(StudentList* head, Student s)', body: '' }],
  main: String.raw`int main(void) {
    StudentList head;
    Student s;
    int m, i;

    readStudents(&head);
    scanf("%d", &m);
    for(i = 0; i < m; i++){
        scanf("%8s %32s %d", s.studID, s.name, &s.hasPaid);
        addUnique(&head, s);
    }
    displayStudents(head);
    freeStudents(&head);
    return 0;
}`,
  tasks: [
    { title: 'temp and trav', at: AT, code: 'StudentList temp;\nStudentList* trav;',
      checks: [{ kind: 'has', text: 'StudentList temp;' }, { kind: 'has', text: 'StudentList* trav;' }],
      instruction: 'Declare `temp`, then `trav`.',
      why: 'Maybe a node is made; a link changes when it is.',
      pass: 'Still incomplete: the search.',
      hints: ['StudentList temp; StudentList* trav;', null, null] },
    { title: 'The search', at: AT, code: '\nfor(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) != 0; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) != 0; trav = &(*trav)->next){}')],
      instruction: 'Walk past every student whose `studID` is not `s.studID`. Empty body.',
      why: 'It stops on the student with that ID, or on the NULL at the end.',
      pass: 'Still incomplete: decide what happens next.',
      mistakes: NO_STAR.concat([NO_AMP,
        { text: '(*trav)->data.studID != s.studID', say: '`!=` on char arrays compares addresses. `strcmp((*trav)->data.studID, s.studID) != 0`.' }]),
      hints: ['for(trav = head; *trav != NULL && strcmp(...) != 0; trav = &(*trav)->next){}', null, null] },
    { title: 'Decide: one if/else', at: AT, code: String.raw`if(*trav != NULL){
    printf("Already listed: %s\n", s.studID);
}else{`,
      checks: [{ kind: 'has', text: 'if(*trav != NULL){' }, { kind: 'has', text: String.raw`printf("Already listed: %s\n", s.studID);` }, { kind: 'has', text: '}else{' }],
      instruction: 'If the search stopped on a student, print `Already listed: <studID>`. Open the `else` for the insert.',
      why: 'SESE: no early return. Found means print; else means insert. One if/else, one exit.',
      pass: 'Still incomplete: the insert.',
      not: [{ text: 'return;', say: 'SESE: no early return. Put the insert in the `else`, and the function ends in one place.' }],
      mistakes: [NO_STAR[1]],
      hints: ['if(*trav != NULL){ printf(...); }else{', null, null] },
    { title: 'Insert where the search stopped', at: AT, code: String.raw`    temp = malloc(sizeof(studNode));
    if(temp != NULL){
        temp->data = s;
        temp->next = *trav;
        *trav = temp;
    }
}`,
      checks: [mallocAlts('studNode', 'StudentList'), { kind: 'has', text: 'if(temp != NULL){' }, { kind: 'has', text: 'temp->data = s;' }, NEXT_ALTS, { kind: 'has', text: '*trav = temp;' }],
      instruction: 'In the else: make the node, check it, fill it and link it at `*trav`. Close both.',
      why: 'A search that found nothing leaves trav on the NULL at the end: the new student goes right there. No second walk.',
      pass: 'Search, then insert, as one if/else. The exam\'s enqueueStudent is this, with a sorted second walk.',
      mistakes: [{ text: '*trav = temp; temp->next = *trav;', say: 'After `*trav = temp;`, `*trav` IS temp: the node points at itself. Point the node first.' }],
      hints: ['temp = malloc(sizeof(studNode)); if(temp != NULL){ temp->data = s; temp->next = *trav; *trav = temp; }', null, null] }
  ],
  tests: [{ stdin: CLASS + '2\nS2500 Zed 1\nS2399 Ben 0\n' }, { stdin: '0\n2\nS1 Al 1\nS1 Al 1\n' }, { stdin: CLASS + '1\nS2401 Ana 1\n' }]
},
{
  n: 73, title: 'Decide: no early return', theme: 'nums', provided: NUMS_LIB,
  notes: `Goal: the position of x in the list (the first node is 1), or 0 when x is not there.

` + DECIDE + `

The quick way returns from inside the loop the moment it finds x, and returns 0 after it:
two returns, and SESE allows one. Instead the loop's own condition stops on the match, a
variable holds the answer, and an if fixes it up when nothing was found.`,
  write: [{ sig: 'int position(LinkedList head, int x)', body: '' }],
  main: String.raw`int main(void) {
    LinkedList head;
    int k, i, x, pos;

    readList(&head);
    displayList(head);
    scanf("%d", &k);
    for(i = 0; i < k; i++){
        scanf("%d", &x);
        pos = position(head, x);
        if(pos == 0){
            printf("%d: not in the list\n", x);
        }else{
            printf("%d: at position %d\n", x, pos);
        }
    }
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'The answer and the walker', at: AT, code: 'int pos = 1;\nLinkedList trav;',
      checks: [{ kind: 'has', text: 'int pos = 1;' }, { kind: 'has', text: 'LinkedList trav;' }],
      instruction: 'Declare `pos` starting at 1 (the first node\'s position), then a plain walker `trav`.',
      why: 'pos is the answer, kept in a variable so the function can return it once, at the end.',
      pass: 'Still incomplete: the search.',
      hints: ['int pos = 1; LinkedList trav;', null, null] },
    { title: 'The search, counting', at: AT, code: String.raw`
for(trav = head; trav != NULL && trav->data != x; trav = trav->next){
    pos++;
}`,
      checks: [{ kind: 'has', text: 'for(trav = head; trav != NULL && trav->data != x; trav = trav->next){' }, COUNT_UP('pos')],
      instruction: 'Search for `x` with the loop\'s own condition, adding one to `pos` for each node walked past.',
      why: 'The condition stops ON the match: no break, no return in the loop.',
      pass: 'Still incomplete: the not-found case.',
      not: [{ text: 'break;', say: 'SESE: no break. Put "not found yet" in the loop\'s condition and it stops on the match by itself.' }],
      mistakes: [{ text: 'trav->data != x && trav != NULL', say: 'Ask "is there a node?" FIRST, so it guards `trav->data`.' }],
      hints: ['for(trav = head; trav != NULL && trav->data != x; trav = trav->next){ pos++; }', null, null] },
    { title: 'Decide: no early return', at: AT, code: String.raw`if(trav == NULL){
    pos = 0;
}`,
      checks: [{ kind: 'has', text: 'if(trav == NULL){' }, { kind: 'has', text: 'pos = 0;' }],
      instruction: 'When the search fell off the end, the answer is 0: set it, don\'t return it.',
      why: 'An if that fixes the answer instead of a second return: the function still has one exit.',
      pass: 'Still incomplete: the one return.',
      not: [{ text: 'return 0;', say: 'Two returns break SESE. Set `pos = 0;` in an if, and return pos once, at the end.' }],
      hints: ['if(trav == NULL){ pos = 0; }', null, null] },
    { title: 'One return', at: AT, code: 'return pos;',
      instruction: 'Return `pos`, at the end.',
      why: 'Single exit: every path reaches this line.',
      pass: 'An early return, turned into a variable and an if. Every SESE answer in the exam does this.',
      hints: ['return pos;', null, null] }
  ],
  tests: [{ stdin: '4\n4 8 15 16\n3\n15 4 99\n' }, { stdin: '0\n1\n5\n' }, { stdin: '3\n7 7 7\n1\n7\n' }]
},
{
  n: 74, title: 'BOSS: Pick and build', theme: 'board', boss: true, memcount: true, provided: ['displayBoard', 'freeBoard'],
  notes: `Boss of World 6: two empty functions on the leaderboard, and only goals.

addEntry puts an entry where it belongs: highest score first, a new entry after the ones with
an equal score. removeEntry takes off the entry with a given name, if there is one.

Pick the pattern for each from what you have built, decide every variable, stop and step,
and build them. ` + MEMNOTE,
  write: [
    { sig: 'void addEntry(Board* head, Entry e)', body: '' },
    { sig: 'void removeEntry(Board* head, char name[])', body: '' }
  ],
  main: String.raw`int main(void) {
    Board head = NULL;
    Entry e;
    char cmd[4];
    int n, i;

    scanf("%d", &n);
    for(i = 0; i < n; i++){
        scanf("%3s", cmd);
        if(strcmp(cmd, "ADD") == 0){
            scanf("%20s %d", e.name, &e.score);
            addEntry(&head, e);
        }else{
            scanf("%20s", e.name);
            removeEntry(&head, e.name);
        }
    }
    displayBoard(head);
` + counts('freeBoard(&head)'),
  tasks: [
    { title: 'addEntry: decide the variables', at: AT, code: 'Board temp;\nBoard* trav;',
      checks: [{ kind: 'has', text: 'Board temp;' }, { kind: 'has', text: 'Board* trav;' }],
      instruction: 'In `addEntry`, declare what a sorted insert needs.',
      why: 'A node is made (temp) at a link that changes (trav²).',
      pass: 'Still incomplete: the walk.',
      hints: ['Board temp; Board* trav;', null, null] },
    { title: 'addEntry: which walk?', at: AT, code: '\nfor(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next){}')],
      instruction: 'Walk past every entry that stays in front of the new one. Empty body.',
      why: 'Higher scores and equal scores stay in front: `>=`.',
      pass: 'Still incomplete: the node.',
      mistakes: NO_STAR.concat([NO_AMP,
        { text: '(*trav)->data.score > e.score', say: 'With `>`, a new 90 goes IN FRONT of the 90s already there. Equal scores keep their order of arrival: `>=`.' },
        { text: '(*trav)->data.score <= e.score', say: 'That sorts lowest first. The board walks past higher and equal scores: `>= e.score`.' }]),
      hints: ['insertSorted, by score, highest first.', null, null] },
    { title: 'addEntry: node and link', at: AT, code: String.raw`temp = malloc(sizeof(entryNode));
if(temp != NULL){
    temp->data = e;
    temp->next = *trav;
    *trav = temp;
}`,
      checks: [mallocAlts('entryNode', 'Board'), { kind: 'has', text: 'if(temp != NULL){' }, { kind: 'has', text: 'temp->data = e;' }, { kind: 'has', text: 'temp->next = *trav;' }, { kind: 'has', text: '*trav = temp;' }],
      instruction: 'Make the node, check it, fill it, link it at `*trav`.',
      why: 'The linking lines of every insert.',
      pass: 'addEntry done. Still incomplete: removeEntry.',
      mistakes: [sizeofPtr('Board', 'entryNode'), { text: '*trav = temp; temp->next = *trav;', say: 'After `*trav = temp;`, `*trav` IS temp. Point the node first.' }],
      hints: ['temp = malloc(sizeof(entryNode)); if(temp != NULL){ ... }', null, null] },
    { title: 'removeEntry: decide the variables', fn: 'removeEntry', at: AT, code: 'Board temp;\nBoard* trav;',
      checks: [{ kind: 'has', text: 'Board temp;' }, { kind: 'has', text: 'Board* trav;' }],
      instruction: 'In `removeEntry`, declare what deleteElem needs.',
      why: 'The entry freed (temp), the link that skips it (trav²).',
      pass: 'Still incomplete: the search.',
      hints: ['Board temp; Board* trav;', null, null] },
    { title: 'removeEntry: which search?', fn: 'removeEntry', at: AT, code: '\nfor(trav = head; *trav != NULL && strcmp((*trav)->data.name, name) != 0; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = head; *trav != NULL && strcmp((*trav)->data.name, name) != 0; trav = &(*trav)->next){}')],
      instruction: 'Walk past every entry whose `name` is not `name`. Empty body.',
      why: 'It stops on the link that leads to that entry, or on the NULL at the end.',
      pass: 'Still incomplete: the delete.',
      mistakes: NO_STAR.concat([NO_AMP,
        { text: '(*trav)->data.name != name', say: '`!=` on char arrays compares addresses: `strcmp((*trav)->data.name, name) != 0`.' }]),
      hints: ['deleteElem\'s search, by name.', null, null] },
    { title: 'removeEntry: found? then delete', fn: 'removeEntry', at: AT, code: String.raw`if(*trav != NULL){
    temp = *trav;
    *trav = temp->next;
    free(temp);
}`,
      checks: [{ kind: 'has', text: 'if(*trav != NULL){' }].concat(del3Checks),
      instruction: 'Only if found: hold, unlink, free.',
      why: 'A name that is not on the board deletes nothing.',
      pass: 'World 6 cleared: you pick the pattern now, not the Step comments. World 7: the exam\'s own problems, piece by piece.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav')],
      hints: ['if(*trav != NULL){ temp = *trav; *trav = temp->next; free(temp); }', null, null] }
  ],
  tests: [{ stdin: '6\nADD Ana 70\nADD Ben 90\nADD Cy 70\nDEL Ana\nADD Dee 100\nDEL Zed\n' },
          { stdin: '3\nADD A 5\nDEL A\nDEL A\n' }, { stdin: '4\nADD A 1\nADD B 2\nADD C 3\nDEL B\n' }, { stdin: '0\n' }]
}
];
