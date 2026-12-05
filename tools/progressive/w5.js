/* World 5 · Cutting nodes (levels 47-62): deleteFirst, deleteLast's other
   stop, deleteElem (search, found check, unlink and free), deleteAll's loop
   with no step and why trav stays after a delete, flags, printing before
   free, deleteMultiples' SESE guard, freeList, and a boss -- all under the
   memory counter. Built by tools/build-progressive.js. */
'use strict';

const NO_STAR = [
  { text: '; trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' },
  { text: '(trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' }
];
const NO_AMP = { text: 'trav = (*trav)->next', say: '`(*trav)->next` is a node pointer, but trav holds the address of a POINTER. Take the address of that next field: `&(*trav)->next`.' };
const FREE_FIRST = (lhs) => ({ text: 'free(temp); ' + lhs + ' = temp->next;', say: 'After `free(temp)` the node is gone, and `temp->next` reads freed memory. Unlink first, free last.' });
const FREE_WRONG = (p) => ({ text: 'free(' + p + ');', say: 'By now `' + p + '` leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in `temp`.' });
const UNLINK = (lhs) => ({ kind: 'has', text: lhs + ' = temp->next;', alts: [lhs + ' = (' + lhs + ')->next;'] });
const LOOP_NO_STEP = 'for(trav = head; *trav != NULL;){';
const STEP_IN_HEADER = { text: '*trav != NULL; trav = &(*trav)->next)', say: 'No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps.' };
const STAYS = [
  { text: 'free(temp); trav = &(*trav)->next;', say: 'After a delete, `*trav` ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the `else`.' },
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

const COUNTS = String.raw`    printf("Nodes in memory: %d\n", nodesInMemory);
    freeList(&head);
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`;
const STU_COUNTS = COUNTS.replace('freeList', 'freeStudents');
const timesMain = (fn) => String.raw`int main(void) {
    LinkedList head;
    int times, i;

    readList(&head);
    displayList(head);
    scanf("%d", &times);
    for(i = 0; i < times; i++){
        ` + fn + String.raw`(&head);
        displayList(head);
    }
` + COUNTS;
const valueMain = (fn, label) => String.raw`int main(void) {
    LinkedList head;
    int x;

    readList(&head);
    scanf("%d", &x);
    displayList(head);
    printf("` + label + String.raw` %d\n", x);
    ` + fn + String.raw`(&head, x);
    displayList(head);
` + COUNTS;
const studentMain = (call) => String.raw`int main(void) {
    StudentList head;

    readStudents(&head);
    displayStudents(head);
    ` + call + String.raw`;
    displayStudents(head);
` + STU_COUNTS;
const NUMS_LIB = ['readList', 'displayList', 'freeList'];
const STU_LIB = ['readStudents', 'displayStudents', 'freeStudents'];
const CLASS = '3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n';
const CLASS2 = '5\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\nS2412 Eve 0\n';
const SEVENS = [{ stdin: '6\n7 3 7 7 4 7\n7\n' }, { stdin: '3\n1 2 3\n9\n' }, { stdin: '3\n5 5 5\n5\n' }, { stdin: '0\n1\n' }];
const MEMNOTE = 'The memory counter is on: main prints how many nodes are still in memory.';

module.exports = [
{
  n: 47, title: 'deleteFirst: the guard and 3 lines', theme: 'students', memcount: true, provided: STU_LIB,
  notes: `Back to deleteFirst (level 19), with records. Every delete in this world is the same three
moves: hold the node in temp, unlink it, free temp. Only WHERE the link is changes.

Here the link is main's head: *head. ` + MEMNOTE,
  write: [{ sig: 'void deleteFirst(StudentList* head)', body: String.raw`    /*Step 1: Declare temp.*/

    /*Step 2: Only delete when the list is not empty.*/

        /*Step 3: Hold the first node in temp, move head past it, free temp. Close the if.*/
` }],
  main: String.raw`int main(void) {
    StudentList head;
    int times, i;

    readStudents(&head);
    displayStudents(head);
    scanf("%d", &times);
    for(i = 0; i < times; i++){
        deleteFirst(&head);
        displayStudents(head);
    }
` + STU_COUNTS,
  tasks: [
    { title: 'temp', at: 'Step 1:', code: 'StudentList temp;',
      instruction: 'Under Step 1, declare `temp`.',
      why: 'Once head moves on, temp is the only thing that still knows where the old first node is.',
      pass: 'Still incomplete: the guard.',
      hints: ['StudentList temp;', 'The list\'s pointer type.', null] },
    { title: 'The guard', at: 'Step 2:', code: 'if(*head != NULL){',
      instruction: 'Under Step 2, open `if(*head != NULL){`.',
      why: 'An empty list has no first node, and `temp->next` on NULL crashes.',
      pass: 'Still incomplete: the three moves.',
      mistakes: [{ text: '(head != NULL', say: '`head` is the address of main\'s pointer, never NULL here. Ask about the pointer: `*head`.' }],
      hints: ['*head is the first node.', 'if(*head != NULL){', null] },
    { title: 'Hold, unlink, free', at: 'Step 3:', code: String.raw`    temp = *head;
    *head = temp->next;
    free(temp);
}`,
      checks: [{ kind: 'has', text: 'temp = *head;' }, UNLINK('*head'), { kind: 'has', text: 'free(temp);' }],
      instruction: 'Under Step 3: `temp = *head;`, then `*head = temp->next;`, then `free(temp);`, and close the `if`.',
      why: 'Hold it so it can be freed, unlink it while it still exists, free it last.',
      pass: 'The three moves. Every delete in this world is these, at a different link.',
      mistakes: [FREE_FIRST('*head'), FREE_WRONG('*head'),
        { text: '*head = (*head)->next; temp = *head;', say: 'Moving head first means temp then holds the SECOND node: the first is never freed (the counter shows it), and the second is. Hold it first: `temp = *head;`.' }],
      hints: ['temp = *head; *head = temp->next; free(temp);', 'Then } to close the if.', null] }
  ],
  tests: [{ stdin: CLASS + '1\n' }, { stdin: CLASS + '3\n' }, { stdin: '0\n1\n' }]
},
{
  n: 48, title: 'deleteLast: a different stop', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `To delete the last node, trav must stop ON the link that leads to it, not on the NULL
after it. So the stop asks about the node ahead: keep going while (*trav)->next is not
NULL.

No *trav != NULL check is needed: the guard makes sure the list has a node, and each step
lands on a link that leads to one. ` + MEMNOTE,
  write: [{ sig: 'void deleteLast(LinkedList* head)', body: String.raw`    LinkedList* trav;

    if(*head != NULL){
        /*Step 1: Walk trav to the LAST node's link: keep going while the node *trav leads to has a
                  next. Empty body.*/

        /*Given: free the last node and cut the link that led to it (level 49).*/
        free(*trav);
        *trav = NULL;
    }
` }],
  main: timesMain('deleteLast'),
  tasks: [
    { title: 'Start and the stop', at: 'Step 1:', code: '    for(trav = head; (*trav)->next != NULL;',
      instruction: 'Under Step 1, write the start and the stop: `for(trav = head; (*trav)->next != NULL;`',
      why: 'The last node is the one whose next is NULL. Stopping while its next is NULL leaves trav on the link to it.',
      pass: 'Still incomplete: the step.',
      mistakes: [{ text: '; *trav != NULL;', say: 'That walks past the last node to the NULL link: there would be nothing left to free. Stop one earlier: while `(*trav)->next != NULL`.' }],
      hints: ['Ask about the node ahead: (*trav)->next', 'for(trav = head; (*trav)->next != NULL;', null] },
    { title: 'Step, empty body', at: 'Step 1:', grow: true, code: '    for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}', alts: ['for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next);'] }],
      instruction: 'Finish with the step and an empty body.',
      why: 'trav ends on the link to the last node; the given lines free it and cut that link.',
      pass: 'deleteLast walks one link shorter than insertLast. Next: the cut itself.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){}', 'Empty body.', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n1\n' }, { stdin: '3\n4 8 15\n3\n' }, { stdin: '1\n42\n1\n' }, { stdin: '0\n2\n' }]
},
{
  n: 49, title: 'Cut the last link', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `trav is on the link to the last node. free(*trav) gives that node back. Then the link
still holds its old address, so it must become NULL: *trav = NULL. That is the new end.

Order: free first is fine here, because nothing after the free reads the node.`,
  write: [{ sig: 'void deleteLast(LinkedList* head)', body: String.raw`    LinkedList* trav;

    if(*head != NULL){
        for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}
        /*Step 1: Free the last node: the one *trav leads to.*/

        /*Step 2: Cut the link: it must not keep pointing at freed memory.*/
    }
` }],
  main: timesMain('deleteLast'),
  tasks: [
    { title: 'Free the last node', at: 'Step 1:', code: '        free(*trav);',
      instruction: 'Under Step 1, free the node `*trav` leads to.',
      why: '`*trav` is the last node\'s address; free takes exactly what malloc gave.',
      pass: 'The memory is back. Still incomplete: the link still points at it.',
      mistakes: [
        { text: '*trav = NULL; free(*trav);', say: 'Cutting the link first loses the node: `free(*trav)` then frees NULL (nothing) and the node leaks. The counter shows it. Free first, then cut.' },
        { text: 'free(trav);', say: 'trav is the address of a next FIELD (or of head), not something malloc gave. Free the node: `free(*trav);`' }
      ],
      hints: ['free(*trav);', 'The node is *trav.', null] },
    { title: 'Cut the link', at: 'Step 2:', code: '        *trav = NULL;',
      instruction: 'Under Step 2, set the link to `NULL`.',
      why: 'The link that led to the freed node is now the end of the list. On a one-node list it is main\'s head: the list is empty.',
      pass: 'deleteLast is whole: walk, free, cut.',
      mistakes: [{ text: '(*trav)->next = NULL;', say: 'The node is freed: nothing of it may be touched. The LINK that led to it, `*trav`, is what becomes NULL.' }],
      hints: ['*trav = NULL;', 'The link itself.', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n1\n' }, { stdin: '3\n4 8 15\n3\n' }, { stdin: '2\n1 2\n1\n' }]
},
{
  n: 50, title: 'deleteElem: the search', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `deleteElem removes the first node holding data. Step one is the search, with trav²:
stop on the LINK that leads to the match, because that link is what the delete changes.

World 3's search stopped on the node itself; that is too late to unlink it. trav² never
has that problem.`,
  write: [{ sig: 'void deleteElem(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    /*Step 1: Walk trav to the link that leads to the node holding data (or to the NULL at the end).*/

    /*Given: if found, unlink and free it (levels 51 and 52).*/
    if(*trav != NULL){
        temp = *trav;
        *trav = temp->next;
        free(temp);
    }
` }],
  main: valueMain('deleteElem', 'Delete'),
  tasks: [
    { title: 'The search stop', at: 'Step 1:', code: 'for(trav = head; *trav != NULL && (*trav)->data != data;',
      instruction: 'Under Step 1, write the start and the stop: `*trav != NULL && (*trav)->data != data;`',
      why: 'Walk while the link leads to a node that is not the one; stop on the link to the match.',
      pass: 'Still incomplete: the step.',
      mistakes: NO_STAR.concat([
        { text: '(*trav)->data != data && *trav != NULL', say: '`&&` goes left to right: at the end `(*trav)->data` reads through NULL first. NULL check first.' },
        { text: '(*trav)->next->data != data', say: 'No need to look one node ahead: trav² stops ON the link to the match, and that link is exactly what the delete changes.' }
      ]),
      hints: ['*trav != NULL && (*trav)->data != data', 'for(trav = head; ...;', null] },
    { title: 'Step, empty body', at: 'Step 1:', grow: true, code: 'for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}', alts: ['for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next);'] }],
      instruction: 'Finish with the step and an empty body.',
      why: 'The search is all in the stop.',
      pass: 'trav is on the link to the match, or on the NULL at the end. Next: telling which.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){}', 'Empty body.', null] }
  ],
  tests: [{ stdin: '4\n4 8 15 16\n15\n' }, { stdin: '3\n4 8 15\n99\n' }, { stdin: '3\n4 8 15\n4\n' }, { stdin: '0\n1\n' }]
},
{
  n: 51, title: 'Found? if(*trav != NULL){', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `After the search, *trav is the matching node, or NULL when there was none. Deleting a
NULL crashes on temp->next, so the delete goes inside if(*trav != NULL){.

The loop already did the comparing. Do not compare again.`,
  write: [{ sig: 'void deleteElem(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}
    /*Step 1: Only delete if the search found something.*/

        /*Given: unlink and free it (level 52).*/
        temp = *trav;
        *trav = temp->next;
        free(temp);
    /*Step 2: Close the if with an else that prints "99 is not in the list".*/
` }],
  main: valueMain('deleteElem', 'Delete'),
  tasks: [
    { title: 'Found?', at: 'Step 1:', code: 'if(*trav != NULL){',
      instruction: 'Under Step 1, open `if(*trav != NULL){`.',
      why: '`*trav` is NULL exactly when the search fell off the end.',
      pass: 'Still incomplete: close it, and say when nothing was found.',
      mistakes: [NO_STAR[1], { text: 'if((*trav)->data == data)', say: 'If the search fell off the end, `*trav` is NULL and `(*trav)->data` crashes. The loop already compared: found means `*trav != NULL`.' }],
      hints: ['Ask about the link trav is on.', 'if(*trav != NULL){', null] },
    { title: 'Not found', at: 'Step 2:', code: String.raw`}else{
    printf("%d is not in the list\n", data);
}`,
      instruction: 'Under Step 2, close the `if` with an `else` that prints `99 is not in the list`.',
      why: 'Test 2 asks for a number that is not there: without the if, the delete would run on NULL.',
      pass: 'Search, check, delete. Next: the three delete lines themselves.',
      hints: ['}else{ ... }', 'printf("%d is not in the list\\n", data);', null] }
  ],
  tests: [{ stdin: '4\n4 8 15 16\n15\n' }, { stdin: '3\n4 8 15\n99\n' }, { stdin: '0\n1\n' }]
},
{
  n: 52, title: 'Unlink and free', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `The three moves at the link trav found: hold the node in temp, make the link skip it
(*trav = temp->next), free temp. The link may be main's head or any node's next: the
same three lines either way.`,
  write: [{ sig: 'void deleteElem(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}
    if(*trav != NULL){
        /*Step 1: Hold the node in temp.*/

        /*Step 2: Make the link skip it: *trav takes the node after it.*/

        /*Step 3: Free it.*/
    }
` }],
  main: valueMain('deleteElem', 'Delete'),
  tasks: [
    { title: 'Hold it', at: 'Step 1:', code: '        temp = *trav;',
      instruction: 'Under Step 1, hold the node in `temp`.',
      why: 'The next line changes the link; after that only temp knows where the node is.',
      pass: 'Still incomplete: unlink it.',
      mistakes: [{ text: 'temp = trav;', say: 'trav is the address of a link, not a node. The node is `*trav`.' }],
      hints: ['temp = *trav;', 'The node is *trav.', null] },
    { title: 'Unlink it', at: 'Step 2:', code: '        *trav = temp->next;',
      checks: [UNLINK('*trav')],
      instruction: 'Under Step 2, make the link skip the node: `*trav = temp->next;`',
      why: 'The link now leads to the node after the deleted one: the list closes over the gap.',
      pass: 'The node is out of the list. Still incomplete: it still takes memory.',
      mistakes: [FREE_FIRST('*trav')],
      hints: ['*trav = temp->next;', 'The node after it is temp->next.', null] },
    { title: 'Free it', at: 'Step 3:', code: '        free(temp);',
      instruction: 'Under Step 3, free `temp`.',
      why: 'Every malloc gets one free: the counter drops by one.',
      pass: 'deleteElem is whole. Next: the same with a string ID.',
      mistakes: [FREE_WRONG('*trav')],
      hints: ['free(temp);', 'temp holds the deleted node.', null] }
  ],
  tests: [{ stdin: '4\n4 8 15 16\n15\n' }, { stdin: '3\n4 8 15\n4\n' }, { stdin: '3\n4 8 15\n99\n' }]
},
{
  n: 53, title: 'deleteElem by ID', theme: 'students', memcount: true, provided: STU_LIB,
  notes: `The whole deleteElem, on records, by studID: the trav² search with strcmp, the found
check, the three moves. This is the exam's delete, start to finish.`,
  write: [{ sig: 'void deleteStudent(StudentList* head, char id[])', body: String.raw`    /*Step 1: Declare temp and trav.*/

    /*Step 2: Walk trav to the link that leads to the student with this id.*/

    /*Step 3: Only delete if found.*/

        /*Step 4: Hold, unlink, free. Close the if.*/
` }],
  main: String.raw`int main(void) {
    StudentList head;
    char id[9];

    readStudents(&head);
    scanf("%8s", id);
    displayStudents(head);
    printf("Delete %s\n", id);
    deleteStudent(&head, id);
    displayStudents(head);
` + STU_COUNTS,
  tasks: [
    { title: 'temp and trav', at: 'Step 1:', code: String.raw`StudentList temp;
StudentList* trav;`,
      instruction: 'Under Step 1, declare `temp`, then `trav`.',
      why: 'The node to free, and the pointer to the link to change.',
      pass: 'Still incomplete: the search.',
      hints: ['StudentList temp;', 'StudentList* trav;', null] },
    { title: 'Search by ID', at: 'Step 2:', code: 'for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, id) != 0; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, id) != 0; trav = &(*trav)->next){}',
                 alts: ['for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, id) != 0; trav = &(*trav)->next);'] }],
      instruction: 'Under Step 2, walk past every student whose `studID` is not `id`.',
      why: 'strcmp compares letters; `!= 0` walks past the ones that differ.',
      pass: 'Still incomplete: the found check.',
      mistakes: NO_STAR.concat([NO_AMP, { text: '(*trav)->data.studID != id', say: '`!=` on char arrays compares addresses. `strcmp((*trav)->data.studID, id) != 0`.' }]),
      hints: ['strcmp((*trav)->data.studID, id) != 0', 'for(trav = head; *trav != NULL && ...; trav = &(*trav)->next){}', null] },
    { title: 'Found?', at: 'Step 3:', code: 'if(*trav != NULL){',
      instruction: 'Under Step 3, open `if(*trav != NULL){`.',
      why: 'Only delete what the search found.',
      pass: 'Still incomplete: the delete.',
      mistakes: [NO_STAR[1]],
      hints: ['if(*trav != NULL){', 'Ask about *trav.', null] },
    { title: 'Hold, unlink, free', at: 'Step 4:', code: String.raw`    temp = *trav;
    *trav = temp->next;
    free(temp);
}`,
      checks: del3Checks,
      instruction: 'Under Step 4: hold, unlink, free, and close the `if`.',
      why: 'The three moves at the link the search found.',
      pass: 'The exam\'s delete, whole. Next: deleting EVERY match.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav')],
      hints: ['temp = *trav; *trav = temp->next; free(temp);', 'Then } to close the if.', null] }
  ],
  tests: [{ stdin: CLASS + 'S2399\n' }, { stdin: CLASS + 'S9999\n' }, { stdin: CLASS + 'S2401\n' }]
},
{
  n: 54, title: 'deleteAll: a loop with no step', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `deleteAll removes EVERY node holding data. After a delete, *trav already leads to the
node that came after the deleted one: trav must NOT move, or that node is skipped. Only
when the node stays does trav step past it.

So the step leaves the for line and goes into the body: for(trav = head; *trav != NULL;){`,
  write: [{ sig: 'void deleteAll(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    /*Step 1: The loop line: a start, a stop, and NO step.*/

        /*Step 2: The body (levels 55 and 56 take it apart): if the node holds data, hold it in temp,
                  unlink it, free it; else step past it. Close the loop.*/
` }],
  main: valueMain('deleteAll', 'Delete all'),
  tasks: [
    { title: 'A loop with no step', at: 'Step 1:', code: LOOP_NO_STEP,
      instruction: 'Under Step 1, write `for(trav = head; *trav != NULL;){` -- the step part stays empty.',
      why: 'Whether trav moves depends on what happens to the node, so the body decides, not the header.',
      pass: 'Still incomplete: the body.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER]),
      hints: ['Two semicolons, nothing after the second.', 'for(trav = head; *trav != NULL;){', null] },
    { title: 'Delete or step', at: 'Step 2:', code: String.raw`    if((*trav)->data == data){
` + DELETE3 + '\n' + ELSE_STEP,
      checks: [{ kind: 'has', text: 'if((*trav)->data == data){' }].concat(del3Checks, [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }]),
      instruction: 'Under Step 2: `if((*trav)->data == data){` hold, unlink, free; `}else{` `trav = &(*trav)->next;` `}`, then close the loop.',
      why: 'Each pass does exactly one of the two: take the node out, or walk past it.',
      pass: 'Test 1 has 7s in a row: they all go. The next two levels take the body apart.',
      mistakes: [FREE_FIRST('*trav')],
      not: STAYS,
      hints: ['if((*trav)->data == data){ ... }else{ trav = &(*trav)->next; }', 'Then } to close the loop.', null] }
  ],
  tests: SEVENS
},
{
  n: 55, title: 'deleteAll: the delete branch', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `The body's first half: when the node trav's link leads to holds data, the same three
moves as deleteElem. Afterwards *trav leads to the next node, which still has to be
looked at: the loop goes round again without stepping.`,
  write: [{ sig: 'void deleteAll(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    /*Step 1: The loop line, no step.*/

        /*Step 2: Does the node hold data?*/

            /*Step 3: Hold, unlink, free.*/

        /*Step 4: Else step past it (given in the instruction), and close the loop.*/
` }],
  main: valueMain('deleteAll', 'Delete all'),
  tasks: [
    { title: 'The loop', at: 'Step 1:', code: LOOP_NO_STEP,
      instruction: 'Under Step 1, write the loop line with no step.',
      why: 'The body decides when trav moves.',
      pass: 'Still incomplete: the test.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER]),
      hints: ['for(trav = head; *trav != NULL;){', 'Nothing after the second semicolon.', null] },
    { title: 'A match?', at: 'Step 2:', code: '    if((*trav)->data == data){',
      instruction: 'Under Step 2, open `if((*trav)->data == data){`.',
      why: 'The stop made sure `*trav` is a node, so reading its data is safe.',
      pass: 'Still incomplete: the delete.',
      mistakes: [{ text: '*trav->data', say: '`->` is done before `*`. Bracket the star: `(*trav)->data`.' }],
      hints: ['(*trav)->data == data', 'if((*trav)->data == data){', null] },
    { title: 'Delete it', at: 'Step 3:', code: DELETE3,
      checks: del3Checks,
      instruction: 'Under Step 3: hold it in `temp`, unlink it, free it.',
      why: 'Unlinked, `*trav` now leads to the node after it, which the next pass will test.',
      pass: 'Still incomplete: the node that stays.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav')],
      hints: ['temp = *trav; *trav = temp->next; free(temp);', 'The same three lines as deleteElem.', null] },
    { title: 'Else step', at: 'Step 4:', code: ELSE_STEP,
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Under Step 4: `}else{` `trav = &(*trav)->next;` `}`, then close the loop with `}`.',
      why: 'Only a node that stays is stepped past (level 56 is about why).',
      pass: 'deleteAll works on 7s in a row. Next: why the step lives in the else.',
      not: STAYS,
      hints: ['}else{ trav = &(*trav)->next; }', 'Then } for the loop.', null] }
  ],
  tests: SEVENS
},
{
  n: 56, title: 'Why trav stays after a delete', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `Picture 7 -> 7 -> 4, deleting 7s. trav is on head. Delete the first 7: head now leads to
the second 7. If trav stepped now, it would move to the second 7's next, and the second 7
would never be tested: it survives.

So: after a delete, stay. Step only past a node you keep. That is the else.`,
  write: [{ sig: 'void deleteAll(LinkedList* head, int data)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    /*Step 1: The loop line, the test, and the delete.*/

    /*Step 2: The delete branch ends here. Do NOT step after it: open the else.*/

        /*Step 3: In the else, step past the node that stays. Close the else and the loop.*/
` }],
  main: valueMain('deleteAll', 'Delete all'),
  tasks: [
    { title: 'Loop, test, delete', at: 'Step 1:', code: String.raw`for(trav = head; *trav != NULL;){
    if((*trav)->data == data){
        temp = *trav;
        *trav = temp->next;
        free(temp);`,
      checks: [{ kind: 'has', text: LOOP_NO_STEP }, { kind: 'has', text: 'if((*trav)->data == data){' }].concat(del3Checks),
      instruction: 'Under Step 1: the loop line with no step, `if((*trav)->data == data){`, and the three delete lines.',
      why: 'All from levels 54 and 55.',
      pass: 'Still incomplete: what happens after the delete.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER, FREE_FIRST('*trav')]),
      hints: ['for(trav = head; *trav != NULL;){', 'if(...){ temp = *trav; *trav = temp->next; free(temp);', null] },
    { title: 'No step after a delete', at: 'Step 2:', code: '    }else{',
      instruction: 'Under Step 2, end the delete branch and open the `else`: `}else{`',
      why: 'After a delete, `*trav` already leads to the next node to test. Stepping would skip it.',
      pass: 'Right: the delete branch ends without moving trav. Still incomplete: the else.',
      not: STAYS,
      hints: ['}else{', 'No step in the delete branch.', null] },
    { title: 'Step past a node that stays', at: 'Step 3:', code: String.raw`        trav = &(*trav)->next;
    }
}`,
      instruction: 'Under Step 3: `trav = &(*trav)->next;`, then close the else and the loop.',
      why: 'A node that stays is done with; move to its next link.',
      pass: 'The rule of deleteAll: delete and stay, or keep and step. Never both.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next;', '} } to close the else and the loop.', null] }
  ],
  tests: SEVENS
},
{
  n: 57, title: 'deleteAll by a flag', theme: 'students', memcount: true, provided: STU_LIB,
  notes: `The exam's purgeUnpaid is deleteAll with a flag: remove every student who has not paid.
Same loop with no step, same delete-or-step body, a different test.`,
  write: [{ sig: 'void removeUnpaid(StudentList* head)', body: String.raw`    /*Step 1: Declare temp and trav.*/

    /*Step 2: The loop line, no step.*/

        /*Step 3: If this student has not paid: hold, unlink, free.*/

        /*Step 4: Else step past. Close the loop.*/
` }],
  main: studentMain('removeUnpaid(&head)'),
  tasks: [
    { title: 'temp and trav', at: 'Step 1:', code: String.raw`StudentList temp;
StudentList* trav;`,
      instruction: 'Under Step 1, declare `temp`, then `trav`.',
      why: 'As in every delete.',
      pass: 'Still incomplete: the loop.',
      hints: ['StudentList temp;', 'StudentList* trav;', null] },
    { title: 'The loop', at: 'Step 2:', code: LOOP_NO_STEP,
      instruction: 'Under Step 2, the loop line with no step.',
      why: 'The body decides when trav moves.',
      pass: 'Still incomplete: the body.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER]),
      hints: ['for(trav = head; *trav != NULL;){', 'No step.', null] },
    { title: 'Remove the unpaid', at: 'Step 3:', code: String.raw`    if((*trav)->data.hasPaid == 0){
` + DELETE3,
      checks: [{ kind: 'has', text: 'if((*trav)->data.hasPaid == 0){', alts: ['if(!(*trav)->data.hasPaid){', 'if((*trav)->data.hasPaid != 1){'] }].concat(del3Checks),
      instruction: 'Under Step 3: `if((*trav)->data.hasPaid == 0){`, then hold, unlink, free.',
      why: 'The flag is in the record: `(*trav)->data.hasPaid`.',
      pass: 'Still incomplete: the students who stay.',
      mistakes: [FREE_FIRST('*trav'), { text: '(*trav)->hasPaid', say: 'hasPaid is inside the record: `(*trav)->data.hasPaid`.' }],
      hints: ['if((*trav)->data.hasPaid == 0){', 'temp = *trav; *trav = temp->next; free(temp);', null] },
    { title: 'Else step', at: 'Step 4:', code: ELSE_STEP,
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Under Step 4, `}else{` step past, `}`, and close the loop.',
      why: 'Step only past a student who stays.',
      pass: 'purgeUnpaid\'s loop, done. Next: saying who was removed.',
      not: STAYS,
      hints: ['}else{ trav = &(*trav)->next; }', 'Then }.', null] }
  ],
  tests: [{ stdin: CLASS }, { stdin: CLASS2 }, { stdin: '2\nS1 Al 0\nS2 Bo 0\n' }, { stdin: '0\n' }]
},
{
  n: 58, title: 'Print before free', theme: 'students', memcount: true, provided: STU_LIB,
  notes: `The exam prints each removed student. The record lives in the node, and free gives the
node back: after free(temp), temp->data is memory you no longer own. It might still show
the right name by luck, and then one day not.

So print while the node exists: after unlinking, before free.`,
  write: [{ sig: 'void removeUnpaid(StudentList* head)', body: String.raw`    StudentList temp;
    StudentList* trav;

    /*Step 1: The loop line, and the test for an unpaid student.*/

            /*Step 2: Hold the node and unlink it.*/

            /*Step 3: Print "Removed S2399 Ben" while the node still exists.*/

            /*Step 4: Free it; else step past. Close the loop.*/
` }],
  main: studentMain('removeUnpaid(&head)'),
  tasks: [
    { title: 'Loop and test', at: 'Step 1:', code: String.raw`for(trav = head; *trav != NULL;){
    if((*trav)->data.hasPaid == 0){`,
      checks: [{ kind: 'has', text: LOOP_NO_STEP }, { kind: 'has', text: 'if((*trav)->data.hasPaid == 0){', alts: ['if(!(*trav)->data.hasPaid){', 'if((*trav)->data.hasPaid != 1){'] }],
      instruction: 'Under Step 1: the loop line with no step, then `if((*trav)->data.hasPaid == 0){`.',
      why: 'As in level 57.',
      pass: 'Still incomplete: the delete.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER]),
      hints: ['for(trav = head; *trav != NULL;){', 'if((*trav)->data.hasPaid == 0){', null] },
    { title: 'Hold and unlink', at: 'Step 2:', code: String.raw`        temp = *trav;
        *trav = temp->next;`,
      checks: [{ kind: 'has', text: 'temp = *trav;' }, UNLINK('*trav')],
      instruction: 'Under Step 2: `temp = *trav;` and `*trav = temp->next;`',
      why: 'The node is out of the list, but still in memory, held by temp.',
      pass: 'Still incomplete: say who it was.',
      hints: ['temp = *trav;', '*trav = temp->next;', null] },
    { title: 'Print first', at: 'Step 3:', code: String.raw`        printf("Removed %s %s\n", temp->data.studID, temp->data.name);`,
      instruction: 'Under Step 3, print `Removed S2399 Ben` through `temp`.',
      why: 'The record is still there: the node has not been freed yet.',
      pass: 'Still incomplete: free it, and the else.',
      mistakes: [{ text: String.raw`free(temp); printf("Removed %s %s\n"`, say: 'After `free(temp)` the record is gone: printing it reads freed memory. It may print the right thing by luck, and then not. Print first, then free.' }],
      hints: ['temp->data.studID and temp->data.name', String.raw`printf("Removed %s %s\n", temp->data.studID, temp->data.name);`, null] },
    { title: 'Free; else step', at: 'Step 4:', code: String.raw`        free(temp);
` + ELSE_STEP,
      checks: [{ kind: 'has', text: 'free(temp);' }, { kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Under Step 4: `free(temp);`, then `}else{` step past `}`, and close the loop.',
      why: 'Free last; step only past a student who stays.',
      pass: 'Unlink, report, free: the order the exam\'s purgeUnpaid needs.',
      not: STAYS,
      hints: ['free(temp);', '}else{ trav = &(*trav)->next; } }', null] }
  ],
  tests: [{ stdin: CLASS }, { stdin: CLASS2 }, { stdin: '2\nS1 Al 1\nS2 Bo 1\n' }]
},
{
  n: 59, title: 'deleteMultiples: the SESE guard', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `deleteMultiples removes every node whose data is a multiple of n, using data % n. But
% 0 divides by zero, and the program crashes. The usual fix is an early return when n is
0 -- which the exam's SESE rule forbids.

So the whole job goes INSIDE a guard: if(n != 0){ ... }. When n is 0, nothing happens and
the function still has one exit, at the end.`,
  write: [{ sig: 'void deleteMultiples(LinkedList* head, int n)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    /*Step 1: The guard: open if(n != 0){ -- everything else goes inside it.*/

        /*Step 2: The deleteAll loop line, no step.*/

            /*Step 3: If (*trav)->data % n is 0: hold, unlink, free; else step past. Close the loop
                      and the guard.*/
` }],
  main: valueMain('deleteMultiples', 'Delete multiples of'),
  tasks: [
    { title: 'The guard', at: 'Step 1:', code: 'if(n != 0){',
      instruction: 'Under Step 1, open `if(n != 0){`.',
      why: 'n is 0 means "% 0", a crash. With the work inside the guard, n = 0 does nothing, and there is still one exit.',
      pass: 'Guarded the SESE way. Still incomplete: the loop.',
      mistakes: [{ text: 'if(n == 0)', say: 'SESE: no `if(n == 0) return;`. Turn it around and put the work INSIDE: `if(n != 0){ ... }`.' }],
      not: [{ text: 'return;', say: 'SESE: a function has one exit, at its end. Wrap the work in `if(n != 0){ ... }` instead of returning early.' }],
      hints: ['if(n != 0){', 'Everything else goes inside.', null] },
    { title: 'The loop', at: 'Step 2:', code: '    ' + LOOP_NO_STEP,
      instruction: 'Under Step 2, inside the guard, the loop line with no step.',
      why: 'The deleteAll loop.',
      pass: 'Still incomplete: the body.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER]),
      hints: ['for(trav = head; *trav != NULL;){', 'Inside the guard.', null] },
    { title: 'Delete the multiples', at: 'Step 3:', code: String.raw`        if((*trav)->data % n == 0){
            temp = *trav;
            *trav = temp->next;
            free(temp);
        }else{
            trav = &(*trav)->next;
        }
    }
}`,
      checks: [{ kind: 'has', text: 'if((*trav)->data % n == 0){' }].concat(del3Checks, [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }]),
      instruction: 'Under Step 3: `if((*trav)->data % n == 0){` delete; `}else{` step; then close the else, the loop and the guard.',
      why: 'A multiple of n leaves remainder 0. Level 60 is about that test.',
      pass: 'deleteMultiples with its guard. Test 2 has n = 0: nothing breaks.',
      not: STAYS,
      hints: ['if((*trav)->data % n == 0){ ... }else{ ... }', 'Three closing braces at the end: else, loop, guard.', null] }
  ],
  tests: [{ stdin: '6\n3 4 6 7 9 10\n3\n' }, { stdin: '3\n1 2 3\n0\n' }, { stdin: '4\n2 4 6 8\n2\n' }, { stdin: '0\n5\n' }]
},
{
  n: 60, title: 'The test: % n == 0', theme: 'nums', memcount: true, provided: NUMS_LIB,
  notes: `a % n is the remainder of a divided by n. A multiple of n divides with nothing left
over: a % n == 0. 9 % 3 is 0; 10 % 3 is 1.

The guard stays: inside it, n is never 0.`,
  write: [{ sig: 'void deleteMultiples(LinkedList* head, int n)', body: String.raw`    LinkedList temp;
    LinkedList* trav;

    if(n != 0){
        /*Step 1: The deleteAll loop line.*/

            /*Step 2: The test: is this node's data a multiple of n?*/

                /*Step 3: Hold, unlink, free; else step past. Close the loop.*/
    }
` }],
  main: valueMain('deleteMultiples', 'Delete multiples of'),
  tasks: [
    { title: 'The loop', at: 'Step 1:', code: '    ' + LOOP_NO_STEP,
      instruction: 'Under Step 1, the loop line with no step.',
      why: 'Inside the guard, as in level 59.',
      pass: 'Still incomplete: the test.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER]),
      hints: ['for(trav = head; *trav != NULL;){', 'No step.', null] },
    { title: 'A multiple?', at: 'Step 2:', code: '        if((*trav)->data % n == 0){',
      instruction: 'Under Step 2, open `if((*trav)->data % n == 0){`.',
      why: 'Remainder 0 means n divides it exactly.',
      pass: 'Still incomplete: the delete and the else.',
      mistakes: [
        { text: '(*trav)->data / n == 0', say: '`/` divides: 3 / 5 is 0 too, and 3 is no multiple of 5. `%` gives the remainder: `% n == 0`.' },
        { text: '(*trav)->data % n){', say: '`% n` alone is TRUE when the remainder is NOT 0: that deletes every node that is not a multiple. Compare: `% n == 0`.' },
        { text: '(*trav)->data % n != 0', say: '`!= 0` picks the nodes that are NOT multiples. Multiples leave remainder 0: `== 0`.' }
      ],
      hints: ['(*trav)->data % n == 0', 'if((*trav)->data % n == 0){', null] },
    { title: 'Delete or step', at: 'Step 3:', code: String.raw`            temp = *trav;
            *trav = temp->next;
            free(temp);
        }else{
            trav = &(*trav)->next;
        }
    }`,
      checks: del3Checks.concat([{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }]),
      instruction: 'Under Step 3: hold, unlink, free; `}else{` step past `}`; close the loop.',
      why: 'deleteAll\'s body, unchanged.',
      pass: 'deleteMultiples, whole. Next: freeList.',
      mistakes: [FREE_FIRST('*trav')],
      not: STAYS,
      hints: ['temp = *trav; *trav = temp->next; free(temp);', '}else{ trav = &(*trav)->next; } }', null] }
  ],
  tests: [{ stdin: '6\n3 4 6 7 9 10\n3\n' }, { stdin: '5\n-6 5 0 12 7\n6\n' }, { stdin: '3\n1 2 3\n0\n' }]
},
{
  n: 61, title: 'freeList: the while', theme: 'nums', memcount: true, provided: ['readList', 'displayList'],
  notes: `freeList is deleteFirst again and again until nothing is left: while the list has a first
node, hold it, move head past it, free it. No trav: the link that changes is always main's
head.

This one also says which node it frees: print before free.`,
  write: [{ sig: 'void freeList(LinkedList* head)', body: String.raw`    /*Step 1: Declare temp.*/

    /*Step 2: Repeat while the list has a first node.*/

        /*Step 3: Hold the first node and move head past it.*/

        /*Step 4: Print "freeing 4", then free it. Close the loop.*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    printf("Nodes in memory: %d\n", nodesInMemory);
    freeList(&head);
    displayList(head);
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`,
  tasks: [
    { title: 'temp', at: 'Step 1:', code: 'LinkedList temp;',
      instruction: 'Under Step 1, declare `temp`.',
      why: 'Each node is held in temp while head moves past it.',
      pass: 'Still incomplete: the loop.',
      hints: ['LinkedList temp;', 'A LinkedList.', null] },
    { title: 'The while', at: 'Step 2:', code: 'while(*head != NULL){',
      instruction: 'Under Step 2, open `while(*head != NULL){`.',
      why: 'Each pass takes the first node off, so the list shrinks until *head is NULL.',
      pass: 'Still incomplete: the body.',
      mistakes: [{ text: '(head != NULL', say: '`head` is the address of main\'s pointer and never becomes NULL: the loop would never end. Ask about `*head`.' }],
      hints: ['while(*head != NULL){', 'Ask about the first node.', null] },
    { title: 'Hold and move', at: 'Step 3:', code: String.raw`    temp = *head;
    *head = temp->next;`,
      checks: [{ kind: 'has', text: 'temp = *head;' }, UNLINK('*head')],
      instruction: 'Under Step 3: `temp = *head;` and `*head = temp->next;`',
      why: 'The list now starts at the second node; temp holds the first.',
      pass: 'Still incomplete: report and free.',
      hints: ['temp = *head;', '*head = temp->next;', null] },
    { title: 'Report, then free', at: 'Step 4:', code: String.raw`    printf("freeing %d\n", temp->data);
    free(temp);
}`,
      instruction: 'Under Step 4: print `freeing 4`, then `free(temp);`, and close the loop.',
      why: 'Print while the node exists. The counter reaches 0.',
      pass: 'freeList, the last thing every program calls. Boss next.',
      mistakes: [{ text: String.raw`free(temp); printf("freeing %d\n"`, say: 'After `free(temp)` its data is gone. Print first, then free.' }],
      hints: [String.raw`printf("freeing %d\n", temp->data);`, 'free(temp); then }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '1\n42\n' }]
},
{
  n: 62, title: 'BOSS: Cut, cut, 0 left', theme: 'nums', boss: true, memcount: true, provided: NUMS_LIB,
  notes: `Boss of World 5: two deletes, nothing given. deleteFirst takes the first node off;
deleteAll removes every node holding a number, 7s in a row included.

The counter must show every deleted node gone, and 0 at the end.`,
  write: [
    { sig: 'void deleteFirst(LinkedList* head)', body: String.raw`    /*Step 1: Declare temp, and only go on if the list is not empty.*/

        /*Step 2: Hold, unlink, free. Close the if.*/
` },
    { sig: 'void deleteAll(LinkedList* head, int data)', body: String.raw`    /*Step 1: Declare temp and trav.*/

    /*Step 2: The loop line, no step.*/

        /*Step 3: If the node holds data: hold, unlink, free.*/

        /*Step 4: Else step past. Close the loop.*/
` }
  ],
  main: String.raw`int main(void) {
    LinkedList head;
    int x;

    readList(&head);
    scanf("%d", &x);
    displayList(head);
    deleteFirst(&head);
    printf("After deleteFirst:\n");
    displayList(head);
    deleteAll(&head, x);
    printf("After deleteAll %d:\n", x);
    displayList(head);
` + COUNTS,
  tasks: [
    { title: 'deleteFirst: temp and the guard', at: 'Step 1:', code: String.raw`LinkedList temp;
if(*head != NULL){`,
      checks: [{ kind: 'has', text: 'LinkedList temp;' }, { kind: 'has', text: 'if(*head != NULL){' }],
      instruction: 'In `deleteFirst`, under Step 1: declare `temp`, then open `if(*head != NULL){`.',
      why: 'Nothing to delete in an empty list.',
      pass: 'Still incomplete: the three moves.',
      mistakes: [{ text: '(head != NULL', say: 'Ask about the first node: `*head`.' }],
      hints: ['LinkedList temp;', 'if(*head != NULL){', null] },
    { title: 'deleteFirst: hold, unlink, free', at: 'Step 2:', code: String.raw`    temp = *head;
    *head = temp->next;
    free(temp);
}`,
      checks: [{ kind: 'has', text: 'temp = *head;' }, UNLINK('*head'), { kind: 'has', text: 'free(temp);' }],
      instruction: 'Under Step 2: hold, unlink, free, and close the `if`.',
      why: 'The three moves at main\'s head.',
      pass: 'deleteFirst done. Still incomplete: deleteAll.',
      mistakes: [FREE_FIRST('*head'), FREE_WRONG('*head')],
      hints: ['temp = *head; *head = temp->next; free(temp);', 'Then }', null] },
    { title: 'deleteAll: temp and trav', fn: 'deleteAll', at: 'Step 1:', code: String.raw`LinkedList temp;
LinkedList* trav;`,
      instruction: 'In `deleteAll`, under Step 1, declare `temp`, then `trav`.',
      why: 'The node to free, the pointer to the link.',
      pass: 'Still incomplete: the loop.',
      hints: ['LinkedList temp;', 'LinkedList* trav;', null] },
    { title: 'deleteAll: the loop', fn: 'deleteAll', at: 'Step 2:', code: LOOP_NO_STEP,
      instruction: 'Under Step 2, the loop line with no step.',
      why: 'The body decides when trav moves.',
      pass: 'Still incomplete: the body.',
      mistakes: NO_STAR.concat([STEP_IN_HEADER]),
      hints: ['for(trav = head; *trav != NULL;){', 'No step.', null] },
    { title: 'deleteAll: delete a match', fn: 'deleteAll', at: 'Step 3:', code: String.raw`    if((*trav)->data == data){
` + DELETE3,
      checks: [{ kind: 'has', text: 'if((*trav)->data == data){' }].concat(del3Checks),
      instruction: 'Under Step 3: `if((*trav)->data == data){`, hold, unlink, free.',
      why: 'The three moves at the link trav is on.',
      pass: 'Still incomplete: the else.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav')],
      hints: ['if((*trav)->data == data){', 'temp = *trav; *trav = temp->next; free(temp);', null] },
    { title: 'deleteAll: else step', fn: 'deleteAll', at: 'Step 4:', code: ELSE_STEP,
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Under Step 4: `}else{` step past `}`, and close the loop.',
      why: 'Stay after a delete; step past a node you keep.',
      pass: 'World 5 cleared: you can take any node out, and give every one back. World 6: deciding for yourself.',
      not: STAYS,
      hints: ['}else{ trav = &(*trav)->next; }', 'Then } for the loop.', null] }
  ],
  tests: [{ stdin: '6\n1 7 3 7 7 4\n7\n' }, { stdin: '4\n7 7 7 7\n7\n' }, { stdin: '3\n1 2 3\n9\n' }, { stdin: '0\n7\n' }]
}
];
