/* World 9 · The real Finals (levels 101-108): what the Finals' three items need that Worlds 1-8
   never practise, then a BOSS for each item.

   101-103  Flight Connections Budget Search, built a Step at a time: a struct returned as
            "nothing found", a PLAIN trav started from *network, one if around the work (SESE),
            the counting walk, then the array of POINTERS (malloc, the check, its else) filled by
            a second walk.
   104-105  Workshop RSVP & Waitlist: removeAt (the teacher's array delete: length-- first, then
            memmove) and cancel's promotion: print items[0] BEFORE removeAt(waitList, 0).
   106-108  BOSS: Flight Connections, Workshop RSVP, Gaming Server Cleanup -- empty bodies.

   Every level runs on the exam's own driver (tools/finalboss/<dir>/main.c), its types and its
   hidden helpers (the provided .c), in the Progressive shape: one main.c and a header. The code
   written is exactly tools/finalboss/<dir>/answer.c's (the Step comments here are the levels').
   Built by tools/build-progressive.js. */
'use strict';
const fs = require('fs');
const path = require('path');

const FB = path.join(__dirname, '..', 'finalboss');
const read = (p) => fs.readFileSync(path.join(FB, p), 'utf8').replace(/\r\n/g, '\n');

/** The exam's driver: from its first function (after the includes) to the end of main. */
function examDriver(dir, firstFn) {
  const src = read(dir + '/main.c');
  const at = src.indexOf(firstFn);
  const m = src.indexOf('int main(');
  if (at === -1 || m === -1) throw new Error('w9: no driver in ' + dir + '/main.c');
  return src.slice(at, src.indexOf('\n}\n', m) + 2);
}
const examTests = (dir) => JSON.parse(read(dir + '/tests.json')).map(t => ({ name: t.name, stdin: t.stdin }));

/** Every top-level function of a .c file by name, its signature on one line (the header's
    prototypes are made from a function's first line). */
function cFunctions(src) {
  const out = {};
  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = /^[A-Za-z_][\w\s*]*?\b([A-Za-z_]\w*)\s*\(/.exec(lines[i]);
    if (!m || /;\s*$/.test(lines[i])) continue;
    let j = i, sig = lines[i];
    while (sig.indexOf('{') === -1) { j++; sig += ' ' + lines[j].trim(); }
    let depth = 0, k = i, seen = false;
    for (; k < lines.length; k++) {
      for (const ch of lines[k]) { if (ch === '{') { depth++; seen = true; } else if (ch === '}') depth--; }
      if (seen && depth === 0) break;
    }
    out[m[1]] = [sig.replace(/\s+/g, ' ').replace(/\s*\{\s*$/, ' {')].concat(lines.slice(j + 1, k + 1)).join('\n');
    i = k;
  }
  return out;
}

/* ── Themes: the exam's types, its hidden helpers, and (for a level that writes only one of two
      functions) the answer's other one ── */
const FLIGHTS = {
  hdr: 'flightNetwork',
  types: String.raw`// Core data structure: a single flight route (source -> destination)
typedef struct FlightNode {
    int sourceHubId;
    int destinationHubId;
    int flightCostUsd;
    struct FlightNode *next;
} FlightNode;

// Result structure for multiple matches
typedef struct {
    FlightNode **flights;  // dynamically allocated array of pointers
    int count;             // number of matches
} FlightSearchResult;`,
  lib: cFunctions(read('flights/flightNetwork.c'))
};
const RSVP = {
  hdr: 'listUtils',
  types: String.raw`#include <stdbool.h>

#define MAX 5
#define MAX_NAME 50

typedef struct {
    char name[MAX_NAME];
} Participant;

typedef struct {
    Participant items[MAX];
    int length;
} ArrayList;`,
  lib: Object.assign(cFunctions(read('rsvp/listUtils.c')), cFunctions(read('rsvp/answer.c')))
};
const LOBBY = {
  hdr: 'server',
  types: String.raw`typedef struct {
    char playerID[11];
    char username[33];
    int ping;
} PlayerDetails;

typedef struct playerNode {
    PlayerDetails player;
    struct playerNode* nextPlayer;
} playerNode, *PlayerList;`,
  lib: cFunctions(read('lobby/server.c'))
};

const FL_DRIVER = examDriver('flights', 'void runTestCase(');
const RS_DRIVER = examDriver('rsvp', 'void runTestCase(');
const LB_DRIVER = examDriver('lobby', 'void displayServer(');
const FL_TESTS = examTests('flights');
const RS_TESTS = examTests('rsvp');
const LB_TESTS = examTests('lobby');
const FL_LIB = ['addFlight', 'freeNetwork', 'printNetwork'];
const RS_LIB = ['initList', 'findParticipant', 'appendItem', 'displayList', 'signUp'];

const FL_SIG = 'FlightSearchResult findBudgetFlights(FlightNode **network, int totalHubs, int sourceHub, int destHub, int maxBudget)';
const RM_SIG = 'bool removeAt(ArrayList *list, int index)';
const CANCEL_SIG = 'void cancel(ArrayList *regList, ArrayList *waitList, const char *name)';
const KICK_SIG = 'void kickLaggers(PlayerList* server, int maxPing)';

/* ── findBudgetFlights, as tools/finalboss/flights/answer.c has it, piece by piece ── */
const FL = [
  { key: 1, text: String.raw`    /*Step 1: Declare the result as "nothing found" (flights NULL, count 0), trav and i.
              Read-only, so a plain FlightNode* is enough (like member()).*/` },
  { key: 'D1', text: String.raw`    FlightSearchResult result = { NULL, 0 };
    FlightNode *trav;
    int i;` },
  { key: 0, text: '' },
  { key: 2, text: String.raw`    /*Step 2: Validate every input. SESE: the search goes inside the if instead of returning
              early, so a bad input falls through to the one return with count 0.*/` },
  { key: 'D2', text: String.raw`    if(network != NULL && totalHubs > 0 && sourceHub >= 0 && sourceHub < totalHubs
       && destHub >= 0 && destHub < totalHubs && maxBudget >= 0){` },
  { key: 0, text: '' },
  { key: 3, text: String.raw`        /*Step 3: Visit EVERY flight from the first one (*network) and count the ones that fit:
                  from sourceHub, to destHub, and a cost at or below the budget (<=).*/` },
  { key: 'D3', text: String.raw`        for(trav = *network; trav != NULL; trav = trav->next){
            if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub
               && trav->flightCostUsd <= maxBudget){
                result.count++;
            }
        }` },
  { key: 0, text: '' },
  { key: 4, text: String.raw`        /*Step 4: If any fit, allocate an array of that many POINTERS and check the malloc.
                  If the malloc failed there are no results: count goes back to 0 (its else).*/` },
  { key: 'D4', text: String.raw`        if(result.count > 0){
            result.flights = malloc(sizeof(FlightNode *) * result.count);
            if(result.flights != NULL){` },
  { key: 5, text: String.raw`                /*Step 5: Walk the list again and store a pointer to each matching node, in list
                          order. The nodes themselves are not copied or changed.*/` },
  { key: 'D5', text: String.raw`                i = 0;
                for(trav = *network; trav != NULL; trav = trav->next){
                    if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub
                       && trav->flightCostUsd <= maxBudget){
                        result.flights[i] = trav;
                        i++;
                    }
                }` },
  { key: 'C4', text: String.raw`            }else{
                result.count = 0;
            }
        }` },
  { key: 'C2', text: '    }' },
  { key: 'R', text: '    return result;' }
];
const flBody = (...omit) => FL.filter(p => omit.indexOf(p.key) === -1).map(p => p.text).join('\n') + '\n';

/* The pieces' code, at the slot's own level (the build indents a slot by 4). */
const FL_IF = String.raw`if(network != NULL && totalHubs > 0 && sourceHub >= 0 && sourceHub < totalHubs
   && destHub >= 0 && destHub < totalHubs && maxBudget >= 0){`;
const FL_WALK = 'for(trav = *network; trav != NULL; trav = trav->next){';
const FL_FITS = String.raw`if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub
   && trav->flightCostUsd <= maxBudget){`;
const FL_MALLOC = 'result.flights = malloc(sizeof(FlightNode *) * result.count);';
const ind = (n, code) => code.split('\n').map(l => (l ? ' '.repeat(n) + l : l)).join('\n');

const RESULT_DECL = { kind: 'has', text: 'FlightSearchResult result = { NULL, 0 };' };
const PLAIN_TRAV = { kind: 'has', text: 'FlightNode *trav;' };
const COUNT_UP = { kind: 'has', text: 'result.count++;', alts: ['++result.count;', 'result.count += 1;', 'result.count = result.count + 1;'] };
const MALLOC = { kind: 'has', text: FL_MALLOC,
  alts: ['result.flights = (FlightNode **)malloc(sizeof(FlightNode *) * result.count);', 'result.flights = malloc(result.count * sizeof(FlightNode *));'] };
const I_UP = { kind: 'has', text: 'i++;', alts: ['++i;', 'i += 1;', 'i = i + 1;'] };

const M_RESULT = [{ text: 'FlightSearchResult result;', say: 'Start it as "nothing found": `FlightSearchResult result = { NULL, 0 };`. Every path then returns something sensible.' },
                  { text: 'result = { 0, NULL }', say: 'The struct lists `flights` first, then `count`: `{ NULL, 0 }`.' }];
const M_TRAV = [{ text: 'FlightNode **trav;', say: 'This function only LOOKS at the flights: a plain `FlightNode *trav` is enough, as in member(). A pointer to a pointer is for changing links.' },
                { text: 'FlightNode** trav;', say: 'This function only LOOKS at the flights: a plain `FlightNode *trav` is enough, as in member(). A pointer to a pointer is for changing links.' }];
const M_IF = [{ text: 'maxBudget > 0', say: 'A budget of 0 is still a budget: `maxBudget >= 0`.' },
              { text: 'sourceHub <= totalHubs', say: 'Hubs run from 0 to totalHubs - 1: `sourceHub < totalHubs`.' },
              { text: 'destHub <= totalHubs', say: 'Hubs run from 0 to totalHubs - 1: `destHub < totalHubs`.' }];
const M_WALK = [{ text: '(trav = network;', say: '`network` is the ADDRESS of the head pointer (a `FlightNode **`). A plain trav starts on the first flight itself: `trav = *network`.' },
                { text: '(trav = &network;', say: '`&network` is the address of this function\'s own parameter. The first flight is `*network`.' },
                { text: 'trav = &(*trav)->next', say: 'That is the step of a pointer-to-pointer trav. A plain trav steps with `trav = trav->next`.' },
                { text: '*trav != NULL; trav = trav->next', say: 'trav is a plain `FlightNode *` here: ask `trav != NULL`.' }];
const M_FITS = [{ text: 'flightCostUsd < maxBudget', say: 'A cost EQUAL to the budget fits (Test 2 is an exact match): `<=`.' }];
const M_MALLOC = [{ text: 'malloc(sizeof(FlightNode) *', say: 'That is room for whole flights. The array holds POINTERS to flights already in the list: `sizeof(FlightNode *)`.' },
                  { text: 'malloc(sizeof(FlightNode *));', say: 'Room for one pointer only. You need `result.count` of them: `sizeof(FlightNode *) * result.count`.' }];
const M_STORE = [{ text: 'result.flights[i] = *trav;', say: 'Store the POINTER, `trav`. `*trav` would be a copy of the whole flight, and the array holds addresses.' }];

const FL_NOTES = `The Finals, item B3: Flight Connections Budget Search. findBudgetFlights returns a
FlightSearchResult: an array of POINTERS to the flights from sourceHub to destHub that cost at
most maxBudget (flights), and how many (count). None, or a bad input: count 0, flights NULL.`;
const SLOT = `Everything else in findBudgetFlights is the exam answer, given and locked. The empty Step
slots are this level's piece.`;

/* ── removeAt and cancel, as tools/finalboss/rsvp/answer.c has them ── */
const RM_BODY = String.raw`    /*Step 1: The result starts as false; it only becomes true if the index is inside the list.
              SESE: one return at the end, no early return for a bad index.*/

    /*Step 2: Inside the list (0 to length - 1)? Shorten the list FIRST, then shift everything
              after index one place left with one memmove: list->length - index elements,
              counted after the decrement. Then the result is true.*/

    /*Step 3: Return the result, once, at the end.*/
`;
const CANCEL_BODY = String.raw`    /*Step 1: Search the registered list first.*/
    int i = findParticipant(regList, name);

    if(i != -1){
        /*Step 2: Found in registered: remove the name and say so.*/
        removeAt(regList, i);
        printf("%s removed from registered list.\n", name);

        /*Step 3: If anyone is waiting, promote the FIRST one (items[0]): append the name to
                  registered, print it, and only THEN remove it from the waitlist -- removeAt
                  slides the next person into items[0].*/
    }else{
        /*Step 4: Not registered: search the waitlist instead.*/
        i = findParticipant(waitList, name);
        if(i != -1){
            removeAt(waitList, i);
            printf("%s removed from waitlist.\n", name);
        }else{
            /*Step 5: In neither list.*/
            printf("Error: %s is not registered or waitlisted.\n", name);
        }
    }
`;
const RS_NOTES = `The Finals, item B1: Workshop RSVP & Waitlist Manager. Two array lists (registered and the
waitlist, MAX 5 each). removeAt deletes the element at index and shifts the rest left; cancel
takes a name out of registered (promoting the first person waiting) or out of the waitlist.
The helpers (findParticipant, appendItem, ...) are the exam's, given.`;

const PROMOTE = String.raw`printf("%s promoted from waitlist to registered.\n", waitList->items[0].name);`;
const MEMMOVE = 'memmove(list->items + index, list->items + index + 1, sizeof(Participant) * (list->length - index));';
const MEMMOVE_ALTS = { kind: 'has', text: MEMMOVE,
  alts: ['memmove(&list->items[index], &list->items[index + 1], sizeof(Participant) * (list->length - index));'] };
const LEN_DOWN = { kind: 'has', text: 'list->length--;', alts: ['--list->length;', 'list->length -= 1;', 'list->length = list->length - 1;'] };
const M_MEMMOVE = [{ text: '(list->length - index - 1)', say: 'Count AFTER `list->length--`: `list->length - index` is already the number left to move.' },
                   { text: 'sizeof(ArrayList)', say: 'One element is a `Participant`: `sizeof(Participant)` times how many.' },
                   { text: 'memmove(list->items + index + 1, list->items + index,', say: 'That shifts RIGHT (an insert). A delete pulls the rest LEFT: to `items + index`, from `items + index + 1`.' }];
const M_RANGE = [{ text: 'index <= list->length', say: 'The last element is at `length - 1`: `index < list->length`.' }];
const M_PROMOTE = [{ text: 'items[waitList->length - 1]', say: 'First come, first served: the first person waiting is `items[0]`.' },
                   { text: 'appendItem(waitList,', say: 'The name goes INTO registered: `appendItem(regList, ...)`.' },
                   { text: 'waitList->length >= 0', say: 'An empty waitlist has length 0: promote only when `waitList->length > 0`.' },
                   { text: 'removeAt(waitList, 0); printf(', say: 'Print FIRST. After `removeAt(waitList, 0)` the next person has slid into items[0], and you would print the wrong name.' },
                   { text: 'removeAt(regList, 0);', say: 'The promoted person leaves the WAITLIST: `removeAt(waitList, 0)`.' }];

/* ── kickLaggers, as tools/finalboss/lobby/answer.c has it (the boilerplate's deleteAll) ── */
const KICK_PRINT = String.raw`printf("Kicked: %s (Ping: %d)\n", temp->player.username, temp->player.ping);`;
const LB_NOTES = `The Finals, item A2: Gaming Server Cleanup. kickLaggers deletes (and frees) every player
whose ping is STRICTLY greater than maxPing, printing "Kicked: <username> (Ping: <ping>)" for
each, and must handle laggers side by side. SESE: no break, no early return.`;

module.exports = [
{
  n: 101, title: 'Budget search · Step 1: a struct to return, a plain trav', theme: FLIGHTS, provided: FL_LIB,
  starterError: 'undeclared',
  notes: FL_NOTES + `

` + SLOT + `

New here: the function RETURNS a struct, so it starts as one, already saying "nothing found".
And it only reads the list: a plain FlightNode *trav, as in member() -- even though the list
arrives as a FlightNode ** (Step 3 starts it at *network). The given code uses result, trav
and i, so until you declare them it does not compile: that is on purpose.`,
  write: [{ sig: FL_SIG, body: flBody('D1') }],
  main: FL_DRIVER,
  tasks: [
    { title: 'The result: nothing found', at: 'Step 1:', code: 'FlightSearchResult result = { NULL, 0 };',
      checks: [RESULT_DECL],
      instruction: 'Declare `result`, a `FlightSearchResult`, starting as "nothing found": `flights` NULL, `count` 0.',
      why: 'The one return at the end hands back result. Starting it empty means a bad input or no match already returns the right thing.',
      pass: 'Still incomplete: trav and i.',
      mistakes: M_RESULT,
      hints: ['FlightSearchResult result = { NULL, 0 };', null, null] },
    { title: 'A plain trav', at: 'Step 1:', code: 'FlightNode *trav;',
      checks: [PLAIN_TRAV],
      instruction: 'Declare the walker. This function only looks at the flights: which kind of trav?',
      why: 'Nothing is linked or unlinked, so trav stands ON the flights, as in member().',
      pass: 'Still incomplete: i.',
      not: M_TRAV,
      hints: ['FlightNode *trav;', null, null] },
    { title: 'An index for the array', at: 'Step 1:', code: 'int i;',
      checks: [{ kind: 'has', text: 'int i;' }],
      instruction: 'Declare `i`: Step 5 uses it to fill the array, one place at a time.',
      why: 'The second walk stores the n-th match at `result.flights[i]`.',
      pass: 'Step 1 done: a struct to return and a plain walker.',
      hints: ['int i;', null, null] }
  ],
  tests: FL_TESTS
},
{
  n: 102, title: 'Budget search · Steps 2-3: one if, then walk from *network', theme: FLIGHTS, provided: FL_LIB,
  notes: FL_NOTES + `

` + SLOT + `

New here: several inputs checked in ONE if that wraps the whole search (SESE: no early return),
and a plain trav that starts at *network -- the list arrives as the ADDRESS of the head
pointer, and the first flight is what that address holds. Then count every flight that fits.
The if closes after the search, before the one return.`,
  write: [{ sig: FL_SIG, body: flBody('D2', 'D3', 'C2', 'R') }],
  main: FL_DRIVER,
  tasks: [
    { title: 'One if around the work', at: 'Step 2:', code: FL_IF,
      instruction: 'Open one `if` that checks every input: network not NULL, totalHubs above 0, both hubs from 0 to totalHubs - 1, and a budget of 0 or more.',
      why: 'SESE: instead of returning early on a bad input, the work goes inside the if. A bad input skips it and returns result as it started: nothing found.',
      pass: 'Still incomplete: the counting walk.',
      mistakes: M_IF,
      hints: ['if(network != NULL && totalHubs > 0 && sourceHub >= 0 && sourceHub < totalHubs && destHub >= 0 && destHub < totalHubs && maxBudget >= 0){', null, null] },
    { title: 'Walk from *network and count', at: 'Step 3:', code: ind(4, FL_WALK + '\n' + ind(4, FL_FITS) + '\n        result.count++;\n    }\n}'),
      checks: [{ kind: 'has', text: FL_WALK }, { kind: 'has', text: FL_FITS }, COUNT_UP],
      instruction: 'Walk every flight with a plain trav from `*network`; count (`result.count++`) each one from `sourceHub`, to `destHub`, costing at most `maxBudget`.',
      why: '`*network` is the first flight. The walk only looks, so it steps with `trav = trav->next`, like member(), but it never stops early: every match counts.',
      pass: 'Still incomplete: close the if, and the one return.',
      mistakes: M_WALK.concat(M_FITS),
      hints: ['for(trav = *network; trav != NULL; trav = trav->next){', 'if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub && trav->flightCostUsd <= maxBudget){ result.count++; }', null] },
    { title: 'Close the if, one return', at: '$end', code: '}\nreturn result;',
      checks: [{ kind: 'has', text: 'return result;' }],
      instruction: 'After everything: close Step 2\'s if, then `return result;`, the only return.',
      why: 'One exit for every path: a good input, a bad input, no match.',
      pass: 'Steps 2-3 done: one if, and a walk from *network.',
      hints: ['}\nreturn result;', null, null] }
  ],
  tests: FL_TESTS
},
{
  n: 103, title: 'Budget search · Steps 4-5: an array of pointers', theme: FLIGHTS, provided: FL_LIB,
  notes: FL_NOTES + `

` + SLOT + `

New here: malloc for an ARRAY. Step 3 counted the matches; now ask for room for that many
POINTERS (sizeof(FlightNode *) times the count), check it, and walk the list a second time
putting each match's address at result.flights[i]. If the malloc failed there is nothing to
return: count goes back to 0 in the check's else.`,
  write: [{ sig: FL_SIG, body: flBody('D4', 'D5', 'C4') }],
  main: FL_DRIVER,
  tasks: [
    { title: 'Only if any fit', at: 'Step 4:', code: ind(4, 'if(result.count > 0){'),
      checks: [{ kind: 'has', text: 'if(result.count > 0){' }],
      instruction: 'Open an `if`: allocate only when Step 3 counted at least one match.',
      why: 'No match: flights stays NULL and count 0, exactly as result started.',
      pass: 'Still incomplete: the malloc.',
      hints: ['if(result.count > 0){', null, null] },
    { title: 'Room for count pointers', at: 'Step 4:', code: ind(8, FL_MALLOC),
      checks: [MALLOC],
      instruction: 'Allocate `result.flights`: room for `result.count` POINTERS to flights.',
      why: 'The flights already exist in the list. The array only holds their addresses, one `FlightNode *` each.',
      pass: 'Still incomplete: the check.',
      mistakes: M_MALLOC,
      hints: ['result.flights = malloc(sizeof(FlightNode *) * result.count);', null, null] },
    { title: 'Check the malloc', at: 'Step 4:', code: ind(8, 'if(result.flights != NULL){'),
      checks: [{ kind: 'has', text: 'if(result.flights != NULL){' }],
      instruction: 'Open the check, as for every malloc: fill the array only if it was given.',
      why: 'The same check as `if(temp != NULL){` after a node\'s malloc.',
      pass: 'Still incomplete: the second walk.',
      hints: ['if(result.flights != NULL){', null, null] },
    { title: 'Walk again, store the pointers', at: 'Step 5:',
      code: ind(12, 'i = 0;\n' + FL_WALK + '\n' + ind(4, FL_FITS) + '\n        result.flights[i] = trav;\n        i++;\n    }\n}'),
      checks: [{ kind: 'has', text: 'i = 0;' }, { kind: 'has', text: FL_WALK }, { kind: 'has', text: FL_FITS },
               { kind: 'has', text: 'result.flights[i] = trav;' }, I_UP],
      instruction: 'Start `i` at 0, walk the list again from `*network`, and for each flight that fits store `trav` at `result.flights[i]`, then `i++`.',
      why: 'The same walk and test as Step 3, so the same flights, in list order. The array holds pointers: store `trav` itself.',
      pass: 'Still incomplete: the else.',
      mistakes: M_WALK.concat(M_FITS, M_STORE),
      hints: ['i = 0;\nfor(trav = *network; trav != NULL; trav = trav->next){', 'result.flights[i] = trav;\ni++;', null] },
    { title: 'If the malloc failed', at: 'Step 5:', code: ind(4, '    }else{\n        result.count = 0;\n    }\n}'),
      checks: [{ kind: 'has', text: '}else{ result.count = 0;' }],
      instruction: 'Close the check with an `else`: no array means no results, so `result.count = 0`. Then close Step 4\'s if.',
      why: 'count must never promise pointers that are not there: the caller reads `result.flights[0]` when count is 1.',
      pass: 'Steps 4-5 done: the array of pointers, counted, allocated, checked and filled.',
      hints: ['}else{\n    result.count = 0;\n}', null, null] }
  ],
  tests: FL_TESTS
},
{
  n: 104, title: 'removeAt · the array delete', theme: RSVP, provided: RS_LIB.concat(['cancel']),
  notes: RS_NOTES + `

This level: removeAt, the delete half of the teacher's deleteElem -- length-- FIRST, then one
memmove that pulls everything after index one place left. It returns true or false, so the
result lives in a variable and is returned once, at the end. cancel is given: it calls yours.`,
  write: [{ sig: RM_SIG, body: RM_BODY }],
  main: RS_DRIVER,
  tasks: [
    { title: 'The result: false', at: 'Step 1:', code: 'bool removed = false;',
      checks: [{ kind: 'has', text: 'bool removed = false;' }],
      instruction: 'Declare `removed`, a `bool`, starting `false`.',
      why: 'One return at the end hands it back; a bad index never sets it true.',
      pass: 'Still incomplete: the range check.',
      hints: ['bool removed = false;', null, null] },
    { title: 'Inside the list?', at: 'Step 2:', code: 'if(index >= 0 && index < list->length){',
      checks: [{ kind: 'has', text: 'if(index >= 0 && index < list->length){' }],
      instruction: 'Open an `if`: `index` from 0 to `list->length - 1`.',
      why: 'The array\'s elements are at 0 to length - 1; anything else is out of bounds.',
      pass: 'Still incomplete: the delete.',
      mistakes: M_RANGE,
      hints: ['if(index >= 0 && index < list->length){', null, null] },
    { title: 'length-- first, then memmove', at: 'Step 2:', code: ind(4, 'list->length--;\n' + MEMMOVE),
      checks: [LEN_DOWN, MEMMOVE_ALTS],
      instruction: 'Shorten the list, then close the gap with one `memmove`: to `items + index`, from `items + index + 1`, `sizeof(Participant) * (list->length - index)` bytes.',
      why: 'The teacher\'s order: after `length--`, `length - index` is exactly how many elements sit after the gap.',
      pass: 'Still incomplete: say it worked.',
      mistakes: M_MEMMOVE,
      hints: ['list->length--;', 'memmove(list->items + index, list->items + index + 1, sizeof(Participant) * (list->length - index));', null] },
    { title: 'It worked', at: 'Step 2:', code: ind(4, 'removed = true;') + '\n}',
      checks: [{ kind: 'has', text: 'removed = true;' }],
      instruction: 'Set `removed` to `true`, then close the if.',
      why: 'Only a removal inside the list makes it true.',
      pass: 'Still incomplete: the return.',
      hints: ['removed = true;\n}', null, null] },
    { title: 'One return', at: 'Step 3:', code: 'return removed;',
      checks: [{ kind: 'has', text: 'return removed;' }],
      instruction: 'Return `removed`, once, at the end.',
      why: 'SESE: one exit, whatever the index was.',
      pass: 'removeAt done: the teacher\'s array delete.',
      hints: ['return removed;', null, null] }
  ],
  tests: RS_TESTS
},
{
  n: 105, title: 'cancel · two lists, and the promotion order', theme: RSVP, provided: RS_LIB.concat(['removeAt']),
  notes: RS_NOTES + `

This level: the promotion. When someone leaves registered, the FIRST person waiting
(waitList->items[0]) moves up: appendItem into registered, print their name, and only then
removeAt(waitList, 0). The order matters: removeAt slides the next person into items[0], so
printing after it names the wrong person. Two lists in one function: read every name twice.`,
  write: [{ sig: CANCEL_SIG, body: CANCEL_BODY }],
  main: RS_DRIVER,
  tasks: [
    { title: 'Anyone waiting?', at: 'Step 3:', code: ind(4, 'if(waitList->length > 0){'),
      checks: [{ kind: 'has', text: 'if(waitList->length > 0){' }],
      instruction: 'Open an `if`: promote only when the waitlist is not empty.',
      why: 'With nobody waiting, registered just has one place free.',
      pass: 'Still incomplete: the promotion.',
      mistakes: M_PROMOTE,
      hints: ['if(waitList->length > 0){', null, null] },
    { title: 'Into registered', at: 'Step 3:', code: ind(8, 'appendItem(regList, waitList->items[0].name);'),
      checks: [{ kind: 'has', text: 'appendItem(regList, waitList->items[0].name);' }],
      instruction: 'Append the first waiting person\'s name to `regList`.',
      why: 'First come, first served: items[0] has waited longest. appendItem copies the name, so the original can go after.',
      pass: 'Still incomplete: say so.',
      mistakes: M_PROMOTE,
      hints: ['appendItem(regList, waitList->items[0].name);', null, null] },
    { title: 'Print BEFORE removing', at: 'Step 3:', code: ind(8, PROMOTE),
      checks: [{ kind: 'has', text: PROMOTE }],
      instruction: 'Print `<name> promoted from waitlist to registered.` with `waitList->items[0].name`.',
      why: 'items[0] still holds them now. One line later it will not.',
      pass: 'Still incomplete: take them off the waitlist.',
      mistakes: M_PROMOTE,
      hints: [PROMOTE, null, null] },
    { title: 'Then off the waitlist', at: 'Step 3:', code: ind(8, 'removeAt(waitList, 0);') + '\n    }',
      checks: [{ kind: 'has', text: 'removeAt(waitList, 0);' }],
      instruction: 'Remove index 0 from `waitList`, then close the if.',
      why: 'Your removeAt shifts the rest left: the next person waiting is now first.',
      pass: 'cancel\'s promotion done, in the order that prints the right name.',
      mistakes: M_PROMOTE,
      hints: ['removeAt(waitList, 0);\n}', null, null] }
  ],
  tests: RS_TESTS
},
{
  n: 106, title: 'BOSS: Flight Connections Budget Search', theme: FLIGHTS, boss: true, provided: FL_LIB,
  notes: FL_NOTES + `

The exam's driver and helpers; an empty body. Levels 101-103 built every line. The tasks are
checkpoints, one hint each.`,
  write: [{ sig: FL_SIG, body: '' }],
  main: FL_DRIVER,
  tasks: [
    { title: 'Declarations', at: '', code: 'FlightSearchResult result = { NULL, 0 };\nFlightNode *trav;\nint i;\n',
      checks: [RESULT_DECL, PLAIN_TRAV, { kind: 'has', text: 'int i;' }],
      instruction: '`result` as nothing found, a plain `trav`, and `i`.',
      why: 'A struct to return; a walker that only looks; an index for the array.',
      pass: 'Checkpoint: declarations.',
      mistakes: M_RESULT, not: M_TRAV,
      hints: ['Level 101.', null, null] },
    { title: 'One if around the work', at: '', code: FL_IF,
      instruction: 'Check every input in one `if` that wraps the rest.',
      why: 'SESE: no early return for a bad input.',
      pass: 'Checkpoint: the validation.',
      mistakes: M_IF,
      hints: ['Level 102.', null, null] },
    { title: 'Count', at: '', code: ind(4, FL_WALK + '\n' + ind(4, FL_FITS) + '\n        result.count++;\n    }\n}\n'),
      checks: [{ kind: 'has', text: FL_WALK }, { kind: 'has', text: FL_FITS }, COUNT_UP],
      instruction: 'Walk from `*network`; count every flight that fits.',
      why: 'The count says how big the array must be.',
      pass: 'Checkpoint: the count.',
      mistakes: M_WALK.concat(M_FITS),
      hints: ['Level 102.', null, null] },
    { title: 'Allocate and check', at: '', code: ind(4, 'if(result.count > 0){\n    ' + FL_MALLOC + '\n    if(result.flights != NULL){'),
      checks: [{ kind: 'has', text: 'if(result.count > 0){' }, MALLOC, { kind: 'has', text: 'if(result.flights != NULL){' }],
      instruction: 'If any fit: room for that many pointers, then the malloc check.',
      why: 'An array of addresses, not of flights.',
      pass: 'Checkpoint: the array.',
      mistakes: M_MALLOC,
      hints: ['Level 103.', null, null] },
    { title: 'Fill, or count 0', at: '',
      code: ind(12, 'i = 0;\n' + FL_WALK + '\n' + ind(4, FL_FITS) + '\n        result.flights[i] = trav;\n        i++;\n    }\n}')
        + '\n' + ind(4, '    }else{\n        result.count = 0;\n    }\n}'),
      checks: [{ kind: 'has', text: 'i = 0;' }, { kind: 'has', text: FL_WALK }, { kind: 'has', text: FL_FITS },
               { kind: 'has', text: 'result.flights[i] = trav;' }, I_UP, { kind: 'has', text: '}else{ result.count = 0;' }],
      instruction: 'Walk again storing each match\'s pointer; else (no memory) count 0. Close both ifs.',
      why: 'Same walk, same test, same flights, in order.',
      pass: 'Checkpoint: filled.',
      mistakes: M_WALK.concat(M_FITS, M_STORE),
      hints: ['Level 103.', null, null] },
    { title: 'One return', at: '', code: '}\nreturn result;',
      checks: [{ kind: 'has', text: 'return result;' }],
      instruction: 'Close the validation if; return `result`, once.',
      why: 'One exit for every path.',
      pass: 'Flight Connections Budget Search: done, from an empty body.',
      hints: ['Level 102.', null, null] }
  ],
  tests: FL_TESTS
},
{
  n: 107, title: 'BOSS: Workshop RSVP & Waitlist Manager', theme: RSVP, boss: true, provided: RS_LIB,
  notes: RS_NOTES + `

The exam's driver and helpers; both bodies empty. Write removeAt first: cancel calls it. The
tasks are checkpoints, one hint each.`,
  write: [{ sig: RM_SIG, body: '' }, { sig: CANCEL_SIG, body: '' }],
  main: RS_DRIVER,
  tasks: [
    { title: 'removeAt: the result and the range', at: '', fn: 'removeAt',
      code: 'bool removed = false;\nif(index >= 0 && index < list->length){',
      checks: [{ kind: 'has', text: 'bool removed = false;' }, { kind: 'has', text: 'if(index >= 0 && index < list->length){' }],
      instruction: '`removed` starts false; open the range check.',
      why: 'One return at the end; a bad index leaves it false.',
      pass: 'Checkpoint: removeAt\'s check.',
      mistakes: M_RANGE,
      hints: ['Level 104.', null, null] },
    { title: 'removeAt: the delete, one return', at: '', fn: 'removeAt',
      code: ind(4, 'list->length--;\n' + MEMMOVE + '\nremoved = true;') + '\n}\nreturn removed;',
      checks: [LEN_DOWN, MEMMOVE_ALTS, { kind: 'has', text: 'removed = true;' }, { kind: 'has', text: 'return removed;' }],
      instruction: '`length--`, one memmove left, true; close the if and return `removed`.',
      why: 'The teacher\'s deleteElem: count first, then the shift.',
      pass: 'Checkpoint: removeAt done.',
      mistakes: M_MEMMOVE,
      hints: ['Level 104.', null, null] },
    { title: 'cancel: registered first', at: '', fn: 'cancel',
      code: String.raw`int i = findParticipant(regList, name);

if(i != -1){
    removeAt(regList, i);
    printf("%s removed from registered list.\n", name);`,
      instruction: 'Search registered with `findParticipant`; if found (not -1), remove it and say so.',
      why: 'findParticipant is the teacher\'s search: an index, or -1.',
      pass: 'Checkpoint: removed from registered.',
      hints: ['findParticipant(regList, name), then if(i != -1){ removeAt(regList, i); printf(...); }', null, null] },
    { title: 'cancel: promote the first one waiting', at: '', fn: 'cancel',
      code: ind(4, 'if(waitList->length > 0){\n    appendItem(regList, waitList->items[0].name);\n    ' + PROMOTE + '\n    removeAt(waitList, 0);\n}'),
      checks: [{ kind: 'has', text: 'if(waitList->length > 0){' }, { kind: 'has', text: 'appendItem(regList, waitList->items[0].name);' },
               { kind: 'has', text: PROMOTE }, { kind: 'has', text: 'removeAt(waitList, 0);' }],
      instruction: 'If anyone waits: append items[0] to registered, print it, THEN remove index 0 from the waitlist.',
      why: 'Print before removeAt: the shift puts the next person in items[0].',
      pass: 'Checkpoint: the promotion.',
      mistakes: M_PROMOTE,
      hints: ['Level 105.', null, null] },
    { title: 'cancel: else the waitlist', at: '', fn: 'cancel',
      code: String.raw`}else{
    i = findParticipant(waitList, name);
    if(i != -1){
        removeAt(waitList, i);
        printf("%s removed from waitlist.\n", name);`,
      instruction: 'Not registered: search the waitlist the same way; if found, remove it and say so.',
      why: 'The same search on the other list.',
      pass: 'Checkpoint: removed from the waitlist.',
      hints: ['}else{ i = findParticipant(waitList, name); if(i != -1){ removeAt(waitList, i); printf(...);', null, null] },
    { title: 'cancel: in neither', at: '', fn: 'cancel',
      code: String.raw`    }else{
        printf("Error: %s is not registered or waitlisted.\n", name);
    }
}`,
      checks: [{ kind: 'has', text: String.raw`}else{ printf("Error: %s is not registered or waitlisted.\n", name);` }],
      instruction: 'Else: print `Error: <name> is not registered or waitlisted.` Close both ifs.',
      why: 'Every name ends in exactly one message.',
      pass: 'Workshop RSVP & Waitlist Manager: done, from empty bodies.',
      hints: ['}else{ printf("Error: ...", name); } }', null, null] }
  ],
  tests: RS_TESTS
},
{
  n: 108, title: 'BOSS: Gaming Server Cleanup', theme: LOBBY, boss: true, provided: ['addPlayer'],
  notes: LB_NOTES + `

The exam's driver and helper; an empty body. kickLaggers is the boilerplate's deleteAll with
the test ping > maxPing and the links called nextPlayer (server.h). The tasks are checkpoints,
one hint each.`,
  write: [{ sig: KICK_SIG, body: '' }],
  main: LB_DRIVER,
  tasks: [
    { title: 'The loop and the test', at: '', code: 'PlayerList temp;\nPlayerList* trav;\n\nfor(trav = server; *trav != NULL;){\n    if((*trav)->player.ping > maxPing){',
      checks: [{ kind: 'has', text: 'PlayerList temp;' }, { kind: 'has', text: 'PlayerList* trav;' },
               { kind: 'has', text: 'for(trav = server; *trav != NULL;){' }, { kind: 'has', text: 'if((*trav)->player.ping > maxPing){' }],
      instruction: 'Declare `temp` and `trav`; loop over every link from `server` with no step; test the ping, strictly greater than `maxPing`.',
      why: 'deleteAll\'s shape: the body decides whether trav moves.',
      pass: 'Checkpoint: the loop. Still incomplete: the kick and the else.',
      not: [{ text: '*trav != NULL; trav = &(*trav)->nextPlayer)', say: 'No step in the header: it would move trav after a kick too, skipping the player who just slid into place. The else moves trav.' }],
      mistakes: [{ text: '->player.ping >= maxPing', say: 'STRICTLY greater: a ping equal to the max stays (Test 3).' },
                 { text: '(*trav)->ping', say: 'ping is inside the record `player`: `(*trav)->player.ping`.' },
                 { text: '(trav = &server;', say: '`server` is ALREADY the address of main\'s pointer: `trav = server;`.' }],
      hints: ['for(trav = server; *trav != NULL;){', null, null] },
    { title: 'Kick: unlink, print, free', at: '', code: ind(8, 'temp = *trav;\n*trav = temp->nextPlayer;\n' + KICK_PRINT + '\nfree(temp);'),
      checks: [{ kind: 'has', text: 'temp = *trav;' }, { kind: 'has', text: '*trav = temp->nextPlayer;', alts: ['*trav = (*trav)->nextPlayer;'] },
               { kind: 'has', text: KICK_PRINT }, { kind: 'has', text: 'free(temp);' }],
      instruction: 'Hold the player in `temp`, unlink it (`*trav = temp->nextPlayer`), print `Kicked: <username> (Ping: <ping>)`, free it.',
      why: 'Print through temp BEFORE free: after free the player is gone.',
      pass: 'Checkpoint: the kick. Still incomplete: the else.',
      mistakes: [{ text: 'free(temp); *trav = temp->nextPlayer;', say: 'After `free(temp)` the node is gone, and `temp->nextPlayer` reads freed memory. Unlink first, free last.' },
                 { text: 'free(temp); printf(', say: 'Print first: after `free(temp)` its username is gone.' },
                 { text: '->next;', say: 'This node\'s link is called `nextPlayer` (server.h).' }],
      hints: ['temp = *trav; *trav = temp->nextPlayer; printf(...); free(temp);', null, null] },
    { title: 'Else step past', at: '', code: '    }else{\n        trav = &(*trav)->nextPlayer;\n    }\n}',
      checks: [{ kind: 'has', text: '}else{ trav = &(*trav)->nextPlayer;' }],
      instruction: 'Else: step past the player who stays. Close the loop.',
      why: 'After a kick trav stays: `*trav` already holds the next player, not yet checked, so two laggers side by side are both kicked.',
      pass: 'Gaming Server Cleanup: done, from an empty body.',
      not: [{ text: 'free(temp); trav = &(*trav)->nextPlayer;', say: 'After a kick, `*trav` ALREADY holds the next player. Stepping now skips them. Step only in the `else`.' },
            { text: 'free(temp); } trav = &(*trav)->nextPlayer;', say: 'A step after the if runs after a kick too, and skips the player who slid into place. Put it in an `else`.' }],
      hints: ['}else{ trav = &(*trav)->nextPlayer; }', null, null] }
  ],
  tests: LB_TESTS
}
];
