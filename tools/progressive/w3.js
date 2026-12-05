/* World 3 · trav, the walker (levels 21-32): a LinkedList trav that walks
   the list so head can stay put -- the for built in parts (start, stop,
   step), a body, counting, a stop condition with a second part and an empty
   body, member's ?:, strcmp, flags, and a boss.
   Built by tools/build-progressive.js. */
'use strict';

const FOR_WALK = 'for(trav = head; trav != NULL; trav = trav->next){';
const SEARCH = (cond) => 'for(trav = head; trav != NULL && ' + cond + '; trav = trav->next){}';
const searchHas = (cond) => ({ kind: 'has', text: SEARCH(cond), alts: [SEARCH(cond).replace(/\{\}$/, ';')] });
const SWAPPED = (cond) => ({ text: cond + ' && trav != NULL', say: '`&&` tests left to right, so this reads through trav before checking it: past the last node trav is `NULL`, and that read crashes. NULL check first: `trav != NULL && ...`' });

const listMain = (call) => String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    displayList(head);
    ` + call + String.raw`;
    freeList(&head);
    return 0;
}`;
const queryMain = (each) => String.raw`int main(void) {
    LinkedList head;
    int q, i, x;

    readList(&head);
    displayList(head);
    scanf("%d", &q);
    for(i = 0; i < q; i++){
        scanf("%d", &x);
        ` + each + String.raw`;
    }
    freeList(&head);
    return 0;
}`;
const studentQueryMain = (each) => String.raw`int main(void) {
    StudentList head;
    char id[9];
    int q, i;

    readStudents(&head);
    displayStudents(head);
    scanf("%d", &q);
    for(i = 0; i < q; i++){
        scanf("%8s", id);
        ` + each + String.raw`;
    }
    freeStudents(&head);
    return 0;
}`;
const studentMain = (call) => String.raw`int main(void) {
    StudentList head;

    readStudents(&head);
    displayStudents(head);
    ` + call + String.raw`;
    freeStudents(&head);
    return 0;
}`;
const NUMS_LIB = ['readList', 'displayList', 'freeList'];
const STU_LIB = ['readStudents', 'displayStudents', 'freeStudents'];
const CLASS = '3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n';
const CLASS2 = '4\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\n';

module.exports = [
{
  n: 21, title: 'trav: start at head', theme: 'nums', provided: NUMS_LIB,
  notes: `To visit every node you need a pointer that MOVES: from the first node to the next,
and on until there are none. Moving head itself would lose the start of the list, so the
teacher's code walks with a second pointer, trav (traverse).

The walk is a for with three parts: the start, the stop, the step. This level: the start.
trav begins where head points.`,
  write: [{ sig: 'void printAll(LinkedList head)', body: String.raw`    /*Step 1: Declare trav, a LinkedList: the walker.*/

    /*Step 2: Walk the list with a for. Its START (the first part) puts trav where head points.*/

    /*Step 3: head never moved. If the list is not empty, print "head still holds 4".*/
` }],
  main: listMain('printAll(head)'),
  tasks: [
    { title: 'The walker', at: 'Step 1:', code: 'LinkedList trav;',
      instruction: 'Under Step 1, declare `trav` as a `LinkedList`.',
      why: 'trav moves from node to node. head stays on the first node, so the list is never lost.',
      pass: 'Good: a second pointer, free to move. Still incomplete: where does it start?',
      hints: ['Same type as head.', 'LinkedList trav;', null] },
    { title: 'The start', at: 'Step 2:', code: 'for(trav = head;',
      instruction: 'Under Step 2, open the for with its start only: `for(trav = head;`',
      why: 'The first node is where head points, so that is where the walk begins.',
      pass: 'trav starts on the first node. Still incomplete: the line needs its stop and its step.',
      mistakes: [{ text: 'trav = head->next', say: '`head->next` is the SECOND node: the walk would skip the first. Start at `head`.' }],
      hints: ['trav gets head.', 'for(trav = head;', null] },
    { title: 'Finish the walk', at: 'Step 2:', grow: true, code: String.raw`for(trav = head; trav != NULL; trav = trav->next){
    printf("node: %d\n", trav->data);
}`,
      instruction: 'Finish the line: the stop `trav != NULL` and the step `trav = trav->next` (levels 22 and 23 take them apart). In the body print `node: 4` with `trav->data`, then close the loop.',
      why: 'Each pass of the body has trav ON one node, so `trav->data` is that node\'s number.',
      pass: 'Every node printed. Still incomplete: show that head stayed put.',
      hints: ['for(trav = head; trav != NULL; trav = trav->next){', 'printf("node: %d\\n", trav->data); then }', null] },
    { title: 'head stayed put', at: 'Step 3:', code: String.raw`if(head != NULL){
    printf("head still holds %d\n", head->data);
}`,
      instruction: 'Under Step 3, if the list is not empty, print `head still holds 4`.',
      why: 'trav did the moving, so head still points at the first node, ready for the next job.',
      pass: 'That is why trav exists. Next: the stop condition.',
      hints: ['if(head != NULL){ ... }', 'head->data', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '1\n42\n' }, { stdin: '0\n' }]
},
{
  n: 22, title: 'The stop: trav != NULL', theme: 'nums', provided: ['readList', 'freeList'],
  notes: `The middle part of the for is the STOP condition, checked before every pass: the loop
runs WHILE it is true. After the last node, trav = trav->next makes trav NULL, and
trav != NULL turns false: the walk ends.

So trav != NULL means "trav is on a node". Every pass of the body can use trav->data.`,
  write: [{ sig: 'void printArrows(LinkedList head)', body: String.raw`    LinkedList trav;

    /*Step 1: Print every node as "4 -> ". The start you know. The STOP must keep the loop going
              while trav is on a node, and end it once trav has walked off the last one.*/

    /*Step 2: After the loop print "NULL".*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;

    readList(&head);
    printArrows(head);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'The start', at: 'Step 1:', code: 'for(trav = head;',
      instruction: 'Under Step 1, open the for with its start: `for(trav = head;`',
      why: 'The walk begins on the first node.',
      pass: 'Still incomplete: the stop.',
      hints: ['for(trav = head;', 'Start where head points.', null] },
    { title: 'The stop', at: 'Step 1:', grow: true, code: 'for(trav = head; trav != NULL;',
      instruction: 'Add the stop to the same line: `trav != NULL;`',
      why: 'The loop runs while the stop is true. trav is NULL only after it has passed the last node.',
      pass: 'The walk stops right after the last node. Still incomplete: the step.',
      mistakes: [
        { text: 'trav->next != NULL', say: 'That stops while trav is ON the last node, before printing it (15 never prints), and on an empty list it reads through NULL. Stop when trav itself is NULL: `trav != NULL`.' },
        { text: 'trav == NULL', say: 'The loop runs WHILE the condition is true, and on a list with nodes `trav == NULL` is false at once: nothing prints. Keep going while `trav != NULL`.' }
      ],
      hints: ['Keep going while trav is on a node.', 'for(trav = head; trav != NULL;', null] },
    { title: 'Step and body', at: 'Step 1:', grow: true, code: String.raw`for(trav = head; trav != NULL; trav = trav->next){
    printf("%d -> ", trav->data);
}`,
      instruction: 'Finish the line with the step `trav = trav->next` (level 23), print `4 -> ` in the body, and close the loop.',
      why: 'The body runs once for each node the stop lets through.',
      pass: 'Still incomplete: the end of the line.',
      hints: ['trav = trav->next){', 'printf("%d -> ", trav->data); then }', null] },
    { title: 'The end', at: 'Step 2:', code: String.raw`printf("NULL\n");`,
      instruction: 'Under Step 2, after the loop, print `NULL`.',
      why: 'The loop ended because trav reached NULL: the end of every list.',
      pass: '4 -> 8 -> 15 -> NULL: the list as it is in memory. Next: the step.',
      hints: ['After the closing brace.', 'printf("NULL\\n");', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '1\n42\n' }]
},
{
  n: 23, title: 'The step: trav = trav->next', theme: 'nums', provided: NUMS_LIB,
  notes: `The last part of the for runs after every pass: the STEP. trav->next is where the node
after trav is, so trav = trav->next moves trav one node on.

A list is not an array: its nodes are wherever malloc put them, not side by side. trav++
would step to the next address in memory, which is not a node. Only next knows.`,
  write: [{ sig: 'int sumList(LinkedList head)', body: String.raw`    LinkedList trav;
    int sum;

    sum = 0;
    /*Step 1: Walk the list (start and stop as before). The STEP moves trav to the node after it.*/

        /*Step 2: Add the node's data to sum, and close the loop.*/

    return sum;
` }],
  main: listMain('printf("Sum: %d\\n", sumList(head))'),
  tasks: [
    { title: 'Start and stop', at: 'Step 1:', code: 'for(trav = head; trav != NULL;',
      instruction: 'Under Step 1, write the start and the stop: `for(trav = head; trav != NULL;`',
      why: 'Both as in level 22.',
      pass: 'Still incomplete: the step.',
      hints: ['for(trav = head; trav != NULL;', 'Start at head; stop past the last node.', null] },
    { title: 'The step', at: 'Step 1:', grow: true, code: FOR_WALK,
      instruction: 'Add the step to the same line, `trav = trav->next`, and open the body with `){`.',
      why: '`trav->next` is the address of the node after trav. Assigning it to trav moves trav there.',
      pass: 'A full walk. Still incomplete: the body.',
      mistakes: [
        { text: 'trav++', say: 'A list is not an array: the next node is not the next address in memory. It is wherever `trav->next` says.' },
        { text: 'trav = head->next', say: '`head->next` is always the SECOND node: trav would go there and stay, and the loop never ends.' },
        { text: '; trav->next)', say: 'That reads `trav->next` and throws it away: trav never moves and the loop never ends. Assign it: `trav = trav->next`.' }
      ],
      hints: ['trav takes the address in its own next field.', 'trav = trav->next){', null] },
    { title: 'Add it up', at: 'Step 2:', code: String.raw`    sum = sum + trav->data;
}`,
      checks: [{ kind: 'has', text: 'sum = sum + trav->data;', alts: ['sum += trav->data;', 'sum = trav->data + sum;'] }],
      instruction: 'Under Step 2, add the node\'s data to `sum`, then close the loop.',
      why: 'One pass per node, so every number is added once.',
      pass: 'Start, stop, step: the whole walk is yours now.',
      hints: ['sum gets sum plus trav->data.', 'sum = sum + trav->data; then }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '4\n-1 -2 10 3\n' }]
},
{
  n: 24, title: 'The body: one node at a time', theme: 'nums', provided: NUMS_LIB,
  notes: `The body of the walk runs once per node, with trav ON that node. Anything you want to do
to "each node" goes there: print it, test it, count it, add it.

This level: test each node and print only the ones at least min.`,
  write: [{ sig: 'void printAtLeast(LinkedList head, int min)', body: String.raw`    LinkedList trav;

    /*Step 1: Walk the whole list: start, stop and step are all yours now.*/

        /*Step 2: Print the node's data on its own line, but only when it is at least min. Close the
                  loop.*/
` }],
  main: String.raw`int main(void) {
    LinkedList head;
    int min;

    readList(&head);
    scanf("%d", &min);
    displayList(head);
    printf("At least %d:\n", min);
    printAtLeast(head, min);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'The walk', at: 'Step 1:', code: FOR_WALK,
      instruction: 'Under Step 1, write the whole for line: start, stop, step, and `{`.',
      why: 'The same three parts every walk uses.',
      pass: 'Still incomplete: the body.',
      hints: ['Start at head, stop at NULL, step to next.', 'for(trav = head; trav != NULL; trav = trav->next){', null] },
    { title: 'Test each node', at: 'Step 2:', code: String.raw`    if(trav->data >= min){
        printf("%d\n", trav->data);
    }
}`,
      instruction: 'Under Step 2, print `trav->data` only when it is at least `min`, then close the loop.',
      why: 'In the body trav is on one node, so `trav->data` is that node\'s number, a different one each pass.',
      pass: 'A walk with work in it. Next: counting.',
      mistakes: [{ text: 'head->data >= min', say: 'head stays on the first node; the node this pass is on is trav: `trav->data`.' }],
      hints: ['if(trav->data >= min){ ... }', 'Close the if, then the loop.', null] }
  ],
  tests: [{ stdin: '4\n4 8 15 16\n10\n' }, { stdin: '3\n1 2 3\n5\n' }, { stdin: '2\n7 7\n7\n' }]
},
{
  n: 25, title: 'Counting the nodes', theme: 'nums', provided: NUMS_LIB,
  notes: `A list does not know its own length. To find it, walk it and count: a counter that
starts at 0 and goes up by one in the body.

A local variable starts with whatever was in that memory before. A counter that is not
set to 0 first counts up from garbage.`,
  write: [{ sig: 'int countNodes(LinkedList head)', body: String.raw`    LinkedList trav;
    int count;

    /*Step 1: Set count to 0 before the loop.*/

    /*Step 2: Walk the list.*/

        /*Step 3: One more node: add 1 to count, and close the loop.*/

    /*Step 4: Return count (SESE: the one return, at the end).*/
` }],
  main: listMain('printf("Count: %d\\n", countNodes(head))'),
  tasks: [
    { title: 'Start at 0', at: 'Step 1:', code: 'count = 0;',
      instruction: 'Under Step 1, set `count` to `0`.',
      why: 'Without it, count starts from whatever bytes were there: a different wrong answer each run.',
      pass: 'Still incomplete: the walk.',
      hints: ['An assignment before the loop.', 'count = 0;', null] },
    { title: 'The walk', at: 'Step 2:', code: FOR_WALK,
      instruction: 'Under Step 2, write the for line.',
      why: 'One pass per node.',
      pass: 'Still incomplete: count each pass.',
      hints: ['Start, stop, step.', 'for(trav = head; trav != NULL; trav = trav->next){', null] },
    { title: 'Count', at: 'Step 3:', code: String.raw`    count++;
}`,
      checks: [{ kind: 'has', text: 'count++;', alts: ['count = count + 1;', 'count += 1;', '++count;'] }],
      instruction: 'Under Step 3, add 1 to `count`, then close the loop.',
      why: 'The body runs once per node, so count ends as the number of nodes.',
      pass: 'Still incomplete: hand the count back.',
      hints: ['count++;', 'Then } to close the loop.', null] },
    { title: 'Return it', at: 'Step 4:', code: 'return count;',
      instruction: 'Under Step 4, return `count`.',
      why: 'One return, at the very end: the exam\'s SESE rule.',
      pass: 'A list\'s length, counted. Next: a walk that stops early.',
      hints: ['return count;', 'After the loop, at the end.', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n' }, { stdin: '0\n' }, { stdin: '6\n1 1 2 3 5 8\n' }]
},
{
  n: 26, title: 'Stop early: && trav->data != data', theme: 'nums', provided: NUMS_LIB,
  notes: `A search does not need the whole list: it can stop at the first node that matches. So
the stop condition gets a second part: keep going while trav is on a node AND that node is
not the one you want.

When the loop ends, trav is the node found, or NULL if the walk fell off the end.`,
  write: [{ sig: 'void walkTo(LinkedList head, int data)', body: String.raw`    LinkedList trav;

    /*Step 1: Walk from head, printing "passing 4" for each node, but stop AT the first node that
              holds data: keep going while trav is not NULL and its data is not data.*/

    /*Given: after the loop, trav is the node found, or NULL.*/
    if(trav != NULL){
        printf("stopped at %d\n", trav->data);
    }else{
        printf("%d is not in the list\n", data);
    }
` }],
  main: String.raw`int main(void) {
    LinkedList head;
    int data;

    readList(&head);
    scanf("%d", &data);
    displayList(head);
    walkTo(head, data);
    freeList(&head);
    return 0;
}`,
  tasks: [
    { title: 'A stop with two parts', at: 'Step 1:', code: 'for(trav = head; trav != NULL && trav->data != data;',
      instruction: 'Under Step 1, write the start and a stop with two parts: `trav != NULL && trav->data != data;`',
      why: 'Both must hold to go on. The NULL check comes first, so `trav->data` is only read when trav is on a node.',
      pass: 'The walk stops at a match or at the end. Still incomplete: the step and the body.',
      mistakes: [
        SWAPPED('trav->data != data'),
        { text: 'trav != NULL || trav->data != data', say: '`||` keeps going while EITHER is true: past the end trav is NULL, and `trav->data` crashes. Both must hold: `&&`.' }
      ],
      hints: ['trav != NULL && trav->data != data', 'NULL check first.', null] },
    { title: 'Step and body', at: 'Step 1:', grow: true, code: String.raw`for(trav = head; trav != NULL && trav->data != data; trav = trav->next){
    printf("passing %d\n", trav->data);
}`,
      instruction: 'Finish the line with the step, print `passing 4` in the body, and close the loop.',
      why: 'The body only runs for nodes that are NOT the match: the match ends the loop before its pass.',
      pass: 'A search that stops where it finds. Next: the same loop with nothing in the body.',
      hints: ['trav = trav->next){', 'printf("passing %d\\n", trav->data); then }', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n8\n' }, { stdin: '3\n4 8 15\n99\n' }, { stdin: '0\n5\n' }, { stdin: '3\n4 8 15\n4\n' }]
},
{
  n: 27, title: 'The empty body {}', theme: 'nums', provided: NUMS_LIB,
  notes: `In level 26 the body only printed. Take that away and the loop still works: the stop
condition does the searching, and the body is EMPTY. The teacher writes it {} at the end
of the line.

After the loop, look at trav: not NULL means found. That is member() and deleteElem's
search in one line.`,
  write: [{ sig: 'void find(LinkedList head, int data)', body: String.raw`    LinkedList trav;

    /*Step 1: Search for data. All the work is in the stop condition, so the body is empty: {}.*/

    /*Step 2: If trav is not NULL print "found 8", else print "8 is not in the list".*/
` }],
  main: queryMain('find(head, x)'),
  tasks: [
    { title: 'The search line', at: 'Step 1:', code: SEARCH('trav->data != data'),
      checks: [searchHas('trav->data != data')],
      instruction: 'Under Step 1, write the whole search: the start, the two-part stop, the step, and an empty body `{}`.',
      why: 'Nothing needs doing at the nodes that do not match; the loop only has to get past them.',
      pass: 'One line that searches. Still incomplete: say what it found.',
      mistakes: [SWAPPED('trav->data != data')],
      hints: ['Level 26\'s loop, with {} as the body.', 'for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}', null] },
    { title: 'Found or not', at: 'Step 2:', code: String.raw`if(trav != NULL){
    printf("found %d\n", trav->data);
}else{
    printf("%d is not in the list\n", data);
}`,
      instruction: 'Under Step 2, print `found 8` if trav is not `NULL`, else `8 is not in the list`.',
      why: 'The loop left trav on the match, or NULL when there was none. Asking about trav is asking "found?".',
      pass: 'Search, then decide. Next: the same answer as 1 or 0.',
      mistakes: [{ text: 'if(trav->data == data)', say: 'When the search fell off the end trav is NULL, and `trav->data` crashes. Ask about trav itself: found means `trav != NULL`.' }],
      hints: ['if(trav != NULL){ ... }else{ ... }', 'The match is trav->data.', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n3\n8 5 15\n' }, { stdin: '0\n1\n3\n' }, { stdin: '2\n1 2\n2\n2 1\n' }]
},
{
  n: 28, title: 'member: trav == NULL ? 0 : 1', theme: 'nums', provided: NUMS_LIB,
  notes: `member() answers yes or no: 1 or 0. After the search loop the answer is already in
trav: NULL means no.

c ? a : b is an if/else that gives a value: a when c is true, b when it is false. With it
the function needs only one return, at the end, as SESE asks.`,
  write: [{ sig: 'int member(LinkedList head, int data)', body: String.raw`    LinkedList trav;

    /*Step 1: The search line from level 27.*/

    /*Step 2: One return, at the end: 0 when trav fell off the end (NULL), else 1.*/
` }],
  main: queryMain('printf("%d: %s\\n", x, member(head, x) ? "yes" : "no")'),
  tasks: [
    { title: 'The search line', at: 'Step 1:', code: SEARCH('trav->data != data'),
      checks: [searchHas('trav->data != data')],
      instruction: 'Under Step 1, write the search line with its empty body.',
      why: 'It leaves trav on the match or NULL.',
      pass: 'Still incomplete: the answer.',
      mistakes: [SWAPPED('trav->data != data')],
      hints: ['Start, the two-part stop, step, {}.', 'for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}', null] },
    { title: 'The answer', at: 'Step 2:', code: 'return (trav == NULL) ? 0 : 1;',
      checks: [{ kind: 'has', text: 'return (trav == NULL) ? 0 : 1;',
                 alts: ['return trav == NULL ? 0 : 1;', 'return (trav != NULL) ? 1 : 0;', 'return trav != NULL ? 1 : 0;'] }],
      instruction: 'Under Step 2, return `0` when trav is `NULL`, else `1`, with `?:`.',
      why: 'One expression, one return at the end: no `return 1;` in the middle of a loop.',
      pass: 'That is the exam\'s member(). Next: searching by a string.',
      mistakes: [{ text: '(trav == NULL) ? 1 : 0', say: 'Backwards: trav is NULL when the search found NOTHING. NULL gives 0.' }],
      hints: ['(trav == NULL) ? 0 : 1', 'return (trav == NULL) ? 0 : 1;', null] }
  ],
  tests: [{ stdin: '3\n4 8 15\n3\n8 5 15\n' }, { stdin: '0\n1\n3\n' }, { stdin: '2\n1 2\n2\n2 1\n' }]
},
{
  n: 29, title: 'Searching a string: strcmp != 0', theme: 'students', provided: STU_LIB,
  notes: `Searching by ID is the same loop with a different test. An ID is a char array, and != on
two arrays compares where they are in memory, never their letters: it is always true.

strcmp(a, b) != 0 means "the letters differ". So: keep walking while trav is on a node
AND its studID differs from the one you want.`,
  write: [{ sig: 'void findID(StudentList head, char id[])', body: String.raw`    StudentList trav;

    /*Step 1: Walk while trav is not NULL and its studID is not id (compare with strcmp). Empty
              body.*/

    /*Step 2: If found print "S2399: Ben", else print "S9999: not found".*/
` }],
  main: studentQueryMain('findID(head, id)'),
  tasks: [
    { title: 'Search by ID', at: 'Step 1:', code: SEARCH('strcmp(trav->data.studID, id) != 0'),
      checks: [searchHas('strcmp(trav->data.studID, id) != 0')],
      instruction: 'Under Step 1, write the search line: stop at the node whose `studID` matches `id` (with `strcmp`), empty body.',
      why: '`strcmp` gives 0 for the same letters, so `!= 0` keeps walking past every ID that differs.',
      pass: 'Good: a string search, the exam\'s kind. Still incomplete: report it.',
      mistakes: [
        { text: 'trav->data.studID != id', say: '`!=` on two char arrays compares their ADDRESSES, which always differ: the loop would never stop early. Compare the letters: `strcmp(trav->data.studID, id) != 0`.' },
        SWAPPED('strcmp(trav->data.studID, id) != 0'),
        { text: 'strcmp(trav->data.studID, id) == 0;', say: 'That keeps walking while the IDs are the SAME: it stops at the first node that is NOT a match. Keep going while they differ: `!= 0`.' }
      ],
      hints: ['strcmp(trav->data.studID, id) != 0', 'for(trav = head; trav != NULL && strcmp(trav->data.studID, id) != 0; trav = trav->next){}', null] },
    { title: 'Report', at: 'Step 2:', code: String.raw`if(trav != NULL){
    printf("%s: %s\n", trav->data.studID, trav->data.name);
}else{
    printf("%s: not found\n", id);
}`,
      instruction: 'Under Step 2, print `S2399: Ben` if found, else `S9999: not found`.',
      why: 'As before, trav itself says found (not NULL) or not.',
      pass: 'The exam\'s enqueueStudent starts with exactly this search.',
      hints: ['if(trav != NULL){ ... }else{ ... }', 'trav->data.studID and trav->data.name', null] }
  ],
  tests: [
    { stdin: CLASS + '2\nS2399\nS9999\n' },
    { stdin: '0\n1\nS1000\n' },
    { stdin: CLASS2 + '3\nS2405\nS2401\nS2410\n' }
  ]
},
{
  n: 30, title: 'Counting by a flag', theme: 'students', provided: STU_LIB,
  notes: `A flag is an int field that is 1 or 0: hasPaid says whether a student paid. A walk with
an if in its body can count only the nodes whose flag says something: here, who has not
paid.`,
  write: [{ sig: 'int countUnpaid(StudentList head)', body: String.raw`    StudentList trav;
    int count;

    count = 0;
    /*Step 1: Walk the whole list.*/

        /*Step 2: If this student has not paid (hasPaid is 0), add 1 to count. Close the loop.*/

    return count;
` }],
  main: studentMain('printf("Unpaid: %d\\n", countUnpaid(head))'),
  tasks: [
    { title: 'The walk', at: 'Step 1:', code: 'for(trav = head; trav != NULL; trav = trav->next){',
      instruction: 'Under Step 1, write the for line.',
      why: 'Every student has to be looked at once.',
      pass: 'Still incomplete: the test in the body.',
      hints: ['Same walk, StudentList this time.', 'for(trav = head; trav != NULL; trav = trav->next){', null] },
    { title: 'Count the unpaid', at: 'Step 2:', code: String.raw`    if(trav->data.hasPaid == 0){
        count++;
    }
}`,
      checks: [
        { kind: 'has', text: 'if(trav->data.hasPaid == 0){', alts: ['if(!trav->data.hasPaid){', 'if(trav->data.hasPaid != 1){'] },
        { kind: 'has', text: 'count++;', alts: ['count = count + 1;', 'count += 1;', '++count;'] }
      ],
      instruction: 'Under Step 2, add 1 to `count` when `hasPaid` is `0`, then close the loop.',
      why: 'The flag is a field of the record: `trav->data.hasPaid`.',
      pass: 'Counted by a flag. Next: find the first one instead.',
      mistakes: [{ text: 'trav->hasPaid', say: '`hasPaid` is inside the record: `trav->data.hasPaid`.' }],
      hints: ['if(trav->data.hasPaid == 0){ count++; }', 'Close the if, then the loop.', null] }
  ],
  tests: [{ stdin: CLASS }, { stdin: '0\n' }, { stdin: CLASS2 }]
},
{
  n: 31, title: 'Finding by a flag', theme: 'students', provided: STU_LIB,
  notes: `The search loop works with any test in its stop condition. Here: walk past every student
who HAS paid; the loop stops on the first who has not, or falls off the end.`,
  write: [{ sig: 'void firstUnpaid(StudentList head)', body: String.raw`    StudentList trav;

    /*Step 1: Walk while trav is not NULL and this student has paid (hasPaid is not 0). Empty body.*/

    /*Step 2: If found print "First unpaid: S2399 Ben", else print "Everyone has paid".*/
` }],
  main: studentMain('firstUnpaid(head)'),
  tasks: [
    { title: 'Search by the flag', at: 'Step 1:', code: SEARCH('trav->data.hasPaid != 0'),
      checks: [{ kind: 'has', text: SEARCH('trav->data.hasPaid != 0'),
                 alts: [SEARCH('trav->data.hasPaid != 0').replace(/\{\}$/, ';'), SEARCH('trav->data.hasPaid == 1'), SEARCH('trav->data.hasPaid')] }],
      instruction: 'Under Step 1, write the search line: walk past every student who has paid.',
      why: 'The stop condition says what to walk PAST. The loop ends on the first node it does not hold for.',
      pass: 'Still incomplete: report it.',
      mistakes: [SWAPPED('trav->data.hasPaid != 0')],
      hints: ['trav->data.hasPaid != 0', 'for(trav = head; trav != NULL && trav->data.hasPaid != 0; trav = trav->next){}', null] },
    { title: 'Report', at: 'Step 2:', code: String.raw`if(trav != NULL){
    printf("First unpaid: %s %s\n", trav->data.studID, trav->data.name);
}else{
    printf("Everyone has paid\n");
}`,
      instruction: 'Under Step 2, print `First unpaid: S2399 Ben` if found, else `Everyone has paid`.',
      why: 'trav is the unpaid student, or NULL if there was none.',
      pass: 'Any test fits the search loop. Boss next.',
      hints: ['if(trav != NULL){ ... }else{ ... }', 'trav->data.studID, trav->data.name', null] }
  ],
  tests: [{ stdin: CLASS }, { stdin: '2\nS1 Al 1\nS2 Bo 1\n' }, { stdin: CLASS2 }, { stdin: '0\n' }]
},
{
  n: 32, title: 'BOSS: Find and show a record', theme: 'students', boss: true, provided: STU_LIB,
  notes: `Boss of World 3: a lookup desk. For each ID asked, find the student and show the whole
record, or say there is no such student.

Everything from this world: the walker, a string search with an empty body, and the
found-or-not check.`,
  write: [{ sig: 'void showStudent(StudentList head, char id[])', body: String.raw`    /*Step 1: Declare trav.*/

    /*Step 2: Search for id.*/

    /*Step 3: If found, print three lines: "ID: S2399", "Name: Ben", "Paid: no" (yes when
              hasPaid is 1).*/

    /*Step 4: Otherwise print "No student S9999".*/
` }],
  main: studentQueryMain('showStudent(head, id)'),
  tasks: [
    { title: 'trav', at: 'Step 1:', code: 'StudentList trav;',
      instruction: 'Under Step 1, declare `trav`.',
      why: 'The walker.',
      pass: 'Still incomplete: the search.',
      hints: ['The list\'s pointer type.', 'StudentList trav;', null] },
    { title: 'The search', at: 'Step 2:', code: SEARCH('strcmp(trav->data.studID, id) != 0'),
      checks: [searchHas('strcmp(trav->data.studID, id) != 0')],
      instruction: 'Under Step 2, search for `id`.',
      why: 'strcmp, NULL check first, empty body.',
      pass: 'Still incomplete: show what it found.',
      mistakes: [{ text: 'trav->data.studID != id', say: '`!=` compares addresses. `strcmp(...) != 0` compares letters.' }, SWAPPED('strcmp(trav->data.studID, id) != 0')],
      hints: ['for(trav = head; trav != NULL && strcmp(...) != 0; trav = trav->next){}', 'strcmp(trav->data.studID, id) != 0', null] },
    { title: 'Show the record', at: 'Step 3:', code: String.raw`if(trav != NULL){
    printf("ID: %s\n", trav->data.studID);
    printf("Name: %s\n", trav->data.name);
    printf("Paid: %s\n", (trav->data.hasPaid == 1) ? "yes" : "no");`,
      checks: [
        { kind: 'has', text: 'if(trav != NULL){' },
        { kind: 'has', text: String.raw`printf("ID: %s\n", trav->data.studID);` },
        { kind: 'has', text: String.raw`printf("Name: %s\n", trav->data.name);` },
        { kind: 'has', text: String.raw`printf("Paid: %s\n", (trav->data.hasPaid == 1) ? "yes" : "no");`,
          alts: [String.raw`printf("Paid: %s\n", trav->data.hasPaid == 1 ? "yes" : "no");`, String.raw`printf("Paid: %s\n", (trav->data.hasPaid != 0) ? "yes" : "no");`, String.raw`printf("Paid: %s\n", trav->data.hasPaid ? "yes" : "no");`] }
      ],
      instruction: 'Under Step 3, if found, print the three lines `ID: S2399`, `Name: Ben`, `Paid: no`.',
      why: 'Every field is `trav->data.<field>`. `?:` picks "yes" or "no" from the flag.',
      pass: 'Still incomplete: the student who is not there.',
      hints: ['if(trav != NULL){ and three printf lines.', '(trav->data.hasPaid == 1) ? "yes" : "no"', null] },
    { title: 'No such student', at: 'Step 4:', code: String.raw`}else{
    printf("No student %s\n", id);
}`,
      instruction: 'Under Step 4, `else` print `No student S9999`.',
      why: 'Every ID asked gets an answer.',
      pass: 'World 3 cleared: you can walk and search any list. World 4: trav becomes a pointer to the link.',
      hints: ['}else{ ... }', 'printf("No student %s\\n", id);', null] }
  ],
  tests: [
    { stdin: CLASS + '3\nS2399\nS2401\nS9999\n' },
    { stdin: CLASS2 + '2\nS2410\nS2405\n' },
    { stdin: '0\n1\nS1000\n' }
  ]
}
];
