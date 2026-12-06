/* ============================================================
   CODING-STARTER-FINALBOSS.JS — the Finals linked-list exam, and drills
   ------------------------------------------------------------
   Folder "Final Boss":

   1. The Finals practice exam's two items, as given: a read-only header
      (waitlist.h / post.h) and main.c with the driver, the provided display
      function and two EMPTY functions to write. Then the real Finals' three
      items (FDE B1 RSVP & Waitlist, B3 Flight Connections, A2 Gaming Server
      Cleanup) as the exam gives them: its own files, each in a tab, and the
      helpers the exam keeps hidden as a read-only .c of their own. Sources
      are real C in tools/finalboss/<id>/ (header, main.c with the stubs,
      answer.c, tests; the Finals' three also exam.json and exam-out/, the
      exam's own expected outputs, which the build must match).

   2. "Boilerplate": the teacher's linked-list boilerplate (linkedList.c)
      taken apart. Every function it shows is a drill of its own, and every
      PAIR of the ten that do the work is a drill too (45 of them), sorted
      into folders by kind -- Insert + Delete, Delete + Delete, ... -- plus
      one program where all twelve are yours. Each drill is the exam's shape:
      a themed header named after the problem (elevator.h, inbox.h, ...) and
      main.c with a command driver, the functions to write empty, and the
      rest provided.

   THE TARGETS ARE WRITTEN THE BOILERPLATE'S WAY: a LinkedList* trav that
   points at the pointer to a node (the head, or the previous node's next),
   an empty-body for loop to search, temp for the node being made or freed,
   the malloc check wrapping the insert, and the boilerplate's own Step
   comments. The exam's rule is Single Entry, Single Exit, so the two places
   the boilerplate returns early (deleteMultiples' 0 guard, displayList's
   empty case) are an if around the work instead.

   The drills are GENERATED here (csfbBoilerplateSpecs / _csfbFiles) so their
   C cannot drift from one theme to the next. tools/build-finalboss.js runs
   the same generator, writes each drill's tests, compiles every target with
   gcc, runs the tests and writes coding-starter-finalboss-files.js
   (CSFB_EXAM_FILES, CSFB_EXAM_META, CSFB_TESTS) -- every expected output is what gcc's build
   printed. After changing anything here: node tools/build-finalboss.js, then
   node tools/verify-pack.js .
   ============================================================ */

/* ── The exam items: the practice exam's two, then the Finals' three ── */
const CSFB_EXAM = [
  {
    id: 'fb-waitlist',
    title: 'Prog 2 - Finals Exam Practice: The University Waitlist System',
    description:
      '<em>by Cris Lawrence Adrian Militante</em><br><br>'
      + '<strong>Scenario:</strong> You are programming the enrollment waitlist for the university\'s most '
      + 'highly demanded programming course. Space is extremely limited.<br>'
      + '• When a student applies, the system must check if they are already on the waitlist. If they '
      + 'aren\'t, they are added sorted alphabetically by their Student ID.<br>'
      + '• Because the university is strict, they run a periodic "purge" on the waitlist. Anyone who has not '
      + 'paid their prerequisite clearance fees is immediately dropped from the waitlist to make room for '
      + 'others.<br><br>'
      + '<strong>The Task:</strong> Implement <code>enqueueStudent()</code> and <code>purgeUnpaid()</code>. '
      + '<strong>Strict Rules: Single Entry, Single Exit (SESE) ONLY.</strong> No <strong>return</strong> inside '
      + '<strong>if-else</strong> blocks, and no <strong>break</strong> statements anywhere in your code.<br><br>'
      + '1. <strong>enqueueStudent()</strong>: Searches for the <code>studID</code>. If it already exists, print: '
      + '<code>"Error: Student [ID] is already on the waitlist.\\n"</code>. If not, insert the node sorted by '
      + 'Student ID, and print: <code>"Success: [Name] added to waitlist.\\n"</code>.<br>'
      + '2. <strong>purgeUnpaid()</strong>: Traverses the waitlist and deletes <em>every</em> student whose '
      + '<code>hasPaid</code> status is <code>0</code>. For every deleted student, print: '
      + '<code>"Purged: [Name] (Unpaid fees)\\n"</code>.<br><br>'
      + '<strong>From the boilerplate:</strong> enqueueStudent is <code>member()</code> then '
      + '<code>insertSorted()</code> (compared with <code>strcmp</code> on the ID); purgeUnpaid is '
      + '<code>deleteAll()</code> with the condition <code>hasPaid == 0</code>.'
  },
  {
    id: 'fb-moderation',
    title: 'Prog 2 - Finals Exam Practice: Social Media Content Moderation',
    description:
      '<em>by Cris Lawrence Adrian Militante</em><br><br>'
      + '<strong>Scenario:</strong> You are building the content moderation backend for a new social media '
      + 'app. Every <code>Post</code> structure contains its own text, an integer tracking the number of '
      + 'comments, and a Linked List representing the comment section.<br>'
      + 'Users can add comments to the post. Unfortunately, some users leave offensive comments. Your automated '
      + 'filter flags these comments (<code>isOffensive = 1</code>). Periodically, the moderation system runs a '
      + 'sweep to delete any flagged comments and update the post\'s comment count accordingly.<br><br>'
      + '<strong>The Task:</strong> Implement <code>addComment()</code> and <code>deleteFlagged()</code>. '
      + '<strong>Strict Rules: Single Entry, Single Exit (SESE) ONLY.</strong> No <strong>return</strong> inside '
      + '<strong>if-else</strong> blocks, and no <strong>break</strong> statements anywhere in your code.<br><br>'
      + '1. <strong>addComment()</strong>: Traverses to the end of the post\'s comment list and inserts the new '
      + 'comment. It must increment the <code>commentCount</code> and print exactly: '
      + '<code>"Success: Comment added by [username].\\n"</code><br>'
      + '2. <strong>deleteFlagged()</strong>: Traverses the post\'s comment list. If a comment is flagged '
      + '(<code>isOffensive == 1</code>), the node is deleted, memory is freed, and <code>commentCount</code> is '
      + 'decremented. For every deleted comment, print exactly: '
      + '<code>"Deleted flagged comment by: [username]\\n"</code><br><br>'
      + '<strong>From the boilerplate:</strong> addComment is <code>insertLast()</code> started at '
      + '<code>&amp;p-&gt;comments</code>, plus the count; deleteFlagged is <code>deleteAll()</code> with the '
      + 'condition <code>isOffensive == 1</code>, minus the count.'
  },

  /* The Finals' three items, as given (tools/finalboss/rsvp, flights, lobby; exam.json):
     the exam's own files, each in its own tab, and the helpers it keeps hidden as a
     read-only file of their own, written to print exactly what the exam expects. */
  {
    id: 'fb-rsvp',
    title: 'Prog 2 - Finals Exam: Workshop RSVP & Waitlist Manager (Cancellation)',
    description:
      '<em>PROG 2 FDE B1 &middot; by Edwin Bartlett</em><br><br>'
      + 'You are given a header file <code>listUtils.h</code> that defines the <code>ArrayList</code> structure. '
      + 'The following utility functions are already implemented for you: <code>initList</code>, '
      + '<code>findParticipant</code>, <code>appendItem</code>, <code>displayList</code> and <code>signUp</code> '
      + '(in <code>listUtils.c</code>, read-only here; the exam keeps that file hidden).<br><br>'
      + 'Your task is to implement two functions in the file <code>cancel.c</code>:<br>'
      + '1. <code>bool removeAt(ArrayList *list, int index)</code>: deletes the element at the given index from '
      + 'the list. Shifts all subsequent elements left by one position. Returns <code>true</code> on success, '
      + '<code>false</code> if the index is out of bounds.<br>'
      + '2. <code>void cancel(ArrayList *regList, ArrayList *waitList, const char *name)</code>: cancels a '
      + 'participant\'s registration.<br>'
      + '&bull; Search the registered list first. If found: remove the name from <code>regList</code> and print '
      + '<code>"%s removed from registered list.\\n"</code>, then promote the first person from the waitlist '
      + '(if any) into the registered list, printing <code>"%s promoted from waitlist to registered.\\n"</code>.<br>'
      + '&bull; If not found in the registered list, search the waitlist. If found, remove the name from '
      + '<code>waitList</code> and print <code>"%s removed from waitlist.\\n"</code>.<br>'
      + '&bull; If not found in either list, print <code>"Error: %s is not registered or waitlisted.\\n"</code>.<br><br>'
      + 'You may freely call any of the provided utility functions (especially <code>findParticipant</code> and '
      + '<code>appendItem</code>) within your implementation. Assume that <code>MAX</code> is defined as 5 and all '
      + 'input names are unique and non-empty.<br><br>'
      + '<strong>Input:</strong> the test case number, 1 to 5. <code>main.c</code> builds the lists for that case, '
      + 'shows them, calls <code>cancel</code> and shows them again.<br><br>'
      + '<strong>The ADT List way:</strong> removeAt is the array delete: <code>length--</code> first, then one '
      + '<code>memmove</code> of the elements after <code>index</code>. The promotion is '
      + '<code>appendItem(regList, waitList-&gt;items[0].name)</code>, then <code>removeAt(waitList, 0)</code>.'
  },
  {
    id: 'fb-flights',
    title: 'Prog 2 - Finals Exam: Flight Connections Budget Search',
    description:
      '<em>PROG 2 FDE B3 &middot; by Edwin Bartlett</em><br><br>'
      + 'You are given a flight network represented as a single linked list of <code>FlightNode</code> structures. '
      + 'Each node stores a source hub ID, a destination hub ID, a flight cost, and a pointer to the next node. '
      + 'Your task is to implement the function <code>FlightSearchResult findBudgetFlights(FlightNode **network, '
      + 'int totalHubs, int sourceHub, int destHub, int maxBudget)</code> in <code>flightSearch.c</code>. '
      + 'This function must:<br>'
      + '&bull; Validate all inputs (check for NULL, non-negative indices, valid budget).<br>'
      + '&bull; Traverse the entire list and count how many flights from <code>sourceHub</code> to '
      + '<code>destHub</code> have a cost at or below <code>maxBudget</code>.<br>'
      + '&bull; If no such routes exist, return a <code>FlightSearchResult</code> with count 0 and flights set to '
      + 'NULL.<br>'
      + '&bull; Otherwise, allocate a dynamic array of pointers to those matching <code>FlightNode</code> objects, '
      + 'fill it, and return the result.<br><br>'
      + 'Do not modify the flight nodes themselves; only store pointers to existing nodes. The network is a single '
      + 'linked list. The <code>totalHubs</code> parameter is used only for validation. Utility functions '
      + '(<code>addFlight</code>, <code>freeNetwork</code>, <code>printNetwork</code>) are provided, in '
      + '<code>flightNetwork.c</code> (read-only here; the exam keeps that file hidden); you only need to complete '
      + 'the search function.<br><br>'
      + '<strong>Input:</strong> the menu choice, 1 to 5. <code>main.c</code> builds the network, prints it and the '
      + 'menu, runs that test and prints each route found (or NULL).<br><br>'
      + '<strong>SESE:</strong> one <code>return</code> at the end: validate with an <code>if</code> around the '
      + 'search instead of returning early. Walk the list twice, read-only like <code>member()</code>: once to '
      + 'count, then (after <code>malloc</code> of that many pointers) once to fill.'
  },
  {
    id: 'fb-lobby',
    title: 'Prog 2 - Finals Exam: Gaming Server Cleanup',
    description:
      '<em>PROG 2 FDE A2 &middot; by Cris Lawrence Adrian Militante</em><br><br>'
      + '<strong>Scenario:</strong> You are the backend developer for a popular multiplayer online game. To ensure a '
      + 'smooth experience for everyone, the server automatically monitors player latency (ping). If a player\'s '
      + 'ping gets too high, they cause the entire lobby to lag and must be disconnected.<br>'
      + 'The active players in a lobby are stored in a <strong>Linked List</strong>.<br><br>'
      + '<strong>The Task:</strong> Implement the <code>kickLaggers()</code> function. <strong>Strict Rule: You must '
      + 'adhere to the Single Entry, Single Exit (SESE) principle. You are NOT allowed to use early '
      + '<code>return</code> statements, and you are NOT allowed to use <code>break</code> statements.</strong><br>'
      + '1. The function receives a pointer to the <code>PlayerList</code> (the server) and an integer '
      + '<code>maxPing</code>.<br>'
      + '2. Traverse the list. If a player\'s ping is <strong>strictly greater than</strong> <code>maxPing</code>, '
      + 'they must be deleted from the linked list, and their memory must be freed.<br>'
      + '3. Every time a player is kicked, print EXACTLY: <code>"Kicked: [Username] (Ping: [Ping])\\n"</code><br>'
      + '4. Make sure your logic correctly handles kicking multiple consecutive players without skipping any '
      + 'nodes!<br><br>'
      + '<strong>Input:</strong> the max ping, the number of players, then each player\'s ID, username and ping. '
      + '<code>addPlayer</code> (the exam\'s hidden helper; <code>server.c</code>, read-only here) adds each one at '
      + 'the end.<br><br>'
      + '<strong>From the boilerplate:</strong> kickLaggers is <code>deleteAll()</code> with the condition '
      + '<code>ping &gt; maxPing</code>: a <code>PlayerList* trav</code> that only moves when the player stays.'
  }
];

/* ── The boilerplate's functions ──────────────────────────────
   In the boilerplate's own order. `kind` sorts the drills into folders. */
const CSFB_OP_ORDER = ['initList', 'insertSorted', 'insertFirst', 'insertLast', 'member', 'deleteFirst',
  'deleteLast', 'deleteElem', 'deleteAll', 'deleteMultiples', 'freeList', 'displayList'];
const CSFB_OP_KIND = {
  insertFirst: 'insert', insertLast: 'insert', insertSorted: 'insert', member: 'search',
  deleteFirst: 'delete', deleteLast: 'delete', deleteElem: 'delete', deleteAll: 'delete',
  deleteMultiples: 'delete', freeList: 'free', initList: 'list', displayList: 'list'
};
/* The driver's command for each (initList has none: main calls it first). */
const CSFB_CMD = {
  insertFirst: 'INSERTFIRST', insertLast: 'INSERTLAST', insertSorted: 'INSERTSORTED', member: 'MEMBER',
  deleteFirst: 'DELETEFIRST', deleteLast: 'DELETELAST', deleteElem: 'DELETEELEM', deleteAll: 'DELETEALL',
  deleteMultiples: 'DELETEMULTIPLES', freeList: 'FREELIST', displayList: 'SHOW'
};

/* ── Themes ────────────────────────────────────────────────────
   One per drill, so every header is named after its own problem. A record
   is a string S (searched with strcmp by member/deleteElem) and an int N
   (compared by insertSorted, deleteAll, deleteMultiples), like the exam's
   Student: an ID string and an int flag. add/del are what the functions
   print, one word for all, or one per function. */
function _csfbTheme(o) {
  const t = Object.assign({ elem: 'data', sortBy: 'num' }, o);
  t.node = t.Rec.charAt(0).toLowerCase() + t.Rec.slice(1) + 'Node';
  t.guard = t.hdr.toUpperCase() + '_H';
  t.listVar = t.hdr;
  t.nv = 'new' + t.Rec;
  t.tmp = 'temp' + t.Rec;
  t.pool = String(t.pool).split(' ');
  return t;
}

const CSFB_THEMES = {
  guests: { title: 'Wedding Guest List', hdr: 'guests', Rec: 'Guest', List: 'GuestList', S: 'name', N: 'table',
    noun: 'guest', place: 'Guests', range: [1, 8], pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'A wedding planner keeps the guest list as a linked list: each <code>Guest</code> has a <code>name</code> and a <code>table</code> number. Before a single guest is loaded, the list has to exist and be empty.' },
  browser: { title: 'Browser History', hdr: 'history', Rec: 'Page', List: 'History', S: 'site', N: 'minutes',
    noun: 'page', place: 'History', add: 'Visited', range: [1, 30], pool: 'google youtube github reddit wiki maps news mail',
    story: 'A browser keeps its history newest first: every page you visit goes on top. Each <code>Page</code> has the <code>site</code> and the <code>minutes</code> you spent there.' },
  bank: { title: 'Bank Queue', hdr: 'bankqueue', Rec: 'Client', List: 'BankQueue', S: 'name', N: 'window',
    noun: 'client', place: 'Queue', add: 'Queued', range: [1, 5], pool: 'Lara Migo Nina Oscar Paolo Rina Sam Tess',
    story: 'Clients line up at the bank in the order they arrive: each new client joins the end of the line. Each <code>Client</code> has a <code>name</code> and the <code>window</code> they need.' },
  lineup: { title: 'Class Line-up', hdr: 'lineup', Rec: 'Kid', List: 'LineUp', S: 'name', N: 'height',
    noun: 'kid', place: 'Line', add: 'Lined up', range: [120, 150], pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'A PE teacher lines the class up by <code>height</code> (in cm), shortest first. A kid as tall as kids already in line stands behind them.' },
  gym: { title: 'Gym Check-in', hdr: 'gym', Rec: 'Member', List: 'MemberList', S: 'name', N: 'locker',
    noun: 'member', place: 'Inside', range: [1, 40], pool: 'Ivan Jade Kurt Lea Marco Nadia Omar Pia',
    story: 'The gym\'s front desk keeps everyone who is checked in as a list: each <code>Member</code> has a <code>name</code> and a <code>locker</code>. Staff keep asking whether someone is inside.' },
  print: { title: 'Print Queue', hdr: 'printqueue', Rec: 'Job', List: 'JobQueue', S: 'owner', N: 'pages',
    noun: 'job', place: 'Queue', del: 'Printed', range: [1, 20], pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'A shared printer prints jobs in the order they were sent, so the FIRST job in the queue prints next. Each <code>Job</code> has its <code>owner</code> and its number of <code>pages</code>.' },
  undo: { title: 'Undo History', hdr: 'undo', Rec: 'Edit', List: 'EditList', S: 'action', N: 'line',
    noun: 'edit', place: 'Edits', del: 'Undone', range: [1, 40], pool: 'type bold paste cut indent erase italic copy',
    story: 'A text editor records every edit, oldest first: each <code>Edit</code> has an <code>action</code> and the <code>line</code> it touched. Undo takes back the LAST edit in the list.' },
  restaurant: { title: 'Restaurant Waitlist', hdr: 'restaurant', Rec: 'Party', List: 'PartyList', S: 'name', N: 'size',
    noun: 'party', place: 'Waiting', del: 'Left', range: [1, 8], pool: 'Cruz Reyes Santos Tan Lim Garcia',
    story: 'A restaurant writes waiting parties down in order: each <code>Party</code> has the <code>name</code> it is under and its <code>size</code>. Two parties can be under the same name. When one gets tired of waiting, the FIRST party under that name is crossed off.' },
  bus: { title: 'Bus Passengers', hdr: 'bus', Rec: 'Passenger', List: 'PassengerList', S: 'name', N: 'stop',
    noun: 'passenger', place: 'On board', del: 'Got off', range: [1, 6], pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'A bus driver keeps the passengers on board as a list: each <code>Passenger</code> has a <code>name</code> and the <code>stop</code> they get off at. At a stop, EVERYONE for that stop gets off.' },
  raffle: { title: 'Raffle Draw', hdr: 'raffle', Rec: 'Ticket', List: 'TicketList', S: 'holder', N: 'number',
    noun: 'ticket', place: 'Box', del: 'Winner', range: [1, 30], pool: 'Lara Migo Nina Oscar Paolo Rina Sam Tess',
    story: 'At the school fair every raffle <code>Ticket</code> has a <code>holder</code> and a <code>number</code>. A number <code>n</code> is drawn, and every ticket whose number is a multiple of <code>n</code> wins and is taken out of the box.' },
  whiteboard: { title: 'Whiteboard Notes', hdr: 'whiteboard', Rec: 'Note', List: 'Board', S: 'author', N: 'priority',
    noun: 'note', place: 'Board', range: [1, 5], pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'A team\'s whiteboard holds notes: each <code>Note</code> has its <code>author</code> and a <code>priority</code>. At the end of the sprint the whole board is wiped -- every note erased (freed) -- and the board is ready to be used again.' },
  departures: { title: 'Departures Board', hdr: 'departures', Rec: 'Train', List: 'Board', S: 'destination', N: 'platform',
    noun: 'train', place: 'Departures', range: [1, 9], pool: 'Manila Cebu Davao Baguio Iloilo Naga Legazpi Tarlac',
    story: 'A station shows its departures on a board: each <code>Train</code> has a <code>destination</code> and a <code>platform</code>. Printing the board is your job.' },

  boarding: { title: 'Boarding Line', hdr: 'boarding', Rec: 'Passenger', List: 'BoardingLine', S: 'name', N: 'row',
    noun: 'passenger', place: 'Line', add: { insertFirst: 'Priority', insertLast: 'In line' }, range: [1, 30],
    pool: 'Ivan Jade Kurt Lea Marco Nadia Omar Pia',
    story: 'At the gate, passengers who need assistance board first: they go to the FRONT of the line. Everyone else joins the END. Each <code>Passenger</code> has a <code>name</code> and a seat <code>row</code>.' },
  notices: { title: 'Notice Board', hdr: 'notices', Rec: 'Notice', List: 'NoticeBoard', S: 'title', N: 'day',
    noun: 'notice', place: 'Board', add: { insertFirst: 'Pinned', insertSorted: 'Posted' }, range: [1, 31],
    pool: 'Exams Fair Meeting Outreach Seminar Tryouts Concert Election',
    story: 'The student council keeps its notices in order of <code>day</code>, earliest first. An urgent notice is pinned at the very TOP instead. Each <code>Notice</code> has a <code>title</code> and a <code>day</code> of the month.' },
  schedule: { title: 'Conference Schedule', hdr: 'schedule', Rec: 'Talk', List: 'Program', S: 'speaker', N: 'hour',
    noun: 'talk', place: 'Program', add: { insertLast: 'Walk-in', insertSorted: 'Scheduled' }, range: [8, 17],
    pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'A conference program lists its planned talks in order of <code>hour</code>. Walk-in talks, added on the day, simply go at the END. Each <code>Talk</code> has a <code>speaker</code> and an <code>hour</code>.' },
  contacts: { title: 'Recent Contacts', hdr: 'contacts', Rec: 'Contact', List: 'ContactList', S: 'name', N: 'calls',
    noun: 'contact', place: 'Contacts', add: 'Saved', range: [1, 20], pool: 'Lara Migo Nina Oscar Paolo Rina Sam Tess',
    story: 'A phone shows the most recently saved contact first, and the search box asks whether someone is saved. Each <code>Contact</code> has a <code>name</code> and a number of <code>calls</code>.' },
  guestbook: { title: 'Museum Guest Book', hdr: 'guestbook', Rec: 'Visitor', List: 'GuestBook', S: 'name', N: 'group',
    noun: 'visitor', place: 'Guest book', add: 'Signed', range: [1, 9], pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'Every visitor signs the museum\'s guest book in the order they arrive, so a new signature goes at the END. The guard checks whether someone has signed. Each <code>Visitor</code> has a <code>name</code> and a tour <code>group</code>.' },
  phonebook: { title: 'Phone Book', hdr: 'phonebook', Rec: 'Entry', List: 'PhoneBook', S: 'name', N: 'number',
    noun: 'entry', place: 'Phone book', add: 'Listed', sortBy: 'str', range: [100, 999],
    pool: 'Cruz Reyes Santos Tan Lim Garcia Bautista Aquino',
    story: 'A phone book keeps its entries in alphabetical order of <code>name</code>; an entry with the same name as others goes AFTER them. Lookups ask whether a name is listed. Each <code>Entry</code> has a <code>name</code> and a local <code>number</code>.' },

  plates: { title: 'Plate Stack', hdr: 'plates', Rec: 'Plate', List: 'Stack', S: 'color', N: 'size',
    noun: 'plate', place: 'Stack', add: 'Stacked', del: 'Taken', range: [6, 12], pool: 'white blue red green black yellow',
    story: 'Clean plates are stacked: a new plate goes on TOP (the front of the list), and the cook always takes the plate on top. Last in, first out. Each <code>Plate</code> has a <code>color</code> and a <code>size</code> in inches.' },
  calls: { title: 'Recent Calls', hdr: 'calls', Rec: 'Call', List: 'CallLog', S: 'caller', N: 'minutes',
    noun: 'call', place: 'Calls', add: 'Logged', del: 'Dropped', range: [1, 60], pool: 'Mom Dad Boss Lara Migo Nina Oscar Tess',
    story: 'A phone\'s call log shows the newest call FIRST. When the log is cleaned up, the OLDEST call -- the LAST one in the list -- is dropped. Each <code>Call</code> has the <code>caller</code> and its length in <code>minutes</code>.' },
  sticky: { title: 'Sticky Notes', hdr: 'sticky', Rec: 'Sticky', List: 'Pile', S: 'topic', N: 'priority',
    noun: 'note', place: 'Pile', add: 'Stuck', del: 'Done', range: [1, 5], pool: 'email report call budget slides review',
    story: 'New sticky notes go on TOP of the pile. When a task is done, the FIRST note with that <code>topic</code> is thrown away (there can be two on the same topic). Each <code>Sticky</code> has a <code>topic</code> and a <code>priority</code>.' },
  inbox: { title: 'Email Inbox', hdr: 'inbox', Rec: 'Email', List: 'Inbox', S: 'sender', N: 'label',
    noun: 'email', place: 'Inbox', add: 'Received', del: 'Deleted', range: [1, 6], pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'New emails arrive at the TOP of the inbox. Each <code>Email</code> has a <code>sender</code> and a <code>label</code> number, and deleting a label deletes EVERY email that has it.' },
  stockroom: { title: 'Stockroom Boxes', hdr: 'stockroom', Rec: 'Box', List: 'Stockroom', S: 'item', N: 'qty',
    noun: 'box', place: 'Stockroom', add: 'Stored', del: 'Shipped', range: [1, 24], pool: 'rice soap eggs milk sugar oil salt flour',
    story: 'New boxes are put at the FRONT of the stockroom. A shipment takes every box whose quantity is a multiple of the pack size <code>n</code>. Each <code>Box</code> has an <code>item</code> and a <code>qty</code>.' },
  coffee: { title: 'Coffee Orders', hdr: 'coffee', Rec: 'Order', List: 'OrderQueue', S: 'customer', N: 'cups',
    noun: 'order', place: 'Orders', add: 'Ordered', del: 'Served', range: [1, 4], pool: 'Ivan Jade Kurt Lea Marco Nadia Omar Pia',
    story: 'A coffee shop serves first come, first served: a new order joins the END, and the barista serves the FIRST. Each <code>Order</code> has a <code>customer</code> and a number of <code>cups</code>.' },
  train: { title: 'Freight Train', hdr: 'train', Rec: 'Wagon', List: 'Train', S: 'cargo', N: 'tons',
    noun: 'wagon', place: 'Train', add: 'Coupled', del: 'Uncoupled', range: [10, 60], pool: 'coal grain steel wood sand cement fuel rice',
    story: 'A freight train\'s wagons are coupled at the BACK and uncoupled from the BACK. Each <code>Wagon</code> has its <code>cargo</code> and its weight in <code>tons</code>.' },
  library: { title: 'Library Holds', hdr: 'holds', Rec: 'Hold', List: 'HoldList', S: 'title', N: 'days',
    noun: 'hold', place: 'Holds', add: 'Held', del: 'Picked up', range: [1, 14], pool: 'Dune Emma Hamlet Ulysses Beloved Matilda',
    story: 'Students place holds on books, and each new hold goes at the END. When a book is picked up, the FIRST hold on that <code>title</code> is cleared (a popular title has several). Each <code>Hold</code> has a <code>title</code> and the <code>days</code> it may be kept.' },
  lab: { title: 'Lab Sign-up', hdr: 'labsignup', Rec: 'Student', List: 'SignUp', S: 'name', N: 'section',
    noun: 'student', place: 'Sign-up', add: 'Signed up', del: 'Removed', range: [1, 4], pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'Students sign up for lab time in order, each one at the END. When a section\'s lab is cancelled, EVERY student from that <code>section</code> is removed. Each <code>Student</code> has a <code>name</code> and a <code>section</code>.' },
  seats: { title: 'Lucky Seats', hdr: 'seats', Rec: 'Fan', List: 'Theater', S: 'name', N: 'seat',
    noun: 'fan', place: 'Theater', add: 'Seated', del: 'Backstage', range: [1, 30], pool: 'Lara Migo Nina Oscar Paolo Rina Sam Tess',
    story: 'Fans are listed in the order they entered the theater, each one at the END. Every fan whose <code>seat</code> number is a multiple of the lucky number <code>n</code> wins a prize and goes backstage. Each <code>Fan</code> has a <code>name</code> and a <code>seat</code>.' },
  triage: { title: 'ER Triage', hdr: 'triage', Rec: 'Patient', List: 'ERQueue', S: 'name', N: 'level',
    noun: 'patient', place: 'ER', add: 'Admitted', del: 'Seen', range: [1, 5], pool: 'Ivan Jade Kurt Lea Marco Nadia Omar Pia',
    story: 'An ER sees patients by triage <code>level</code>, 1 (most urgent) first; patients on the same level are seen in the order they came. The doctor always takes the FIRST patient. Each <code>Patient</code> has a <code>name</code> and a <code>level</code>.' },
  auction: { title: 'Auction Bids', hdr: 'auction', Rec: 'Bid', List: 'BidList', S: 'bidder', N: 'amount',
    noun: 'bid', place: 'Bids', add: 'Bid', del: 'Won', range: [10, 90], pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'An auction keeps its bids in order of <code>amount</code>, lowest first. When the hammer falls, the highest bid -- the LAST one -- wins and leaves the list. Each <code>Bid</code> has a <code>bidder</code> and an <code>amount</code>.' },
  classlist: { title: 'Class List', hdr: 'classlist', Rec: 'Student', List: 'ClassList', S: 'name', N: 'year',
    noun: 'student', place: 'Class', add: 'Enrolled', del: 'Dropped', sortBy: 'str', range: [1, 4],
    pool: 'Cruz Reyes Santos Tan Lim Garcia',
    story: 'The registrar keeps a class list in alphabetical order of <code>name</code>; a student with the same name as others goes AFTER them. When a student drops, the FIRST one with that name is removed. Each <code>Student</code> has a <code>name</code> and a <code>year</code> level.' },
  elevator: { title: 'Elevator Ride', hdr: 'elevator', Rec: 'Rider', List: 'Elevator', S: 'name', N: 'floorNo',
    noun: 'rider', place: 'Elevator', add: 'Boarded', del: 'Got off', range: [1, 9], pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'An elevator lists its riders by floor, lowest first, so riders for the same floor stand together. At each floor, EVERYONE for that floor gets off. Each <code>Rider</code> has a <code>name</code> and a <code>floorNo</code>.' },
  garage: { title: 'Parking Garage', hdr: 'garage', Rec: 'Car', List: 'Garage', S: 'plate', N: 'levelNo',
    noun: 'car', place: 'Garage', add: 'Parked', del: 'Towed', range: [1, 12],
    pool: 'ABC123 XYZ789 NBA234 CAR555 MNL808 CEB321 DVO777 QZN101',
    story: 'A garage lists its parked cars by level, lowest first. At night every level whose number is a multiple of <code>n</code> is cleaned, so its cars are towed out. Each <code>Car</code> has a <code>plate</code> and a <code>levelNo</code>.' },
  pancakes: { title: 'Pancake Stack', hdr: 'pancakes', Rec: 'Pancake', List: 'Stack', S: 'topping', N: 'grams',
    noun: 'pancake', place: 'Stack', add: 'Flipped', range: [50, 90], pool: 'butter syrup honey banana jam choco berry plain',
    story: 'Each new pancake goes on TOP of the stack. Then someone eats the whole stack: every pancake is freed, and the plate is ready for more. Each <code>Pancake</code> has a <code>topping</code> and its weight in <code>grams</code>.' },
  cart: { title: 'Shopping Cart', hdr: 'cart', Rec: 'Item', List: 'Cart', S: 'product', N: 'qty',
    noun: 'item', place: 'Cart', add: 'Added', range: [1, 10], pool: 'rice soap eggs milk sugar oil salt flour',
    story: 'Items go into the cart in the order they are picked, each one at the END. At checkout the whole cart is emptied (freed) and can be filled again. Each <code>Item</code> has a <code>product</code> and a <code>qty</code>.' },
  planner: { title: 'Daily Planner', hdr: 'planner', Rec: 'Task', List: 'Planner', S: 'task', N: 'hour',
    noun: 'task', place: 'Today', add: 'Planned', range: [6, 22], pool: 'gym study lunch call email laundry read cook',
    story: 'A planner keeps the day\'s tasks by <code>hour</code>, earliest first. At midnight the planner is cleared (every task freed) for the next day. Each <code>Task</code> has a <code>task</code> name and an <code>hour</code>.' },

  ferry: { title: 'Ferry Queue', hdr: 'ferry', Rec: 'Car', List: 'FerryQueue', S: 'plate', N: 'lane',
    noun: 'car', place: 'Dock', del: 'Boarded', range: [1, 4], pool: 'ABC123 XYZ789 NBA234 CAR555 MNL808 CEB321 DVO777 QZN101',
    story: 'Cars wait in line at the dock. The FIRST car boards the ferry, and the dock keeps asking whether a car is still waiting. Each <code>Car</code> has a <code>plate</code> and a <code>lane</code>.' },
  books: { title: 'Book Pile', hdr: 'books', Rec: 'Book', List: 'Pile', S: 'title', N: 'pages',
    noun: 'book', place: 'Pile', del: 'Taken', range: [100, 500], pool: 'Dune Emma Hamlet Ulysses Beloved Matilda Coraline Holes',
    story: 'Books are piled on a desk with the LAST one in the list on top. A reader takes the top book, and asks whether a <code>title</code> is still in the pile. Each <code>Book</code> has a <code>title</code> and its <code>pages</code>.' },
  lostfound: { title: 'Lost and Found', hdr: 'lostfound', Rec: 'Item', List: 'LostAndFound', S: 'owner', N: 'bin',
    noun: 'item', place: 'Lost and found', del: 'Claimed', range: [1, 6], pool: 'Cruz Reyes Santos Tan Lim Garcia',
    story: 'The lost-and-found desk files items under the <code>owner</code>\'s name, and one owner can have several. An owner claims the FIRST item under their name, and the desk can check whether anything is left under a name. Each <code>Item</code> has an <code>owner</code> and a <code>bin</code>.' },
  hotel: { title: 'Hotel Check-out', hdr: 'hotel', Rec: 'Guest', List: 'GuestList', S: 'name', N: 'floorNo',
    noun: 'guest', place: 'Hotel', del: 'Checked out', range: [1, 6], pool: 'Ivan Jade Kurt Lea Marco Nadia Omar Pia',
    story: 'A hotel lists its guests with their floor. When a floor is closed for repairs, EVERY guest on it checks out, and the front desk asks whether a guest is still in. Each <code>Guest</code> has a <code>name</code> and a <code>floorNo</code>.' },
  lockers: { title: 'Locker Clean-out', hdr: 'lockers', Rec: 'Locker', List: 'LockerList', S: 'owner', N: 'number',
    noun: 'locker', place: 'Lockers', del: 'Cleared', range: [1, 30], pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'The school cleans out every locker whose <code>number</code> is a multiple of <code>n</code>. Afterwards students ask whether they still have a locker. Each <code>Locker</code> has an <code>owner</code> and a <code>number</code>.' },
  carpool: { title: 'Carpool', hdr: 'carpool', Rec: 'Rider', List: 'Carpool', S: 'name', N: 'zone',
    noun: 'rider', place: 'Car', range: [1, 5], pool: 'Lara Migo Nina Oscar Paolo Rina Sam Tess',
    story: 'The carpool app lists who is riding today. Anyone can ask whether a person is riding, and at the end of the trip everyone is dropped off: the list is freed. Each <code>Rider</code> has a <code>name</code> and a <code>zone</code>.' },

  subway: { title: 'Subway Car', hdr: 'subway', Rec: 'Commuter', List: 'SubwayCar', S: 'name', N: 'station',
    noun: 'commuter', place: 'Car', del: { deleteFirst: 'Front door', deleteLast: 'Back door' }, range: [1, 9],
    pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'Commuters stand in a subway car between two doors: the front door lets out the FIRST commuter in the list, the back door the LAST. Each <code>Commuter</code> has a <code>name</code> and a <code>station</code>.' },
  clinic: { title: 'Clinic Queue', hdr: 'clinic', Rec: 'Patient', List: 'ClinicQueue', S: 'name', N: 'room',
    noun: 'patient', place: 'Clinic', del: { deleteFirst: 'Called', deleteElem: 'Left' }, range: [1, 5],
    pool: 'Cruz Reyes Santos Tan Lim Garcia',
    story: 'The nurse calls the FIRST patient in line. A patient who leaves early is crossed off: the FIRST one under that <code>name</code>. Each <code>Patient</code> has a <code>name</code> and a <code>room</code>.' },
  security: { title: 'Airport Security', hdr: 'security', Rec: 'Traveler', List: 'SecurityLine', S: 'name', N: 'gate',
    noun: 'traveler', place: 'Line', del: { deleteFirst: 'Passed', deleteAll: 'Cancelled' }, range: [1, 6],
    pool: 'Ivan Jade Kurt Lea Marco Nadia Omar Pia',
    story: 'Travelers pass security one at a time from the FRONT of the line. When a <code>gate</code>\'s flight is cancelled, EVERY traveler for that gate leaves the line. Each <code>Traveler</code> has a <code>name</code> and a <code>gate</code>.' },
  pizza: { title: 'Pizza Deliveries', hdr: 'pizza', Rec: 'Order', List: 'DeliveryList', S: 'customer', N: 'zone',
    noun: 'order', place: 'Deliveries', del: { deleteFirst: 'Delivered', deleteMultiples: 'Cancelled' }, range: [1, 12],
    pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'The rider delivers the FIRST order in the list. When the store closes every zone whose number is a multiple of <code>n</code>, the orders for those zones are cancelled. Each <code>Order</code> has a <code>customer</code> and a <code>zone</code>.' },
  playlist: { title: 'Playlist', hdr: 'playlist', Rec: 'Song', List: 'Playlist', S: 'title', N: 'minutes',
    noun: 'song', place: 'Playlist', del: { deleteLast: 'Popped', deleteElem: 'Removed' }, range: [2, 6],
    pool: 'Yellow Hello Daylight Payphone Firework Halo',
    story: 'A listener trims a playlist: either the LAST song goes, or the FIRST song with a given <code>title</code> (a song can be on twice). Each <code>Song</code> has a <code>title</code> and its <code>minutes</code>.' },
  warehouse: { title: 'Warehouse Shelf', hdr: 'warehouse', Rec: 'Box', List: 'Shelf', S: 'item', N: 'aisle',
    noun: 'box', place: 'Shelf', del: { deleteLast: 'Shipped', deleteAll: 'Recalled' }, range: [1, 5],
    pool: 'rice soap eggs milk sugar oil salt flour',
    story: 'The LAST box on the shelf is the next to ship. A recall pulls EVERY box from one <code>aisle</code>. Each <code>Box</code> has an <code>item</code> and an <code>aisle</code>.' },
  cards: { title: 'Card Deck', hdr: 'cards', Rec: 'Card', List: 'Deck', S: 'suit', N: 'rank',
    noun: 'card', place: 'Deck', del: { deleteLast: 'Dealt', deleteMultiples: 'Discarded' }, range: [1, 13],
    pool: 'Hearts Spades Clubs Diamonds',
    story: 'The dealer deals the LAST card of the deck. A house rule discards every card whose <code>rank</code> is a multiple of <code>n</code>. Each <code>Card</code> has a <code>suit</code> and a <code>rank</code> (1 to 13).' },
  enroll: { title: 'Course Enrollment', hdr: 'enrollment', Rec: 'Student', List: 'Roster', S: 'name', N: 'section',
    noun: 'student', place: 'Roster', del: { deleteElem: 'Dropped', deleteAll: 'Moved' }, range: [1, 4],
    pool: 'Cruz Reyes Santos Tan Lim Garcia',
    story: 'A student who drops is removed: the FIRST one with that <code>name</code>. When a section is dissolved, EVERY student in that <code>section</code> is moved out. Each <code>Student</code> has a <code>name</code> and a <code>section</code>.' },
  sale: { title: 'Clearance Sale', hdr: 'sale', Rec: 'Item', List: 'Rack', S: 'product', N: 'price',
    noun: 'item', place: 'Rack', del: { deleteElem: 'Sold', deleteMultiples: 'Bundled' }, range: [5, 60],
    pool: 'shirt cap mug bag scarf socks',
    story: 'A shopper buys the FIRST item on the rack with that <code>product</code> name. Then the store pulls every item whose <code>price</code> is a multiple of <code>n</code> for a bundle deal. Each <code>Item</code> has a <code>product</code> and a <code>price</code>.' },
  fieldtrip: { title: 'Field Trip Buses', hdr: 'fieldtrip', Rec: 'Student', List: 'TripList', S: 'name', N: 'bus',
    noun: 'student', place: 'Trip', del: { deleteAll: 'Sent home', deleteMultiples: 'Left early' }, range: [1, 8],
    pool: 'Ana Ben Carla Dino Ella Fred Gina Hugo',
    story: 'When a <code>bus</code> breaks down, EVERY student on it goes home. When the buses whose number is a multiple of <code>n</code> leave early, their students leave the list too. Each <code>Student</code> has a <code>name</code> and a <code>bus</code>.' },
  arcade: { title: 'Arcade Line', hdr: 'arcade', Rec: 'Player', List: 'ArcadeLine', S: 'name', N: 'tokens',
    noun: 'player', place: 'Line', del: 'Playing', range: [1, 20], pool: 'Lara Migo Nina Oscar Paolo Rina Sam Tess',
    story: 'Players wait for the one arcade machine and the FIRST player plays next. At closing time the whole line is cleared (freed). Each <code>Player</code> has a <code>name</code> and their <code>tokens</code>.' },
  laundry: { title: 'Laundry Pile', hdr: 'laundry', Rec: 'Shirt', List: 'Pile', S: 'color', N: 'size',
    noun: 'shirt', place: 'Pile', del: 'Folded', range: [1, 5], pool: 'white blue red green black yellow',
    story: 'Clean shirts are piled up and the LAST one in the list is folded next. When the pile is put away, the whole list is freed. Each <code>Shirt</code> has a <code>color</code> and a <code>size</code>.' },
  wishlist: { title: 'Wish List', hdr: 'wishlist', Rec: 'Gift', List: 'WishList', S: 'item', N: 'price',
    noun: 'gift', place: 'Wishes', del: 'Bought', range: [100, 999], pool: 'book watch shoes phone bag game',
    story: 'Buying a gift removes the FIRST wish with that <code>item</code> name (the same item can be wished twice). After the holidays the whole list is cleared (freed). Each <code>Gift</code> has an <code>item</code> and a <code>price</code>.' },
  exams: { title: 'Exam Rooms', hdr: 'examrooms', Rec: 'Examinee', List: 'ExamList', S: 'name', N: 'room',
    noun: 'examinee', place: 'Exam', del: 'Finished', range: [101, 105], pool: 'Ivan Jade Kurt Lea Marco Nadia Omar Pia',
    story: 'When a <code>room</code> finishes, EVERY examinee in it leaves the list. After the exam the whole list is cleared (freed). Each <code>Examinee</code> has a <code>name</code> and a <code>room</code>.' },
  cinema: { title: 'Cinema Seats', hdr: 'cinema', Rec: 'Viewer', List: 'Audience', S: 'name', N: 'seat',
    noun: 'viewer', place: 'Cinema', del: 'Moved', range: [1, 30], pool: 'Abby Bryan Cora Drew Erin Gabe Hana Ian',
    story: 'For a promo the usher moves every viewer whose <code>seat</code> number is a multiple of <code>n</code> to the VIP row. At closing time the whole list is cleared (freed). Each <code>Viewer</code> has a <code>name</code> and a <code>seat</code>.' },

  lab12: { title: 'Linked List Lab', hdr: 'lablist', Rec: 'Record', List: 'LinkedList', S: 'name', N: 'score',
    noun: 'record', place: 'List',
    add: { insertFirst: 'Inserted first', insertLast: 'Inserted last', insertSorted: 'Inserted sorted' }, del: 'Deleted',
    range: [1, 12], pool: 'Ana Ben Carla Dino Ella Fred',
    story: 'The whole boilerplate in one program, on a list of <code>Record</code>s (a <code>name</code> and a <code>score</code>). Every one of its twelve functions is yours to write.' }
};

/* ── Which drills, in which folders ─────────────────────────── */
const CSFB_BP_FOLDERS = [
  { id: 'starter-folder-fb-bp',      name: 'Boilerplate',                           parent: 'starter-folder-fb' },
  { id: 'starter-folder-fb-1',       name: '1 · Singles (one function)',            parent: 'starter-folder-fb-bp' },
  { id: 'starter-folder-fb-1-ins',   name: 'Insert · insertFirst / insertLast / insertSorted', parent: 'starter-folder-fb-1' },
  { id: 'starter-folder-fb-1-src',   name: 'Search · member',                       parent: 'starter-folder-fb-1' },
  { id: 'starter-folder-fb-1-del',   name: 'Delete · deleteFirst / deleteLast / deleteElem / deleteAll / deleteMultiples', parent: 'starter-folder-fb-1' },
  { id: 'starter-folder-fb-1-lst',   name: 'Whole list · initList / displayList / freeList', parent: 'starter-folder-fb-1' },
  { id: 'starter-folder-fb-2',       name: '2 · Pairs (two functions)',             parent: 'starter-folder-fb-bp' },
  { id: 'starter-folder-fb-2-ii',    name: 'A · Insert + Insert',                   parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-2-is',    name: 'B · Insert + Search (member)',          parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-2-id',    name: 'C · Insert + Delete',                   parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-2-idf',   name: 'insertFirst + a delete',                parent: 'starter-folder-fb-2-id' },
  { id: 'starter-folder-fb-2-idl',   name: 'insertLast + a delete',                 parent: 'starter-folder-fb-2-id' },
  { id: 'starter-folder-fb-2-ids',   name: 'insertSorted + a delete',               parent: 'starter-folder-fb-2-id' },
  { id: 'starter-folder-fb-2-if',    name: 'D · Insert + freeList',                 parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-2-sd',    name: 'E · Search (member) + Delete',          parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-2-sf',    name: 'F · Search (member) + freeList',        parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-2-dd',    name: 'G · Delete + Delete',                   parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-2-df',    name: 'H · Delete + freeList',                 parent: 'starter-folder-fb-2' },
  { id: 'starter-folder-fb-3',       name: '3 · Everything (all 12 functions)',     parent: 'starter-folder-fb-bp' }
];

/* [folder suffix, theme, ...ops]. Order inside a folder is the order here. */
const CSFB_BP_LIST = [
  ['1-ins', 'browser', 'insertFirst'], ['1-ins', 'bank', 'insertLast'], ['1-ins', 'lineup', 'insertSorted'],
  ['1-src', 'gym', 'member'],
  ['1-del', 'print', 'deleteFirst'], ['1-del', 'undo', 'deleteLast'], ['1-del', 'restaurant', 'deleteElem'],
  ['1-del', 'bus', 'deleteAll'], ['1-del', 'raffle', 'deleteMultiples'],
  ['1-lst', 'guests', 'initList'], ['1-lst', 'departures', 'displayList'], ['1-lst', 'whiteboard', 'freeList'],

  ['2-ii', 'boarding', 'insertFirst', 'insertLast'], ['2-ii', 'notices', 'insertFirst', 'insertSorted'],
  ['2-ii', 'schedule', 'insertLast', 'insertSorted'],
  ['2-is', 'contacts', 'insertFirst', 'member'], ['2-is', 'guestbook', 'insertLast', 'member'],
  ['2-is', 'phonebook', 'insertSorted', 'member'],
  ['2-idf', 'plates', 'insertFirst', 'deleteFirst'], ['2-idf', 'calls', 'insertFirst', 'deleteLast'],
  ['2-idf', 'sticky', 'insertFirst', 'deleteElem'], ['2-idf', 'inbox', 'insertFirst', 'deleteAll'],
  ['2-idf', 'stockroom', 'insertFirst', 'deleteMultiples'],
  ['2-idl', 'coffee', 'insertLast', 'deleteFirst'], ['2-idl', 'train', 'insertLast', 'deleteLast'],
  ['2-idl', 'library', 'insertLast', 'deleteElem'], ['2-idl', 'lab', 'insertLast', 'deleteAll'],
  ['2-idl', 'seats', 'insertLast', 'deleteMultiples'],
  ['2-ids', 'triage', 'insertSorted', 'deleteFirst'], ['2-ids', 'auction', 'insertSorted', 'deleteLast'],
  ['2-ids', 'classlist', 'insertSorted', 'deleteElem'], ['2-ids', 'elevator', 'insertSorted', 'deleteAll'],
  ['2-ids', 'garage', 'insertSorted', 'deleteMultiples'],
  ['2-if', 'pancakes', 'insertFirst', 'freeList'], ['2-if', 'cart', 'insertLast', 'freeList'],
  ['2-if', 'planner', 'insertSorted', 'freeList'],
  ['2-sd', 'ferry', 'member', 'deleteFirst'], ['2-sd', 'books', 'member', 'deleteLast'],
  ['2-sd', 'lostfound', 'member', 'deleteElem'], ['2-sd', 'hotel', 'member', 'deleteAll'],
  ['2-sd', 'lockers', 'member', 'deleteMultiples'],
  ['2-sf', 'carpool', 'member', 'freeList'],
  ['2-dd', 'subway', 'deleteFirst', 'deleteLast'], ['2-dd', 'clinic', 'deleteFirst', 'deleteElem'],
  ['2-dd', 'security', 'deleteFirst', 'deleteAll'], ['2-dd', 'pizza', 'deleteFirst', 'deleteMultiples'],
  ['2-dd', 'playlist', 'deleteLast', 'deleteElem'], ['2-dd', 'warehouse', 'deleteLast', 'deleteAll'],
  ['2-dd', 'cards', 'deleteLast', 'deleteMultiples'], ['2-dd', 'enroll', 'deleteElem', 'deleteAll'],
  ['2-dd', 'sale', 'deleteElem', 'deleteMultiples'], ['2-dd', 'fieldtrip', 'deleteAll', 'deleteMultiples'],
  ['2-df', 'arcade', 'deleteFirst', 'freeList'], ['2-df', 'laundry', 'deleteLast', 'freeList'],
  ['2-df', 'wishlist', 'deleteElem', 'freeList'], ['2-df', 'exams', 'deleteAll', 'freeList'],
  ['2-df', 'cinema', 'deleteMultiples', 'freeList'],

  ['3', 'lab12'].concat(CSFB_OP_ORDER)
];

/** Every drill: id, title, folder, the functions you write, its theme, and
 *  whether its list comes from a typed roster (no insert to write). */
function csfbBoilerplateSpecs() {
  return CSFB_BP_LIST.map(row => {
    const ops = row.slice(2).sort((a, b) => CSFB_OP_ORDER.indexOf(a) - CSFB_OP_ORDER.indexOf(b));
    const theme = _csfbTheme(CSFB_THEMES[row[1]]);
    const all = ops.length === CSFB_OP_ORDER.length;
    return {
      id: 'fb-bp-' + (all ? 'all' : ops.map(o => o.toLowerCase()).join('-')),
      folder: 'starter-folder-fb-' + row[0],
      title: (all ? 'All 12 functions' : ops.map(o => o + '()').join(' + ')) + ' · ' + theme.title,
      ops: ops,
      theme: theme,
      roster: !ops.some(o => CSFB_OP_KIND[o] === 'insert')
    };
  });
}

/* ── The C, written the boilerplate's way ──────────────────── */
function _csfbVerb(v, op, fallback) {
  if (v && typeof v === 'object') return v[op] || fallback;
  return v || fallback;
}

function _csfbSig(op, t) {
  const L = t.List;
  switch (op) {
    case 'initList':        return 'void initList(' + L + '* head)';
    case 'insertFirst':
    case 'insertLast':
    case 'insertSorted':    return 'void ' + op + '(' + L + '* head, ' + t.Rec + ' ' + t.nv + ')';
    case 'member':          return 'int member(' + L + ' head, char ' + t.S + '[])';
    case 'deleteFirst':
    case 'deleteLast':      return 'void ' + op + '(' + L + '* head)';
    case 'deleteElem':      return 'void deleteElem(' + L + '* head, char ' + t.S + '[])';
    case 'deleteAll':       return 'void deleteAll(' + L + '* head, int ' + t.N + ')';
    case 'deleteMultiples': return 'void deleteMultiples(' + L + '* head, int n)';
    case 'freeList':        return 'void freeList(' + L + '* head)';
    case 'displayList':     return 'void displayList(' + L + ' head)';
    case 'loadList':        return 'void loadList(' + L + '* head, ' + t.Rec + ' roster[], int count)';
  }
  return '';
}

/** A task marker in a body (_csfbBodyList): the lines after it, up to the next marker, are one
    step of the drill's Tasks tab. `mistakes` (seen anywhere in the function) and `not` get their
    own explanation; their texts use this theme's names. */
function _csfbT(title, instruction, why, extra) {
  return Object.assign({ task: true, title: title, instruction: instruction, why: why }, extra || {});
}
function _csfbEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const _csfbK = (s) => '<code>' + _csfbEsc(s) + '</code>';

/** One function's body as the boilerplate writes it, with this theme's names: its lines (not yet
    indented) and, before each step, the task marker that step is checked by. */
function _csfbBodyList(op, t) {
  const L = t.List, E = t.elem, S = t.S, N = t.N, nv = t.nv, K = _csfbK;
  const add = _csfbVerb(t.add, op, 'Added');
  const del = _csfbVerb(t.del, op, 'Deleted');
  const addLine = 'printf("' + add + ': %s(%d)\\n", ' + nv + '.' + S + ', ' + nv + '.' + N + ');';
  const delLine = 'printf("' + del + ': %s(%d)\\n", temp->' + E + '.' + S + ', temp->' + E + '.' + N + ');';
  const cond = t.sortBy === 'str'
    ? 'strcmp((*trav)->' + E + '.' + S + ', ' + nv + '.' + S + ') <= 0'
    : '(*trav)->' + E + '.' + N + ' <= ' + nv + '.' + N;
  /* The steps several functions share. */
  const declBoth = _csfbT('Declare temp and trav',
    'Declare ' + K(L + ' temp;') + ' for the node, and ' + K(L + '* trav;') + ', which points at the pointer to a node.',
    'trav stands on a LINK (head itself, or a node\'s next), so the front of the list needs no special case.');
  const declTemp = (why) => _csfbT('Declare temp', 'Declare ' + K(L + ' temp;') + '.', why);
  const mallocCheck = () => _csfbT('Allocate and check',
    'Allocate one whole node into ' + K('temp') + ' (' + K('sizeof(' + t.node + ')') + '), then open the check '
      + K('if(temp != NULL){') + ': only a node that was given gets filled in.',
    'malloc can fail. Everything that uses temp goes inside the check.',
    { mistakes: [{ text: 'malloc(sizeof(' + L + '))', say: K(L) + ' is a POINTER type: sizeof it is the size of an address. Allocate a whole node: ' + K('sizeof(' + t.node + ')') + '.' }] });
  const linkAt = (title, where, at) => _csfbT(title,
    'Copy ' + K(nv) + ' into the node (' + K('temp->' + E) + '), link it to the rest (' + K('temp->next = ' + at) + '), put it '
      + where + ' (' + K(at + ' = temp') + '), then print ' + K('"' + add + ': ..."') + '.',
    'Link the new node to the rest FIRST, then point ' + at + ' at it. The other way round, temp->next would point at temp itself.',
    { mistakes: [{ text: at + ' = temp; temp->next = ' + at + ';', say: 'Link first: ' + K('temp->next = ' + at + ';') + ', THEN ' + K(at + ' = temp;') + '. This order makes temp point at itself.' }] });
  const unlinkFree = (title, from, next) => _csfbT(title,
    'Hold the node in ' + K('temp') + ' (' + K('temp = ' + from) + '), unlink it (' + K(from + ' = ' + next) + '), print '
      + K('"' + del + ': ..."') + ' through temp, then ' + K('free(temp)') + '.',
    'Print BEFORE free: after free(temp) its data is gone.',
    { mistakes: [{ text: 'free(temp); printf(', say: 'Print first: after ' + K('free(temp)') + ' the node\'s data is gone.' },
                 { text: 'free(temp); ' + from + ' = temp->next;', say: 'Unlink first, free last: after ' + K('free(temp)') + ', ' + K('temp->next') + ' reads freed memory.' }] });
  const deleteOrStep = _csfbT('Delete, or step past',
    'If it matches: hold it in ' + K('temp') + ', unlink it (' + K('*trav = temp->next') + '), print, ' + K('free(temp)') + '. '
      + K('else') + ': step past it with ' + K('trav = &(*trav)->next') + '.',
    'After a delete, *trav already holds the next node, not yet checked. Only the else moves trav, so two side by side are both deleted.',
    { mistakes: [{ text: 'free(temp); trav = &(*trav)->next;', say: 'After a delete, ' + K('*trav') + ' ALREADY holds the next node: stepping now skips it. Step only in the ' + K('else') + '.' },
                 { text: 'free(temp); } trav = &(*trav)->next;', say: 'A step after the if runs after a delete too, and skips the node that slid into place. Put it in an ' + K('else') + '.' }] });
  const noStep = [{ text: '*trav != NULL; trav = &(*trav)->next){', say: 'No step in the for: after a delete, ' + K('*trav') + ' already holds the next node. The ' + K('else') + ' moves trav.' }];

  const B = {
    initList: [
      _csfbT('Start empty', 'Make the caller\'s list empty: ' + K('*head = NULL;'),
        'An empty list is a NULL pointer. head is the ADDRESS of the caller\'s pointer, so *head is what changes.'),
      '/*An empty list is a NULL pointer. ' + L + '* is needed because this changes the caller\'s pointer.*/',
      '*head = NULL;'
    ],
    insertSorted: [
      declBoth,
      '/*Step 1: Declare temp and trav.*/',
      L + ' temp;',
      L + '* trav;',
      '',
      _csfbT('Find the place',
        'Start ' + K('trav') + ' at ' + K('head') + ' and move it on (' + K('trav = &(*trav)->next') + ') while there is a node AND it sorts at or before the new one ('
          + K('<=') + '). The for does the walking: its body is empty, ' + K('{}') + '.',
        '<= walks past equal values, so a duplicate goes AFTER them. Ask *trav != NULL first: at the end there is no node to compare.',
        { mistakes: [{ text: cond.replace(' <= ', ' < '), say: 'With ' + K('<') + ' a duplicate goes BEFORE the equal ones. The boilerplate uses ' + K('<=') + ', so it goes after them.' },
                     { text: cond + ' && *trav != NULL', say: 'Ask ' + K('*trav != NULL') + ' FIRST: at the end of the list ' + K('(*trav)->') + ' would read NULL.' }] }),
      '/*Step 2: Assign trav to head, and traverse the list until you find the right place for',
      '          insertion. Using <= places a duplicate AFTER the equal values already in the list.*/',
      'for(trav = head; *trav != NULL && ' + cond + '; trav = &(*trav)->next){}',
      '',
      mallocCheck(),
      '/*Step 3: Allocate memory for a node using temp. After which, check if the malloc succeeded.*/',
      'temp = malloc(sizeof(' + t.node + '));',
      'if(temp != NULL){',
      '',
      linkAt('Fill it and link it in', 'where trav stopped', '*trav'),
      '    /*Step 4: Assign the data of temp to be the data which is to be inserted, then insert the',
      '              new node.*/',
      '    temp->' + E + ' = ' + nv + ';',
      '    temp->next = *trav;',
      '    *trav = temp;',
      '    ' + addLine,
      '}'
    ],
    insertFirst: [
      declTemp('The new node is made in temp. The front of the list is *head itself, so no trav is needed.'),
      '/*Step 1: Declare temp.*/',
      L + ' temp;',
      '',
      mallocCheck(),
      '/*Step 2: Allocate memory for a node using temp, and check if the malloc succeeded.*/',
      'temp = malloc(sizeof(' + t.node + '));',
      'if(temp != NULL){',
      '',
      linkAt('Link it in at the front', 'at the front', '*head'),
      '    /*Step 3: The new node points to the old first node, then becomes the new head.*/',
      '    temp->' + E + ' = ' + nv + ';',
      '    temp->next = *head;',
      '    *head = temp;',
      '    ' + addLine,
      '}'
    ],
    insertLast: [
      declBoth,
      '/*Step 1: Declare temp and trav.*/',
      L + ' temp;',
      L + '* trav;',
      '',
      _csfbT('Walk to the end',
        'Start ' + K('trav') + ' at ' + K('head') + ' and move it on until ' + K('*trav') + ' is the NULL at the end: '
          + K('for(trav = head; *trav != NULL; trav = &(*trav)->next){}') + '.',
        'trav then points at the last link (head itself when the list is empty), the one the new node goes into.',
        { mistakes: [{ text: '(*trav)->next != NULL', say: 'That stops ON the last node, and crashes on an empty list. Stop on the NULL at the end: ' + K('*trav != NULL') + '.' }] }),
      '/*Step 2: Traverse until trav points to the NULL at the end of the list.*/',
      'for(trav = head; *trav != NULL; trav = &(*trav)->next){}',
      '',
      mallocCheck(),
      '/*Step 3: Allocate memory for a node using temp, and check if the malloc succeeded.*/',
      'temp = malloc(sizeof(' + t.node + '));',
      'if(temp != NULL){',
      '',
      linkAt('Link it in at the end', 'at the end', '*trav'),
      '    /*Step 4: Insert the new node at the end (*trav is NULL here, so temp->next becomes NULL).*/',
      '    temp->' + E + ' = ' + nv + ';',
      '    temp->next = *trav;',
      '    *trav = temp;',
      '    ' + addLine,
      '}'
    ],
    member: [
      _csfbT('Walk with a plain trav',
        'Declare ' + K(L + ' trav;') + ' (a plain one) and walk from ' + K('head') + ' while there is a node and its ' + K(S)
          + ' is not the one asked for: ' + K('strcmp(trav->' + E + '.' + S + ', ' + S + ') != 0') + '. An empty body, ' + K('{}') + '.',
        'member only reads the list, so trav stands ON the nodes and steps with trav = trav->next.',
        { mistakes: [{ text: L + '* trav;', say: 'member only READS the list: a plain ' + K(L + ' trav;') + ' is enough. A pointer to a pointer is for changing links.' },
                     { text: 'strcmp(trav->' + E + '.' + S + ', ' + S + ') == 0;', say: 'Keep walking while it does NOT match: ' + K('!= 0') + '.' }] }),
      '/*Read-only, so a plain ' + L + ' is enough. trav is a normal node pointer here.*/',
      L + ' trav;',
      'for(trav = head; trav != NULL && strcmp(trav->' + E + '.' + S + ', ' + S + ') != 0; trav = trav->next){}',
      _csfbT('One return',
        'Return ' + K('0') + ' if the walk fell off the end (' + K('trav == NULL') + '), else ' + K('1') + ': ' + K('return trav == NULL ? 0 : 1;'),
        'SESE: one return, the last line, for both answers.',
        { alts: ['return (trav == NULL) ? 0 : 1;', 'return trav != NULL;', 'return (trav != NULL);'] }),
      'return trav == NULL ? 0 : 1;'
    ],
    deleteFirst: [
      declTemp('temp holds the first node while head moves past it, so it can still be printed and freed.'),
      '/*Step 1: Declare temp.*/',
      L + ' temp;',
      '',
      _csfbT('Only if not empty', 'Open ' + K('if(*head != NULL){') + ': an empty list has nothing to delete.',
        'SESE: the work goes inside the if instead of returning early.'),
      '/*Step 2: Only delete if the list is not empty.*/',
      'if(*head != NULL){',
      '',
      unlinkFree('Unlink, print, free', '*head', 'temp->next'),
      '    /*Step 3: Remember the first node, move head to the second node, then free the first.*/',
      '    temp = *head;',
      '    *head = temp->next;',
      '    ' + delLine,
      '    free(temp);',
      '}'
    ],
    deleteLast: [
      declBoth,
      '/*Step 1: Declare temp and trav.*/',
      L + ' temp;',
      L + '* trav;',
      '',
      _csfbT('Only if not empty', 'Open ' + K('if(*head != NULL){') + ': an empty list has no last node.',
        'The walk below reads (*trav)->next, which needs a node to be there.'),
      '/*Step 2: Only delete if the list is not empty.*/',
      'if(*head != NULL){',
      '',
      _csfbT('Walk to the LAST node',
        'Move ' + K('trav') + ' on until ' + K('*trav') + ' is the last node, the one whose next is NULL: '
          + K('for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}') + '.',
        'trav then points at the link that holds the last node, so setting *trav = NULL cuts it off.',
        { mistakes: [{ text: 'for(trav = head; *trav != NULL; trav = &(*trav)->next){}', say: 'That walks PAST the last node onto the NULL. Stop when ' + K('(*trav)->next') + ' is NULL: then ' + K('*trav') + ' is the last node.' }] }),
      '    /*Step 3: Traverse until (*trav) is the LAST node (its next is NULL).*/',
      '    for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}',
      '',
      unlinkFree('Unlink it, print, free', '*trav', 'NULL'),
      '    /*Step 4: Unlink the last node, then free it.*/',
      '    temp = *trav;',
      '    *trav = NULL;',
      '    ' + delLine,
      '    free(temp);',
      '}'
    ],
    deleteElem: [
      declBoth,
      '/*Step 1: Declare temp and trav.*/',
      L + ' temp;',
      L + '* trav;',
      '',
      _csfbT('Find it',
        'Move ' + K('trav') + ' on while there is a node and its ' + K(S) + ' is not the one to delete: '
          + K('strcmp((*trav)->' + E + '.' + S + ', ' + S + ') != 0') + '. An empty body, ' + K('{}') + '.',
        'It stops on the first match, or on the NULL at the end when there is none.',
        { mistakes: [{ text: 'strcmp((*trav)->' + E + '.' + S + ', ' + S + ') == 0;', say: 'Keep walking while it does NOT match: ' + K('!= 0') + '.' }] }),
      '/*Step 2: Assign trav to head, and traverse the list until you find the node to delete',
      '          or you\'ve reached the end of the list.*/',
      'for(trav = head; *trav != NULL && strcmp((*trav)->' + E + '.' + S + ', ' + S + ') != 0; trav = &(*trav)->next){}',
      '',
      _csfbT('Found?', 'Open ' + K('if(*trav != NULL){') + ': trav did not reach the end, so ' + K('*trav') + ' is the node to delete.',
        'No match leaves trav on the NULL at the end: nothing to delete.'),
      '/*Step 3: Check if you\'ve reached the end of the list. If you haven\'t, then *trav is the node',
      '          to be deleted. (Only the FIRST occurrence is deleted.)*/',
      'if(*trav != NULL){',
      unlinkFree('Delete it', '*trav', 'temp->next'),
      '    /*Step 4: Delete the node*/',
      '    temp = *trav;',
      '    *trav = temp->next;',
      '    ' + delLine,
      '    free(temp);',
      '}'
    ],
    deleteAll: [
      declBoth,
      '/*Deletes EVERY ' + t.noun + ' whose ' + N + ' matches.*/',
      L + ' temp;',
      L + '* trav;',
      '',
      _csfbT('Loop with no step, then the test',
        'Walk every link: ' + K('for(trav = head; *trav != NULL;){') + ' (no step), and test the node there: '
          + K('if((*trav)->' + E + '.' + N + ' == ' + N + '){') + '.',
        'The body decides whether trav moves: not after a delete, only past a node that stays.',
        { not: noStep }),
      'for(trav = head; *trav != NULL;){',
      '',
      '    if((*trav)->' + E + '.' + N + ' == ' + N + '){',
      deleteOrStep,
      '        /*Delete the node. Do NOT move trav: *trav now holds the next node,',
      '          which has not been checked yet.*/',
      '        temp = *trav;',
      '        *trav = temp->next;',
      '        ' + delLine,
      '        free(temp);',
      '    }else{',
      '        trav = &(*trav)->next;',
      '    }',
      '}'
    ],
    deleteMultiples: [
      declBoth,
      '/*Deletes every ' + t.noun + ' whose ' + N + ' is a multiple of n (same pattern as deleteAll,',
      '  with a different condition).*/',
      L + ' temp;',
      L + '* trav;',
      '',
      _csfbT('Guard against 0', 'Open ' + K('if(n != 0){') + ' around all the work.',
        'x % 0 is undefined (it crashes). SESE: the work goes inside the if instead of returning early.'),
      '/*Guard: x % 0 is undefined (crashes), so 0 cannot be used here. SESE: the work goes',
      '  inside the if instead of returning early.*/',
      'if(n != 0){',
      '',
      _csfbT('Loop with no step, then the test',
        'Walk every link: ' + K('for(trav = head; *trav != NULL;){') + ' (no step), and test for a multiple: '
          + K('if((*trav)->' + E + '.' + N + ' % n == 0){') + '.',
        'deleteAll\'s pattern with a different condition: the body decides whether trav moves.',
        { not: noStep }),
      '    for(trav = head; *trav != NULL;){',
      '',
      '        if((*trav)->' + E + '.' + N + ' % n == 0){',
      deleteOrStep,
      '            temp = *trav;',
      '            *trav = temp->next;',
      '            ' + delLine,
      '            free(temp);',
      '        }else{',
      '            trav = &(*trav)->next;',
      '        }',
      '    }',
      '}'
    ],
    freeList: [
      declTemp('temp holds the front node while head moves past it, then it is freed.'),
      '/*Deletes every node, one at a time from the front. When done, *head is NULL (empty list).*/',
      L + ' temp;',
      '',
      _csfbT('Free from the front',
        'While there is a node (' + K('while(*head != NULL){') + '): hold the first in ' + K('temp') + ', move '
          + K('*head') + ' on to ' + K('temp->next') + ', then ' + K('free(temp)') + '.',
        'Move head on BEFORE freeing: after free the node, and its next, are gone. At the end *head is NULL: the list is empty and can be used again.',
        { mistakes: [{ text: 'free(*head); *head = (*head)->next;', say: 'After ' + K('free(*head)') + ' its next is gone. Hold it in ' + K('temp') + ', move head on, then free temp.' }] }),
      'while(*head != NULL){',
      '    temp = *head;',
      '    *head = temp->next;',
      '    free(temp);',
      '}'
    ],
    displayList: [
      _csfbT('The label', 'Print the label first: ' + K('printf("' + t.place + ': ");'),
        'It comes before the list, empty or not.'),
      '/*SESE: an if-else for the empty list instead of an early return.*/',
      'printf("' + t.place + ': ");',
      _csfbT('Empty, or every one',
        'If ' + K('head == NULL') + ' print ' + K('(empty)') + '; ' + K('else') + ' walk with ' + K('head') + ' itself and print each one as '
          + K(S + '(' + N + ')') + ', then ' + K('", "') + ' between them and a newline after the last.',
        'SESE: an if-else for the empty list instead of an early return. head is this function\'s own copy, so walking it changes nothing outside.'),
      'if(head == NULL){',
      '    printf("(empty)\\n");',
      '}else{',
      '    for(; head != NULL; head = head->next){',
      '        printf("%s(%d)%s", head->' + E + '.' + S + ', head->' + E + '.' + N + ', (head->next != NULL) ? ", " : "\\n");',
      '    }',
      '}'
    ],
    loadList: [
      '/*Built back to front at the head, so the list ends up in roster order.*/',
      L + ' temp;',
      'int i;',
      '',
      'for(i = count - 1; i >= 0; i--){',
      '    temp = malloc(sizeof(' + t.node + '));',
      '    if(temp != NULL){',
      '        temp->' + E + ' = roster[i];',
      '        temp->next = *head;',
      '        *head = temp;',
      '    }',
      '}'
    ]
  };
  return B[op] || [];
}

/** The body of one function: the boilerplate's code with this theme's names. */
function _csfbBody(op, t) {
  return _csfbBodyList(op, t).filter(l => typeof l === 'string').map(l => (l ? '    ' + l : '')).join('\n');
}

/** The body in steps: [{ task, lines }], each step's lines indented as in the body. */
function _csfbBodySteps(op, t) {
  const out = [];
  _csfbBodyList(op, t).forEach(l => {
    if (typeof l !== 'string') { out.push({ task: l, lines: [] }); return; }
    if (!out.length) out.push({ task: null, lines: [] });
    out[out.length - 1].lines.push(l ? '    ' + l : '');
  });
  return out;
}

/** A step's "must have" lines: each statement of its code (comments and lone closing braces left
    out), in order. A malloc may be cast; an empty-body for may end in ; instead of {}. */
function _csfbStepChecks(lines) {
  const code = lines.join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  return code.split('\n').map(l => l.trim()).filter(l => l && l !== '}').map(text => {
    const c = { kind: 'has', text: text };
    const alts = [];
    const m = /^(\w+) = malloc\((.*)\);$/.exec(text);
    if (m) alts.push(m[1] + ' = ({id})malloc(' + m[2] + ');', m[1] + ' = ({id}*)malloc(' + m[2] + ');');
    if (/\)\{\}$/.test(text)) alts.push(text.replace(/\{\}$/, ';'));
    if (alts.length) c.alts = alts;
    return c;
  });
}

/** A step's code as its first hint: the statements, comments out, indented from its own start. */
function _csfbStepCode(lines) {
  const code = lines.join('\n').replace(/\/\*[\s\S]*?\*\/\n?/g, '').split('\n').filter(l => l.trim());
  const cut = Math.min.apply(null, code.map(l => l.match(/^ */)[0].length));
  return code.map(l => l.slice(cut)).join('\n');
}

/** A drill's Tasks tab: every function you write, step by step, in the order they appear. */
function _csfbDrillTasks(spec) {
  const t = spec.theme;
  const steps = [];
  spec.ops.forEach(op => _csfbBodySteps(op, t).forEach(s => { if (s.task) steps.push({ op: op, task: s.task, lines: s.lines }); }));
  return steps.map((s, i) => {
    const next = steps[i + 1];
    const m = s.task;
    const checks = _csfbStepChecks(s.lines);
    if (m.alts && checks.length) checks[checks.length - 1].alts = (checks[checks.length - 1].alts || []).concat(m.alts);
    return {
      id: 't' + (i + 1),
      title: s.op + ' · ' + m.title,
      instruction: m.instruction,
      why: _csfbEsc(m.why),
      file: 'main.c', scope: s.op, order: 'after-previous',
      checks: checks
        .concat((m.mistakes || []).map(x => ({ kind: 'mistake', text: x.text, say: x.say })))
        .concat((m.not || []).map(x => ({ kind: 'not', text: x.text, say: x.say }))),
      run: null,
      pass: !next ? 'Every function written. Check Code runs the tests next.'
        : next.op !== s.op ? _csfbK(s.op + '()') + ' done. Next: ' + _csfbEsc(next.op) + '.'
        : 'Next: ' + _csfbEsc(next.task.title) + '.',
      hints: ['<pre>' + _csfbEsc(_csfbStepCode(s.lines)) + '</pre>', null, null]
    };
  });
}

const _CSFB_BANNER = (title) => '/* ==========================================\n   --- ' + title
  + ' ---\n   ========================================== */';

/** The two files of one drill: main.c (starter and target) and the header. */
function _csfbFiles(spec) {
  const t = spec.theme, ops = spec.ops;
  const has = op => ops.indexOf(op) !== -1;
  /* What the program contains: your functions, plus the three every program
     needs, plus the roster loader when nothing of yours inserts. */
  const present = CSFB_OP_ORDER.filter(op => has(op) || op === 'initList' || op === 'displayList' || op === 'freeList');
  const given = present.filter(op => !has(op)).concat(spec.roster ? ['loadList'] : []);

  const header = [
    '#ifndef ' + t.guard,
    '#define ' + t.guard,
    '',
    'typedef struct {',
    '    char ' + t.S + '[33];',
    '    int ' + t.N + ';',
    '} ' + t.Rec + ';',
    '',
    'typedef struct ' + t.node + ' {',
    '    ' + t.Rec + ' ' + t.elem + ';',
    '    struct ' + t.node + '* next;',
    '} ' + t.node + ', *' + t.List + ';',
    '',
    '/* --- PROTOTYPES --- */'
  ].concat(present.concat(spec.roster ? ['loadList'] : []).map(op => _csfbSig(op, t) + ';'),
    ['', '#endif', '']).join('\n');

  /* The driver. */
  const lv = t.listVar;
  const decl = ['    ' + t.List + ' ' + lv + ';', '    int numCommands;', '    char command[20];'];
  if (!spec.roster) decl.push('    ' + t.Rec + ' ' + t.tmp + ';');
  if (spec.roster) decl.push('    ' + t.Rec + ' roster[20];', '    int numRoster;');
  if (has('member') || has('deleteElem')) decl.push('    char ' + t.S + '[33];');
  if (has('deleteAll') || has('deleteMultiples')) decl.push('    int value;');

  const branches = [];
  ops.forEach(op => {
    if (op === 'initList' || op === 'displayList' || op === 'freeList') return;
    const k = CSFB_OP_KIND[op];
    let body;
    if (k === 'insert') {
      body = ['scanf("%s %d", ' + t.tmp + '.' + t.S + ', &' + t.tmp + '.' + t.N + ');',
              op + '(&' + lv + ', ' + t.tmp + ');'];
    } else if (op === 'member') {
      body = ['scanf("%s", ' + t.S + ');',
              'printf("member %s -> %d\\n", ' + t.S + ', member(' + lv + ', ' + t.S + '));'];
    } else if (op === 'deleteElem') {
      body = ['scanf("%s", ' + t.S + ');', 'deleteElem(&' + lv + ', ' + t.S + ');'];
    } else if (op === 'deleteAll' || op === 'deleteMultiples') {
      body = ['scanf("%d", &value);', op + '(&' + lv + ', value);'];
    } else {
      body = [op + '(&' + lv + ');'];
    }
    branches.push([CSFB_CMD[op], body]);
  });
  if (has('freeList')) branches.push(['FREELIST', ['freeList(&' + lv + ');']]);
  branches.push(['SHOW', ['displayList(' + lv + ');']]);

  const cmdLines = [];
  branches.forEach(([cmd, body], i) => {
    cmdLines.push('            ' + (i ? 'else if' : 'if') + ' (strcmp(command, "' + cmd + '") == 0) {');
    body.forEach(b => cmdLines.push('                ' + b));
    cmdLines.push('            }');
  });

  const main = [
    '#include <stdio.h>',
    '#include <stdlib.h>',
    '#include <string.h>',
    '#include "' + t.hdr + '.h"',
    '',
    'int main(void) {'
  ].concat(decl, ['', '    initList(&' + lv + ');', ''],
    spec.roster ? [
      '    /* The starting ' + t.noun + 's: a count, then one per line. */',
      '    if (scanf("%d", &numRoster) == 1 && numRoster <= 20) {',
      '        for (int i = 0; i < numRoster; i++) {',
      '            scanf("%s %d", roster[i].' + t.S + ', &roster[i].' + t.N + ');',
      '        }',
      '        loadList(&' + lv + ', roster, numRoster);',
      '    }',
      ''
    ] : [],
    [
      '    if (scanf("%d", &numCommands) == 1) {',
      '        for (int i = 0; i < numCommands; i++) {',
      '            scanf("%s", command);',
      ''
    ], cmdLines, [
      '        }',
      '    }',
      '',
      '    printf("\\n--- FINAL ---\\n");',
      '    displayList(' + lv + ');',
      '    freeList(&' + lv + ');',
      '    return 0;',
      '}'
    ]).join('\n');

  const fn = (op, filled) => _csfbSig(op, t) + ' {\n' + (filled ? _csfbBody(op, t) : '') + '\n}';
  const area = (filled) => _CSFB_BANNER('STUDENT IMPLEMENTATION AREA') + '\n\n'
    + ops.map(op => fn(op, filled)).join('\n\n');
  const provided = given.length
    ? '\n\n' + _CSFB_BANNER('PROVIDED FUNCTIONS') + '\n\n' + given.map(op => fn(op, true)).join('\n\n')
    : '';

  return [
    { name: 'main', ext: '.c',
      starterCode: main + '\n\n' + area(false) + provided + '\n',
      code: main + '\n\n' + area(true) + provided + '\n' },
    { name: t.hdr, ext: '.h', starterCode: header, code: header }
  ];
}

/** What each function asks for, in the description. */
function _csfbTask(op, t) {
  const add = '<code>"' + _csfbVerb(t.add, op, 'Added') + ': [' + t.S + ']([' + t.N + '])\\n"</code>';
  const del = '<code>"' + _csfbVerb(t.del, op, 'Deleted') + ': [' + t.S + ']([' + t.N + '])\\n"</code>';
  const n = '<code>' + t.N + '</code>', s = '<code>' + t.S + '</code>';
  const sig = '<strong>' + op + '()</strong>: ';
  switch (op) {
    case 'initList': return sig + 'start the list empty. An empty list is a <code>NULL</code> pointer.';
    case 'insertFirst': return sig + 'put the new ' + t.noun + ' at the <strong>front</strong> of the list, then print ' + add + '.';
    case 'insertLast': return sig + 'put the new ' + t.noun + ' at the <strong>end</strong> of the list, then print ' + add + '.';
    case 'insertSorted': return sig + (t.sortBy === 'str'
      ? 'insert the new ' + t.noun + ' in alphabetical order of ' + s + ' (compare with <code>strcmp</code>). One with the same ' + s + ' as others goes <strong>after</strong> them.'
      : 'insert the new ' + t.noun + ' in order of ' + n + ', smallest first. One with the same ' + n + ' as others goes <strong>after</strong> them.')
      + ' Then print ' + add + '.';
    case 'member': return sig + 'return <code>1</code> if a ' + t.noun + ' whose ' + s + ' matches exactly is on the list, else <code>0</code>. It prints nothing: <code>main</code> prints <code>member [' + t.S + '] -&gt; [result]</code>.';
    case 'deleteFirst': return sig + 'delete the <strong>first</strong> ' + t.noun + ': unlink it, print ' + del + ', then free it. On an empty list do nothing.';
    case 'deleteLast': return sig + 'delete the <strong>last</strong> ' + t.noun + ': unlink it, print ' + del + ', then free it. On an empty list do nothing.';
    case 'deleteElem': return sig + 'delete only the <strong>first</strong> ' + t.noun + ' whose ' + s + ' matches exactly, printing ' + del + '. If none matches, do nothing.';
    case 'deleteAll': return sig + 'delete <strong>every</strong> ' + t.noun + ' whose ' + n + ' equals the value given, printing ' + del + ' for each. Two can be side by side.';
    case 'deleteMultiples': return sig + 'delete every ' + t.noun + ' whose ' + n + ' is a multiple of <code>n</code> (<code>' + t.N + ' % n == 0</code>), printing ' + del + ' for each. If <code>n</code> is <code>0</code>, delete nothing: <code>% 0</code> crashes.';
    case 'freeList': return sig + 'free every node, one at a time from the front. Afterwards the list is empty (<code>NULL</code>) and can be used again.';
    case 'displayList': return sig + 'print <code>' + t.place + ': </code> and then each ' + t.noun + ' as <code>' + t.S + '(' + t.N + ')</code>, separated by <code>, </code> and ending with a newline. An empty list prints <code>' + t.place + ': (empty)</code>.';
  }
  return '';
}

function _csfbDescribe(spec) {
  const t = spec.theme, ops = spec.ops;
  const all = ops.length === CSFB_OP_ORDER.length;
  const cmds = ops.filter(op => op !== 'initList' && op !== 'displayList' && op !== 'freeList').map(op => {
    const k = CSFB_OP_KIND[op];
    const arg = k === 'insert' ? ' ' + t.S + ' ' + t.N
      : (op === 'member' || op === 'deleteElem') ? ' ' + t.S
      : op === 'deleteAll' ? ' ' + t.N : op === 'deleteMultiples' ? ' n' : '';
    return '<code>' + CSFB_CMD[op] + arg + '</code>';
  }).concat(ops.indexOf('freeList') !== -1 ? ['<code>FREELIST</code>'] : [], ['<code>SHOW</code> (prints the list)']);
  const given = ['initList', 'displayList', 'freeList'].filter(op => ops.indexOf(op) === -1)
    .concat(spec.roster ? ['loadList'] : []);

  return '<strong>Boilerplate drill:</strong> '
    + (all ? 'all twelve functions' : ops.map(o => '<code>' + o + '()</code>').join(' + '))
    + (all ? '' : ' (' + ops.map(o => CSFB_OP_KIND[o] === 'list' ? 'whole list' : CSFB_OP_KIND[o] === 'free' ? 'free' : CSFB_OP_KIND[o]).join(' + ') + ')')
    + '<br><br>'
    + '<strong>Scenario:</strong> ' + t.story + '<br><br>'
    + '<code>' + t.hdr + '.h</code> (read-only) declares <code>' + t.Rec + '</code>, the node <code>' + t.node
    + '</code> and <code>' + t.List + '</code>, a pointer to a node (<code>NULL</code> when the list is empty). '
    + '<code>main.c</code> reads the commands and calls your functions.'
    + (given.length ? ' Provided for you: ' + given.map(o => '<code>' + o + '()</code>').join(', ') + '.' : '')
    + '<br><br>'
    + '<strong>The Task:</strong> Implement ' + (ops.length === 1 ? 'one function' : ops.length + ' functions')
    + ' in the student area of <code>main.c</code>. <strong>Strict Rules: Single Entry, Single Exit (SESE) ONLY.</strong> '
    + 'No <strong>return</strong> inside <strong>if-else</strong> blocks, and no <strong>break</strong> anywhere. '
    + 'Write them the boilerplate\'s way: a <code>' + t.List + '* trav</code> that points at the pointer to a node.<br><br>'
    + ops.map((op, i) => (i + 1) + '. ' + _csfbTask(op, t)).join('<br>')
    + '<br><br>'
    + '<strong>Input:</strong> '
    + (spec.roster
      ? 'first the starting list (a count, then one <code>' + t.S + ' ' + t.N + '</code> per line, loaded by <code>loadList</code>), then a count of commands, then the commands: '
      : 'a count, then that many commands: ')
    + cmds.join(', ') + '. At the end <code>main</code> prints <code>--- FINAL ---</code> and the list.';
}

/* ── Into the pack ─────────────────────────────────────────── */
function _csfbSamples(tests) {
  return (tests || []).slice(0, 3).map((t, i) => ({
    title: 'Sample ' + (i + 1),
    content: 'Input:\n' + String(t.stdin || '').replace(/\s+$/, '') + '\n'
           + 'Output:\n' + String(t.expected || '').replace(/\s+$/, '')
  }));
}

/* meta (CSFB_EXAM_META, from an item's exam.json) is for the Finals' items
   given as the exam's own files: `ver` names a new variant when an item was
   replaced (its old drafts stay with the old one), `active` is the file you
   write, `lock: false` when that file is a stub of its own (cancel.c) rather
   than main.c, `reqs` the minimum requirements. */
function _csfbProgram(id, title, description, parentId, files, meta, guide) {
  meta = meta || {};
  const tests = (typeof CSFB_TESTS !== 'undefined' && CSFB_TESTS[id]) || [];
  const first = files[0] || { starterCode: '', code: '' };
  /* The Tasks tab (js/guided-tasks.js): the drills' steps come from their bodies (_csfbDrillTasks);
     the exam items' are the Progressive BOSS levels' (CSFB_EXAM_TASKS). tools/build-finalboss.js
     checks every one against the target and the starter. */
  const tasks = guide && guide.tasks && guide.tasks.length ? guide.tasks : null;
  if (tasks) description += '<br><br><strong>Tasks:</strong> the Tasks tab walks through it in '
    + tasks.length + ' step' + (tasks.length === 1 ? '' : 's') + ', checked in order.';
  return {
    id: 'starter-' + id,
    title: title,
    parentId: parentId,
    description: description,
    createdAt: 1700000000000,
    variants: [Object.assign({
      id: 'starter-' + id + '-v' + (meta.ver || 1),
      name: 'C',
      description: '',
      starterCode: first.starterCode,
      code: first.code,
      activeFileIndex: Math.min(meta.active || 0, Math.max(0, files.length - 1)),
      /* main.c's given code is locked, so your work goes in the empty
         functions; the header is read-only, as in the exam. */
      lockStarter: meta.lock !== false,
      files: files.map((f, i) => ({
        id: 'starter-' + id + '-f' + (i + 1),
        name: f.name, ext: f.ext,
        starterCode: f.starterCode, code: f.code,
        locked: f.starterCode === f.code
      })),
      samples: _csfbSamples(tests),
      tests: tests,
      minRequirements: (meta.reqs || ['loop', 'pointer']).map(t => ({ type: t }))
    }, tasks ? {
      tasks: tasks,
      taskSettings: Object.assign({ intro: '', runChecks: true, recheck: true, showAnswerAfter: 3 }, guide.settings || {}, {
        intro: (guide.settings && guide.settings.intro) || (title + '. ' + tasks.length + ' task' + (tasks.length === 1 ? '' : 's') + '.')
      })
    } : {})]
  };
}

/** The exam items' tasks, as the build wrote them (CSFB_EXAM_TASKS: { tasks, settings }). */
function _csfbExamGuide(id) {
  return (typeof CSFB_EXAM_TASKS !== 'undefined' && CSFB_EXAM_TASKS[id]) || null;
}

function codingStarterFinalBoss() {
  const nodes = [{ id: 'starter-folder-fb', type: 'folder', name: 'Final Boss', parentId: null,
                   scope: 'challenge', order: 1.5 }]
    .concat(CSFB_BP_FOLDERS.map((f, i) => ({ id: f.id, type: 'folder', name: f.name, parentId: f.parent,
                                              scope: 'challenge', order: i })));
  const exam = CSFB_EXAM.map(p => _csfbProgram(p.id, p.title, p.description, 'starter-folder-fb',
    (typeof CSFB_EXAM_FILES !== 'undefined' && CSFB_EXAM_FILES[p.id]) || [],
    (typeof CSFB_EXAM_META !== 'undefined' && CSFB_EXAM_META[p.id]) || null, _csfbExamGuide(p.id)));
  const drills = csfbBoilerplateSpecs().map(s => _csfbProgram(s.id, s.title, _csfbDescribe(s), s.folder,
    _csfbFiles(s), null, { tasks: _csfbDrillTasks(s) }));
  return { nodes: nodes, challenges: exam.concat(drills) };
}
