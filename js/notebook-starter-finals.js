/* ============================================================
   NOTEBOOK-STARTER-FINALS.JS — Prog 2 Finals written exam, 47 questions
   ------------------------------------------------------------
   Data only, read by notebook-starter.js (pack 'prog2-finals'). Written like
   the midterm's written part: "Given the code statements below", a C snippet,
   then what it prints or what is wrong with it. Mostly linked lists in the
   class's style (List* trav, trav = &(*trav)->next, SESE, unlink-print-free,
   the malloc check), the five Finals coding items (kickLaggers, addComment /
   deleteFlagged, enqueueStudent / purgeUnpaid, removeAt / cancel,
   findBudgetFlights), and a few midterm topics (arrays, pointers, strings,
   structs, memmove).

   Records, not notebook-import text: the import format trims every line and
   reads "a -> b" as a matching pair, and code needs both. Code blocks are
   fenced with ~~~ lines and inline code is «like this» (turned into
   backticks below, since a String.raw template cannot hold one); the attempt
   draws both (npRichText in notes-practice.js).

   Every "what is printed" answer was compiled and run with gcc, the
   coding-item ones against the exam's own files in tools/finalboss/.
   Check after any change: node tools/test-notebook-starter.js
   ============================================================ */

const NB_STARTER_FINALS = (function () {
  const TICK = String.fromCharCode(96);
  const md = (s) => String(s == null ? '' : s).replace(/[«»]/g, TICK).trim();
  const LL = 'typedef struct node { int data; struct node* next; } node, *List;';

  const Q = [
    /* ---------- Midterm topics, as a warm-up ---------- */
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
int arr[6] = {3, 0, 5, 1, 4, 2};
printf("%d", arr[arr[arr[1]]] * arr[5] + arr[arr[4]]);
~~~
What is the output of the print statement?`,
      choices: { A: '6', B: '10', C: '8', D: 'Error: Cannot do operations inside an array index.' },
      answer: 'A',
      explanation: String.raw`Work from the inside out. arr[1] is 0, arr[0] is 3, arr[3] is 1, so the first term is 1 * arr[5] = 1 * 2 = 2. arr[4] is 4, and arr[4] is 4 again. 2 + 4 = 6.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
int arr[5] = {10, 20, 30, 40, 50};
int* p = arr + 4;
p -= 2;
*p += *(p - 1);
p[1] = p[-2] + 5;
printf("%d %d", arr[2], arr[3]);
~~~
What is the output of the print statement?`,
      choices: { A: '30 15', B: '50 15', C: '50 45', D: 'Error: A pointer cannot use a negative index.' },
      answer: 'B',
      explanation: String.raw`After «p -= 2», p points to arr[2] (30). «*(p - 1)» is arr[1] (20), so arr[2] becomes 50. «p[1]» is arr[3] and «p[-2]» is arr[0] (10), so arr[3] becomes 15. A negative index on a pointer is fine as long as it stays inside the array.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
char s[] = "LINKED";
s[3] = '\0';
printf("%s %d %d", s, (int)strlen(s), (int)sizeof(s));
~~~
What is the output of the print statement?`,
      choices: { A: 'LIN 3 7', B: 'LINK 4 7', C: 'LIN 3 6', D: 'LINKED 6 7' },
      answer: 'A',
      explanation: String.raw`"LINKED" is 6 characters plus the '\0', so s is 7 bytes, and sizeof stays 7. s[3] was 'K'; it is now '\0', so %s and strlen stop there: "LIN", length 3.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
typedef struct {
    char name[10];
    int score;
} Player;

Player team[3] = {{"Ana", 12}, {"Ben", 30}, {"Cai", 18}};
Player* p = team;
p++;
p->score += team[2].score;
(p + 1)->score = p->score - (*team).score;
printf("%d %d", team[1].score, team[2].score);
~~~
What is the output of the print statement?`,
      choices: { A: '48 36', B: '30 18', C: '48 6', D: '42 30' },
      answer: 'A',
      explanation: String.raw`After «p++», p points to team[1]. Its score becomes 30 + 18 = 48. «p + 1» is team[2], and «(*team).score» is team[0].score (12), so team[2].score becomes 48 - 12 = 36.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
typedef struct { char name[10]; int score; } Player;

Player a = {"Ana", 10};
Player b = a;
Player* c = &a;
b.score = 20;
c->score = 30;
printf("%d %d", a.score, b.score);
~~~
What is the output of the print statement?`,
      choices: { A: '20 20', B: '30 20', C: '30 30', D: '10 20' },
      answer: 'B',
      explanation: String.raw`«b = a» copies the whole structure, so b is a separate record: changing b.score leaves a alone. c holds the ADDRESS of a, so «c->score = 30» changes a itself.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the array version of the ADT List and the code statements below:
~~~
typedef struct {
    int elems[10];
    int count;
} List;

List L = {{3, 6, 9}, 3};
int i = 1;
memmove(L.elems + i + 1, L.elems + i, sizeof(int) * (L.count - i));
L.elems[i] = 5;
L.count++;
for(i = 0; i < L.count; i++){
    printf("%d ", L.elems[i]);
}
~~~
What is the output of the print statements?`,
      choices: { A: '3 5 6 9', B: '3 5 9', C: '5 3 6 9', D: '3 5 6 6' },
      answer: 'A',
      explanation: String.raw`The memmove moves «L.count - i» = 2 ints (6 and 9) one place to the right, to indexes 2 and 3. Index 1 is now free, so 5 goes there and the count becomes 4.`
    },
    {
      type: 'mcq',
      question: String.raw`In the array version of the ADT List, elements are shifted with:
~~~
memmove(L->elems + i + 1, L->elems + i, sizeof(int) * (L->count - i));
~~~
Why is memmove used here and not memcpy?`,
      choices: {
        A: 'memcpy can only copy strings, not integers.',
        B: 'The source and destination overlap, and memmove is the one that is safe when they overlap.',
        C: 'memmove is faster, because it moves the bytes instead of copying them.',
        D: 'memcpy would also change L->count.'
      },
      answer: 'B',
      explanation: String.raw`Shifting by one place means the two ranges share all but one element. memcpy's result is undefined when its ranges overlap; memmove copies as if through a temporary buffer, so every element lands where it should. (Both work on any bytes, not just strings.)`
    },

    /* ---------- Linked lists ---------- */
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «4 -> 7 -> 10 -> 3 -> 6 -> NULL»:
~~~
${LL}

List trav;
int sum = 0;
for(trav = head; trav != NULL; trav = trav->next){
    if(trav->data % 2 == 0){
        sum += trav->data;
    }
}
printf("%d", sum);
~~~
What is the output of the print statement?`,
      choices: { A: '30', B: '20', C: '14', D: '10' },
      answer: 'B',
      explanation: String.raw`The loop visits every node, so the even values 4, 10 and 6 add up to 20. 14 is what you would get with «trav->next != NULL» as the condition: that stops ON the last node without checking it, so 6 is skipped.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «8 -> 3 -> 6 -> 3 -> NULL»:
~~~
int position(List L, int x){
    int pos = 0;
    List trav;
    for(trav = L; trav != NULL && trav->data != x; trav = trav->next){
        pos++;
    }
    return (trav != NULL) ? pos : -1;
}

printf("%d %d %d", position(head, 3), position(head, 8), position(head, 5));
~~~
What is the output of the print statement?`,
      choices: { A: '1 0 -1', B: '3 0 -1', C: '2 1 -1', D: '1 0 4' },
      answer: 'A',
      explanation: String.raw`The loop stops at the FIRST node holding x. 3 is first found at position 1 (counting from 0), and 8 is the first node, position 0. 5 is never found: trav runs off the end to NULL, so the ternary returns -1, not pos (which would be 4).`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
${LL}

void insertFirst(List* L, int x){
    List temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = x;
        temp->next = *L;
        *L = temp;
    }
}

List head = NULL, trav;
insertFirst(&head, 5);
insertFirst(&head, 8);
insertFirst(&head, 1);
for(trav = head; trav != NULL; trav = trav->next){
    printf("%d ", trav->data);
}
~~~
What is the output of the print statements?`,
      choices: { A: '5 8 1', B: '1 8 5', C: '1', D: '8 1 5' },
      answer: 'B',
      explanation: String.raw`Each new node goes in FRONT of the old first node («temp->next = *L; *L = temp;»), so the list ends up in reverse order of insertion: 1 -> 8 -> 5.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the function prototypes below:
~~~
void insertFirst(List* L, int x);
void insertLast(List* L, int x);
void deleteFirst(List* L);
void deleteElem(List* L, int x);
void deleteAll(List* L, int x);
~~~
Assume the functions above do the following:
• insertFirst – inserts x before the first node.
• insertLast – inserts x after the last node.
• deleteFirst – deletes the first node.
• deleteElem – deletes the FIRST node holding x, if there is one.
• deleteAll – deletes EVERY node holding x.
What does the list hold after the following code statements have been run?
~~~
List L = NULL;
insertLast(&L, 4);
insertFirst(&L, 7);
insertLast(&L, 4);
insertFirst(&L, 2);
deleteElem(&L, 4);
insertLast(&L, 9);
deleteFirst(&L);
insertFirst(&L, 4);
deleteAll(&L, 7);
insertLast(&L, 7);
~~~`,
      choices: { A: '{4, 4, 9, 7}', B: '{4, 9, 7}', C: '{4, 7, 4, 9, 7}', D: '{7, 4, 4, 9}' },
      answer: 'A',
      explanation: String.raw`{4} → {7, 4} → {7, 4, 4} → {2, 7, 4, 4} → deleteElem removes only the first 4: {2, 7, 4} → {2, 7, 4, 9} → {7, 4, 9} → {4, 7, 4, 9} → deleteAll 7: {4, 4, 9} → {4, 4, 9, 7}.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
typedef struct node {
    int score;
    char name[10];
    struct node* next;
} node, *List;

void insertSorted(List* L, int score, char name[]){
    List temp;
    List* trav;
    for(trav = L; *trav != NULL && (*trav)->score < score; trav = &(*trav)->next){}
    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->score = score;
        strcpy(temp->name, name);
        temp->next = *trav;
        *trav = temp;
    }
}
~~~
head holds «(70, "Ana") -> (85, "Ben") -> (90, "Cai") -> NULL». After «insertSorted(&head, 85, "Dex");» the names are printed from first to last. What is printed?`,
      choices: { A: 'Ana Ben Dex Cai', B: 'Ana Dex Ben Cai', C: 'Dex Ana Ben Cai', D: 'Ana Ben Cai Dex' },
      answer: 'B',
      explanation: String.raw`The loop walks past every node whose score is LESS than 85 and stops on the first one that is not: Ben's node (85). The new node is linked in at that spot, so Dex comes before Ben. With «<=» the loop would also walk past Ben, and Dex would land after him (Ana Ben Dex Cai).`
    },
    {
      type: 'mcq',
      question: String.raw`trav is a «List*». After the loop below ends, what does trav hold?
~~~
for(trav = L; *trav != NULL; trav = &(*trav)->next){}
~~~`,
      choices: {
        A: 'NULL',
        B: 'The address of the last node',
        C: 'The address of the pointer that holds the NULL at the end of the list: the last node\'s next field, or the head pointer itself when the list is empty',
        D: 'The address of the first node'
      },
      answer: 'C',
      explanation: String.raw`trav never holds NULL: it holds the address of a LINK. The loop stops when the link it points to («*trav») is NULL, which is the last node's next field (or head, for an empty list). That is exactly where insertLast links the new node: «temp->next = *trav; *trav = temp;».`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «7 -> 7 -> 3 -> 5 -> NULL»:
~~~
void deleteAll(List* L, int x){
    List temp;
    List* trav;
    for(trav = L; *trav != NULL; trav = &(*trav)->next){
        if((*trav)->data == x){
            temp = *trav;
            *trav = temp->next;
            free(temp);
        }
    }
}
~~~
After «deleteAll(&head, 7);» the list is printed from first to last. What is printed?`,
      choices: { A: '3 5', B: '7 3 5', C: '7 7 3 5', D: 'Nothing; the program crashes.' },
      answer: 'B',
      explanation: String.raw`After the first 7 is deleted, «*trav» already holds the second 7, but the step in the for header still runs and moves trav past it, so the second 7 is never checked. The class version has NO step in the header: «trav = &(*trav)->next;» runs only in the else, past a node it keeps.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, from a version of kickLaggers:
~~~
if((*trav)->player.ping > maxPing){
    temp = *trav;
    *trav = temp->nextPlayer;
    free(temp);
    printf("Kicked: %s (Ping: %d)\n", temp->player.username, temp->player.ping);
}
~~~
Which of the following best describes what happens?`,
      choices: {
        A: 'It works the same as printing before free, because temp still holds the address.',
        B: 'The printf reads a node that was already freed, which is undefined behavior: it may print garbage or crash.',
        C: 'free(temp) also deletes the next player, so the list is cut.',
        D: 'Error: printf cannot be called after free.'
      },
      answer: 'B',
      explanation: String.raw`free gives the node's memory back, but temp still holds the old address (a dangling pointer). Reading through it is undefined behavior. The class order is unlink, print, THEN free.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
${LL}

List head = malloc(sizeof(node));
head->data = 1;
head->next = malloc(sizeof(node));
head->next->data = 2;
head->next->next = NULL;

free(head);
head = NULL;
~~~
Which of the following best describes what happens?`,
      choices: {
        A: 'Both nodes are freed, since free follows the next pointers.',
        B: 'The second node can no longer be freed, because the only pointer to it was inside the freed first node.',
        C: 'Only the second node is freed.',
        D: 'Error: head cannot be set to NULL after free.'
      },
      answer: 'B',
      explanation: String.raw`free releases one block only; it does not follow next. The second node's address lived in the first node, which is gone, so nothing can reach the second node anymore: a memory leak. freeList frees node by node, holding each in temp.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «1 -> 2 -> 3 -> NULL»:
~~~
void deleteFirst(List* L){
    List temp;
    if(*L != NULL){
        *L = (*L)->next;
        temp = *L;
        free(temp);
    }
}
~~~
Which of the following best describes what happens after «deleteFirst(&head);»?`,
      choices: {
        A: 'Node 1 is deleted correctly.',
        B: 'Node 2 is freed while head still points to it, and node 1 is never freed.',
        C: 'Nodes 1 and 2 are both freed.',
        D: 'Nothing changes, because temp is a copy.'
      },
      answer: 'B',
      explanation: String.raw`head moves first, so temp gets the SECOND node and frees it, leaving head pointing at freed memory, and the first node is lost (leaked). Hold first, then unlink, then free: «temp = *L; *L = temp->next; free(temp);».`
    },
    {
      type: 'mcq',
      question: String.raw`insertFirst is written as «void insertFirst(List* L, int x)». Why does it take «List* L» and not «List L»?`,
      choices: {
        A: 'Because malloc can only be called through a double pointer.',
        B: 'So it can change the caller\'s head pointer; with List L it would only change its own copy, and the new node would be lost.',
        C: 'Because a List cannot be passed to a function by value.',
        D: 'So the function can return the new node.'
      },
      answer: 'B',
      explanation: String.raw`C passes arguments by value. To change the caller's head, the function needs head's ADDRESS («&head»), which is a «List*». Then «*L = temp;» changes head itself.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «5 -> 6 -> NULL»:
~~~
void addFront(List L, int x){
    List temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = x;
        temp->next = L;
        L = temp;
    }
}
~~~
After «addFront(head, 9);» the list is printed from head. What is printed?`,
      choices: { A: '9 5 6', B: '5 6', C: '9', D: '5 6 9' },
      answer: 'B',
      explanation: String.raw`L is a COPY of head. «L = temp;» changes only the copy, so head still starts at 5. The new node points at 5, but nothing points at it: it is never part of head's list, and its memory is leaked.`
    },
    {
      type: 'checkbox',
      question: String.raw`Given the code statements below:
~~~
List head = NULL;
~~~
Assuming the functions «void insertLast(List* L, int x);» and «int member(List L, int x);» exist, which of the following function calls can be considered logically valid? (Choose two.)

Note: By logically valid, the function call MUST make sense. A function call can be syntactically valid (it compiles) but not logically valid.`,
      choices: {
        A: '«insertLast(head, 5);»',
        B: '«insertLast(&head, 5);»',
        C: '«head = insertLast(&head, 5);»',
        D: '«member(head, 5);»',
        E: '«member(&head, 5);»'
      },
      answer: ['B', 'D'],
      explanation: String.raw`insertLast changes the list, so it needs head's address: «&head». member only reads, so it takes the list itself: «head». «insertLast(head, 5)» and «member(&head, 5)» pass the wrong level of pointer, and «head = insertLast(&head, 5)» stores the result of a void function, which does not even compile.`
    },
    {
      type: 'mcq',
      question: String.raw`deleteLast needs trav (a «List*») to stop on the link that leads to the LAST node, so it can free that node and set the link to NULL. Which loop does that? Assume the list is not empty.`,
      choices: {
        A: '«for(trav = L; *trav != NULL; trav = &(*trav)->next){}»',
        B: '«for(trav = L; (*trav)->next != NULL; trav = &(*trav)->next){}»',
        C: '«for(trav = L; trav != NULL; trav = &(*trav)->next){}»',
        D: '«for(trav = L; *trav->next != NULL; trav = &(*trav)->next){}»'
      },
      answer: 'B',
      explanation: String.raw`«(*trav)->next != NULL» asks about the node ahead and stops while its next is NULL, so trav is left on the link to the last node. «*trav != NULL» walks one link too far, to the NULL at the end (nothing left to free; that is insertLast's stop). «trav != NULL» never stops on its own: trav is an address, never NULL, so it runs off the end. «*trav->next» does not compile: «->» binds tighter than «*».`
    },
    {
      type: 'mcq',
      question: String.raw`trav is a «List*». Why is «*trav->next» wrong, when «(*trav)->next» is right?`,
      choices: {
        A: '-> binds tighter than *, so it means *(trav->next), but trav points to a pointer, not to a node.',
        B: 'The * must come after the arrow: trav->*next.',
        C: 'It is not wrong; it is the same as (*trav)->next.',
        D: 'A next field cannot be read through a pointer.'
      },
      answer: 'A',
      explanation: String.raw`Without the parentheses C reads «*(trav->next)»: it tries to use -> on trav itself. trav holds the address of a link, not of a node, so the compiler rejects it. «(*trav)» first gets the link (a node pointer), and «->next» then works.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, on a 64-bit system:
~~~
${LL}

List temp = malloc(sizeof(List));
if(temp != NULL){
    temp->data = 10;
    temp->next = NULL;
}
~~~
Which of the following best describes the problem?`,
      choices: {
        A: 'There is no problem; List and node are the same size.',
        B: 'sizeof(List) is the size of a POINTER, so the block is too small for a node, and writing temp->next goes past its end.',
        C: 'malloc cannot be given a typedef name.',
        D: 'temp must be declared as List* to hold the result of malloc.'
      },
      answer: 'B',
      explanation: String.raw`List is «node*», so «sizeof(List)» is 8 bytes on a 64-bit system, while a node (data, padding and next) is 16. The node needs «sizeof(node)». Writing past a block is undefined behavior.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
List makeNode(int x){
    node n;
    n.data = x;
    n.next = NULL;
    return &n;
}
~~~
Which of the following best describes the problem with this function?`,
      choices: {
        A: 'It returns the address of a local variable; n stops existing when the function returns, so the caller gets a dangling pointer.',
        B: 'A structure cannot be declared inside a function.',
        C: 'It should return n instead of &n, and then the result can be used as a List.',
        D: 'There is no problem; the node lives until the program ends.'
      },
      answer: 'A',
      explanation: String.raw`n lives on the function's stack and is gone once the function returns. A node that must outlive the function has to come from malloc: «List temp = malloc(sizeof(node));».`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, meant to count the nodes into the caller's variable:
~~~
void countNodes(List L, int* n){
    List trav;
    *n = 0;
    for(trav = L; trav != NULL; trav = trav->next){
        *n++;
    }
}
~~~
The count line should be «(*n)++;». Written as «*n++;», which of the following best describes what happens?`,
      choices: {
        A: 'The same thing: both add 1 to the caller\'s count.',
        B: 'The pointer n itself moves to the next int each time, so the caller\'s count stays 0.',
        C: 'It does not compile.',
        D: 'The count is doubled.'
      },
      answer: 'B',
      explanation: String.raw`Postfix ++ binds tighter than *, so «*n++» means «*(n++)»: read the value (and throw it away), then move the POINTER. The caller's variable was set to 0 and is never touched again. It compiles, with only a warning.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «3 -> 1 -> 4 -> NULL»:
~~~
void freeList(List* L){
    List temp;
    while(*L != NULL){
        temp = *L;
        *L = temp->next;
        free(temp);
    }
}
~~~
After «freeList(&head);», what does head hold?`,
      choices: {
        A: 'NULL',
        B: 'The address of the freed first node',
        C: 'The address of the freed last node',
        D: 'The same address as before, because only the nodes were freed'
      },
      answer: 'A',
      explanation: String.raw`Each pass moves «*L» (head itself, through its address) to the next node before freeing the old one. After the last node, head is NULL. Passing «&head» is what lets the caller see that.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
void deleteLast(List* L){
    List* trav;
    for(trav = L; (*trav)->next != NULL; trav = &(*trav)->next){}
    free(*trav);
    *trav = NULL;
}
~~~
What happens when it is called on an empty list (head is NULL)?`,
      choices: {
        A: 'Nothing; the loop does not run.',
        B: '(*trav)->next reads through NULL in the very first check, so the program crashes.',
        C: 'head is freed and set to NULL.',
        D: 'It deletes the first node instead.'
      },
      answer: 'B',
      explanation: String.raw`«*trav» starts as head, which is NULL, and asking for its next dereferences NULL. That is why the class version wraps it all in «if(*L != NULL){ ... }».`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
void insertLast(List* L, int x){
    List trav;
    List temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = x;
        temp->next = NULL;
        for(trav = *L; trav->next != NULL; trav = trav->next){}
        trav->next = temp;
    }
}
~~~
Which of the following best describes this function?`,
      choices: {
        A: 'It works for every list.',
        B: 'It works when the list has nodes, but crashes on an empty list, because trav starts as NULL.',
        C: 'It inserts at the front instead of the end.',
        D: 'It never ends, because trav->next is never NULL.'
      },
      answer: 'B',
      explanation: String.raw`A plain node trav can only reach a NODE's next field, never head itself, so an empty list needs a special case. The class version walks with «List* trav» («trav = &(*trav)->next»): for an empty list «*trav» is head, and «*trav = temp;» sets it.`
    },
    {
      type: 'mcq',
      question: String.raw`Using the class's insertFirst and deleteFirst, given the code statements below:
~~~
List S = NULL;
insertFirst(&S, 1);
insertFirst(&S, 2);
insertFirst(&S, 3);
deleteFirst(&S);
insertFirst(&S, 4);
deleteFirst(&S);
insertFirst(&S, 5);
~~~
What does the list hold, from first to last?`,
      choices: { A: '5 2 1', B: '1 2 5', C: '5 4 3', D: '5 4 2 1' },
      answer: 'A',
      explanation: String.raw`{1} → {2, 1} → {3, 2, 1} → {2, 1} → {4, 2, 1} → {2, 1} → {5, 2, 1}. insertFirst and deleteFirst work at the same end, so the last value in is the first one out: the list behaves like a stack (LIFO).`
    },
    {
      type: 'mcq',
      question: String.raw`Compared with the array version of the list (an «elems[MAX]» array and a count), which of the following is an advantage of the linked list?`,
      choices: {
        A: 'Any element can be reached directly by its index, like L.elems[3].',
        B: 'It has no fixed MAX, and inserting or deleting at the front does not shift the other elements.',
        C: 'It uses less memory per element, since it stores no extra pointer.',
        D: 'It never needs malloc or free.'
      },
      answer: 'B',
      explanation: String.raw`A linked list grows one malloc'd node at a time, and a front insert or delete only relinks pointers. The array version wins on direct indexing and on memory per element (no next pointer), but it has a fixed MAX and shifts with memmove.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the declarations below (from the Gaming Server Cleanup item):
~~~
typedef struct {
    char playerID[11];
    char username[33];
    int ping;
} PlayerDetails;

typedef struct playerNode {
    PlayerDetails player;
    struct playerNode* nextPlayer;
} playerNode, *PlayerList;
~~~
Which declaration means the same as «PlayerList* server»?`,
      choices: { A: '«playerNode server»', B: '«playerNode* server»', C: '«struct playerNode** server»', D: '«PlayerList server»' },
      answer: 'C',
      explanation: String.raw`PlayerList is «struct playerNode*» (a node pointer), so «PlayerList*» is a pointer to a node pointer: «struct playerNode**». That is the address of a link, which is what kickLaggers needs to change the lobby's head.`
    },
    {
      type: 'mcq',
      question: String.raw`Using the same declarations:
~~~
typedef struct playerNode {
    PlayerDetails player;
    struct playerNode* nextPlayer;
} playerNode, *PlayerList;

PlayerList* trav;
~~~
Which expression reads the ping of the node that «*trav» leads to?`,
      choices: { A: '«*trav->player.ping»', B: '«(*trav)->player->ping»', C: '«(*trav)->player.ping»', D: '«(*trav).player.ping»' },
      answer: 'C',
      explanation: String.raw`«*trav» is a node pointer, so «->» reaches the node's player. player is a structure, not a pointer, so «.ping». «*trav->player.ping» applies -> to trav itself, «(*trav)->player->ping» uses -> on a structure, and «(*trav).player.ping» uses . on a pointer.`
    },
    {
      type: 'matching',
      question: String.raw`trav is a «List*» walking a list, as in deleteAll. Match each expression to what it is.`,
      pairs: [
        { left: 'trav', right: 'The address of a link: of head, or of some node\'s next field' },
        { left: '*trav', right: 'The link itself: a pointer to the current node, or NULL at the end' },
        { left: '(*trav)->data', right: 'The value stored in the current node' },
        { left: '&(*trav)->next', right: 'The address of the current node\'s next field, where trav steps to' }
      ],
      explanation: String.raw`trav holds an ADDRESS of a link, «*trav» is the link (a node pointer), «(*trav)->» reaches into the node, and «&(*trav)->next» is the next link's address, which is why the step is «trav = &(*trav)->next».`
    },
    {
      type: 'truefalse',
      question: String.raw`A function that takes «List L» (not «List* L») can still change the data stored in the caller's nodes, for example with «L->data = 0;».`,
      answer: 'True',
      explanation: String.raw`L is a copy of the head POINTER, but it points to the very same nodes, so changes to node data are seen by the caller. What the copy cannot change is the caller's head itself (no insert or delete at the front).`
    },
    {
      type: 'truefalse',
      question: String.raw`After «free(temp);», temp is automatically set to NULL.`,
      answer: 'False',
      explanation: String.raw`free gives the memory back but leaves temp holding the old address (a dangling pointer). That is why the class code unlinks and prints BEFORE free, and never reads temp after it.`
    },
    {
      type: 'mcq',
      question: String.raw`Which version of member follows the class's SESE rule (single entry, single exit: no break, and one return as the last line)?`,
      choices: {
        A: '«for(trav = L; trav != NULL; trav = trav->next){ if(trav->data == x){ return 1; } } return 0;»',
        B: '«for(trav = L; trav != NULL && trav->data != x; trav = trav->next){} return (trav != NULL) ? 1 : 0;»',
        C: '«for(trav = L; trav != NULL; trav = trav->next){ if(trav->data == x){ break; } } return (trav != NULL) ? 1 : 0;»',
        D: '«while(1){ if(trav == NULL){ return 0; } if(trav->data == x){ return 1; } trav = trav->next; }»'
      },
      answer: 'B',
      explanation: String.raw`The search condition goes in the loop header and the body stays empty, so the loop has one way out, and the one return at the end reads where trav stopped. The other versions return from inside the loop or use break.`
    },

    /* ---------- The Finals coding items ---------- */
    {
      type: 'mcq',
      question: String.raw`The lobby holds these players, in join order (username, ping): Ana 40, Ben 120, Cai 130, Dex 100, Eve 60. Given kickLaggers below:
~~~
void kickLaggers(PlayerList* server, int maxPing) {
    PlayerList temp;
    PlayerList* trav;

    for(trav = server; *trav != NULL;){
        if((*trav)->player.ping > maxPing){
            temp = *trav;
            *trav = temp->nextPlayer;
            printf("Kicked: %s (Ping: %d)\n", temp->player.username, temp->player.ping);
            free(temp);
        }else{
            trav = &(*trav)->nextPlayer;
        }
    }
}
~~~
Which players are left after «kickLaggers(&lobby, 100);», in order?`,
      choices: { A: 'Ana Dex Eve', B: 'Ana Cai Dex Eve', C: 'Ana Eve', D: 'Ana Cai Eve' },
      answer: 'A',
      explanation: String.raw`Only a ping GREATER than 100 is kicked: Ben and Cai. Dex's 100 is not greater, so he stays. Ana Cai Dex Eve is what you get if trav also steps after a delete (it skips Cai, who slid into Ben's place). Ana Eve is what «>=» gives.`
    },
    {
      type: 'mcq',
      question: String.raw`A post has commentCount 5 and these comments, in order (username, isOffensive): ana 0, ben 1, cai 1, dex 0, eve 1. Given the code statements below, where trav is a CommentList:
~~~
void deleteFlagged(Post* p) {
    CommentList temp;
    CommentList* trav;

    for(trav = &p->comments; *trav != NULL;){
        if((*trav)->comment.isOffensive == 1){
            temp = *trav;
            *trav = temp->next;
            printf("Deleted flagged comment by: %s\n", temp->comment.username);
            free(temp);
            p->commentCount--;
        }else{
            trav = &(*trav)->next;
        }
    }
}

deleteFlagged(&post);
printf("%d:", post.commentCount);
for(trav = post.comments; trav != NULL; trav = trav->next){
    printf(" %s", trav->comment.username);
}
~~~
What do the last print statements show?`,
      choices: { A: '2: ana dex', B: '5: ana dex', C: '3: ana cai dex', D: '2: ben cai' },
      answer: 'A',
      explanation: String.raw`ben, cai and eve are flagged, and all three are deleted (trav does not move after a delete, so cai is checked after ben is gone). Each real free is followed by «p->commentCount--», so 5 - 3 = 2. «5: ana dex» forgets to lower the count; «3: ana cai dex» is what skipping cai would leave.`
    },
    {
      type: 'mcq',
      question: String.raw`In addComment, why is «p->commentCount++;» written inside «if(temp != NULL){»?
~~~
temp = malloc(sizeof(commentNode));
if(temp != NULL){
    temp->comment = newComment;
    temp->next = *trav;
    *trav = temp;
    p->commentCount++;
    printf("Success: Comment added by %s.\n", newComment.username);
}
~~~`,
      choices: {
        A: 'If malloc fails, no comment is added, so the count must not go up.',
        B: 'commentCount can only be changed right before a printf.',
        C: 'commentCount is a pointer, so it must be checked for NULL first.',
        D: 'It does not matter; outside the if gives the same result in every case.'
      },
      answer: 'A',
      explanation: String.raw`The count has to match the comments actually in the list. It goes up only when a node was really linked in, just as deleteFlagged lowers it only after a real free.`
    },
    {
      type: 'mcq',
      question: String.raw`The waitlist is sorted by studID and holds «S100 -> S205 -> S310». Given enqueueStudent below, it is called three times, with the IDs S150, S205 and S400, in that order:
~~~
void enqueueStudent(Waitlist* wl, Student newStud) {
    Waitlist temp;
    Waitlist* trav;

    for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}

    if(*trav != NULL){
        printf("Error: Student %s is already on the waitlist.\n", newStud.studID);
    }else{
        for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}
        temp = malloc(sizeof(waitlistNode));
        if(temp != NULL){
            temp->data = newStud;
            temp->next = *trav;
            *trav = temp;
            printf("Success: %s added to waitlist.\n", newStud.name);
        }
    }
}
~~~
Which of the following describes the result?`,
      choices: {
        A: 'S100 S150 S205 S310 S400, and one error is printed (for S205)',
        B: 'S100 S150 S205 S205 S310 S400, and no error is printed',
        C: 'S100 S205 S310 S150 S400, and one error is printed (for S205)',
        D: 'S100 S150 S205 S310 S400, and no error is printed'
      },
      answer: 'A',
      explanation: String.raw`The first loop searches for the same ID («!= 0»): S205 is found, so «*trav != NULL» and only the error prints. For S150 and S400 the search reaches the end, and the second loop («<= 0») stops at the first larger ID: S150 goes before S205, and S400 goes at the end.`
    },
    {
      type: 'mcq',
      question: String.raw`addFlight puts each new flight at the FRONT of the network. The flights are added in this order (source -> destination, cost): 0->1 300, 0->1 150, 1->2 100, 0->1 500, 0->1 250. findBudgetFlights (the class version) walks the network in order and keeps every flight from sourceHub to destHub whose cost is at most maxBudget. Given the code statements below:
~~~
FlightSearchResult r = findBudgetFlights(&network, 3, 0, 1, 300);
printf("%d:", r.count);
for(i = 0; i < r.count; i++){
    printf(" %d", r.flights[i]->flightCostUsd);
}
~~~
What is printed?`,
      choices: { A: '3: 300 150 250', B: '3: 250 150 300', C: '2: 250 150', D: '4: 250 500 150 300' },
      answer: 'B',
      explanation: String.raw`Front insertion keeps the newest first: 250, 500, (1->2) 100, 150, 300. The walk keeps that order and picks the 0->1 flights with «flightCostUsd <= 300»: 250, 150, 300. «2: 250 150» is what «<» gives (it drops the 300 that equals the budget).`
    },
    {
      type: 'mcq',
      question: String.raw`In findBudgetFlights, the result array is allocated with:
~~~
result.flights = malloc(sizeof(FlightNode *) * result.count);
~~~
Why «FlightNode *» and not «FlightNode»?`,
      choices: {
        A: 'The array holds POINTERS to the matching nodes in the network, not copies of the nodes.',
        B: 'sizeof cannot be used on a structure type.',
        C: 'It is a mistake; it should be sizeof(FlightNode).',
        D: 'Because the network is passed as a FlightNode **.'
      },
      answer: 'A',
      explanation: String.raw`flights is a «FlightNode **»: an array whose elements are «FlightNode *». Each match is stored as «result.flights[i] = trav;», the address of the node already in the network, so each element needs the size of a pointer.`
    },
    {
      type: 'mcq',
      question: String.raw`After main is done with «FlightSearchResult r», which call gives back the memory findBudgetFlights allocated, without breaking the network?`,
      choices: {
        A: '«free(r.flights);»',
        B: '«for(i = 0; i < r.count; i++){ free(r.flights[i]); }»',
        C: '«freeNetwork(r.flights);»',
        D: '«free(&r);»'
      },
      answer: 'A',
      explanation: String.raw`findBudgetFlights made one malloc: the array of pointers. The nodes those pointers lead to belong to the network (freeNetwork frees them), so freeing them through «r.flights[i]» would leave holes in the network. r itself is a local variable, not malloc'd.`
    },
    {
      type: 'mcq',
      question: String.raw`The registered list holds A, B, C, D, E (length 5). Given the class's removeAt below:
~~~
bool removeAt(ArrayList *list, int index) {
    bool removed = false;

    if(index >= 0 && index < list->length){
        list->length--;
        memmove(list->items + index, list->items + index + 1,
                sizeof(Participant) * (list->length - index));
        removed = true;
    }
    return removed;
}
~~~
When «removeAt(&reg, 1);» runs, how many elements does the memmove move?`,
      choices: { A: '3', B: '4', C: '2', D: '5' },
      answer: 'A',
      explanation: String.raw`«list->length--» runs FIRST (5 becomes 4), so the count is 4 - 1 = 3: C, D and E each move one place left over B. That is why there is no «- 1» in the count.`
    },
    {
      type: 'mcq',
      question: String.raw`Registered (MAX 5) holds P1 P2 P3 P4 P5, and the waitlist holds W1 W2. Given the class's cancel below:
~~~
void cancel(ArrayList *regList, ArrayList *waitList, const char *name) {
    int i = findParticipant(regList, name);

    if(i != -1){
        removeAt(regList, i);
        printf("%s removed from registered list.\n", name);
        if(waitList->length > 0){
            appendItem(regList, waitList->items[0].name);
            printf("%s promoted from waitlist to registered.\n", waitList->items[0].name);
            removeAt(waitList, 0);
        }
    }else{
        i = findParticipant(waitList, name);
        if(i != -1){
            removeAt(waitList, i);
            printf("%s removed from waitlist.\n", name);
        }else{
            printf("Error: %s is not registered or waitlisted.\n", name);
        }
    }
}
~~~
What do the lists hold after «cancel(&reg, &wait, "P3");»?`,
      choices: {
        A: 'Registered: P1 P2 P4 P5 W1 · Waitlist: W2',
        B: 'Registered: P1 P2 W1 P4 P5 · Waitlist: W2',
        C: 'Registered: P1 P2 P4 P5 W2 · Waitlist: W1',
        D: 'Registered: P1 P2 P4 P5 · Waitlist: W1 W2'
      },
      answer: 'A',
      explanation: String.raw`removeAt shifts P4 and P5 left. appendItem puts the FIRST person waiting («items[0]», W1) at the END of registered, not in P3's old place. Then «removeAt(waitList, 0)» leaves W2 first on the waitlist.`
    },
    {
      type: 'mcq',
      question: String.raw`Suppose cancel's promotion lines were written in this order instead, with the waitlist holding W1 W2:
~~~
appendItem(regList, waitList->items[0].name);
removeAt(waitList, 0);
printf("%s promoted from waitlist to registered.\n", waitList->items[0].name);
~~~
What does the printf show?`,
      choices: {
        A: 'W1 promoted from waitlist to registered.',
        B: 'W2 promoted from waitlist to registered.',
        C: 'Nothing; the printf is skipped.',
        D: 'An empty name: promoted from waitlist to registered.'
      },
      answer: 'B',
      explanation: String.raw`removeAt has already shifted W2 into index 0, so «items[0]» is now W2, even though W1 is the one who was promoted. That is why the class version prints BEFORE «removeAt(waitList, 0);».`
    },
    {
      type: 'mcq',
      question: String.raw`Why does findParticipant compare names with «strcmp(list->items[i].name, name) != 0» and not with «list->items[i].name != name»?`,
      choices: {
        A: '!= on two strings compares their ADDRESSES, not their characters, so the same name stored in two places would never match.',
        B: '!= does not compile for strings.',
        C: 'strcmp is faster than !=.',
        D: 'strcmp also copies the name into the list.'
      },
      answer: 'A',
      explanation: String.raw`An array name (or a «char*») in an expression is an address, so != asks "are these two different places in memory?". It compiles, but it is nearly always true. strcmp compares character by character and returns 0 when the strings are equal.`
    },

    /* ---------- More code tracing (the departmental exam's Part 1 topics:
       pointers, dynamic arrays, structures, array lists, singly linked lists) ---------- */
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
int* arr = malloc(sizeof(int) * 3);
int i, n = 3;
for(i = 0; i < n; i++){
    arr[i] = (i + 1) * 4;
}
arr = realloc(arr, sizeof(int) * 5);
arr[3] = arr[0] + arr[2];
arr[4] = arr[3] - arr[1];
n = 5;
for(i = n - 1; i >= 0; i -= 2){
    printf("%d ", arr[i]);
}
~~~
What is the output of the print statements?`,
      choices: { A: '8 12 4', B: '4 12 8', C: '8 16 12 8 4', D: '16 12 4' },
      answer: 'A',
      explanation: String.raw`The first loop stores 4, 8, 12. realloc grows the block to 5 ints and keeps those three. arr[3] = 4 + 12 = 16 and arr[4] = 16 - 8 = 8, so arr is {4, 8, 12, 16, 8}. The last loop prints indexes 4, 2 and 0: 8 12 4.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the dynamic array below:
~~~
typedef struct {
    int* data;
    int size;
    int capacity;
} DynArray;

void push(DynArray* d, int x){
    if(d->size == d->capacity){
        d->capacity *= 2;
        d->data = realloc(d->data, sizeof(int) * d->capacity);
    }
    d->data[d->size] = x;
    d->size++;
}

DynArray d = {malloc(sizeof(int) * 2), 0, 2};
int i;
for(i = 1; i <= 5; i++){
    push(&d, i * i);
}
printf("%d %d %d", d.size, d.capacity, d.data[d.size - 1]);
~~~
What is the output of the print statement?`,
      choices: { A: '5 8 25', B: '5 5 25', C: '5 10 25', D: '5 8 16' },
      answer: 'A',
      explanation: String.raw`1 and 4 fit in capacity 2. Pushing 9 finds size == capacity, so capacity doubles to 4. 16 fits; pushing 25 doubles it again to 8. Five values were pushed, and the last is 5 * 5 = 25.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
int* a = calloc(4, sizeof(int));
a[1] = 5;
printf("%d %d", a[0], a[1] + a[3]);
~~~
What is the output of the print statement?`,
      choices: { A: '0 5', B: 'A garbage value, then 5 plus a garbage value', C: '5 5', D: 'Error: calloc needs a cast to int*.' },
      answer: 'A',
      explanation: String.raw`calloc(count, size) allocates count elements AND sets every byte to 0, so a[0] and a[3] are 0. malloc would leave them as garbage. In C, the void* that calloc returns needs no cast.`
    },
    {
      type: 'mcq',
      question: String.raw`A dynamic array is grown with:
~~~
arr = realloc(arr, sizeof(int) * newSize);
~~~
Which of the following best describes the risk in writing it this way?`,
      choices: {
        A: 'If realloc fails it returns NULL, arr is overwritten with NULL, and the original block can no longer be freed.',
        B: 'realloc always moves the data to a new address, so the old values are lost.',
        C: 'realloc can only make a block smaller, not bigger.',
        D: 'There is no risk; realloc frees the old block even when it fails.'
      },
      answer: 'A',
      explanation: String.raw`On failure realloc leaves the old block alone and returns NULL. Assigning straight to arr loses the only pointer to it. The safe form stores the result in a temporary first: «int* tmp = realloc(arr, ...); if(tmp != NULL){ arr = tmp; }». When it succeeds, the old values are kept (moved if needed).`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
int* makeSquares(int n){
    int* a = malloc(sizeof(int) * n);
    int i;
    if(a != NULL){
        for(i = 0; i < n; i++){
            a[i] = i * i;
        }
    }
    return a;
}

int* s = makeSquares(4);
printf("%d", s[1] + s[3]);
free(s);
~~~
What is the output of the print statement?`,
      choices: { A: '10', B: '13', C: '5', D: 'Error: A function cannot return an array.' },
      answer: 'A',
      explanation: String.raw`s is {0, 1, 4, 9}, so s[1] + s[3] = 1 + 9 = 10. Returning the address of a malloc'd block is fine: it lives until free, unlike a local array, which is gone when the function returns.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, on a 64-bit system (int is 4 bytes, a pointer is 8):
~~~
int arr[5] = {1, 2, 3, 4, 5};
int* d = malloc(sizeof(int) * 5);
printf("%d %d", (int)(sizeof(arr) / sizeof(arr[0])), (int)(sizeof(d) / sizeof(d[0])));
~~~
What is the output of the print statement?`,
      choices: { A: '5 5', B: '5 2', C: '5 1', D: '20 8' },
      answer: 'B',
      explanation: String.raw`sizeof of a real array is the whole array: 20 / 4 = 5. d is only a POINTER, so sizeof(d) is 8 whatever it points to, and 8 / 4 = 2. A dynamic array's length has to be kept in a variable of its own.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
int a = 5, b = 10;
int* p = &a;
int** pp = &p;
**pp += 3;
*pp = &b;
*p *= 2;
printf("%d %d", a, b);
~~~
What is the output of the print statement?`,
      choices: { A: '8 20', B: '16 10', C: '8 10', D: '5 20' },
      answer: 'A',
      explanation: String.raw`«**pp» goes through pp to p, then through p to a: a becomes 8. «*pp = &b» changes p itself, so p now points to b. «*p *= 2» then doubles b to 20.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
void mystery(int* x, int* y){
    *x = *x + *y;
    *y = *x - *y;
    *x = *x - *y;
}

int m = 3, k = 8;
mystery(&m, &k);
mystery(&k, &k);
printf("%d %d", m, k);
~~~
What is the output of the print statement?`,
      choices: { A: '8 3', B: '8 0', C: '3 8', D: '8 6' },
      answer: 'B',
      explanation: String.raw`The first call swaps m and k without a temp: m = 8, k = 3. In the second call x and y are BOTH k: *x = 3 + 3 = 6, then *y = 6 - 6 = 0 (that is k, so x sees 0 too), then *x = 0 - 0 = 0.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
char s[] = "LINKEDLIST";
char* p = s + strlen(s) - 1;
while(p > s && *p != 'K'){
    p--;
}
printf("%s %d", p, (int)(p - s));
~~~
What is the output of the print statement?`,
      choices: { A: 'KEDLIST 3', B: 'K 3', C: 'KEDLIST 4', D: 'LINK 3' },
      answer: 'A',
      explanation: String.raw`p starts on the last character and walks back until it lands on 'K', at index 3. %s prints from p up to the '\0': KEDLIST. Subtracting two pointers into the same array gives how many ELEMENTS apart they are: 3.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
typedef struct {
    int h, m;
} Time;

typedef struct {
    char code[8];
    Time start;
    int mins;
} Exam;

Exam e[2] = {{"CS101", {7, 30}, 90}, {"CS102", {9, 15}, 120}};
Exam* p = e;
p->start.m += p->mins % 60;
p->start.h += p->mins / 60 + p->start.m / 60;
p->start.m %= 60;
printf("%s %d:%02d", p->code, p->start.h, p->start.m);
~~~
What is the output of the print statement?`,
      choices: { A: 'CS101 9:00', B: 'CS101 8:60', C: 'CS101 8:00', D: 'CS102 11:15' },
      answer: 'A',
      explanation: String.raw`p points to e[0]. m = 30 + 90 % 60 = 60. h = 7 + 90 / 60 + 60 / 60 = 7 + 1 + 1 = 9 (integer division). Then m = 60 % 60 = 0, and %02d prints it as 00.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
typedef struct {
    char name[10];
    float price;
} Item;

void discount(Item it){ it.price *= 0.5f; }
void discountPtr(Item* it){ it->price -= 20; }

Item a = {"Pen", 100.0f};
discount(a);
discountPtr(&a);
discount(a);
printf("%.2f", a.price);
~~~
What is the output of the print statement?`,
      choices: { A: '80.00', B: '40.00', C: '30.00', D: '100.00' },
      answer: 'A',
      explanation: String.raw`discount gets a COPY of the structure, so its halving never reaches a. Only discountPtr, which gets a's address, changes it: 100 - 20 = 80.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
typedef struct {
    char name[10];
    int score;
} Player;

Player t[4] = {{"Ana", 70}, {"Ben", 95}, {"Cai", 95}, {"Dex", 88}};
Player* best = t;
int i;
for(i = 1; i < 4; i++){
    if(t[i].score >= best->score){
        best = &t[i];
    }
}
printf("%s %d", best->name, (int)(best - t));
~~~
What is the output of the print statement?`,
      choices: { A: 'Ben 1', B: 'Cai 2', C: 'Ben 2', D: 'Cai 3' },
      answer: 'B',
      explanation: String.raw`With «>=», a later score EQUAL to the best also takes over, so Cai (95, after Ben's 95) ends up as best. «best - t» counts elements from the start of the array: index 2. With «>» it would stay on Ben.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below:
~~~
typedef struct {
    char* name;
    int age;
} Person;

Person a, b;
a.name = malloc(10);
strcpy(a.name, "Ana");
a.age = 20;
b = a;
strcpy(b.name, "Bea");
b.age = 30;
printf("%s %d", a.name, a.age);
~~~
What is the output of the print statement?`,
      choices: { A: 'Ana 20', B: 'Bea 20', C: 'Bea 30', D: 'Ana 30' },
      answer: 'B',
      explanation: String.raw`«b = a» copies the members, but name is a POINTER, so both copies point to the same malloc'd characters. strcpy through b.name changes what a.name shows too. age is a plain int, so b.age = 30 leaves a.age at 20. (With «char name[10]» inside the struct, the copy would have its own characters.)`
    },
    {
      type: 'mcq',
      question: String.raw`Using the class's array list (Version 1, «MAX 10»), where insertSorted finds its place with «for(i = 0; i < L->count && L->elems[i] < data; i++){}», deleteElem removes the FIRST element equal to data, and search returns its index or -1. Given the code statements below:
~~~
List L;
initList(&L);
insertSorted(&L, 8);
insertSorted(&L, 2);
insertSorted(&L, 8);
insertSorted(&L, 5);
insertFirst(&L, 9);
insertLast(&L, 1);
deleteElem(&L, 8);
~~~
What do the list and «search(L, 8)» give?`,
      choices: { A: '9 2 5 8 1, and search gives 3', B: '9 2 5 1, and search gives -1', C: '1 2 5 8 9, and search gives 3', D: '9 2 5 8 1, and search gives 4' },
      answer: 'A',
      explanation: String.raw`{8} → {2, 8} → {2, 8, 8} → {2, 5, 8, 8}. insertFirst and insertLast do not keep the order: {9, 2, 5, 8, 8, 1}. deleteElem removes only the first 8 (index 3) and memmoves the rest left: {9, 2, 5, 8, 1}. The remaining 8 is at index 3.`
    },
    {
      type: 'mcq',
      question: String.raw`Using the class's array list with «#define MAX 4», where every insert is wrapped in «if(L->count < MAX){ ... }». Given the code statements below:
~~~
List L;
int i;
initList(&L);
for(i = 1; i <= 5; i++){
    insertLast(&L, i * 10);
}
insertFirst(&L, 5);
deleteFirst(&L);
insertSorted(&L, 25);
~~~
What does the list hold?`,
      choices: { A: '20 25 30 40', B: '5 20 25 30 40', C: '10 20 25 30 40', D: '20 25 30 40 50' },
      answer: 'A',
      explanation: String.raw`Only 10, 20, 30, 40 fit; inserting 50 finds count == MAX and does nothing. insertFirst(5) is refused the same way. deleteFirst leaves {20, 30, 40}, which has room again, so 25 goes in sorted: {20, 25, 30, 40}.`
    },
    {
      type: 'mcq',
      question: String.raw`In the class's array list, Version 2 makes the list a pointer: «typedef struct { int elems[MAX]; int count; } List, *ListV2;». Why does «initListV2» take «ListV2* L», while «insertLastV2» takes just «ListV2 L»?`,
      choices: {
        A: 'initListV2 must change the caller\'s pointer itself (to the block it mallocs); the other functions only change the structure the pointer already points to.',
        B: 'insertLastV2 does not change the list, so it can take a copy.',
        C: 'A ListV2* is needed for every function that calls malloc or memmove.',
        D: 'There is no reason; both could take ListV2*, or both ListV2, with the same result.'
      },
      answer: 'A',
      explanation: String.raw`«*L = malloc(sizeof(List));» has to store the new block's address in the CALLER's variable, so it needs that variable's address. Once the pointer is set, insertLastV2 gets a copy of it, and the copy still leads to the same structure, so «L->count++» reaches the caller's list. freeListV2 takes «ListV2*» for the same reason as init: it sets the caller's pointer to NULL.`
    },
    {
      type: 'mcq',
      question: String.raw`Using the class's array list, Version 2 («ListV2» is a pointer to the structure). Given the code statements below:
~~~
ListV2 L;
initListV2(&L);
insertLastV2(L, 3);
insertLastV2(L, 6);
ListV2 M = L;
insertFirstV2(M, 1);
printf("%d %d", L->count, L->elems[0]);
~~~
What is the output of the print statement?`,
      choices: { A: '2 3', B: '3 1', C: '3 3', D: '2 1' },
      answer: 'B',
      explanation: String.raw`«M = L» copies the POINTER, not the list, so M and L lead to the same structure. insertFirstV2 through M changes that one list: {1, 3, 6}, count 3, as seen through L too.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, starting from an empty list:
~~~
void insertSortedDesc(List* L, int x){
    List temp;
    List* trav;
    for(trav = L; *trav != NULL && (*trav)->data > x; trav = &(*trav)->next){}
    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = x;
        temp->next = *trav;
        *trav = temp;
    }
}

List head = NULL;
insertSortedDesc(&head, 5);
insertSortedDesc(&head, 9);
insertSortedDesc(&head, 1);
insertSortedDesc(&head, 9);
insertSortedDesc(&head, 4);
~~~
What does the list hold, from first to last?`,
      choices: { A: '1 4 5 9 9', B: '9 9 5 4 1', C: '9 5 4 1', D: '5 9 1 9 4' },
      answer: 'B',
      explanation: String.raw`The loop walks past every node GREATER than x, so the list stays in descending order: {5} → {9, 5} → {9, 5, 1} → {9, 9, 5, 1} → {9, 9, 5, 4, 1}. Nothing stops a duplicate: the second 9 is inserted too.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «1 -> 2 -> 3 -> 4 -> NULL»:
~~~
void reverse(List* L){
    List prev = NULL, curr = *L, nxt;
    while(curr != NULL){
        nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    *L = prev;
}

reverse(&head);
printf("%d %d", head->data, head->next->next->data);
~~~
What is the output of the print statement?`,
      choices: { A: '4 3', B: '4 2', C: '1 3', D: '4 1' },
      answer: 'B',
      explanation: String.raw`Each pass turns one node's next around to point back at prev, so the list becomes 4 -> 3 -> 2 -> 1 -> NULL, and «*L = prev» makes head the old last node. head is 4, and two steps on is 2.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «6 -> 4 -> 9 -> 12 -> 5 -> 3 -> NULL»:
~~~
void deleteMultiples(List* L, int k){
    List temp;
    List* trav;
    if(k != 0){
        for(trav = L; *trav != NULL;){
            if((*trav)->data % k == 0){
                temp = *trav;
                *trav = temp->next;
                free(temp);
            }else{
                trav = &(*trav)->next;
            }
        }
    }
}

deleteMultiples(&head, 3);
~~~
What does the list hold, from first to last?`,
      choices: { A: '4 5', B: '4 9 5', C: '6 4 5 3', D: '4 12 5' },
      answer: 'A',
      explanation: String.raw`6, 9, 12 and 3 are multiples of 3, and all are deleted: trav stays put after each delete, so 12, which slides in right after 9 is deleted, is still checked. The «k != 0» guard is there because % 0 would crash; it wraps the work instead of returning early (SESE).`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «10 -> 20 -> 30 -> NULL»:
~~~
void insertAt(List* L, int pos, int x){
    List temp;
    List* trav;
    int i;
    for(trav = L, i = 0; *trav != NULL && i < pos; trav = &(*trav)->next, i++){}
    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = x;
        temp->next = *trav;
        *trav = temp;
    }
}

insertAt(&head, 1, 15);
insertAt(&head, 9, 40);
insertAt(&head, 0, 5);
~~~
What does the list hold, from first to last?`,
      choices: { A: '5 10 15 20 30 40', B: '10 5 15 20 30 40', C: '5 10 15 20 30', D: '5 15 10 20 30 40' },
      answer: 'A',
      explanation: String.raw`Position 1 is after one node: 10 15 20 30. Position 9 is past the end: the loop stops at the NULL first, so 40 is linked in last. Position 0 leaves trav on head, so 5 becomes the first node.`
    },
    {
      type: 'mcq',
      question: String.raw`Given the code statements below, where head holds the list «1 -> 2 -> 3 -> 4 -> NULL»:
~~~
List a = head, b = head->next;
a->next = b->next;
b->next = a;
head = b;
~~~
What does the list hold, from first to last?`,
      choices: { A: '2 1 3 4', B: '1 2 3 4', C: '2 1', D: '2 3 4' },
      answer: 'A',
      explanation: String.raw`a is node 1 and b is node 2. Node 1 now skips to node 3, node 2 points back to node 1, and head starts at node 2: the first two nodes have swapped places by relinking, without touching their data.`
    },
    {
      type: 'mcq',
      question: String.raw`A queue is built on the class's linked list: enqueue inserts at the END (like insertLast) and dequeue deletes the FIRST node (like deleteFirst). Given the code statements below:
~~~
List Q = NULL;
enqueue(&Q, 1);
enqueue(&Q, 2);
enqueue(&Q, 3);
dequeue(&Q);
enqueue(&Q, 4);
dequeue(&Q);
~~~
What does the queue hold, from first to last?`,
      choices: { A: '3 4', B: '1 2', C: '4 3', D: '2 4' },
      answer: 'A',
      explanation: String.raw`{1} → {1, 2} → {1, 2, 3} → {2, 3} → {2, 3, 4} → {3, 4}. In at one end and out at the other, so the first in is the first out (FIFO), unlike insertFirst + deleteFirst, which make a stack.`
    }
  ];

  /* Spread the right answers evenly over A-D (written mostly as A or B), with a
     fixed seed so the pack is the same every time. An "Error: ..." or
     "Nothing ..." choice stays last, as on the midterm. Explanations name
     choices by their text, never by letter, so moving them changes nothing. */
  let seed = 20261207;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const mcqs = Q.filter(q => q.type === 'mcq');
  const targets = mcqs.map((q, i) => 'ABCD'[i % 4]);
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = targets[i]; targets[i] = targets[j]; targets[j] = t;
  }
  const pinnedD = (q) => q.answer !== 'D' && /^(Error|Nothing)\b/.test(q.choices.D || '');
  mcqs.forEach((q, i) => {
    let to = targets[i];
    if (to === 'D' && pinnedD(q)) to = 'ABC'[i % 3];
    if (to === q.answer || !q.choices[to]) return;
    const keep = q.choices[to];
    q.choices[to] = q.choices[q.answer];
    q.choices[q.answer] = keep;
    q.answer = to;
  });

  return Q.map(q => {
    const out = { type: q.type, question: md(q.question), explanation: md(q.explanation) };
    if (q.choices) {
      out.choices = {};
      Object.keys(q.choices).forEach(k => { out.choices[k] = md(q.choices[k]); });
    }
    if (q.pairs) out.pairs = q.pairs.map(p => ({ left: md(p.left), right: md(p.right) }));
    if (q.answer != null) out.answer = q.answer;
    return out;
  });
})();
