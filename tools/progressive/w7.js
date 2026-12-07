/* World 7 · Exam patterns (levels 75-88): the Finals exam's own headers and names. waitlist.h
   read through a small function, then enqueueStudent built slot by slot -- each level leaves ONE
   of the answer's Step slots empty and gives the rest as the answer has it -- then purgeUnpaid's
   loop and its delete; post.h and its list inside a struct, addComment from &p->comments with
   commentCount++, and deleteFlagged with commentCount--.

   main is the exam's own driver (tools/finalboss/<dir>/main.c), read from there, with the
   commands a level does not have yet taken out. Built by tools/build-progressive.js. */
'use strict';
const fs = require('fs');
const path = require('path');

function examMain(dir) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'finalboss', dir, 'main.c'), 'utf8').replace(/\r\n/g, '\n');
  const i = src.indexOf('int main(void) {');
  const j = src.indexOf('\n}\n', i);
  return src.slice(i, j + 2);
}
function edit(s, from, to) {
  if (s.indexOf(from) === -1) throw new Error('w7: the exam text has no "' + from + '"');
  return s.replace(from, to);
}
const counted = (s, display, freeCall) => edit(s, '    ' + display + ';\n    return 0;\n}',
  '    ' + display + String.raw`;
    printf("Nodes in memory: %d\n", nodesInMemory);
    ` + freeCall + String.raw`;
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`);

const WL_MAIN = examMain('waitlist');
const WL_MAIN_ADD = edit(WL_MAIN, '\n            else if (strcmp(command, "PURGE") == 0) {\n                purgeUnpaid(&progClass);\n            }', '');
const WL_MAIN_MEM = counted(WL_MAIN, 'displayWaitlist(progClass)', 'freeWaitlist(&progClass)');
const PO_MAIN = examMain('moderation');
const PO_MAIN_ADD = edit(PO_MAIN, '\n            else if (strcmp(command, "MODERATE") == 0) {\n                deleteFlagged(&myPost);\n            }', '');
const PO_MAIN_MEM = counted(PO_MAIN, 'displayPost(myPost)', 'freeComments(&myPost)');
const WL_ORDER = ['displayWaitlist', 'enqueueStudent', 'purgeUnpaid'];
const PO_ORDER = ['displayPost', 'addComment', 'deleteFlagged'];

/* The exam tests (tools/finalboss/*\/tests.json); without PURGE / MODERATE for the levels before
   those functions exist. */
const WL_TESTS = [
  { stdin: '5\nADD 20230002 Bob 0\nADD 20230004 Diana 1\nADD 20230001 Alice 1\nADD 20230003 Charlie 0\nPURGE\n' },
  { stdin: '3\nADD 19101010 Edward 1\nADD 19101010 Edward 1\nADD 19101011 Frank 1\n' },
  { stdin: '5\nADD 1001 Greg 0\nADD 1002 Hannah 0\nADD 1003 Ian 0\nADD 1004 Jenny 0\nPURGE\n' },
  { stdin: '4\nADD 8888 Kara 1\nADD 9999 Liam 1\nADD 7777 Mia 1\nPURGE\n' },
  { stdin: '6\nADD 5001 Ned 0\nPURGE\nADD 5002 Olive 1\nADD 5003 Pete 0\nPURGE\nADD 5004 Quinn 1\n' }
];
const WL_ADD_TESTS = [
  { stdin: '4\nADD 20230002 Bob 0\nADD 20230004 Diana 1\nADD 20230001 Alice 1\nADD 20230003 Charlie 0\n' },
  { stdin: '3\nADD 19101010 Edward 1\nADD 19101010 Edward 1\nADD 19101011 Frank 1\n' },
  { stdin: '4\nADD 8888 Kara 1\nADD 9999 Liam 1\nADD 7777 Mia 1\nADD 8888 Kara 1\n' },
  { stdin: '0\n' }
];
const PO_TESTS = [
  { stdin: '4\nADD C01 Hater1 1 Awful_code\nADD C02 Hater2 1 Uninstall_plz\nADD C03 Hater3 1 Trash\nMODERATE\n' },
  { stdin: '5\nADD C01 Alice 0 Great_job!\nADD C02 Bob 0 Keep_it_up!\nADD C03 Troll99 1 U_suck_lol\nADD C04 Charlie 0 Nice_work!\nMODERATE\n' },
  { stdin: '5\nADD C01 GoodGuy 0 First!\nADD C02 Spammer1 1 Buy_crypto!\nADD C03 Spammer2 1 Scam_link_here\nADD C04 Spammer3 1 Follow_me_plz\nMODERATE\n' },
  { stdin: '4\nADD X01 HappyDev 0 Looks_great!\nADD X02 Student 0 Helped_me_a_lot!\nMODERATE\nADD X03 Mentor 0 Clean_logic!\n' },
  { stdin: '6\nADD 001 UserA 0 Hello\nADD 002 UserB 1 Spam\nMODERATE\nADD 003 UserC 1 More_Spam\nMODERATE\nADD 004 UserD 0 Bye\n' }
];
const PO_ADD_TESTS = [
  { stdin: '4\nADD C01 Alice 0 Great_job!\nADD C02 Bob 0 Keep_it_up!\nADD C03 Troll99 1 U_suck_lol\nADD C04 Charlie 0 Nice_work!\n' },
  { stdin: '1\nADD X01 HappyDev 0 Looks_great!\n' },
  { stdin: '0\n' }
];

/* ── enqueueStudent, as tools/finalboss/waitlist/answer.c has it, piece by piece ── */
const ENQ = [
  { key: 1, text: String.raw`    /*Step 1: Declare temp and trav.*/` },
  { key: 'D1', text: String.raw`    Waitlist temp;
    Waitlist* trav;` },
  { key: 0, text: '' },
  { key: 2, text: String.raw`    /*Step 2: Assign trav to wl, and search the waitlist for the studID (like deleteElem's search).*/` },
  { key: 'D2', text: String.raw`    for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}` },
  { key: 0, text: '' },
  { key: 3, text: String.raw`    /*Step 3: If the search stopped on a node, the student is already on the waitlist.*/` },
  { key: 'D3', text: String.raw`    if(*trav != NULL){
        printf("Error: Student %s is already on the waitlist.\n", newStud.studID);
    }else{` },
  { key: 0, text: '' },
  { key: 4, text: String.raw`        /*Step 4: Assign trav to wl again, and traverse the list until you find the right place
                  for insertion (sorted by studID, like insertSorted()).*/` },
  { key: 'D4', text: String.raw`        for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}` },
  { key: 0, text: '' },
  { key: 5, text: String.raw`        /*Step 5: Allocate memory for a node using temp. After which, check if the malloc succeeded.*/` },
  { key: 'D5', text: String.raw`        temp = malloc(sizeof(waitlistNode));
        if(temp != NULL){` },
  { key: 0, text: '' },
  { key: 6, text: String.raw`            /*Step 6: Assign the data of temp to be the student which is to be inserted, then insert
                      the new node.*/` },
  { key: 'D6', text: String.raw`            temp->data = newStud;
            temp->next = *trav;
            *trav = temp;
            printf("Success: %s added to waitlist.\n", newStud.name);` },
  { key: 'C5', text: '        }' },
  { key: 'C3', text: '    }' }
];
/** The answer's body with some pieces left out (their Step comments stay: they are the slots). */
const enqBody = (...omit) => ENQ.filter(p => omit.indexOf(p.key) === -1).map(p => p.text).join('\n') + '\n';
const ENQ_SIG = 'void enqueueStudent(Waitlist* wl, Student newStud)';

const NO_STAR = [
  { text: '; trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' },
  { text: '(trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' }
];
const NO_AMP = { text: 'trav = (*trav)->next', say: '`(*trav)->next` is a node pointer, but trav holds the address of a POINTER. Take the address of that next field: `&(*trav)->next`.' };
const WL_START = [
  { text: '(trav = &wl;', say: '`wl` is ALREADY the address of main\'s pointer (a `Waitlist*`): `trav = wl;`.' },
  { text: '(trav = *wl;', say: '`*wl` is the first student\'s node (a `Waitlist`), not a link\'s address: `trav = wl;`.' }
];
const FREE_FIRST = (lhs) => ({ text: 'free(temp); ' + lhs + ' = temp->next;', say: 'After `free(temp)` the node is gone, and `temp->next` reads freed memory. Unlink first, free last.' });
const FREE_WRONG = (p) => ({ text: 'free(' + p + ');', say: 'By now `' + p + '` leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in `temp`.' });
const UNLINK = (lhs) => ({ kind: 'has', text: lhs + ' = temp->next;', alts: [lhs + ' = (' + lhs + ')->next;'] });
const STEP_IN_HEADER = { text: '*trav != NULL; trav = &(*trav)->next)', say: 'No step in the header: it would move trav after a delete too, skipping the node that just slid into place. The body moves trav, only past a node it keeps.' };
const STAYS = [
  { text: 'free(temp); trav = &(*trav)->next;', say: 'After a delete, `*trav` ALREADY holds the next node, which has not been checked. Stepping now skips it. Step only in the `else`.' },
  { text: 'free(temp); } trav = &(*trav)->next;', say: 'A step after the if runs after a delete too, and skips the node that slid into place. Put it in an `else`.' }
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
const COUNT = (lv, op) => ({ kind: 'has', text: lv + op + ';', alts: [op + lv + ';', lv + (op === '++' ? ' += 1;' : ' -= 1;'), lv + ' = ' + lv + (op === '++' ? ' + 1;' : ' - 1;')] });
const SEARCH_ALTS = (line) => ({ kind: 'has', text: line, alts: [line.replace(/\{\}$/, ';')] });
/* Step 2's search and Step 4's walk both begin `for(trav = wl;`. A check on part of Step 2's line
   also needs Step 3's if after it (the given Step 4 loop has none after it); a check on part of
   Step 4's line starts at Step 3's else (the given Step 2 loop is before it). */
const AFTER_SEARCH = { kind: 'has', text: 'if(*trav != NULL){' };
const AFTER_ELSE = { kind: 'has', text: '}else{' };
const MEMNOTE = 'The memory counter is on: main prints how many nodes are still in memory.';
const SLOT = `Everything else in enqueueStudent is the exam answer, given and locked. One Step's slot is
empty: this level's piece.`;

module.exports = [
{
  n: 75, title: 'Read the header: waitlist.h', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['readWaitlist', 'displayWaitlist'],
  notes: `The exam starts with a header to read. In waitlist.h:

Student is a record: studID (8 characters and the '\\0'), name, hasPaid (1 or 0). waitlistNode
is a node: a Student called data, and next. Waitlist is a pointer to a waitlistNode, as
LinkedList was a pointer to a node.

So main's progClass is a Waitlist: the first student's node. A function that only reads the
list gets progClass itself; one that changes it gets &progClass, a Waitlist*. Here you only
read: count the students who have not paid.`,
  write: [{ sig: 'int countUnpaid(Waitlist wl)', body: String.raw`    /*Step 1: Declare count and trav. What type is a walker over this list?*/

    /*Step 2: Walk every student; count the ones whose hasPaid is 0.*/

    /*Step 3: Return the count.*/
` }],
  main: String.raw`int main(void) {
    Waitlist progClass;

    readWaitlist(&progClass);
    displayWaitlist(progClass);
    printf("Unpaid: %d\n", countUnpaid(progClass));
    return 0;
}`,
  tasks: [
    { title: 'count and trav', at: 'Step 1:', code: 'int count = 0;\nWaitlist trav;',
      checks: [{ kind: 'has', text: 'int count = 0;' }, { kind: 'has', text: 'Waitlist trav;' }],
      instruction: 'Under Step 1, declare `count` starting at 0, then a walker `trav` in the header\'s type.',
      why: 'A Waitlist is a pointer to a node, so a plain walker over it is a `Waitlist`. Counting only reads.',
      pass: 'You read the header: Waitlist is the node pointer. Still incomplete: the walk.',
      mistakes: [{ text: 'Waitlist* trav;', say: 'Counting changes no link, and `wl` here is the first node itself: a plain walker, `Waitlist trav;`.' },
                 { text: 'waitlistNode trav;', say: '`waitlistNode` is a whole node (a record and a pointer), not a pointer to one. The pointer type is `Waitlist`.' },
                 { text: 'Student trav;', say: '`Student` is the record inside a node. A walker points at nodes: `Waitlist`.' }],
      hints: ['typedef ... *Waitlist: a pointer to a waitlistNode.', 'int count = 0; Waitlist trav;', null] },
    { title: 'Walk and count', at: 'Step 2:', code: String.raw`for(trav = wl; trav != NULL; trav = trav->next){
    if(trav->data.hasPaid == 0){
        count++;
    }
}`,
      checks: [{ kind: 'has', text: 'for(trav = wl; trav != NULL; trav = trav->next){' }, { kind: 'has', text: 'if(trav->data.hasPaid == 0){' }, COUNT('count', '++')],
      instruction: 'Under Step 2, walk every student; when `hasPaid` is 0, add one to `count`.',
      why: 'The node has `data` and `next`; hasPaid is inside data: `trav->data.hasPaid`.',
      pass: 'Still incomplete: the answer.',
      mistakes: [{ text: 'trav->hasPaid', say: 'A node has `data` and `next` only. hasPaid is in the record: `trav->data.hasPaid`.' },
                 { text: 'trav.data', say: 'trav is a pointer: `trav->data`.' }],
      hints: ['The walk from level 23, with an if.', 'if(trav->data.hasPaid == 0){ count++; }', null] },
    { title: 'Return it', at: 'Step 3:', code: 'return count;',
      instruction: 'Under Step 3, return `count`.',
      why: 'One return, at the end.',
      pass: 'waitlist.h, read: Waitlist for the node, ->data. for the record. Next: enqueueStudent, one Step at a time.',
      hints: ['return count;', null, null] }
  ],
  tests: [{ stdin: '4\n20230002 Bob 0\n20230004 Diana 1\n20230001 Alice 1\n20230003 Charlie 0\n' }, { stdin: '0\n' }, { stdin: '2\n1001 Greg 1\n1002 Hannah 0\n' }]
},
{
  n: 76, title: 'enqueueStudent · Step 1: the declarations', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['displayWaitlist'],
  starterError: 'undeclared',
  notes: `The exam's first problem: add a student to the waitlist, sorted by studID, unless they
are on it already. Here is the answer, Steps 2-6, written and locked. Only Step 1 is yours.

Run it first: the compiler stops, because trav and temp are used and never declared. Read the
answer to decide their types: which one holds a malloc'd node? Which one holds the address of a
link (*trav = temp)? main here only has ADD; PURGE comes at level 82.`,
  write: [{ sig: ENQ_SIG, body: enqBody('D1') }],
  main: WL_MAIN_ADD,
  tasks: [
    { title: 'temp', at: 'Step 1:', code: 'Waitlist temp;',
      instruction: 'Under Step 1, declare `temp`. Step 5 gives it what malloc returns.',
      why: 'malloc returns the address of a new node: a pointer to a waitlistNode, which is a `Waitlist`.',
      pass: 'Still incomplete: trav.',
      mistakes: [{ text: 'waitlistNode temp;', say: 'A whole node on the stack is not what malloc gives. temp holds the ADDRESS of the new node: `Waitlist temp;`.' },
                 { text: 'Student temp;', say: 'The record goes INTO the node (`temp->data = newStud`). temp is the node\'s address: `Waitlist temp;`.' }],
      hints: ['What type does malloc\'s address go into?', 'Waitlist temp;', null] },
    { title: 'trav', at: 'Step 1:', code: 'Waitlist* trav;',
      instruction: 'Then declare `trav`. Read Steps 2, 4 and 6: what is `trav = wl`, and what does `*trav = temp` change?',
      why: 'trav starts at wl (a `Waitlist*`) and Step 6 changes the link it holds: it is the address of a link, `Waitlist* trav;`.',
      pass: 'Both declared: it compiles, and the rest of the answer works. Next: Step 2\'s search, built from your own levels.',
      mistakes: [{ text: 'Waitlist trav;', say: '`trav = wl` gives it a `Waitlist*`, and `*trav = temp` changes the link it points at. It needs the star: `Waitlist* trav;`.' }],
      hints: ['trav = wl; wl is a Waitlist*.', 'Waitlist* trav;', null] }
  ],
  tests: WL_ADD_TESTS
},
{
  n: 77, title: 'enqueueStudent · Step 2: the duplicate search', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['displayWaitlist'],
  notes: SLOT + `

Step 2 is the exam's search loop, and you have built every part of it: the start (level 34),
*trav != NULL (35), the two-part stop (27) with strcmp (29), the step &(*trav)->next (38). It
stops on the link to the student with that ID, or on the NULL at the end.`,
  write: [{ sig: ENQ_SIG, body: enqBody('D2') }],
  main: WL_MAIN_ADD,
  tasks: [
    { title: 'The start', at: 'Step 2:', code: 'for(trav = wl;',
      checks: [{ kind: 'has', text: 'for(trav = wl;' }, AFTER_SEARCH],
      instruction: 'Under Step 2, open the loop with its start: `trav` gets `wl`.',
      why: 'wl is the address of main\'s pointer: the first link of the list.',
      pass: 'Still incomplete: the stop.',
      mistakes: WL_START.concat([{ text: '(trav = head;', say: 'There is no head here: the list arrives as `wl`.' }]),
      hints: ['for(trav = wl;', null, null] },
    { title: 'Is there a student?', at: 'Step 2:', grow: true, code: 'for(trav = wl; *trav != NULL',
      checks: [{ kind: 'has', text: 'for(trav = wl; *trav != NULL' }, AFTER_SEARCH],
      instruction: 'Grow the line: keep going while there is a student, `*trav != NULL`.',
      why: '`*trav` is the pointer trav holds; NULL means the end of the list.',
      pass: 'Still incomplete: the other half of the stop.',
      mistakes: NO_STAR,
      hints: ['for(trav = wl; *trav != NULL', null, null] },
    { title: 'And it is not this ID', at: 'Step 2:', grow: true, code: 'for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0;',
      checks: [{ kind: 'has', text: 'for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0;' }, AFTER_SEARCH],
      instruction: 'Add `&&` and the second half: that student\'s `studID` differs from `newStud.studID`.',
      why: 'strcmp compares letters; `!= 0` means they differ. The NULL check comes first, so it guards `(*trav)->`.',
      pass: 'Still incomplete: the step.',
      mistakes: [{ text: '(*trav)->data.studID != newStud.studID', say: '`!=` on char arrays compares addresses. `strcmp((*trav)->data.studID, newStud.studID) != 0`.' },
                 { text: 'newStud.studID) == 0', say: '`== 0` walks while the IDs are EQUAL: it stops at the first different one. Walk past the ones that differ: `!= 0`.' },
                 { text: '!= 0 && *trav != NULL', say: 'Ask "is there a student?" FIRST: `&&` stops at the first false, so `*trav != NULL` must guard `(*trav)->data`.' },
                 { text: '(*trav)->studID', say: 'A node has `data` and `next`; studID is in data: `(*trav)->data.studID`.' }],
      hints: ['*trav != NULL && strcmp(...) != 0', null, null] },
    { title: 'The step', at: 'Step 2:', grow: true, code: 'for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}')],
      instruction: 'Finish with the step to the next link, and an empty body.',
      why: 'The loop\'s condition does the searching; the body has nothing to do.',
      pass: 'That is the exam\'s search loop, every character of it, from your own levels.',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){}', null, null] }
  ],
  tests: WL_ADD_TESTS
},
{
  n: 78, title: 'enqueueStudent · Step 3: the error branch', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['displayWaitlist'],
  notes: SLOT + `

Step 3 decides. If the search stopped ON a student, the ID is taken: print the error. Else --
and only else -- Steps 4-6 add the student. SESE has no early return, so Steps 4-6 sit inside
the else: the given lines are already indented for it. Open it, and close it at the very end.`,
  write: [{ sig: ENQ_SIG, body: enqBody('D3', 'C3') }],
  main: WL_MAIN_ADD,
  tasks: [
    { title: 'Already there?', at: 'Step 3:', code: 'if(*trav != NULL){',
      instruction: 'Under Step 3, open the if for "the search stopped on a student".',
      why: 'A search that found nothing ends on the NULL at the end; one that found the ID ends on a student.',
      pass: 'Still incomplete: the error line.',
      mistakes: [NO_STAR[1], { text: '(*trav == NULL', say: 'Backwards: `*trav == NULL` means the search fell off the end, so the student is NOT there yet.' }],
      hints: ['if(*trav != NULL){', null, null] },
    { title: 'The error line', at: 'Step 3:', code: String.raw`    printf("Error: Student %s is already on the waitlist.\n", newStud.studID);`,
      instruction: 'Print `Error: Student <studID> is already on the waitlist.` with `newStud.studID`.',
      why: 'The exam prints the ID here (the success line prints the name).',
      pass: 'Still incomplete: the else.',
      mistakes: [{ text: String.raw`already on the waitlist.\n", newStud.name`, say: 'The error line prints the ID: `newStud.studID`.' }],
      hints: [String.raw`printf("Error: Student %s is already on the waitlist.\n", newStud.studID);`, null, null] },
    { title: 'Else: the insert', at: 'Step 3:', code: '}else{',
      instruction: 'Close the if and open the `else`. Steps 4-6 are its body.',
      why: 'SESE: the insert happens only when the ID is free; there is no `return` to skip it.',
      pass: 'Still incomplete: close the else.',
      not: [{ text: 'return;', say: 'SESE: no early return. The insert goes in the `else`.' }],
      hints: ['}else{', null, null] },
    { title: 'Close the else', at: '$end', code: '}',
      checks: [{ kind: 'has', text: 'newStud.name); } }' }],
      instruction: 'At the very end of the function, after Step 6, close the `else` with `}`.',
      why: 'The else holds Steps 4, 5 and 6, so it ends after them.',
      pass: 'The error branch: one if/else, and the insert only in the else.',
      hints: ['Two `}` after the success line: one for if(temp != NULL), one for the else.', null, null] }
  ],
  tests: WL_ADD_TESTS
},
{
  n: 79, title: 'enqueueStudent · Step 4: the sorted place', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['displayWaitlist'],
  notes: SLOT + `

Step 4 runs only when the ID is free, and then Step 2's search left trav on the NULL at the
end. A student belongs at their sorted place, not at the end: start again from wl and walk past
every ID that comes before (or equals) the new one. That is insertSorted (level 43).`,
  write: [{ sig: ENQ_SIG, body: enqBody('D4') }],
  main: WL_MAIN_ADD,
  tasks: [
    { title: 'Back to the start', at: 'Step 4:', code: '    for(trav = wl;',
      checks: [AFTER_ELSE, { kind: 'has', text: 'for(trav = wl;' }],
      instruction: 'Under Step 4, open a new loop that starts trav at `wl` again.',
      why: 'After Step 2 trav is at the END. Without going back, every student would be added last.',
      pass: 'Still incomplete: the stop.',
      mistakes: WL_START.concat([{ text: 'for(; *trav', say: 'Without `trav = wl` trav stays where Step 2 left it: at the end. Start again from wl.' }]),
      hints: ['for(trav = wl;', null, null] },
    { title: 'Past every ID that comes first', at: 'Step 4:', grow: true, code: '    for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0;',
      checks: [{ kind: 'has', text: 'for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0;',
                 alts: ['for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) < 0;'] }],
      instruction: 'The stop: there is a student AND their `studID` comes before or equals the new one (`strcmp(...) <= 0`).',
      why: 'strcmp gives a negative number when the first string sorts first. Walk past those; stop at the first that sorts after.',
      pass: 'Still incomplete: the step.',
      mistakes: NO_STAR.concat([
        { text: 'newStud.studID) > 0', say: 'That walks past the IDs that sort AFTER: the list would come out backwards. `<= 0`.' },
        { text: 'newStud.studID) >= 0', say: 'That walks past the IDs that sort after: backwards. `<= 0`.' }]),
      hints: ['strcmp(...) <= 0, as insertSorted.', null, null] },
    { title: 'The step', at: 'Step 4:', grow: true, code: '    for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}',
      checks: [{ kind: 'has', text: 'for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}',
                 alts: ['for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next);',
                        'for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) < 0; trav = &(*trav)->next){}',
                        'for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) < 0; trav = &(*trav)->next);'] }],
      instruction: 'Finish with the step and an empty body.',
      why: 'trav stops on the link where the new student goes: Steps 5 and 6 link there.',
      pass: 'The sorted place. (Here `< 0` would work too: Step 3 already turned away equal IDs. The exam writes insertSorted\'s `<= 0`.)',
      mistakes: [NO_AMP],
      hints: ['trav = &(*trav)->next){}', null, null] }
  ],
  tests: WL_ADD_TESTS
},
{
  n: 80, title: 'enqueueStudent · Step 5: the node', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['displayWaitlist'],
  notes: SLOT + `

Step 5 makes the node. Without it, temp points nowhere and Step 6 writes into nowhere: run the
starter and see it crash. Then the check: Step 6 runs only if malloc gave a node, so it sits
inside if(temp != NULL){ -- which you open, and close after the success line.`,
  write: [{ sig: ENQ_SIG, body: enqBody('D5', 'C5') }],
  main: WL_MAIN_ADD,
  tasks: [
    { title: 'malloc', at: 'Step 5:', code: '    temp = malloc(sizeof(waitlistNode));',
      checks: [mallocAlts('waitlistNode', 'Waitlist')],
      instruction: 'Under Step 5, give `temp` a new node from `malloc`. Size: the whole node.',
      why: 'The node holds a Student AND a next pointer: `sizeof(waitlistNode)`.',
      pass: 'Still incomplete: the check.',
      mistakes: [{ text: 'sizeof(Waitlist)', say: '`Waitlist` is a pointer: room for an address only. The node is `sizeof(waitlistNode)`.' },
                 { text: 'sizeof(Student)', say: 'Room for the record but not the next pointer. The node is `sizeof(waitlistNode)`.' }],
      hints: ['temp = malloc(sizeof(waitlistNode));', null, null] },
    { title: 'Did it work?', at: 'Step 5:', code: '    if(temp != NULL){',
      instruction: 'Open the check that malloc worked.',
      why: 'malloc gives NULL when memory runs out, and Step 6 writes through temp.',
      pass: 'Still incomplete: close the check.',
      mistakes: [{ text: '(temp == NULL', say: 'Backwards: Step 6 must run when malloc WORKED: `temp != NULL`.' }],
      hints: ['if(temp != NULL){', null, null] },
    { title: 'Close the check', at: 'Success:', code: '    }',
      checks: [{ kind: 'has', text: 'newStud.name); } }' }],
      instruction: 'After Step 6\'s success line, close the `if(temp != NULL)` with `}`.',
      why: 'Fill, link and the success message all need the node: they are the if\'s body.',
      pass: 'Step 5: a node of the right size, and nothing touches it unless it exists.',
      hints: ['One `}` right after the success line, before the else\'s.', null, null] }
  ],
  tests: WL_ADD_TESTS
},
{
  n: 81, title: 'enqueueStudent · Step 6: link, and say so', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['displayWaitlist'],
  notes: SLOT + `

Step 6: the student goes into the node, the node into the list at *trav, and the exam's
success line. Careful with temp->next: in a sorted insert *trav may lead to students who come
after the new one, and they must stay linked.`,
  write: [{ sig: ENQ_SIG, body: enqBody('D6') }],
  main: WL_MAIN_ADD,
  tasks: [
    { title: 'The record', at: 'Step 6:', code: '        temp->data = newStud;',
      instruction: 'Under Step 6, put `newStud` in the node.',
      why: 'One assignment copies the whole record: studID, name and hasPaid.',
      pass: 'Still incomplete: link it.',
      mistakes: [{ text: 'temp->data.studID = newStud.studID', say: 'Arrays can\'t be assigned with `=`. Copy the whole record at once: `temp->data = newStud;`.' },
                 { text: 'temp.data', say: 'temp is a pointer: `temp->data`.' }],
      hints: ['temp->data = newStud;', null, null] },
    { title: 'Link it at *trav', at: 'Step 6:', code: '        temp->next = *trav;\n        *trav = temp;',
      checks: [{ kind: 'has', text: 'temp->next = *trav;' }, { kind: 'has', text: '*trav = temp;' }],
      instruction: 'Point the node at the student `*trav` leads to, then make that link lead to the node.',
      why: 'The two linking lines of every insert, at the place Step 4 found.',
      pass: 'Still incomplete: the success line.',
      mistakes: [{ text: 'temp->next = NULL;', say: 'Not here: in a sorted insert `*trav` may lead to students who come AFTER the new one. NULL would cut them off. `temp->next = *trav;`.' },
                 { text: '*trav = temp; temp->next = *trav;', say: 'After `*trav = temp;`, `*trav` IS temp: the node points at itself and the rest is lost. Point the node first.' }],
      hints: ['temp->next = *trav; *trav = temp;', null, null] },
    { title: 'The success line', at: 'Step 6:', code: String.raw`        printf("Success: %s added to waitlist.\n", newStud.name);`,
      instruction: 'Print `Success: <name> added to waitlist.` with `newStud.name`.',
      why: 'Inside the if: success is only true when the node was made and linked.',
      pass: 'enqueueStudent: all six Steps, each one built. Next: purgeUnpaid.',
      mistakes: [{ text: String.raw`added to waitlist.\n", newStud.studID`, say: 'The success line prints the NAME: `newStud.name`.' },
                 { text: '} printf(', say: 'Outside the if it would claim success even when malloc failed. Print inside, after linking.' }],
      hints: [String.raw`printf("Success: %s added to waitlist.\n", newStud.name);`, null, null] }
  ],
  tests: WL_ADD_TESTS
},
{
  n: 82, title: 'purgeUnpaid · the loop that stays', theme: 'waitlist', protoOrder: WL_ORDER, provided: ['displayWaitlist', 'enqueueStudent'],
  notes: `The exam's second function: delete EVERY student whose hasPaid is 0. That is deleteAll
(level 54) with a different condition: a loop with no step, a delete that leaves trav where it
is, and a step only in the else.

main is the exam's whole driver now, PURGE included, and enqueueStudent is the answer you
built, given. This level deletes quietly; level 83 adds the exam's message.`,
  write: [{ sig: 'void purgeUnpaid(Waitlist* wl)', body: String.raw`    /*Deletes EVERY student whose hasPaid is 0 (same pattern as deleteAll, with a different
      condition).*/
    Waitlist temp;
    Waitlist* trav;

    /*Step 1: The loop over every link, with no step.*/

        /*Step 2: If this student has not paid: hold, unlink, free.*/

        /*Step 3: Else step past. Close the loop.*/
` }],
  main: WL_MAIN,
  tasks: [
    { title: 'The loop, no step', at: 'Step 1:', code: 'for(trav = wl; *trav != NULL;){',
      instruction: 'Under Step 1, the loop over every link from `wl`, with no step.',
      why: 'Only the body knows whether this student was deleted, so only the body moves trav.',
      pass: 'Still incomplete: the delete.',
      not: [STEP_IN_HEADER],
      mistakes: NO_STAR.concat(WL_START),
      hints: ['for(trav = wl; *trav != NULL;){', null, null] },
    { title: 'Unpaid?', at: 'Step 2:', code: '    if((*trav)->data.hasPaid == 0){',
      instruction: 'Under Step 2, the test: this student\'s `hasPaid` is 0.',
      why: '`(*trav)` is the student\'s node; hasPaid is in its record.',
      pass: 'Still incomplete: hold, unlink, free.',
      mistakes: [{ text: '(*trav)->hasPaid', say: 'hasPaid is in the record: `(*trav)->data.hasPaid`.' }],
      hints: ['if((*trav)->data.hasPaid == 0){', null, null] },
    { title: 'Hold, unlink, free', at: 'Step 2:', code: DELETE3,
      checks: del3Checks,
      instruction: 'Hold the node in temp, unlink it, free it.',
      why: 'The three moves of every delete, at the link trav is on.',
      pass: 'Still incomplete: the else.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav')],
      hints: ['temp = *trav; *trav = temp->next; free(temp);', null, null] },
    { title: 'Step only past a keeper', at: 'Step 3:', code: ELSE_STEP,
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Under Step 3: `}else{` step past `}`, then close the loop.',
      why: 'After a delete, *trav already holds the next student, unchecked: stay. Two unpaid in a row is the test.',
      pass: 'purgeUnpaid\'s loop. Still missing: the exam\'s message, before free.',
      not: STAYS,
      hints: ['}else{ trav = &(*trav)->next; } }', null, null] }
  ],
  tests: WL_TESTS
},
{
  n: 83, title: 'purgeUnpaid · its delete', theme: 'waitlist', memcount: true, protoOrder: WL_ORDER, provided: ['displayWaitlist', 'enqueueStudent', 'freeWaitlist'],
  notes: `purgeUnpaid as the exam answer has it, with two lines missing from its delete: the
message, and free. Without free every purged student stays in memory (the counter at the end
shows them). The message reads the student, so it has to come before free -- and through temp,
because *trav already holds the next one. ` + MEMNOTE,
  write: [{ sig: 'void purgeUnpaid(Waitlist* wl)', body: String.raw`    /*Deletes EVERY student whose hasPaid is 0 (same pattern as deleteAll, with a different
      condition).*/
    Waitlist temp;
    Waitlist* trav;

    for(trav = wl; *trav != NULL;){

        if((*trav)->data.hasPaid == 0){
            /*Delete the node. Do NOT move trav: *trav now holds the next node,
              which has not been checked yet. Print before free: temp is gone after.*/
            temp = *trav;
            *trav = temp->next;
        }else{
            trav = &(*trav)->next;
        }
    }
` }],
  main: WL_MAIN_MEM,
  tasks: [
    { title: 'Say who is purged', at: '*trav = temp->next;', code: String.raw`        printf("Purged: %s (Unpaid fees)\n", temp->data.name);`,
      instruction: 'After the unlink, print `Purged: <name> (Unpaid fees)`.',
      why: 'The student is unlinked but still in memory: temp is the only way to it.',
      pass: 'Still incomplete: free it.',
      mistakes: [{ text: '(*trav)->data.name', say: 'After the unlink, `*trav` holds the NEXT student. The purged one is in `temp`.' },
                 { text: 'free(temp); printf(', say: 'After `free(temp)` the student is gone: print first, then free.' }],
      hints: [String.raw`printf("Purged: %s (Unpaid fees)\n", temp->data.name);`, null, null] },
    { title: 'Give it back', at: '*trav = temp->next;', code: '        free(temp);',
      instruction: 'Then free the node.',
      why: 'Unlinked is not freed: without free the node stays in memory, and the counter shows it.',
      pass: 'purgeUnpaid, the exam\'s answer: print before free, through temp, and 0 nodes left. Next: post.h.',
      mistakes: [FREE_WRONG('*trav')],
      hints: ['free(temp);', null, null] }
  ],
  tests: WL_TESTS
},
{
  n: 84, title: 'Read the header: post.h', theme: 'post', protoOrder: PO_ORDER, provided: ['readComments', 'displayPost'],
  notes: `The exam's second problem. In post.h, CommentDetails is the record (commentID,
username, text, isOffensive), commentNode is a node (the record is called comment, not data),
CommentList is the node pointer.

New: the list lives INSIDE a struct. A Post has its own fields, then comments -- the pointer to
the first comment -- and commentCount, which nothing updates but you. main's myPost is a whole
Post. Here you only read: p.comments is where the list starts. Count the flagged comments.`,
  write: [{ sig: 'int countFlagged(Post p)', body: String.raw`    /*Step 1: Declare count and trav. What type walks this list?*/

    /*Step 2: Walk the post's comments; count the ones whose isOffensive is 1.*/

    /*Step 3: Return the count.*/
` }],
  main: String.raw`int main(void) {
    // 1. Initialize the Parent Structure
    Post myPost = {
        .postID = "P001",
        .author = "CrisMilitante",
        .content = "Just_finished_coding_my_Linked_List_project!",
        .comments = NULL,
        .commentCount = 0
    };

    readComments(&myPost);
    displayPost(myPost);
    printf("Flagged: %d\n", countFlagged(myPost));
    return 0;
}`,
  tasks: [
    { title: 'count and trav', at: 'Step 1:', code: 'int count = 0;\nCommentList trav;',
      checks: [{ kind: 'has', text: 'int count = 0;' }, { kind: 'has', text: 'CommentList trav;' }],
      instruction: 'Under Step 1, declare `count` starting at 0, then a plain walker `trav` in the comment list\'s type.',
      why: 'CommentList is the node pointer, and counting only reads.',
      pass: 'Still incomplete: the walk.',
      mistakes: [{ text: 'CommentList* trav;', say: 'Counting changes no link: a plain walker, `CommentList trav;`.' },
                 { text: 'Post trav;', say: 'A walker points at comment NODES: `CommentList trav;`.' }],
      hints: ['int count = 0; CommentList trav;', null, null] },
    { title: 'Where the list starts', at: 'Step 2:', code: String.raw`for(trav = p.comments; trav != NULL; trav = trav->next){
    if(trav->comment.isOffensive == 1){
        count++;
    }
}`,
      checks: [{ kind: 'has', text: 'for(trav = p.comments; trav != NULL; trav = trav->next){' }, { kind: 'has', text: 'if(trav->comment.isOffensive == 1){' }, COUNT('count', '++')],
      instruction: 'Under Step 2, start the walk at the post\'s list, and count the comments whose `isOffensive` is 1.',
      why: 'p is a whole Post (not a pointer), so its first comment is `p.comments`. The record in each node is `comment`.',
      pass: 'Still incomplete: the answer.',
      mistakes: [{ text: '(trav = p;', say: '`p` is the whole post. Its list starts at `p.comments`.' },
                 { text: '(trav = p->comments;', say: 'Here `p` is a Post, not a pointer to one: `p.comments`.' },
                 { text: 'trav->data', say: 'In post.h the record in a node is called `comment`: `trav->comment.isOffensive`.' }],
      hints: ['for(trav = p.comments; trav != NULL; trav = trav->next){', null, null] },
    { title: 'Return it', at: 'Step 3:', code: 'return count;',
      instruction: 'Under Step 3, return `count`.',
      why: 'One return, at the end.',
      pass: 'post.h, read: the list starts inside the post. Next: adding to it, from `&p->comments`.',
      hints: ['return count;', null, null] }
  ],
  tests: [{ stdin: '4\nC01 Hater1 1 Awful_code\nC02 Alice 0 Great_job!\nC03 Troll99 1 U_suck_lol\nC04 Bob 0 Keep_it_up!\n' }, { stdin: '0\n' },
          { stdin: '2\nX01 HappyDev 0 Looks_great!\nX02 Student 0 Helped_me_a_lot!\n' }]
},
{
  n: 85, title: 'addComment · from &p->comments', theme: 'post', protoOrder: PO_ORDER, provided: ['displayPost'],
  notes: `addComment puts a comment at the END of the post's list: insertLast (level 39), with one
change. There is no head: the first link is the pointer inside the post, p->comments, and p
is a pointer to the post. So trav starts at &p->comments.

This level links the comment; the count comes in level 86. Run it and look at Total Comments:
the comments are there, but nothing counted them.`,
  write: [{ sig: 'void addComment(Post* p, CommentDetails newComment)', body: String.raw`    /*Step 1: Declare temp and trav.*/

    /*Step 2: Traverse until trav points to the NULL at the end of the post's comment list
              (like insertLast(), starting from &p->comments instead of head).*/

    /*Step 3: Allocate memory for a node using temp, and check if the malloc succeeded.*/

        /*Step 4: Insert the new node at the end (*trav is NULL here, so temp->next becomes NULL).
                  (Level 86 adds the count and the message.)*/
` }],
  main: PO_MAIN_ADD,
  tasks: [
    { title: 'temp and trav', at: 'Step 1:', code: 'CommentList temp;\nCommentList* trav;',
      checks: [{ kind: 'has', text: 'CommentList temp;' }, { kind: 'has', text: 'CommentList* trav;' }],
      instruction: 'Under Step 1, declare `temp`, then `trav`.',
      why: 'A node is made; the NULL at the end changes.',
      pass: 'Still incomplete: the walk.',
      hints: ['CommentList temp; CommentList* trav;', null, null] },
    { title: 'Start at &p->comments', at: 'Step 2:', code: 'for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}',
      checks: [SEARCH_ALTS('for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}')],
      instruction: 'Under Step 2, walk trav to the NULL at the end, starting at the post\'s own link.',
      why: 'p points at the post; `p->comments` is the list\'s first pointer; trav holds its address.',
      pass: 'Still incomplete: the node.',
      mistakes: NO_STAR.concat([NO_AMP,
        { text: '(trav = p->comments;', say: '`p->comments` is the first COMMENT (a CommentList). trav holds a pointer\'s address: `&p->comments`.' },
        { text: '(trav = &p;', say: '`&p` is the address of the pointer to the POST, not a link of its list: `&p->comments`.' },
        { text: '(trav = head;', say: 'There is no head: the list lives inside the post. `&p->comments`.' }]),
      hints: ['for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}', null, null] },
    { title: 'The node', at: 'Step 3:', code: 'temp = malloc(sizeof(commentNode));\nif(temp != NULL){',
      checks: [mallocAlts('commentNode', 'CommentList'), { kind: 'has', text: 'if(temp != NULL){' }],
      instruction: 'Under Step 3, malloc the node and open the check.',
      why: 'The node is a commentNode: the record and next.',
      pass: 'Still incomplete: link it.',
      mistakes: [{ text: 'sizeof(CommentList)', say: 'A pointer\'s size. The node is `sizeof(commentNode)`.' }],
      hints: ['temp = malloc(sizeof(commentNode)); if(temp != NULL){', null, null] },
    { title: 'Link it', at: 'Step 4:', code: String.raw`    temp->comment = newComment;
    temp->next = *trav;
    *trav = temp;
}`,
      checks: [{ kind: 'has', text: 'temp->comment = newComment;' }, { kind: 'has', text: 'temp->next = *trav;', alts: ['temp->next = NULL;'] }, { kind: 'has', text: '*trav = temp;' }],
      instruction: 'Under Step 4: the record into the node (the field is `comment`), the two linking lines. Close the if.',
      why: '`*trav` is NULL here, so the new comment becomes the last.',
      pass: 'Linked, from `&p->comments`. But Total Comments still says 0: next level.',
      mistakes: [{ text: 'temp->data', say: 'In post.h the node\'s record is `comment`: `temp->comment = newComment;`.' }],
      hints: ['temp->comment = newComment; temp->next = *trav; *trav = temp;', null, null] }
  ],
  tests: PO_ADD_TESTS
},
{
  n: 86, title: 'addComment · commentCount++', theme: 'post', protoOrder: PO_ORDER, provided: ['displayPost'],
  notes: `The exam's addComment with two lines missing, after the node is linked: the count and the
message. post.h says it: commentCount "Must be updated manually!" Nothing counts the list for
you; the post only knows what you tell it. Where: inside the if, because only a comment that
was really added counts.`,
  write: [{ sig: 'void addComment(Post* p, CommentDetails newComment)', body: String.raw`    /*Step 1: Declare temp and trav.*/
    CommentList temp;
    CommentList* trav;

    /*Step 2: Traverse until trav points to the NULL at the end of the post's comment list
              (like insertLast(), starting from &p->comments instead of head).*/
    for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}

    /*Step 3: Allocate memory for a node using temp, and check if the malloc succeeded.*/
    temp = malloc(sizeof(commentNode));
    if(temp != NULL){

        /*Step 4: Insert the new node at the end (*trav is NULL here, so temp->next becomes NULL).
                  Then the count goes up, by hand.*/
        temp->comment = newComment;
        temp->next = *trav;
        *trav = temp;
    }
` }],
  main: PO_MAIN_ADD,
  tasks: [
    { title: 'Count it, by hand', at: '*trav = temp;', code: '    p->commentCount++;',
      checks: [COUNT('p->commentCount', '++')],
      instruction: 'After the node is linked, add one to the post\'s `commentCount`.',
      why: 'p points at the post: `p->commentCount`. Inside the if, so a failed malloc counts nothing.',
      pass: 'Still incomplete: the message.',
      mistakes: [{ text: 'p.commentCount', say: '`p` is a pointer to the post: `p->commentCount`.' },
                 { text: '} p->commentCount++;', say: 'After the if, it counts even when malloc failed. Inside, after linking.' }],
      hints: ['p->commentCount++;', null, null] },
    { title: 'The success line', at: '*trav = temp;', code: String.raw`    printf("Success: Comment added by %s.\n", newComment.username);`,
      instruction: 'Print `Success: Comment added by <username>.`',
      why: 'The comment\'s writer is in the new record: `newComment.username`.',
      pass: 'addComment, the exam\'s answer: from `&p->comments`, counted by hand.',
      mistakes: [{ text: 'p->author', say: 'p->author wrote the POST. The comment\'s writer is `newComment.username`.' },
                 { text: '} printf(', say: 'Outside the if it claims success when malloc failed. Inside.' }],
      hints: [String.raw`printf("Success: Comment added by %s.\n", newComment.username);`, null, null] }
  ],
  tests: PO_ADD_TESTS
},
{
  n: 87, title: 'deleteFlagged · the loop and the delete', theme: 'post', protoOrder: PO_ORDER, provided: ['displayPost', 'addComment'],
  notes: `deleteFlagged removes EVERY comment whose isOffensive is 1: purgeUnpaid's loop, in the
post's list. So it starts at &p->comments, deletes with the message before free, and steps
only past a comment it keeps.

addComment is the answer you built, given, and main is the exam's whole driver. The count
comes next level: watch Total Comments stay too high.`,
  write: [{ sig: 'void deleteFlagged(Post* p)', body: String.raw`    /*Deletes EVERY comment whose isOffensive is 1 (same pattern as deleteAll, with a different
      condition).*/
    CommentList temp;
    CommentList* trav;

    /*Step 1: The loop over every link of the post's list, with no step.*/

        /*Step 2: If this comment is flagged: hold, unlink, say who wrote it, free.*/

        /*Step 3: Else step past. Close the loop.*/
` }],
  main: PO_MAIN,
  tasks: [
    { title: 'The loop from &p->comments', at: 'Step 1:', code: 'for(trav = &p->comments; *trav != NULL;){',
      instruction: 'Under Step 1, the loop over every link, starting at the post\'s own link, no step.',
      why: 'The list lives in the post; the body decides when trav moves.',
      pass: 'Still incomplete: the test.',
      not: [STEP_IN_HEADER],
      mistakes: NO_STAR.concat([{ text: '(trav = p->comments;', say: 'trav holds a pointer\'s ADDRESS: `&p->comments`.' }]),
      hints: ['for(trav = &p->comments; *trav != NULL;){', null, null] },
    { title: 'Flagged?', at: 'Step 2:', code: '    if((*trav)->comment.isOffensive == 1){',
      instruction: 'Under Step 2, the test: this comment\'s `isOffensive` is 1.',
      why: 'The record in a comment node is `comment`.',
      pass: 'Still incomplete: the delete.',
      mistakes: [{ text: '(*trav)->data', say: 'In post.h the record is `comment`: `(*trav)->comment.isOffensive`.' },
                 { text: '(*trav)->isOffensive', say: 'isOffensive is in the record: `(*trav)->comment.isOffensive`.' }],
      hints: ['if((*trav)->comment.isOffensive == 1){', null, null] },
    { title: 'Hold, unlink, say, free', at: 'Step 2:', code: String.raw`        temp = *trav;
        *trav = temp->next;
        printf("Deleted flagged comment by: %s\n", temp->comment.username);
        free(temp);`,
      checks: [{ kind: 'has', text: 'temp = *trav;' }, UNLINK('*trav'),
               { kind: 'has', text: String.raw`printf("Deleted flagged comment by: %s\n", temp->comment.username);` }, { kind: 'has', text: 'free(temp);' }],
      instruction: 'Hold it, unlink it, print `Deleted flagged comment by: <username>`, free it.',
      why: 'Print through temp, before free: after the unlink `*trav` holds the next comment, after free temp\'s is gone.',
      pass: 'Still incomplete: the else.',
      mistakes: [FREE_FIRST('*trav'), FREE_WRONG('*trav'),
                 { text: 'free(temp); printf(', say: 'After free the comment is gone: print first.' },
                 { text: '(*trav)->comment.username', say: 'After the unlink, `*trav` holds the NEXT comment. The deleted one is in `temp`.' }],
      hints: ['temp = *trav; *trav = temp->next; printf(...); free(temp);', null, null] },
    { title: 'Step only past a keeper', at: 'Step 3:', code: ELSE_STEP,
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }],
      instruction: 'Under Step 3: `}else{` step past `}`, and close the loop.',
      why: 'Two flagged comments in a row: after the first is gone, trav must look at the second.',
      pass: 'The loop and the delete. Still wrong: Total Comments. Next level.',
      not: STAYS,
      hints: ['}else{ trav = &(*trav)->next; } }', null, null] }
  ],
  tests: PO_TESTS
},
{
  n: 88, title: 'deleteFlagged · commentCount--', theme: 'post', memcount: true, protoOrder: PO_ORDER, provided: ['displayPost', 'addComment', 'freeComments'],
  notes: `The exam's deleteFlagged with two lines missing at the end of its delete: free, and the
count. Without free the deleted comments stay in memory (the counter shows them); without the
count Total Comments lies. Both belong where a comment really left: inside the if. ` + MEMNOTE,
  write: [{ sig: 'void deleteFlagged(Post* p)', body: String.raw`    /*Deletes EVERY comment whose isOffensive is 1 (same pattern as deleteAll, with a different
      condition).*/
    CommentList temp;
    CommentList* trav;

    for(trav = &p->comments; *trav != NULL;){

        if((*trav)->comment.isOffensive == 1){
            /*Delete the node. Do NOT move trav: *trav now holds the next node,
              which has not been checked yet. Print before free: temp is gone after.*/
            temp = *trav;
            *trav = temp->next;
            printf("Deleted flagged comment by: %s\n", temp->comment.username);
        }else{
            trav = &(*trav)->next;
        }
    }
` }],
  main: PO_MAIN_MEM,
  tasks: [
    { title: 'Give it back', at: 'Deleted flagged comment by:', code: '        free(temp);',
      instruction: 'After the message, free the node.',
      why: 'Unlinked is not freed: the counter at the end shows every node left behind.',
      pass: 'Still incomplete: the count.',
      mistakes: [FREE_WRONG('*trav')],
      hints: ['free(temp);', null, null] },
    { title: 'Count down, by hand', at: 'Deleted flagged comment by:', code: '        p->commentCount--;',
      checks: [COUNT('p->commentCount', '--')],
      instruction: 'Then take one off the post\'s `commentCount`.',
      why: 'A comment left only in this branch. Counted anywhere else, Total Comments is wrong.',
      pass: 'World 7 cleared: both exam answers, every line built. World 8: the boss rush.',
      mistakes: [{ text: 'p.commentCount', say: '`p` is a pointer to the post: `p->commentCount`.' },
                 { text: '}else{ p->commentCount--;', say: 'The else KEEPS the comment: nothing left, nothing to count down. With the delete, in the if.' },
                 { text: 'trav = &(*trav)->next; p->commentCount--;', say: 'That is the keep branch: count down in the if, where the comment was deleted.' }],
      hints: ['p->commentCount--;', null, null] }
  ],
  tests: PO_TESTS
}
];
