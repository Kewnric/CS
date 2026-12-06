/* World 8 · Boss rush (levels 89-100): whole functions, empty as the exam leaves them, with
   tasks only as checkpoints (one per finished block) and one hint each. Levels 89-96 are new
   problems in the exam's two shapes -- a list passed as List* that takes a search-then-sorted
   insert and a purge, and a list inside a struct with a count kept by hand -- each with its own
   twist. Levels 97-98 are the Finals exam's two items with checkpoints; 99-100 are the same files
   with no tasks at all: the real exam.

   The checkpoint tasks come from the shape (insertTasks / purgeTasks below), so the exam levels'
   reference is exactly the answer's code (tools/finalboss/<dir>/answer.c, its comments aside).
   Built by tools/build-progressive.js. */
'use strict';
const fs = require('fs');
const path = require('path');

const AT = '';
const NO_STAR = [
  { text: '; trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' },
  { text: '(trav != NULL', say: 'trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: `*trav != NULL`.' }
];
const NO_AMP = { text: 'trav = (*trav)->next', say: '`(*trav)->next` is a node pointer; trav holds the address of a POINTER: `&(*trav)->next`.' };
const STEP_IN_HEADER = { text: '*trav != NULL; trav = &(*trav)->next)', say: 'No step in the header: after a delete it would skip the node that slid into place. Step only in the else.' };
const STAYS = [
  { text: 'free(temp); trav = &(*trav)->next;', say: 'After a delete `*trav` already holds the next node, unchecked. Step only in the `else`.' },
  { text: 'free(temp); } trav = &(*trav)->next;', say: 'A step after the if runs after a delete too and skips a node. Put it in the `else`.' }
];
const FREE_FIRST = { text: 'free(temp); *trav = temp->next;', say: 'After `free(temp)`, `temp->next` reads freed memory. Unlink first, free last.' };
const FREE_WRONG = { text: 'free(*trav);', say: 'After the unlink `*trav` leads to the NEXT node. The one to free is in `temp`.' };
const PRINT_LATE = { text: 'free(temp); printf(', say: 'After `free(temp)` the record is gone: print first, then free.' };
const ORDER_SLIP = { text: '*trav = temp; temp->next = *trav;', say: 'After `*trav = temp;`, `*trav` IS temp: the node points at itself. Point the node first.' };
const SEARCH_ALTS = (line, extra) => ({ kind: 'has', text: line, alts: [line.replace(/\{\}$/, ';')].concat(extra || []) });
const mallocAlts = (type, ptr) => ({ kind: 'has', text: 'temp = malloc(sizeof(' + type + '));',
  alts: ['temp = (' + ptr + ')malloc(sizeof(' + type + '));', 'temp = (' + type + '*)malloc(sizeof(' + type + '));', 'temp = malloc(sizeof(*temp));'] });
const COUNT = (lv, op) => ({ kind: 'has', text: lv + op + ';', alts: [op + lv + ';', lv + (op === '++' ? ' += 1;' : ' -= 1;'), lv + ' = ' + lv + (op === '++' ? ' + 1;' : ' - 1;')] });
const printfLine = (m) => 'printf("' + m.fmt + '", ' + m.args + ');';

/* ── The two shapes, as checkpoint tasks ─────────────────────────────── */
/**
 * An insert. With `key`: search for a record with that key; found -> the dup message (or, with
 * `update`, change the record found); else a sorted insert by `sort`. Without `key`: a walk
 * (sorted by `sort`, or to the end) and the insert. `count` is the struct's counter, if any.
 */
function insertTasks(o) {
  const step = 'trav = &(*trav)->next){}';
  const cmp = (f, op) => o.sortStr === false
    ? '(*trav)->' + o.rec + '.' + f + ' ' + op + ' ' + o.param + '.' + f
    : 'strcmp((*trav)->' + o.rec + '.' + f + ', ' + o.param + '.' + f + ') ' + op + ' 0';
  const searchLine = o.key ? 'for(trav = ' + o.head + '; *trav != NULL && strcmp((*trav)->' + o.rec + '.' + o.key + ', ' + o.param + '.' + o.key + ') != 0; ' + step : null;
  const walkLine = o.sort ? 'for(trav = ' + o.head + '; *trav != NULL && ' + cmp(o.sort, '<=') + '; ' + step
                          : 'for(trav = ' + o.head + '; *trav != NULL; ' + step;
  /* With a key check no two records share the key, so < works as well as <= for a sort BY that key. */
  const walkAlts = (o.key && o.sort === o.key) ? [walkLine.replace(') <= 0;', ') < 0;'), walkLine.replace(') <= 0;', ') < 0;').replace(/\{\}$/, ';')] : [];
  const decl = o.T + ' temp;\n' + o.T + '* trav;\n';
  const link = (ind) => [ind + 'temp = malloc(sizeof(' + o.node + '));', ind + 'if(temp != NULL){',
    ind + '    temp->' + o.rec + ' = ' + o.param + ';', ind + '    temp->next = *trav;', ind + '    *trav = temp;']
    .concat(o.count ? [ind + '    ' + o.count + '++;'] : [], [ind + '    ' + printfLine(o.ok), ind + '}']).join('\n');
  const linkChecks = [mallocAlts(o.node, o.T), { kind: 'has', text: 'if(temp != NULL){' }, { kind: 'has', text: 'temp->' + o.rec + ' = ' + o.param + ';' },
    { kind: 'has', text: 'temp->next = *trav;', alts: o.sort ? [] : ['temp->next = NULL;'] }, { kind: 'has', text: '*trav = temp;' }]
    .concat(o.count ? [COUNT(o.count, '++')] : [], [{ kind: 'has', text: printfLine(o.ok) }]);
  const linkMistakes = [ORDER_SLIP, { text: 'sizeof(' + o.T + ')', say: '`' + o.T + '` is a pointer: room for an address. The node is `sizeof(' + o.node + ')`.' }]
    .concat(o.sort ? [{ text: 'temp->next = NULL;', say: 'In a sorted insert `*trav` may lead to records that come after: NULL would cut them off. `temp->next = *trav;`.' }] : [])
    .concat(o.count ? [{ text: '} ' + o.count + '++;', say: 'Count inside the if: only a record that was really added.' }] : []);
  if (!o.key) {
    return [
      { title: o.fn + ': the walk', at: AT, fn: o.fn, code: decl + '\n' + walkLine,
        checks: [SEARCH_ALTS(walkLine)],
        instruction: 'Write `' + o.fn + '` as far as its walk: declare `temp` and `trav`, then walk trav from `' + o.head + '` ' + o.walkSay + '.',
        why: o.walkWhy,
        pass: 'Checkpoint: the walk. Still incomplete: the node.',
        mistakes: NO_STAR.concat([NO_AMP], o.startMistakes || [], o.walkMistakes || []),
        hints: [o.walkHint, null, null] },
      { title: o.fn + ': the node' + (o.count ? ', counted' : ''), at: AT, fn: o.fn, code: link(''),
        checks: linkChecks,
        instruction: 'Make the node, check it, fill it, link it at `*trav`' + (o.count ? ', count it in `' + o.count + '`' : '') + ', and print `' + o.okShow + '`.',
        why: o.okWhy,
        pass: o.fn + ' done.',
        mistakes: linkMistakes,
        hints: [o.linkHint, null, null] }
    ];
  }
  const found = o.update ? ['    ' + o.update.line, '    ' + printfLine(o.update)] : ['    ' + printfLine(o.dup)];
  return [
    { title: o.fn + ': the search and the decision', at: AT, fn: o.fn,
      code: decl + '\n' + searchLine + '\nif(*trav != NULL){\n' + found.join('\n') + '\n}else{',
      checks: [SEARCH_ALTS(searchLine), { kind: 'has', text: 'if(*trav != NULL){' }]
        .concat(o.update ? [{ kind: 'has', text: o.update.line, alts: o.update.alts || [] }, { kind: 'has', text: printfLine(o.update) }] : [{ kind: 'has', text: printfLine(o.dup) }],
          [{ kind: 'has', text: '}else{' }]),
      instruction: 'Write `' + o.fn + '` up to its decision: declare `temp` and `trav`, search from `' + o.head + '` for a record with the same `' + o.key + '`; if found, '
        + (o.update ? o.update.say : 'print `' + o.dupShow + '`') + '. Then open the `else`.',
      why: o.searchWhy,
      pass: 'Checkpoint: the search and the decision. Still incomplete: the insert, in the else.',
      not: [{ text: 'return;', say: 'SESE: no early return. The insert goes in the `else`.' }],
      mistakes: NO_STAR.concat([NO_AMP], o.startMistakes || [],
        [{ text: '(*trav)->' + o.rec + '.' + o.key + ' != ' + o.param + '.' + o.key, say: '`!=` on char arrays compares addresses: `strcmp(...) != 0`.' }]),
      hints: [o.searchHint, null, null] },
    { title: o.fn + ': the sorted insert', at: AT, fn: o.fn, code: '    ' + walkLine + '\n' + link('    ') + '\n}',
      checks: [SEARCH_ALTS(walkLine, walkAlts)].concat(linkChecks),
      instruction: 'In the else: start trav from `' + o.head + '` again and walk ' + o.walkSay + ', then make the node, link it at `*trav`'
        + (o.count ? ', count it in `' + o.count + '`' : '') + ', print `' + o.okShow + '`, and close the else.',
      why: o.walkWhy,
      pass: o.fn + ' done.',
      mistakes: [NO_AMP].concat(o.walkMistakes || [], linkMistakes),
      hints: [o.walkHint, null, null] }
  ];
}

/** A purge: delete EVERY record whose `flag` is `val`, printing before free; with `count`, the
    struct's counter goes down; with `ret`, the function returns how many it deleted. */
function purgeTasks(o) {
  const decl = o.T + ' temp;\n' + o.T + '* trav;\n' + (o.ret ? 'int ' + o.ret + ' = 0;\n' : '');
  const loop = 'for(trav = ' + o.head + '; *trav != NULL;){';
  const test = 'if((*trav)->' + o.rec + '.' + o.flag + ' == ' + o.val + '){';
  const tail = ['        temp = *trav;', '        *trav = temp->next;', '        ' + printfLine(o.msg), '        free(temp);']
    .concat(o.count ? ['        ' + o.count + '--;'] : [], o.ret ? ['        ' + o.ret + '++;'] : [],
      ['    }else{', '        trav = &(*trav)->next;', '    }', '}'], o.ret ? ['return ' + o.ret + ';'] : []).join('\n');
  return [
    { title: o.fn + ': the loop and the test', at: AT, fn: o.fn, code: decl + '\n' + loop + '\n    ' + test,
      checks: [{ kind: 'has', text: loop }, { kind: 'has', text: test }],
      instruction: 'Write `' + o.fn + '` as far as its test: declare `temp` and `trav`' + (o.ret ? ' and `' + o.ret + '` (starting at 0)' : '')
        + ', loop over every link from `' + o.head + '` with no step, and test `' + o.flag + '` against ' + o.val + '.',
      why: 'The deleteAll shape: the body decides whether trav moves.',
      pass: 'Checkpoint: the loop. Still incomplete: the delete and the else.',
      not: [STEP_IN_HEADER],
      mistakes: NO_STAR.concat(o.startMistakes || []),
      hints: ['for(trav = ' + o.head + '; *trav != NULL;){', null, null] },
    { title: o.fn + ': delete, or step past', at: AT, fn: o.fn, code: tail,
      checks: [{ kind: 'has', text: 'temp = *trav;' }, { kind: 'has', text: '*trav = temp->next;', alts: ['*trav = (*trav)->next;'] },
        { kind: 'has', text: printfLine(o.msg) }, { kind: 'has', text: 'free(temp);' }]
        .concat(o.count ? [COUNT(o.count, '--')] : [], o.ret ? [COUNT(o.ret, '++')] : [],
          [{ kind: 'has', text: '}else{ trav = &(*trav)->next;' }], o.ret ? [{ kind: 'has', text: 'return ' + o.ret + ';' }] : []),
      instruction: 'Hold, unlink, print `' + o.msgShow + '`, free' + (o.count ? ', count down `' + o.count + '`' : '') + (o.ret ? ', count it in `' + o.ret + '`' : '')
        + '; else step past. Close the loop' + (o.ret ? ', and return `' + o.ret + '` once, at the end' : '') + '.',
      why: 'Print through temp before free; after a delete trav stays, because `*trav` already holds the next one.',
      pass: o.fn + ' done.',
      not: STAYS,
      mistakes: [FREE_FIRST, FREE_WRONG, PRINT_LATE].concat(o.count ? [{ text: '}else{ ' + o.count + '--;', say: 'The else keeps the record: nothing to count down.' }] : []),
      hints: ['temp = *trav; *trav = temp->next; printf(...); free(temp);', null, null] }
  ];
}

/* ── Provided code for the new themes ────────────────────────────────── */
const freeList = (name, T, p) => String.raw`void ` + name + '(' + T + '* ' + p + String.raw`) {
    ` + T + String.raw` temp;

    while(*` + p + String.raw` != NULL){
        temp = *` + p + String.raw`;
        *` + p + String.raw` = temp->next;
        free(temp);
    }
}`;
const freeInStruct = (name, S, p, field, T, count) => String.raw`void ` + name + '(' + S + '* ' + p + String.raw`) {
    ` + T + String.raw` temp;

    while(` + p + '->' + field + String.raw` != NULL){
        temp = ` + p + '->' + field + String.raw`;
        ` + p + '->' + field + String.raw` = temp->next;
        free(temp);
    }
    ` + p + '->' + count + String.raw` = 0;
}`;

/** The exam's driver: a count, then one command a line. */
function cmdMain(o) {
  const branches = o.cmds.map((c, i) => (i ? '            else if' : '            if') + ' (strcmp(command, "' + c.word + '") == 0) {\n'
    + (c.read ? '                ' + c.read + '\n' : '') + '                ' + c.call + '\n            }').join('\n');
  const end = o.memcount
    ? '    ' + o.display + String.raw`;
    printf("Nodes in memory: %d\n", nodesInMemory);
    ` + o.free + String.raw`;
    printf("Nodes still in memory: %d\n", nodesInMemory);
    return 0;
}`
    : '    ' + o.display + ';\n    return 0;\n}';
  return 'int main(void) {\n' + o.decl + '\n    int numCommands;\n    char command[10];\n' + o.temps.map(x => '    ' + x + '\n').join('')
    + '\n    if (scanf("%d", &numCommands) == 1) {\n        for (int i = 0; i < numCommands; i++) {\n            scanf("%s", command);\n\n'
    + branches + '\n        }\n    }\n\n' + end;
}

const RUSH = `Boss rush: the function bodies are empty, as on the exam. The tasks are checkpoints -- each
checks a finished block, not a line -- with one hint each. The memory counter is on: every node
your delete takes out must be freed.`;

/* 89 · a gym roster: the waitlist's shape, renamed. */
const ROSTER = {
  hdr: 'roster',
  types: String.raw`typedef struct {
    char memberID[9];
    char name[33];
    int hasWaiver; /* 1 if signed, 0 if not */
} Member;

typedef struct rosterNode {
    Member data;
    struct rosterNode* next;
} rosterNode, *Roster;`,
  lib: {
    displayRoster: String.raw`void displayRoster(Roster r) {
    Roster trav;

    printf("\n--- CLASS ROSTER ---\n");
    if (r == NULL) {
        printf("The roster is empty.\n");
    } else {
        for (trav = r; trav != NULL; trav = trav->next) {
            printf("[%s] %-15s - %s\n", trav->data.memberID, trav->data.name,
                   (trav->data.hasWaiver == 1) ? "Signed" : "No waiver");
        }
    }
}`,
    freeRoster: freeList('freeRoster', 'Roster', 'r')
  }
};

/* 90 · a forum thread: the post's shape, renamed. */
const THREAD = {
  hdr: 'thread',
  types: String.raw`typedef struct {
    char replyID[9];
    char username[33];
    char text[100];
    int isSpam; /* 1 if spam, 0 if not */
} ReplyDetails;

typedef struct replyNode {
    ReplyDetails reply;
    struct replyNode* next;
} replyNode, *ReplyList;

typedef struct {
    char threadID[9];
    char title[33];
    ReplyList replies;   /* the list inside the thread */
    int replyCount;      /* kept by hand */
} Thread;`,
  lib: {
    displayThread: String.raw`void displayThread(Thread t) {
    ReplyList trav;

    printf("\n--- THREAD ---\n");
    printf("Title: %s\n", t.title);
    printf("Total Replies: %d\n", t.replyCount);
    if (t.replies == NULL) {
        printf("[No replies yet]\n");
    } else {
        for (trav = t.replies; trav != NULL; trav = trav->next) {
            printf("%s: %s\n", trav->reply.username, trav->reply.text);
        }
    }
}`,
    freeReplies: freeInStruct('freeReplies', 'Thread', 't', 'replies', 'ReplyList', 'replyCount')
  }
};

/* 91 · a clinic queue: sorted by an int priority, ties in order of arrival. */
const CLINIC = {
  hdr: 'clinic',
  types: String.raw`typedef struct {
    char patientID[9];
    char name[33];
    int priority;   /* 1 = most urgent */
    int isTreated;  /* 1 if treated, 0 if waiting */
} Patient;

typedef struct queueNode {
    Patient data;
    struct queueNode* next;
} queueNode, *Queue;`,
  lib: {
    displayQueue: String.raw`void displayQueue(Queue q) {
    Queue trav;

    printf("\n--- CLINIC QUEUE ---\n");
    if (q == NULL) {
        printf("No one is waiting.\n");
    } else {
        for (trav = q; trav != NULL; trav = trav->next) {
            printf("[P%d] %-15s %s - %s\n", trav->data.priority, trav->data.name, trav->data.patientID,
                   (trav->data.isTreated == 1) ? "Treated" : "Waiting");
        }
    }
}`,
    freeQueue: freeList('freeQueue', 'Queue', 'q')
  }
};

/* 92 · an album: a list inside a struct, kept sorted by track number. */
const ALBUM = {
  hdr: 'album',
  types: String.raw`typedef struct {
    int trackNo;
    char title[33];
    int isExplicit; /* 1 if explicit, 0 if clean */
} Track;

typedef struct trackNode {
    Track track;
    struct trackNode* next;
} trackNode, *TrackList;

typedef struct {
    char albumID[9];
    char artist[33];
    TrackList tracks;   /* the list inside the album */
    int trackCount;     /* kept by hand */
} Album;`,
  lib: {
    displayAlbum: String.raw`void displayAlbum(Album a) {
    TrackList trav;

    printf("\n--- ALBUM ---\n");
    printf("Artist: %s\n", a.artist);
    printf("Total Tracks: %d\n", a.trackCount);
    if (a.tracks == NULL) {
        printf("[No tracks]\n");
    } else {
        for (trav = a.tracks; trav != NULL; trav = trav->next) {
            printf("%d. %s%s\n", trav->track.trackNo, trav->track.title, (trav->track.isExplicit == 1) ? " (E)" : "");
        }
    }
}`,
    freeTracks: freeInStruct('freeTracks', 'Album', 'a', 'tracks', 'TrackList', 'trackCount')
  }
};

/* 93 · library holds: the waitlist's shape; the purge returns how many it removed. */
const HOLDS = {
  hdr: 'holds',
  types: String.raw`typedef struct {
    char bookID[9];
    char patron[33];
    int isReady; /* 1 if ready for pickup, 0 if not */
} Hold;

typedef struct holdNode {
    Hold data;
    struct holdNode* next;
} holdNode, *HoldList;`,
  lib: {
    displayHolds: String.raw`void displayHolds(HoldList h) {
    HoldList trav;

    printf("\n--- HOLD SHELF ---\n");
    if (h == NULL) {
        printf("No holds.\n");
    } else {
        for (trav = h; trav != NULL; trav = trav->next) {
            printf("[%s] %-15s - %s\n", trav->data.bookID, trav->data.patron,
                   (trav->data.isReady == 1) ? "Ready" : "Waiting");
        }
    }
}`,
    freeHolds: freeList('freeHolds', 'HoldList', 'h')
  }
};

/* 94 · a course: the waitlist's insert, inside a struct with a count. */
const COURSE = {
  hdr: 'course',
  types: String.raw`typedef struct {
    char studID[9];
    char name[33];
    int hasPaid; /* 1 if paid, 0 if unpaid */
} Student;

typedef struct enrollNode {
    Student data;
    struct enrollNode* next;
} enrollNode, *EnrollList;

typedef struct {
    char courseCode[9];
    char title[33];
    EnrollList roster;   /* the list inside the course */
    int enrolled;        /* kept by hand */
} Course;`,
  lib: {
    displayCourse: String.raw`void displayCourse(Course c) {
    EnrollList trav;

    printf("\n--- %s: %s ---\n", c.courseCode, c.title);
    printf("Enrolled: %d\n", c.enrolled);
    if (c.roster == NULL) {
        printf("[No students]\n");
    } else {
        for (trav = c.roster; trav != NULL; trav = trav->next) {
            printf("[%s] %s\n", trav->data.studID, trav->data.name);
        }
    }
}`,
    freeEnrolled: freeInStruct('freeEnrolled', 'Course', 'c', 'roster', 'EnrollList', 'enrolled')
  }
};

/* 95 · an inventory: found means UPDATE the record, not an error. */
const INVENTORY = {
  hdr: 'inventory',
  types: String.raw`typedef struct {
    char code[9];
    char name[33];
    int qty;
} Item;

typedef struct itemNode {
    Item data;
    struct itemNode* next;
} itemNode, *Inventory;`,
  lib: {
    displayInventory: String.raw`void displayInventory(Inventory inv) {
    Inventory trav;

    printf("\n--- INVENTORY ---\n");
    if (inv == NULL) {
        printf("Nothing in stock.\n");
    } else {
        for (trav = inv; trav != NULL; trav = trav->next) {
            printf("[%s] %-15s x%d\n", trav->data.code, trav->data.name, trav->data.qty);
        }
    }
}`,
    sell: String.raw`void sell(Inventory inv, char code[], int n) {
    /*Changes a record, not a link: a plain walker is enough.*/
    Inventory trav;

    for(trav = inv; trav != NULL && strcmp(trav->data.code, code) != 0; trav = trav->next){}
    if(trav != NULL){
        trav->data.qty = (trav->data.qty > n) ? trav->data.qty - n : 0;
        printf("Sold: %s, %d left\n", trav->data.name, trav->data.qty);
    }
}`,
    freeInventory: freeList('freeInventory', 'Inventory', 'inv')
  }
};

/* 96 · a tournament bracket: everything at once -- a list in a struct, a duplicate check, a
   sort by an int seed, a count kept by hand. */
const BRACKET = {
  hdr: 'bracket',
  types: String.raw`typedef struct {
    char teamID[9];
    char name[33];
    int seed;            /* 1 = top seed */
    int isDisqualified;  /* 1 if disqualified, 0 if not */
} Team;

typedef struct teamNode {
    Team data;
    struct teamNode* next;
} teamNode, *TeamList;

typedef struct {
    char eventName[33];
    TeamList teams;   /* the list inside the bracket */
    int teamCount;    /* kept by hand */
} Bracket;`,
  lib: {
    displayBracket: String.raw`void displayBracket(Bracket b) {
    TeamList trav;

    printf("\n--- %s ---\n", b.eventName);
    printf("Teams: %d\n", b.teamCount);
    if (b.teams == NULL) {
        printf("[No teams]\n");
    } else {
        for (trav = b.teams; trav != NULL; trav = trav->next) {
            printf("#%d %s (%s)\n", trav->data.seed, trav->data.name, trav->data.teamID);
        }
    }
}`,
    freeTeams: freeInStruct('freeTeams', 'Bracket', 'b', 'teams', 'TeamList', 'teamCount')
  }
};

const LIST_START = (p) => [{ text: '(trav = &' + p + ';', say: '`' + p + '` is ALREADY the address of main\'s pointer: `trav = ' + p + ';`.' },
                           { text: '(trav = *' + p + ';', say: '`*' + p + '` is the first node, not a link\'s address: `trav = ' + p + ';`.' }];
const STRUCT_START = (p, f) => [{ text: '(trav = ' + p + '->' + f + ';', say: '`' + p + '->' + f + '` is the first node. trav holds a pointer\'s ADDRESS: `&' + p + '->' + f + '`.' },
                                { text: '(trav = &' + p + ';', say: '`&' + p + '` is the address of the pointer to the struct, not a link of its list: `&' + p + '->' + f + '`.' }];

/* ── The exam (97-100) ───────────────────────────────────────────────── */
function examMain(dir) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'finalboss', dir, 'main.c'), 'utf8').replace(/\r\n/g, '\n');
  const i = src.indexOf('int main(void) {');
  return src.slice(i, src.indexOf('\n}\n', i) + 2);
}
const examTests = (dir) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'finalboss', dir, 'tests.json'), 'utf8'))
  .map(t => ({ name: t.name, stdin: t.stdin }));

const ENQ = {
  fn: 'enqueueStudent', T: 'Waitlist', node: 'waitlistNode', rec: 'data', param: 'newStud', head: 'wl',
  key: 'studID', sort: 'studID',
  dup: { fmt: String.raw`Error: Student %s is already on the waitlist.\n`, args: 'newStud.studID' }, dupShow: 'Error: Student <studID> is already on the waitlist.',
  ok: { fmt: String.raw`Success: %s added to waitlist.\n`, args: 'newStud.name' }, okShow: 'Success: <name> added to waitlist.',
  walkSay: 'past every studID that sorts before or equals the new one', walkWhy: 'Sorted by studID: strcmp(...) <= 0, as insertSorted.',
  searchWhy: 'A search that stops on a student means the ID is taken; SESE puts the insert in the else.',
  searchHint: 'Levels 76-78.', walkHint: 'Levels 79-81.', startMistakes: LIST_START('wl'),
  walkMistakes: [{ text: 'newStud.studID) > 0', say: 'That walks past the IDs that sort AFTER: backwards. `<= 0`.' }]
};
const PURGE = {
  fn: 'purgeUnpaid', T: 'Waitlist', head: 'wl', rec: 'data', flag: 'hasPaid', val: '0',
  msg: { fmt: String.raw`Purged: %s (Unpaid fees)\n`, args: 'temp->data.name' }, msgShow: 'Purged: <name> (Unpaid fees)', startMistakes: LIST_START('wl')
};
const ADDC = {
  fn: 'addComment', T: 'CommentList', node: 'commentNode', rec: 'comment', param: 'newComment', head: '&p->comments', count: 'p->commentCount',
  ok: { fmt: String.raw`Success: Comment added by %s.\n`, args: 'newComment.username' }, okShow: 'Success: Comment added by <username>.',
  walkSay: 'to the NULL at the end', walkWhy: 'Comments go at the end; the list starts at the pointer inside the post.',
  okWhy: 'commentCount is kept by hand, inside the if.', walkHint: 'Level 85.', linkHint: 'Level 86.', startMistakes: STRUCT_START('p', 'comments')
};
const FLAG = {
  fn: 'deleteFlagged', T: 'CommentList', head: '&p->comments', rec: 'comment', flag: 'isOffensive', val: '1', count: 'p->commentCount',
  msg: { fmt: String.raw`Deleted flagged comment by: %s\n`, args: 'temp->comment.username' }, msgShow: 'Deleted flagged comment by: <username>',
  startMistakes: STRUCT_START('p', 'comments')
};
const EXAM1_NOTES = `The Finals exam, item 1: University Waitlist. waitlist.h holds the types.

enqueueStudent adds newStud to the waitlist, kept sorted by studID. If a student with that
studID is already on it, print "Error: Student <studID> is already on the waitlist." and add
nothing; else add them and print "Success: <name> added to waitlist."

purgeUnpaid deletes every student whose hasPaid is 0, printing "Purged: <name> (Unpaid fees)"
for each.

SESE: no break, no early return.`;
const EXAM2_NOTES = `The Finals exam, item 2: Content Moderation. post.h holds the types; the comments
are a list INSIDE the Post, and commentCount must be updated by hand.

addComment adds newComment at the end of the post's comments, counts it, and prints
"Success: Comment added by <username>."

deleteFlagged deletes every comment whose isOffensive is 1, printing
"Deleted flagged comment by: <username>" for each, and keeps commentCount right.

SESE: no break, no early return.`;

module.exports = [
{
  n: 89, title: 'Rush 1: The gym roster', theme: ROSTER, boss: true, memcount: true, protoOrder: ['displayRoster', 'enrollMember', 'dropNoWaiver'],
  provided: ['displayRoster', 'freeRoster'],
  notes: `A gym class keeps a roster sorted by memberID (roster.h).

enrollMember adds newMem in memberID order. A memberID already on the roster prints
"Error: Member <memberID> is already enrolled." and adds nothing; else it prints
"Enrolled: <name>".

dropNoWaiver deletes every member whose hasWaiver is 0, printing "Dropped: <name> (No waiver)".

` + RUSH,
  write: [{ sig: 'void enrollMember(Roster* r, Member newMem)', body: '' }, { sig: 'void dropNoWaiver(Roster* r)', body: '' }],
  main: cmdMain({ decl: '    Roster gymClass = NULL;', temps: ['Member tempMem;'], display: 'displayRoster(gymClass)', memcount: true, free: 'freeRoster(&gymClass)',
    cmds: [{ word: 'ADD', read: 'scanf("%s %s %d", tempMem.memberID, tempMem.name, &tempMem.hasWaiver);', call: 'enrollMember(&gymClass, tempMem);' },
           { word: 'DROP', call: 'dropNoWaiver(&gymClass);' }] }),
  tasks: insertTasks({ fn: 'enrollMember', T: 'Roster', node: 'rosterNode', rec: 'data', param: 'newMem', head: 'r', key: 'memberID', sort: 'memberID',
    dup: { fmt: String.raw`Error: Member %s is already enrolled.\n`, args: 'newMem.memberID' }, dupShow: 'Error: Member <memberID> is already enrolled.',
    ok: { fmt: String.raw`Enrolled: %s\n`, args: 'newMem.name' }, okShow: 'Enrolled: <name>',
    walkSay: 'past every memberID that sorts before or equals the new one', walkWhy: 'Sorted by memberID: strcmp(...) <= 0.',
    searchWhy: 'Found means taken: the error, and the insert only in the else.', searchHint: 'enqueueStudent\'s Steps 1-3, renamed.',
    walkHint: 'enqueueStudent\'s Steps 4-6, renamed.', startMistakes: LIST_START('r') })
    .concat(purgeTasks({ fn: 'dropNoWaiver', T: 'Roster', head: 'r', rec: 'data', flag: 'hasWaiver', val: '0',
      msg: { fmt: String.raw`Dropped: %s (No waiver)\n`, args: 'temp->data.name' }, msgShow: 'Dropped: <name> (No waiver)', startMistakes: LIST_START('r') })),
  tests: [{ stdin: '5\nADD 3002 Rico 0\nADD 3004 Dana 1\nADD 3001 Ali 1\nADD 3003 Cleo 0\nDROP\n' },
          { stdin: '3\nADD 4100 Eve 1\nADD 4100 Eve 1\nADD 4101 Finn 1\n' },
          { stdin: '4\nADD 1 Gus 0\nADD 2 Hal 0\nADD 3 Ivy 0\nDROP\n' },
          { stdin: '4\nADD 9 Jo 1\nADD 7 Kim 1\nADD 8 Lee 1\nDROP\n' },
          { stdin: '6\nADD 51 Max 0\nDROP\nADD 52 Ned 1\nADD 53 Oli 0\nDROP\nADD 54 Pat 1\n' }]
},
{
  n: 90, title: 'Rush 2: The forum thread', theme: THREAD, boss: true, memcount: true, protoOrder: ['displayThread', 'addReply', 'removeSpam'],
  provided: ['displayThread', 'freeReplies'],
  notes: `A forum thread keeps its replies in a list INSIDE the Thread, with replyCount kept by hand
(thread.h).

addReply adds newReply at the end of the thread's replies, counts it, and prints
"Posted: reply by <username>."

removeSpam deletes every reply whose isSpam is 1, printing "Removed spam by: <username>", and
keeps replyCount right.

` + RUSH,
  write: [{ sig: 'void addReply(Thread* t, ReplyDetails newReply)', body: '' }, { sig: 'void removeSpam(Thread* t)', body: '' }],
  main: cmdMain({ decl: String.raw`    Thread myThread = {
        .threadID = "T042",
        .title = "Help_with_pointers",
        .replies = NULL,
        .replyCount = 0
    };`, temps: ['ReplyDetails tempReply;'], display: 'displayThread(myThread)', memcount: true, free: 'freeReplies(&myThread)',
    cmds: [{ word: 'REPLY', read: 'scanf("%s %s %d %s", tempReply.replyID, tempReply.username, &tempReply.isSpam, tempReply.text);', call: 'addReply(&myThread, tempReply);' },
           { word: 'CLEAN', call: 'removeSpam(&myThread);' }] }),
  tasks: insertTasks({ fn: 'addReply', T: 'ReplyList', node: 'replyNode', rec: 'reply', param: 'newReply', head: '&t->replies', count: 't->replyCount',
    ok: { fmt: String.raw`Posted: reply by %s.\n`, args: 'newReply.username' }, okShow: 'Posted: reply by <username>.',
    walkSay: 'to the NULL at the end', walkWhy: 'Replies go at the end; the list starts at the pointer inside the thread.',
    okWhy: 'replyCount is kept by hand, inside the if.', walkHint: 'addComment, renamed.', linkHint: 'Link, count, print.',
    startMistakes: STRUCT_START('t', 'replies') })
    .concat(purgeTasks({ fn: 'removeSpam', T: 'ReplyList', head: '&t->replies', rec: 'reply', flag: 'isSpam', val: '1', count: 't->replyCount',
      msg: { fmt: String.raw`Removed spam by: %s\n`, args: 'temp->reply.username' }, msgShow: 'Removed spam by: <username>', startMistakes: STRUCT_START('t', 'replies') })),
  tests: [{ stdin: '4\nREPLY R1 Bot1 1 Buy_now\nREPLY R2 Bot2 1 Free_coins\nREPLY R3 Bot3 1 Click_here\nCLEAN\n' },
          { stdin: '5\nREPLY R1 Ana 0 Try_valgrind\nREPLY R2 Ben 0 Check_your_free\nREPLY R3 Spam9 1 Cheap_pills\nREPLY R4 Cy 0 Draw_the_boxes\nCLEAN\n' },
          { stdin: '5\nREPLY R1 Dev 0 Same_here\nREPLY R2 S1 1 Ad_1\nREPLY R3 S2 1 Ad_2\nREPLY R4 S3 1 Ad_3\nCLEAN\n' },
          { stdin: '4\nREPLY R1 Eve 0 Solved!\nREPLY R2 Fay 0 Thanks!\nCLEAN\nREPLY R3 Gil 0 Nice\n' },
          { stdin: '6\nREPLY 01 U1 0 Hi\nREPLY 02 U2 1 Spam\nCLEAN\nREPLY 03 U3 1 Spam_again\nCLEAN\nREPLY 04 U4 0 Bye\n' }]
},
{
  n: 91, title: 'Rush 3: The clinic queue', theme: CLINIC, boss: true, memcount: true, protoOrder: ['displayQueue', 'admitPatient', 'dischargeTreated'],
  provided: ['displayQueue', 'freeQueue'],
  notes: `A clinic queue (clinic.h). The twist: the order is by priority, an INT -- 1 is the most
urgent -- and patients with the same priority keep their order of arrival. The duplicate check
is still by patientID.

admitPatient adds newPat. A patientID already in the queue prints
"Error: Patient <patientID> is already in the queue."; else it prints
"Admitted: <name> (priority <priority>)".

dischargeTreated deletes every patient whose isTreated is 1, printing "Discharged: <name>".

` + RUSH,
  write: [{ sig: 'void admitPatient(Queue* q, Patient newPat)', body: '' }, { sig: 'void dischargeTreated(Queue* q)', body: '' }],
  main: cmdMain({ decl: '    Queue clinic = NULL;', temps: ['Patient tempPat;'], display: 'displayQueue(clinic)', memcount: true, free: 'freeQueue(&clinic)',
    cmds: [{ word: 'ADMIT', read: 'scanf("%s %s %d %d", tempPat.patientID, tempPat.name, &tempPat.priority, &tempPat.isTreated);', call: 'admitPatient(&clinic, tempPat);' },
           { word: 'DISCHARGE', call: 'dischargeTreated(&clinic);' }] }),
  tasks: insertTasks({ fn: 'admitPatient', T: 'Queue', node: 'queueNode', rec: 'data', param: 'newPat', head: 'q', key: 'patientID', sort: 'priority', sortStr: false,
    dup: { fmt: String.raw`Error: Patient %s is already in the queue.\n`, args: 'newPat.patientID' }, dupShow: 'Error: Patient <patientID> is already in the queue.',
    ok: { fmt: String.raw`Admitted: %s (priority %d)\n`, args: 'newPat.name, newPat.priority' }, okShow: 'Admitted: <name> (priority <priority>)',
    walkSay: 'past every patient whose priority is <= the new one\'s', walkWhy: 'An int compares with <= directly; <= puts a new patient AFTER the ones with the same priority.',
    searchWhy: 'The duplicate check is by ID (strcmp), whatever the sort is by.', searchHint: 'Search by patientID, as by studID.',
    walkHint: '(*trav)->data.priority <= newPat.priority', startMistakes: LIST_START('q'),
    walkMistakes: [{ text: '(*trav)->data.priority < newPat.priority', say: 'With `<`, a new patient goes in FRONT of the ones with the same priority. Arrival order among equals needs `<=`.' },
                   { text: 'strcmp((*trav)->data.priority', say: 'priority is an int: compare it with `<=`, no strcmp.' }] })
    .concat(purgeTasks({ fn: 'dischargeTreated', T: 'Queue', head: 'q', rec: 'data', flag: 'isTreated', val: '1',
      msg: { fmt: String.raw`Discharged: %s\n`, args: 'temp->data.name' }, msgShow: 'Discharged: <name>', startMistakes: LIST_START('q') })),
  tests: [{ stdin: '5\nADMIT P20 Ann 2 0\nADMIT P21 Bo 1 1\nADMIT P22 Cal 2 1\nADMIT P23 Di 3 0\nDISCHARGE\n' },
          { stdin: '3\nADMIT P30 Eli 2 0\nADMIT P30 Eli 2 0\nADMIT P31 Flo 1 0\n' },
          { stdin: '4\nADMIT A1 Gia 1 1\nADMIT A2 Hu 1 1\nADMIT A3 Io 1 1\nDISCHARGE\n' },
          { stdin: '4\nADMIT B1 Jay 3 0\nADMIT B2 Kai 2 0\nADMIT B3 Lu 1 0\nDISCHARGE\n' },
          { stdin: '6\nADMIT C1 Mo 2 1\nDISCHARGE\nADMIT C2 Nia 2 0\nADMIT C3 Oz 1 1\nDISCHARGE\nADMIT C4 Pia 2 0\n' }]
},
{
  n: 92, title: 'Rush 4: The album', theme: ALBUM, boss: true, memcount: true, protoOrder: ['displayAlbum', 'addTrack', 'removeExplicit'],
  provided: ['displayAlbum', 'freeTracks'],
  notes: `An album keeps its tracks in a list INSIDE the Album, with trackCount kept by hand
(album.h). The twist: the tracks are kept sorted by trackNo, an int, so the walk inside the
struct is a sorted one, not a walk to the end.

addTrack adds newTrack in trackNo order (a track with an equal number goes after), counts it,
and prints "Added track <trackNo>: <title>".

removeExplicit deletes every track whose isExplicit is 1, printing
"Removed explicit track: <title>", and keeps trackCount right.

` + RUSH,
  write: [{ sig: 'void addTrack(Album* a, Track newTrack)', body: '' }, { sig: 'void removeExplicit(Album* a)', body: '' }],
  main: cmdMain({ decl: String.raw`    Album myAlbum = {
        .albumID = "A007",
        .artist = "TheLinkedLists",
        .tracks = NULL,
        .trackCount = 0
    };`, temps: ['Track tempTrack;'], display: 'displayAlbum(myAlbum)', memcount: true, free: 'freeTracks(&myAlbum)',
    cmds: [{ word: 'TRACK', read: 'scanf("%d %s %d", &tempTrack.trackNo, tempTrack.title, &tempTrack.isExplicit);', call: 'addTrack(&myAlbum, tempTrack);' },
           { word: 'CLEAN', call: 'removeExplicit(&myAlbum);' }] }),
  tasks: insertTasks({ fn: 'addTrack', T: 'TrackList', node: 'trackNode', rec: 'track', param: 'newTrack', head: '&a->tracks', count: 'a->trackCount',
    sort: 'trackNo', sortStr: false,
    ok: { fmt: String.raw`Added track %d: %s\n`, args: 'newTrack.trackNo, newTrack.title' }, okShow: 'Added track <trackNo>: <title>',
    walkSay: 'past every track whose trackNo is <= the new one\'s', walkWhy: 'A sorted walk that starts inside the struct: `&a->tracks`, then `<=` on an int.',
    okWhy: 'trackCount is kept by hand, inside the if.', walkHint: 'insertSorted, from &a->tracks.', linkHint: 'Link, count, print.',
    startMistakes: STRUCT_START('a', 'tracks'),
    walkMistakes: [{ text: '(*trav)->track.trackNo < newTrack.trackNo', say: 'An equal trackNo goes AFTER: `<=`.' }] })
    .concat(purgeTasks({ fn: 'removeExplicit', T: 'TrackList', head: '&a->tracks', rec: 'track', flag: 'isExplicit', val: '1', count: 'a->trackCount',
      msg: { fmt: String.raw`Removed explicit track: %s\n`, args: 'temp->track.title' }, msgShow: 'Removed explicit track: <title>', startMistakes: STRUCT_START('a', 'tracks') })),
  tests: [{ stdin: '5\nTRACK 3 Third 0\nTRACK 1 First 1\nTRACK 2 Second 0\nTRACK 4 Fourth 1\nCLEAN\n' },
          { stdin: '3\nTRACK 2 Bravo 0\nTRACK 1 Alpha 0\nCLEAN\n' },
          { stdin: '4\nTRACK 1 A 1\nTRACK 2 B 1\nTRACK 3 C 1\nCLEAN\n' },
          { stdin: '2\nTRACK 1 Solo 0\nCLEAN\n' },
          { stdin: '6\nTRACK 5 E 1\nCLEAN\nTRACK 4 D 0\nTRACK 6 F 1\nCLEAN\nTRACK 1 A 0\n' }]
},
{
  n: 93, title: 'Rush 5: The hold shelf', theme: HOLDS, boss: true, memcount: true, protoOrder: ['displayHolds', 'placeHold', 'clearReady'],
  provided: ['displayHolds', 'freeHolds'],
  notes: `A library's hold shelf, sorted by bookID (holds.h). One hold per book: a second hold on
the same bookID is refused, whoever asks.

placeHold adds newHold. A bookID already held prints "Error: Book <bookID> is already on hold.";
else it prints "Hold placed: <bookID> for <patron>".

The twist: clearReady deletes every hold whose isReady is 1, printing
"Picked up: <bookID> by <patron>", and RETURNS how many it deleted -- with one return, at the end.

` + RUSH,
  write: [{ sig: 'void placeHold(HoldList* h, Hold newHold)', body: '' }, { sig: 'int clearReady(HoldList* h)', body: '' }],
  main: cmdMain({ decl: '    HoldList shelf = NULL;', temps: ['Hold tempHold;'], display: 'displayHolds(shelf)', memcount: true, free: 'freeHolds(&shelf)',
    cmds: [{ word: 'HOLD', read: 'scanf("%s %s %d", tempHold.bookID, tempHold.patron, &tempHold.isReady);', call: 'placeHold(&shelf, tempHold);' },
           { word: 'PICKUP', call: String.raw`printf("Cleared: %d\n", clearReady(&shelf));` }] }),
  tasks: insertTasks({ fn: 'placeHold', T: 'HoldList', node: 'holdNode', rec: 'data', param: 'newHold', head: 'h', key: 'bookID', sort: 'bookID',
    dup: { fmt: String.raw`Error: Book %s is already on hold.\n`, args: 'newHold.bookID' }, dupShow: 'Error: Book <bookID> is already on hold.',
    ok: { fmt: String.raw`Hold placed: %s for %s\n`, args: 'newHold.bookID, newHold.patron' }, okShow: 'Hold placed: <bookID> for <patron>',
    walkSay: 'past every bookID that sorts before or equals the new one', walkWhy: 'Sorted by bookID: strcmp(...) <= 0.',
    searchWhy: 'The key is the book, not the patron: same bookID means taken.', searchHint: 'enqueueStudent\'s search, by bookID.',
    walkHint: 'enqueueStudent\'s Steps 4-6, by bookID.', startMistakes: LIST_START('h') })
    .concat(purgeTasks({ fn: 'clearReady', T: 'HoldList', head: 'h', rec: 'data', flag: 'isReady', val: '1', ret: 'cleared',
      msg: { fmt: String.raw`Picked up: %s by %s\n`, args: 'temp->data.bookID, temp->data.patron' }, msgShow: 'Picked up: <bookID> by <patron>', startMistakes: LIST_START('h') })),
  tests: [{ stdin: '5\nHOLD B204 Ana 1\nHOLD B102 Ben 0\nHOLD B305 Cy 1\nHOLD B101 Dee 0\nPICKUP\n' },
          { stdin: '3\nHOLD B500 Eve 0\nHOLD B500 Fay 1\nHOLD B501 Gil 0\n' },
          { stdin: '4\nHOLD X1 Hal 1\nHOLD X2 Ivy 1\nHOLD X3 Jo 1\nPICKUP\n' },
          { stdin: '3\nHOLD Y1 Kim 0\nHOLD Y2 Lee 0\nPICKUP\n' },
          { stdin: '6\nHOLD Z1 Max 1\nPICKUP\nHOLD Z3 Ned 0\nHOLD Z2 Oli 1\nPICKUP\nHOLD Z4 Pat 1\n' }]
},
{
  n: 94, title: 'Rush 6: The course', theme: COURSE, boss: true, memcount: true, protoOrder: ['displayCourse', 'enroll', 'dropUnpaid'],
  provided: ['displayCourse', 'freeEnrolled'],
  notes: `Both exam items in one (course.h): the waitlist's insert -- a duplicate check, then a sorted
insert by studID -- on a list that lives INSIDE a Course, with enrolled kept by hand.

enroll adds newStud. A studID already in the course prints
"Error: <studID> is already enrolled in <courseCode>."; else it prints
"Enrolled: <name> in <courseCode>" and counts them.

dropUnpaid deletes every student whose hasPaid is 0, printing "Dropped: <name> (Unpaid)", and
keeps enrolled right.

` + RUSH,
  write: [{ sig: 'void enroll(Course* c, Student newStud)', body: '' }, { sig: 'void dropUnpaid(Course* c)', body: '' }],
  main: cmdMain({ decl: String.raw`    Course cs = {
        .courseCode = "CS102",
        .title = "Data_Structures",
        .roster = NULL,
        .enrolled = 0
    };`, temps: ['Student tempStud;'], display: 'displayCourse(cs)', memcount: true, free: 'freeEnrolled(&cs)',
    cmds: [{ word: 'ENROLL', read: 'scanf("%s %s %d", tempStud.studID, tempStud.name, &tempStud.hasPaid);', call: 'enroll(&cs, tempStud);' },
           { word: 'DROP', call: 'dropUnpaid(&cs);' }] }),
  tasks: insertTasks({ fn: 'enroll', T: 'EnrollList', node: 'enrollNode', rec: 'data', param: 'newStud', head: '&c->roster', key: 'studID', sort: 'studID', count: 'c->enrolled',
    dup: { fmt: String.raw`Error: %s is already enrolled in %s.\n`, args: 'newStud.studID, c->courseCode' }, dupShow: 'Error: <studID> is already enrolled in <courseCode>.',
    ok: { fmt: String.raw`Enrolled: %s in %s\n`, args: 'newStud.name, c->courseCode' }, okShow: 'Enrolled: <name> in <courseCode>',
    walkSay: 'past every studID that sorts before or equals the new one', walkWhy: 'The sorted walk, starting inside the struct.',
    searchWhy: 'Both walks start at `&c->roster`: the list\'s first pointer is in the course.', searchHint: 'enqueueStudent, from &c->roster.',
    walkHint: 'Then count it, as addComment.', startMistakes: STRUCT_START('c', 'roster') })
    .concat(purgeTasks({ fn: 'dropUnpaid', T: 'EnrollList', head: '&c->roster', rec: 'data', flag: 'hasPaid', val: '0', count: 'c->enrolled',
      msg: { fmt: String.raw`Dropped: %s (Unpaid)\n`, args: 'temp->data.name' }, msgShow: 'Dropped: <name> (Unpaid)', startMistakes: STRUCT_START('c', 'roster') })),
  tests: [{ stdin: '5\nENROLL 2402 Bea 0\nENROLL 2404 Dom 1\nENROLL 2401 Al 1\nENROLL 2403 Cy 0\nDROP\n' },
          { stdin: '3\nENROLL 2500 Eve 1\nENROLL 2500 Eve 1\nENROLL 2501 Finn 1\n' },
          { stdin: '4\nENROLL 1 Gus 0\nENROLL 2 Hal 0\nENROLL 3 Ivy 0\nDROP\n' },
          { stdin: '4\nENROLL 9 Jo 1\nENROLL 7 Kim 1\nENROLL 8 Lee 1\nDROP\n' },
          { stdin: '6\nENROLL 51 Max 0\nDROP\nENROLL 52 Ned 1\nENROLL 53 Oli 0\nDROP\nENROLL 54 Pat 1\n' }]
},
{
  n: 95, title: 'Rush 7: The inventory', theme: INVENTORY, boss: true, memcount: true, protoOrder: ['displayInventory', 'restock', 'removeEmpty', 'sell'],
  provided: ['displayInventory', 'sell', 'freeInventory'],
  notes: `A shop's inventory, sorted by code (inventory.h). The twist: a code that is already there
is not an error -- it is a restock. The search's "found" branch changes the record it found.

restock: if an item with newItem's code is there, add newItem.qty to its qty and print
"Restocked: <name> now <qty>"; else add newItem in code order and print "New item: <name>".

removeEmpty deletes every item whose qty is 0, printing "Removed: <name> (out of stock)".
(sell, given, lowers a qty and never below 0.)

` + RUSH,
  write: [{ sig: 'void restock(Inventory* inv, Item newItem)', body: '' }, { sig: 'void removeEmpty(Inventory* inv)', body: '' }],
  main: cmdMain({ decl: '    Inventory store = NULL;', temps: ['Item tempItem;', 'char code[9];', 'int n;'], display: 'displayInventory(store)', memcount: true, free: 'freeInventory(&store)',
    cmds: [{ word: 'STOCK', read: 'scanf("%s %s %d", tempItem.code, tempItem.name, &tempItem.qty);', call: 'restock(&store, tempItem);' },
           { word: 'SELL', read: 'scanf("%s %d", code, &n);', call: 'sell(store, code, n);' },
           { word: 'CLEAN', call: 'removeEmpty(&store);' }] }),
  tasks: insertTasks({ fn: 'restock', T: 'Inventory', node: 'itemNode', rec: 'data', param: 'newItem', head: 'inv', key: 'code', sort: 'code',
    update: { line: '(*trav)->data.qty += newItem.qty;', alts: ['(*trav)->data.qty = (*trav)->data.qty + newItem.qty;'],
              fmt: String.raw`Restocked: %s now %d\n`, args: '(*trav)->data.name, (*trav)->data.qty', say: 'add `newItem.qty` to the qty of the item found and print `Restocked: <name> now <qty>`' },
    ok: { fmt: String.raw`New item: %s\n`, args: 'newItem.name' }, okShow: 'New item: <name>',
    walkSay: 'past every code that sorts before or equals the new one', walkWhy: 'Sorted by code: strcmp(...) <= 0.',
    searchWhy: 'Found: trav stops on the link to that item, so `(*trav)->data` IS the item to restock.', searchHint: 'The search, then (*trav)->data.qty += ...',
    walkHint: 'The sorted insert, by code.', startMistakes: LIST_START('inv') })
    .concat(purgeTasks({ fn: 'removeEmpty', T: 'Inventory', head: 'inv', rec: 'data', flag: 'qty', val: '0',
      msg: { fmt: String.raw`Removed: %s (out of stock)\n`, args: 'temp->data.name' }, msgShow: 'Removed: <name> (out of stock)', startMistakes: LIST_START('inv') })),
  tests: [{ stdin: '6\nSTOCK C03 Cable 5\nSTOCK A01 Adapter 2\nSTOCK B02 Battery 0\nSTOCK A01 Adapter 3\nSELL C03 5\nCLEAN\n' },
          { stdin: '3\nSTOCK K1 Key 1\nSELL K1 1\nCLEAN\n' },
          { stdin: '4\nSTOCK M2 Mouse 4\nSTOCK M1 Mat 0\nSTOCK M2 Mouse 6\nCLEAN\n' },
          { stdin: '2\nSTOCK P1 Pen 0\nSTOCK P2 Pad 0\n' },
          { stdin: '5\nSTOCK Q1 Quill 1\nCLEAN\nSELL Q1 3\nSTOCK Q0 Qtip 2\nCLEAN\n' }]
},
{
  n: 96, title: 'Rush 8: The bracket', theme: BRACKET, boss: true, memcount: true, protoOrder: ['displayBracket', 'registerTeam', 'disqualify'],
  provided: ['displayBracket', 'freeTeams'],
  notes: `The last rehearsal (bracket.h): a list INSIDE a Bracket with teamCount kept by hand, a
duplicate check by teamID, and a sort by seed -- an int, ties in order of arrival.

registerTeam adds newTeam. A teamID already registered prints
"Error: Team <teamID> is already registered."; else it prints
"Registered: <name> (seed <seed>)" and counts the team.

disqualify deletes every team whose isDisqualified is 1, printing "Disqualified: <name>", and
keeps teamCount right.

` + RUSH,
  write: [{ sig: 'void registerTeam(Bracket* b, Team newTeam)', body: '' }, { sig: 'void disqualify(Bracket* b)', body: '' }],
  main: cmdMain({ decl: String.raw`    Bracket cup = {
        .eventName = "Spring_Cup",
        .teams = NULL,
        .teamCount = 0
    };`, temps: ['Team tempTeam;'], display: 'displayBracket(cup)', memcount: true, free: 'freeTeams(&cup)',
    cmds: [{ word: 'REG', read: 'scanf("%s %s %d %d", tempTeam.teamID, tempTeam.name, &tempTeam.seed, &tempTeam.isDisqualified);', call: 'registerTeam(&cup, tempTeam);' },
           { word: 'DQ', call: 'disqualify(&cup);' }] }),
  tasks: insertTasks({ fn: 'registerTeam', T: 'TeamList', node: 'teamNode', rec: 'data', param: 'newTeam', head: '&b->teams', key: 'teamID', sort: 'seed', sortStr: false, count: 'b->teamCount',
    dup: { fmt: String.raw`Error: Team %s is already registered.\n`, args: 'newTeam.teamID' }, dupShow: 'Error: Team <teamID> is already registered.',
    ok: { fmt: String.raw`Registered: %s (seed %d)\n`, args: 'newTeam.name, newTeam.seed' }, okShow: 'Registered: <name> (seed <seed>)',
    walkSay: 'past every team whose seed is <= the new one\'s', walkWhy: 'An int sort with ties in arrival order: `<=`.',
    searchWhy: 'From `&b->teams`; the duplicate is by teamID (strcmp).', searchHint: 'Rush 6\'s shape, with Rush 3\'s int sort.',
    walkHint: '(*trav)->data.seed <= newTeam.seed', startMistakes: STRUCT_START('b', 'teams'),
    walkMistakes: [{ text: '(*trav)->data.seed < newTeam.seed', say: 'With `<`, a new team goes in FRONT of equal seeds. Arrival order needs `<=`.' }] })
    .concat(purgeTasks({ fn: 'disqualify', T: 'TeamList', head: '&b->teams', rec: 'data', flag: 'isDisqualified', val: '1', count: 'b->teamCount',
      msg: { fmt: String.raw`Disqualified: %s\n`, args: 'temp->data.name' }, msgShow: 'Disqualified: <name>', startMistakes: STRUCT_START('b', 'teams') })),
  tests: [{ stdin: '5\nREG T3 Comets 2 0\nREG T1 Arrows 1 1\nREG T2 Bolts 2 1\nREG T4 Drakes 3 0\nDQ\n' },
          { stdin: '3\nREG T9 Hawks 1 0\nREG T9 Hawks 1 0\nREG T8 Owls 2 0\n' },
          { stdin: '4\nREG A Ants 1 1\nREG B Bees 1 1\nREG C Cats 1 1\nDQ\n' },
          { stdin: '4\nREG X Xen 3 0\nREG Y Yaks 2 0\nREG Z Zeds 1 0\nDQ\n' },
          { stdin: '6\nREG M Moles 2 1\nDQ\nREG N Newts 2 0\nREG O Orcas 1 1\nDQ\nREG P Pumas 2 0\n' }]
},
{
  n: 97, title: 'BOSS: University Waitlist', theme: 'waitlist', boss: true, protoOrder: ['displayWaitlist', 'enqueueStudent', 'purgeUnpaid'],
  provided: ['displayWaitlist'],
  notes: EXAM1_NOTES + `

These are the exam's own files. The tasks are checkpoints, one hint each.`,
  write: [{ sig: 'void enqueueStudent(Waitlist* wl, Student newStud)', body: '' }, { sig: 'void purgeUnpaid(Waitlist* wl)', body: '' }],
  main: examMain('waitlist'),
  tasks: insertTasks(ENQ).concat(purgeTasks(PURGE)),
  tests: examTests('waitlist')
},
{
  n: 98, title: 'BOSS: Content Moderation', theme: 'post', boss: true, protoOrder: ['displayPost', 'addComment', 'deleteFlagged'],
  provided: ['displayPost'],
  notes: EXAM2_NOTES + `

These are the exam's own files. The tasks are checkpoints, one hint each.`,
  write: [{ sig: 'void addComment(Post* p, CommentDetails newComment)', body: '' }, { sig: 'void deleteFlagged(Post* p)', body: '' }],
  main: examMain('moderation'),
  tasks: insertTasks(ADDC).concat(purgeTasks(FLAG)),
  tests: examTests('moderation')
},
{
  n: 99, title: 'FINAL: University Waitlist', theme: 'waitlist', boss: true, noTasks: true, protoOrder: ['displayWaitlist', 'enqueueStudent', 'purgeUnpaid'],
  provided: ['displayWaitlist'],
  notes: EXAM1_NOTES + `

The real thing: the exam's files, no tasks, no hints. Run it, Check it, Finish it.`,
  write: [{ sig: 'void enqueueStudent(Waitlist* wl, Student newStud)', body: '' }, { sig: 'void purgeUnpaid(Waitlist* wl)', body: '' }],
  main: examMain('waitlist'),
  tasks: insertTasks(ENQ).concat(purgeTasks(PURGE)),
  tests: examTests('waitlist')
},
{
  n: 100, title: 'FINAL: Content Moderation', theme: 'post', boss: true, noTasks: true, protoOrder: ['displayPost', 'addComment', 'deleteFlagged'],
  provided: ['displayPost'],
  notes: EXAM2_NOTES + `

The real thing: the exam's files, no tasks, no hints. World 9 has the real Finals' three.`,
  write: [{ sig: 'void addComment(Post* p, CommentDetails newComment)', body: '' }, { sig: 'void deleteFlagged(Post* p)', body: '' }],
  main: examMain('moderation'),
  tasks: insertTasks(ADDC).concat(purgeTasks(FLAG)),
  tests: examTests('moderation')
}
];

