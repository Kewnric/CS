/* ============================================================
   CODING-STARTER-FINALBOSS-FILES.JS — GENERATED, do not edit by hand
   ------------------------------------------------------------
   Written by tools/build-finalboss.js. CSFB_EXAM_FILES are the exam items
   from tools/finalboss/*; CSFB_TESTS are every program's tests, and every
   expected output below is what the target printed when gcc compiled and
   ran it. Change the sources and run the script again.
   ============================================================ */

const CSFB_EXAM_FILES = {
 "fb-waitlist": [
  {
   "name": "main",
   "ext": ".c",
   "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"waitlist.h\"\n\nint main(void) {\n    Waitlist progClass = NULL;\n    int numCommands;\n    char command[10];\n    Student tempStud;\n\n    if (scanf(\"%d\", &numCommands) == 1) {\n        for (int i = 0; i < numCommands; i++) {\n            scanf(\"%s\", command);\n\n            if (strcmp(command, \"ADD\") == 0) {\n                scanf(\"%s %s %d\", tempStud.studID, tempStud.name, &tempStud.hasPaid);\n                enqueueStudent(&progClass, tempStud);\n            }\n            else if (strcmp(command, \"PURGE\") == 0) {\n                purgeUnpaid(&progClass);\n            }\n        }\n    }\n\n    displayWaitlist(progClass);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid enqueueStudent(Waitlist* wl, Student newStud) {\n\n}\n\nvoid purgeUnpaid(Waitlist* wl) {\n\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayWaitlist(Waitlist wl) {\n    Waitlist trav;\n\n    printf(\"\\n--- FINAL WAITLIST ---\\n\");\n    if (wl == NULL) {\n        printf(\"The waitlist is empty.\\n\");\n    } else {\n        for (trav = wl; trav != NULL; trav = trav->next) {\n            printf(\"[%s] %-15s - %s\\n\", trav->data.studID, trav->data.name,\n                   (trav->data.hasPaid == 1) ? \"Cleared\" : \"Unpaid\");\n        }\n    }\n}\n",
   "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"waitlist.h\"\n\nint main(void) {\n    Waitlist progClass = NULL;\n    int numCommands;\n    char command[10];\n    Student tempStud;\n\n    if (scanf(\"%d\", &numCommands) == 1) {\n        for (int i = 0; i < numCommands; i++) {\n            scanf(\"%s\", command);\n\n            if (strcmp(command, \"ADD\") == 0) {\n                scanf(\"%s %s %d\", tempStud.studID, tempStud.name, &tempStud.hasPaid);\n                enqueueStudent(&progClass, tempStud);\n            }\n            else if (strcmp(command, \"PURGE\") == 0) {\n                purgeUnpaid(&progClass);\n            }\n        }\n    }\n\n    displayWaitlist(progClass);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid enqueueStudent(Waitlist* wl, Student newStud) {\n    /*Step 1: Declare temp and trav.*/\n    Waitlist temp;\n    Waitlist* trav;\n\n    /*Step 2: Assign trav to wl, and search the waitlist for the studID (like deleteElem's search).*/\n    for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}\n\n    /*Step 3: If the search stopped on a node, the student is already on the waitlist.*/\n    if(*trav != NULL){\n        printf(\"Error: Student %s is already on the waitlist.\\n\", newStud.studID);\n    }else{\n\n        /*Step 4: Assign trav to wl again, and traverse the list until you find the right place\n                  for insertion (sorted by studID, like insertSorted()).*/\n        for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}\n\n        /*Step 5: Allocate memory for a node using temp. After which, check if the malloc succeeded.*/\n        temp = malloc(sizeof(waitlistNode));\n        if(temp != NULL){\n\n            /*Step 6: Assign the data of temp to be the student which is to be inserted, then insert\n                      the new node.*/\n            temp->data = newStud;\n            temp->next = *trav;\n            *trav = temp;\n            printf(\"Success: %s added to waitlist.\\n\", newStud.name);\n        }\n    }\n}\n\nvoid purgeUnpaid(Waitlist* wl) {\n    /*Deletes EVERY student whose hasPaid is 0 (same pattern as deleteAll, with a different\n      condition).*/\n    Waitlist temp;\n    Waitlist* trav;\n\n    for(trav = wl; *trav != NULL;){\n\n        if((*trav)->data.hasPaid == 0){\n            /*Delete the node. Do NOT move trav: *trav now holds the next node,\n              which has not been checked yet. Print before free: temp is gone after.*/\n            temp = *trav;\n            *trav = temp->next;\n            printf(\"Purged: %s (Unpaid fees)\\n\", temp->data.name);\n            free(temp);\n        }else{\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayWaitlist(Waitlist wl) {\n    Waitlist trav;\n\n    printf(\"\\n--- FINAL WAITLIST ---\\n\");\n    if (wl == NULL) {\n        printf(\"The waitlist is empty.\\n\");\n    } else {\n        for (trav = wl; trav != NULL; trav = trav->next) {\n            printf(\"[%s] %-15s - %s\\n\", trav->data.studID, trav->data.name,\n                   (trav->data.hasPaid == 1) ? \"Cleared\" : \"Unpaid\");\n        }\n    }\n}\n"
  },
  {
   "name": "waitlist",
   "ext": ".h",
   "starterCode": "#ifndef WAITLIST_H\n#define WAITLIST_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct waitlistNode {\n    Student data;\n    struct waitlistNode* next;\n} waitlistNode, *Waitlist;\n\n/* --- PROTOTYPES --- */\nvoid displayWaitlist(Waitlist wl);\nvoid enqueueStudent(Waitlist* wl, Student newStud);\nvoid purgeUnpaid(Waitlist* wl);\n\n#endif\n",
   "code": "#ifndef WAITLIST_H\n#define WAITLIST_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct waitlistNode {\n    Student data;\n    struct waitlistNode* next;\n} waitlistNode, *Waitlist;\n\n/* --- PROTOTYPES --- */\nvoid displayWaitlist(Waitlist wl);\nvoid enqueueStudent(Waitlist* wl, Student newStud);\nvoid purgeUnpaid(Waitlist* wl);\n\n#endif\n"
  }
 ],
 "fb-moderation": [
  {
   "name": "main",
   "ext": ".c",
   "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"post.h\"\n\nint main(void) {\n    // 1. Initialize the Parent Structure\n    Post myPost = {\n        .postID = \"P001\",\n        .author = \"CrisMilitante\",\n        .content = \"Just_finished_coding_my_Linked_List_project!\",\n        .comments = NULL,\n        .commentCount = 0\n    };\n\n    int numCommands;\n    char command[15];\n    CommentDetails tempComm;\n\n    if (scanf(\"%d\", &numCommands) == 1) {\n        for (int i = 0; i < numCommands; i++) {\n            scanf(\"%s\", command);\n\n            if (strcmp(command, \"ADD\") == 0) {\n                // Read: ID, Username, OffenseFlag, Text (use underscores for spaces)\n                scanf(\"%s %s %d %s\", tempComm.commentID, tempComm.username, &tempComm.isOffensive, tempComm.text);\n                addComment(&myPost, tempComm);\n            }\n            else if (strcmp(command, \"MODERATE\") == 0) {\n                deleteFlagged(&myPost);\n            }\n        }\n    }\n\n    displayPost(myPost);\n    return 0;\n}\n\n/* ==========================================\n   --- ANSWER KEY IMPLEMENTATION ---\n   ========================================== */\n\nvoid addComment(Post* p, CommentDetails newComment) {\n\n}\n\nvoid deleteFlagged(Post* p) {\n\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayPost(Post p) {\n    CommentList trav;\n\n    printf(\"\\n--- POST DETAILS ---\\n\");\n    printf(\"Author: %s\\n\", p.author);\n    printf(\"Content: %s\\n\", p.content);\n    printf(\"Total Comments: %d\\n\", p.commentCount);\n    printf(\"--- COMMENT SECTION ---\\n\");\n    if (p.comments == NULL) {\n        printf(\"[No comments yet]\\n\");\n    } else {\n        for (trav = p.comments; trav != NULL; trav = trav->next) {\n            printf(\"%s: %s\\n\", trav->comment.username, trav->comment.text);\n        }\n    }\n}\n",
   "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"post.h\"\n\nint main(void) {\n    // 1. Initialize the Parent Structure\n    Post myPost = {\n        .postID = \"P001\",\n        .author = \"CrisMilitante\",\n        .content = \"Just_finished_coding_my_Linked_List_project!\",\n        .comments = NULL,\n        .commentCount = 0\n    };\n\n    int numCommands;\n    char command[15];\n    CommentDetails tempComm;\n\n    if (scanf(\"%d\", &numCommands) == 1) {\n        for (int i = 0; i < numCommands; i++) {\n            scanf(\"%s\", command);\n\n            if (strcmp(command, \"ADD\") == 0) {\n                // Read: ID, Username, OffenseFlag, Text (use underscores for spaces)\n                scanf(\"%s %s %d %s\", tempComm.commentID, tempComm.username, &tempComm.isOffensive, tempComm.text);\n                addComment(&myPost, tempComm);\n            }\n            else if (strcmp(command, \"MODERATE\") == 0) {\n                deleteFlagged(&myPost);\n            }\n        }\n    }\n\n    displayPost(myPost);\n    return 0;\n}\n\n/* ==========================================\n   --- ANSWER KEY IMPLEMENTATION ---\n   ========================================== */\n\nvoid addComment(Post* p, CommentDetails newComment) {\n    /*Step 1: Declare temp and trav.*/\n    CommentList temp;\n    CommentList* trav;\n\n    /*Step 2: Traverse until trav points to the NULL at the end of the post's comment list\n              (like insertLast(), starting from &p->comments instead of head).*/\n    for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}\n\n    /*Step 3: Allocate memory for a node using temp, and check if the malloc succeeded.*/\n    temp = malloc(sizeof(commentNode));\n    if(temp != NULL){\n\n        /*Step 4: Insert the new node at the end (*trav is NULL here, so temp->next becomes NULL).\n                  Then the count goes up, by hand.*/\n        temp->comment = newComment;\n        temp->next = *trav;\n        *trav = temp;\n        p->commentCount++;\n        printf(\"Success: Comment added by %s.\\n\", newComment.username);\n    }\n}\n\nvoid deleteFlagged(Post* p) {\n    /*Deletes EVERY comment whose isOffensive is 1 (same pattern as deleteAll, with a different\n      condition).*/\n    CommentList temp;\n    CommentList* trav;\n\n    for(trav = &p->comments; *trav != NULL;){\n\n        if((*trav)->comment.isOffensive == 1){\n            /*Delete the node. Do NOT move trav: *trav now holds the next node,\n              which has not been checked yet. Print before free: temp is gone after.*/\n            temp = *trav;\n            *trav = temp->next;\n            printf(\"Deleted flagged comment by: %s\\n\", temp->comment.username);\n            free(temp);\n            p->commentCount--;\n        }else{\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayPost(Post p) {\n    CommentList trav;\n\n    printf(\"\\n--- POST DETAILS ---\\n\");\n    printf(\"Author: %s\\n\", p.author);\n    printf(\"Content: %s\\n\", p.content);\n    printf(\"Total Comments: %d\\n\", p.commentCount);\n    printf(\"--- COMMENT SECTION ---\\n\");\n    if (p.comments == NULL) {\n        printf(\"[No comments yet]\\n\");\n    } else {\n        for (trav = p.comments; trav != NULL; trav = trav->next) {\n            printf(\"%s: %s\\n\", trav->comment.username, trav->comment.text);\n        }\n    }\n}\n"
  },
  {
   "name": "post",
   "ext": ".h",
   "starterCode": "#ifndef POST_H\n#define POST_H\n\ntypedef struct {\n    char commentID[9];\n    char username[33];\n    char text[100];\n    int isOffensive; /* 1 if flagged, 0 if clean */\n} CommentDetails;\n\ntypedef struct commentNode {\n    CommentDetails comment;\n    struct commentNode* next;\n} commentNode, *CommentList;\n\ntypedef struct {\n    char postID[9];\n    char author[33];\n    char content[100];\n    CommentList comments;  /* The nested Linked List */\n    int commentCount;      /* Must be updated manually! */\n} Post;\n\n/* --- PROTOTYPES --- */\nvoid displayPost(Post p);\nvoid addComment(Post* p, CommentDetails newComment);\nvoid deleteFlagged(Post* p);\n\n#endif\n",
   "code": "#ifndef POST_H\n#define POST_H\n\ntypedef struct {\n    char commentID[9];\n    char username[33];\n    char text[100];\n    int isOffensive; /* 1 if flagged, 0 if clean */\n} CommentDetails;\n\ntypedef struct commentNode {\n    CommentDetails comment;\n    struct commentNode* next;\n} commentNode, *CommentList;\n\ntypedef struct {\n    char postID[9];\n    char author[33];\n    char content[100];\n    CommentList comments;  /* The nested Linked List */\n    int commentCount;      /* Must be updated manually! */\n} Post;\n\n/* --- PROTOTYPES --- */\nvoid displayPost(Post p);\nvoid addComment(Post* p, CommentDetails newComment);\nvoid deleteFlagged(Post* p);\n\n#endif\n"
  }
 ],
 "fb-rsvp": [
  {
   "name": "main",
   "ext": ".c",
   "starterCode": "#include \"listUtils.h\"\n\n// ---------- Test Runner Function ----------\n\nvoid runTestCase(int testCase) {\n    ArrayList reg, wait;\n\n    switch (testCase) {\n        case 1: { // Cancel registered person with waitlist promotion\n            printf(\"=== Test 1: Cancel Registered Person with Waitlist Promotion ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            // Fill registered, add two to waitlist\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            appendItem(&wait, \"W1\");\n            appendItem(&wait, \"W2\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"P3\");\n            printf(\"\\nAfter cancelling P3:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: P3 removed, W1 promoted, W2 now first on waitlist)\\n\\n\");\n            break;\n        }\n        case 2: { // Cancel registered person with empty waitlist\n            printf(\"=== Test 2: Cancel Registered Person with Empty Waitlist ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"P2\");\n            printf(\"\\nAfter cancelling P2:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: P2 removed, list now 4, waitlist empty)\\n\\n\");\n            break;\n        }\n        case 3: { // Cancel waitlisted person\n            printf(\"=== Test 3: Cancel Waitlisted Person ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            appendItem(&wait, \"W1\");\n            appendItem(&wait, \"W2\");\n            appendItem(&wait, \"W3\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"W2\");\n            printf(\"\\nAfter cancelling W2:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: W2 removed, W1 stays first, W3 moves to second, reg unchanged)\\n\\n\");\n            break;\n        }\n        case 4: { // Cancel person not in any list\n            printf(\"=== Test 4: Cancel Non-Existent Person ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            appendItem(&reg, \"Alice\");\n            appendItem(&wait, \"Bob\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"Attempting to cancel 'Charlie':\\n\");\n            cancel(&reg, &wait, \"Charlie\");\n            printf(\"\\nAfter attempt:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: Error message, lists unchanged)\\n\\n\");\n            break;\n        }\n        case 5: { // Cancel from waitlist when only one person in waitlist\n            printf(\"=== Test 5: Cancel Last Person in Waitlist ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            appendItem(&wait, \"Only\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"Only\");\n            printf(\"\\nAfter cancelling Only:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: Waitlist empty, reg unchanged)\\n\\n\");\n            break;\n        }\n        default:\n            printf(\"Invalid test case number.\\n\");\n    }\n}\n\n// ---------- Main ----------\n\nint main() {\n    int testCase;\n    printf(\"Enter test case number (1-5):\\n\");\n    printf(\"  1 - Cancel registered with waitlist promotion\\n\");\n    printf(\"  2 - Cancel registered with empty waitlist\\n\");\n    printf(\"  3 - Cancel waitlisted person\\n\");\n    printf(\"  4 - Cancel non-existent person\\n\");\n    printf(\"  5 - Cancel last person in waitlist\\n\");\n    printf(\"Choice: \");\n    scanf(\"%d\", &testCase);\n    getchar(); // consume newline\n\n    runTestCase(testCase);\n\n    return 0;\n}\n\n/* ==========================================\n   --- THE EXAM'S HIDDEN HELPERS (listUtils.c) ---\n   In the exam these are in a file you cannot see. Here they\n   are read-only, so the program builds and runs as it does there.\n   ========================================== */\n\nvoid initList(ArrayList *list) {\n    list->length = 0;\n}\n\nint findParticipant(const ArrayList *list, const char *name) {\n    int i;\n    for(i = 0; i < list->length && strcmp(list->items[i].name, name) != 0; i++){}\n    return (i < list->length) ? i : -1;\n}\n\nbool appendItem(ArrayList *list, const char *name) {\n    bool added = false;\n    if(list->length < MAX){\n        strncpy(list->items[list->length].name, name, MAX_NAME - 1);\n        list->items[list->length].name[MAX_NAME - 1] = '\\0';\n        list->length++;\n        added = true;\n    }\n    return added;\n}\n\nvoid displayList(const ArrayList *list, const char *listName) {\n    int i;\n    printf(\"%s (%d/%d):\\n\", listName, list->length, MAX);\n    if(list->length == 0){\n        printf(\"  (empty)\\n\");\n    }\n    for(i = 0; i < list->length; i++){\n        printf(\"  %d. %s\\n\", i + 1, list->items[i].name);\n    }\n}\n\nvoid signUp(ArrayList *regList, ArrayList *waitList, const char *name) {\n    if(appendItem(regList, name)){\n        printf(\"%s registered.\\n\", name);\n    }else if(appendItem(waitList, name)){\n        printf(\"%s added to waitlist.\\n\", name);\n    }else{\n        printf(\"Error: %s could not sign up, both lists are full.\\n\", name);\n    }\n}\n",
   "code": "#include \"listUtils.h\"\n\n// ---------- Test Runner Function ----------\n\nvoid runTestCase(int testCase) {\n    ArrayList reg, wait;\n\n    switch (testCase) {\n        case 1: { // Cancel registered person with waitlist promotion\n            printf(\"=== Test 1: Cancel Registered Person with Waitlist Promotion ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            // Fill registered, add two to waitlist\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            appendItem(&wait, \"W1\");\n            appendItem(&wait, \"W2\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"P3\");\n            printf(\"\\nAfter cancelling P3:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: P3 removed, W1 promoted, W2 now first on waitlist)\\n\\n\");\n            break;\n        }\n        case 2: { // Cancel registered person with empty waitlist\n            printf(\"=== Test 2: Cancel Registered Person with Empty Waitlist ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"P2\");\n            printf(\"\\nAfter cancelling P2:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: P2 removed, list now 4, waitlist empty)\\n\\n\");\n            break;\n        }\n        case 3: { // Cancel waitlisted person\n            printf(\"=== Test 3: Cancel Waitlisted Person ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            appendItem(&wait, \"W1\");\n            appendItem(&wait, \"W2\");\n            appendItem(&wait, \"W3\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"W2\");\n            printf(\"\\nAfter cancelling W2:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: W2 removed, W1 stays first, W3 moves to second, reg unchanged)\\n\\n\");\n            break;\n        }\n        case 4: { // Cancel person not in any list\n            printf(\"=== Test 4: Cancel Non-Existent Person ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            appendItem(&reg, \"Alice\");\n            appendItem(&wait, \"Bob\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"Attempting to cancel 'Charlie':\\n\");\n            cancel(&reg, &wait, \"Charlie\");\n            printf(\"\\nAfter attempt:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: Error message, lists unchanged)\\n\\n\");\n            break;\n        }\n        case 5: { // Cancel from waitlist when only one person in waitlist\n            printf(\"=== Test 5: Cancel Last Person in Waitlist ===\\n\");\n            initList(&reg);\n            initList(&wait);\n            for (int i = 1; i <= 5; i++) {\n                char name[MAX_NAME];\n                sprintf(name, \"P%d\", i);\n                appendItem(&reg, name);\n            }\n            appendItem(&wait, \"Only\");\n            printf(\"Before:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            cancel(&reg, &wait, \"Only\");\n            printf(\"\\nAfter cancelling Only:\\n\");\n            displayList(&reg, \"Registered List\");\n            displayList(&wait, \"Waitlist\");\n            printf(\"(Expected: Waitlist empty, reg unchanged)\\n\\n\");\n            break;\n        }\n        default:\n            printf(\"Invalid test case number.\\n\");\n    }\n}\n\n// ---------- Main ----------\n\nint main() {\n    int testCase;\n    printf(\"Enter test case number (1-5):\\n\");\n    printf(\"  1 - Cancel registered with waitlist promotion\\n\");\n    printf(\"  2 - Cancel registered with empty waitlist\\n\");\n    printf(\"  3 - Cancel waitlisted person\\n\");\n    printf(\"  4 - Cancel non-existent person\\n\");\n    printf(\"  5 - Cancel last person in waitlist\\n\");\n    printf(\"Choice: \");\n    scanf(\"%d\", &testCase);\n    getchar(); // consume newline\n\n    runTestCase(testCase);\n\n    return 0;\n}\n\n/* ==========================================\n   --- THE EXAM'S HIDDEN HELPERS (listUtils.c) ---\n   In the exam these are in a file you cannot see. Here they\n   are read-only, so the program builds and runs as it does there.\n   ========================================== */\n\nvoid initList(ArrayList *list) {\n    list->length = 0;\n}\n\nint findParticipant(const ArrayList *list, const char *name) {\n    int i;\n    for(i = 0; i < list->length && strcmp(list->items[i].name, name) != 0; i++){}\n    return (i < list->length) ? i : -1;\n}\n\nbool appendItem(ArrayList *list, const char *name) {\n    bool added = false;\n    if(list->length < MAX){\n        strncpy(list->items[list->length].name, name, MAX_NAME - 1);\n        list->items[list->length].name[MAX_NAME - 1] = '\\0';\n        list->length++;\n        added = true;\n    }\n    return added;\n}\n\nvoid displayList(const ArrayList *list, const char *listName) {\n    int i;\n    printf(\"%s (%d/%d):\\n\", listName, list->length, MAX);\n    if(list->length == 0){\n        printf(\"  (empty)\\n\");\n    }\n    for(i = 0; i < list->length; i++){\n        printf(\"  %d. %s\\n\", i + 1, list->items[i].name);\n    }\n}\n\nvoid signUp(ArrayList *regList, ArrayList *waitList, const char *name) {\n    if(appendItem(regList, name)){\n        printf(\"%s registered.\\n\", name);\n    }else if(appendItem(waitList, name)){\n        printf(\"%s added to waitlist.\\n\", name);\n    }else{\n        printf(\"Error: %s could not sign up, both lists are full.\\n\", name);\n    }\n}\n"
  },
  {
   "name": "listUtils",
   "ext": ".h",
   "starterCode": "#ifndef LISTUTILS_H\n#define LISTUTILS_H\n\n#include <stdio.h>\n#include <string.h>\n#include <stdbool.h>\n\n#define MAX 5\n#define MAX_NAME 50\n\ntypedef struct {\n    char name[MAX_NAME];\n} Participant;\n\ntypedef struct {\n    Participant items[MAX];\n    int length;\n} ArrayList;\n\n// Initialization: sets list->length to 0\nvoid initList(ArrayList *list);\n\n// Search: returns index of participant with given name, or -1 if not found\nint findParticipant(const ArrayList *list, const char *name);\n\n// Insert: appends name to end of list; returns true on success, false if list is full\nbool appendItem(ArrayList *list, const char *name);\n\n// Remove: deletes element at given index and shifts remaining left; returns true on success, false if index out of bounds\nbool removeAt(ArrayList *list, int index);\n\n// Display: prints the list contents with a header showing capacity\nvoid displayList(const ArrayList *list, const char *listName);\n\n// Coordinator functions\nvoid signUp(ArrayList *regList, ArrayList *waitList, const char *name);\nvoid cancel(ArrayList *regList, ArrayList *waitList, const char *name);\n\n#endif\n",
   "code": "#ifndef LISTUTILS_H\n#define LISTUTILS_H\n\n#include <stdio.h>\n#include <string.h>\n#include <stdbool.h>\n\n#define MAX 5\n#define MAX_NAME 50\n\ntypedef struct {\n    char name[MAX_NAME];\n} Participant;\n\ntypedef struct {\n    Participant items[MAX];\n    int length;\n} ArrayList;\n\n// Initialization: sets list->length to 0\nvoid initList(ArrayList *list);\n\n// Search: returns index of participant with given name, or -1 if not found\nint findParticipant(const ArrayList *list, const char *name);\n\n// Insert: appends name to end of list; returns true on success, false if list is full\nbool appendItem(ArrayList *list, const char *name);\n\n// Remove: deletes element at given index and shifts remaining left; returns true on success, false if index out of bounds\nbool removeAt(ArrayList *list, int index);\n\n// Display: prints the list contents with a header showing capacity\nvoid displayList(const ArrayList *list, const char *listName);\n\n// Coordinator functions\nvoid signUp(ArrayList *regList, ArrayList *waitList, const char *name);\nvoid cancel(ArrayList *regList, ArrayList *waitList, const char *name);\n\n#endif\n"
  },
  {
   "name": "cancel",
   "ext": ".c",
   "starterCode": "#include \"listUtils.h\"\n\nbool removeAt(ArrayList *list, int index) {\n}\n\n// NOTE: the utility functions findParticipant and appendItem are already available for you to use.\nvoid cancel(ArrayList *regList, ArrayList *waitList, const char *name) {\n    // TODO\n}\n",
   "code": "#include \"listUtils.h\"\n\nbool removeAt(ArrayList *list, int index) {\n    /*Step 1: The result starts as false; it only becomes true if the index is inside the list.\n              SESE: one return at the end, no early return for a bad index.*/\n    bool removed = false;\n\n    if(index >= 0 && index < list->length){\n        /*Step 2: Shorten the list first, then shift everything after index one place left\n                  with memmove. After the decrement, list->length - index elements are left\n                  to move (the ones that were after index).*/\n        list->length--;\n        memmove(list->items + index, list->items + index + 1, sizeof(Participant) * (list->length - index));\n        removed = true;\n    }\n    return removed;\n}\n\n// NOTE: the utility functions findParticipant and appendItem are already available for you to use.\nvoid cancel(ArrayList *regList, ArrayList *waitList, const char *name) {\n    /*Step 1: Search the registered list first.*/\n    int i = findParticipant(regList, name);\n\n    if(i != -1){\n        /*Step 2: Found in registered: remove the name, then promote the FIRST person on the\n                  waitlist (index 0), if there is anyone. Append copies the name into\n                  registered, so it is printed and removed from the waitlist after.*/\n        removeAt(regList, i);\n        printf(\"%s removed from registered list.\\n\", name);\n        if(waitList->length > 0){\n            appendItem(regList, waitList->items[0].name);\n            printf(\"%s promoted from waitlist to registered.\\n\", waitList->items[0].name);\n            removeAt(waitList, 0);\n        }\n    }else{\n        /*Step 3: Not registered: search the waitlist instead.*/\n        i = findParticipant(waitList, name);\n        if(i != -1){\n            removeAt(waitList, i);\n            printf(\"%s removed from waitlist.\\n\", name);\n        }else{\n            /*Step 4: In neither list.*/\n            printf(\"Error: %s is not registered or waitlisted.\\n\", name);\n        }\n    }\n}"
  }
 ],
 "fb-flights": [
  {
   "name": "main",
   "ext": ".c",
   "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include \"flightNetwork.h\"\n\n// --------------------------------------------------------------------\n// Run a single test case by number (1–5)\n// --------------------------------------------------------------------\nvoid runTestCase(FlightNode **network, int totalHubs, int testNum) {\n    FlightSearchResult res;\n    printf(\"\\n--- Test %d ---\\n\", testNum);\n\n    switch (testNum) {\n        case 1:\n            printf(\"Src=0, Dest=1, Budget=200 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 1, 200);\n            break;\n        case 2:\n            printf(\"Src=0, Dest=2, Budget=300 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 2, 300);\n            break;\n        case 3:\n            printf(\"Src=0, Dest=3, Budget=200 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 3, 200);\n            break;\n        case 4:\n            printf(\"Src=0, Dest=4, Budget=500 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 4, 500);\n            break;\n        case 5:\n            printf(\"Src=99, Dest=2, Budget=300 => \");\n            res = findBudgetFlights(network, totalHubs, 99, 2, 300);\n            break;\n        default:\n            printf(\"Invalid test number.\\n\");\n            return;\n    }\n\n    // Print results\n    if (res.count == 0) {\n        if (testNum == 5)\n            printf(\"NULL (graceful return)\\n\");\n        else\n            printf(\"NULL\\n\");\n    } else {\n        for (int i = 0; i < res.count; i++) {\n            printf(\"  Route %d: cost $%d\\n\", i+1, res.flights[i]->flightCostUsd);\n        }\n    }\n\n    // Free the result array\n    if (res.flights != NULL) {\n        free(res.flights);\n        res.flights = NULL;\n    }\n}\n\n// --------------------------------------------------------------------\n// Main: build network, show menu once, run one test, then exit\n// --------------------------------------------------------------------\nint main() {\n    const int NUM_HUBS = 7;\n    FlightNode *airportNetwork = NULL;\n\n    // Build an expanded mock network\n    addFlight(&airportNetwork, NUM_HUBS, 0, 1, 150);\n    addFlight(&airportNetwork, NUM_HUBS, 0, 2, 300);\n    addFlight(&airportNetwork, NUM_HUBS, 0, 3, 200);\n    addFlight(&airportNetwork, NUM_HUBS, 0, 3, 180);\n    addFlight(&airportNetwork, NUM_HUBS, 1, 3, 250);\n    addFlight(&airportNetwork, NUM_HUBS, 1, 4, 400);\n    addFlight(&airportNetwork, NUM_HUBS, 2, 3, 100);\n    addFlight(&airportNetwork, NUM_HUBS, 2, 4, 350);\n    addFlight(&airportNetwork, NUM_HUBS, 3, 5, 150);\n    addFlight(&airportNetwork, NUM_HUBS, 4, 5, 250);\n    addFlight(&airportNetwork, NUM_HUBS, 5, 6, 100);\n    addFlight(&airportNetwork, NUM_HUBS, 6, 0, 500);\n\n    // Print the network once for reference\n    printNetwork(airportNetwork, NUM_HUBS);\n\n    printf(\"\\nFlight Budget Search Menu\\n\");\n    printf(\"  1 – Test 1 (under budget, single match)\\n\");\n    printf(\"  2 – Test 2 (exact match)\\n\");\n    printf(\"  3 – Test 3 (multiple matches)\\n\");\n    printf(\"  4 – Test 4 (non‑existent route)\\n\");\n    printf(\"  5 – Test 5 (out‑of‑bounds source)\\n\");\n    printf(\"  0 – Exit\\n\");\n    printf(\"Enter your choice: \");\n\n    int choice;\n    scanf(\"%d\", &choice);\n\n    if (choice >= 1 && choice <= 6) {\n        runTestCase(&airportNetwork, NUM_HUBS, choice);\n    } else if (choice != 0) {\n        printf(\"Invalid choice. Exiting.\\n\");\n    }\n\n    // Clean up the network\n    freeNetwork(&airportNetwork);\n    printf(\"Goodbye.\\n\");\n    return 0;\n}\n\n/* ==========================================\n   --- THE EXAM'S HIDDEN HELPERS (flightNetwork.c) ---\n   In the exam these are in a file you cannot see. Here they\n   are read-only, so the program builds and runs as it does there.\n   ========================================== */\n\nvoid addFlight(FlightNode **network, int totalHubs,\n               int sourceHub, int destHub, int cost) {\n    FlightNode *temp;\n    if(network != NULL && sourceHub >= 0 && sourceHub < totalHubs\n       && destHub >= 0 && destHub < totalHubs && cost >= 0){\n        temp = malloc(sizeof(FlightNode));\n        if(temp != NULL){\n            temp->sourceHubId = sourceHub;\n            temp->destinationHubId = destHub;\n            temp->flightCostUsd = cost;\n            temp->next = *network;\n            *network = temp;\n        }\n    }\n}\n\nvoid freeNetwork(FlightNode **network) {\n    FlightNode *temp;\n    if(network != NULL){\n        while(*network != NULL){\n            temp = *network;\n            *network = temp->next;\n            free(temp);\n        }\n    }\n}\n\nvoid printNetwork(FlightNode *network, int totalHubs) {\n    FlightNode *trav;\n    (void)totalHubs;\n    printf(\"--- Flight Network ---\\n\");\n    for(trav = network; trav != NULL; trav = trav->next){\n        printf(\"Src %d -> Dst %d, cost %d\\n\", trav->sourceHubId, trav->destinationHubId, trav->flightCostUsd);\n    }\n    printf(\"------------------------------------\\n\");\n}\n",
   "code": "#include <stdio.h>\n#include <stdlib.h>\n#include \"flightNetwork.h\"\n\n// --------------------------------------------------------------------\n// Run a single test case by number (1–5)\n// --------------------------------------------------------------------\nvoid runTestCase(FlightNode **network, int totalHubs, int testNum) {\n    FlightSearchResult res;\n    printf(\"\\n--- Test %d ---\\n\", testNum);\n\n    switch (testNum) {\n        case 1:\n            printf(\"Src=0, Dest=1, Budget=200 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 1, 200);\n            break;\n        case 2:\n            printf(\"Src=0, Dest=2, Budget=300 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 2, 300);\n            break;\n        case 3:\n            printf(\"Src=0, Dest=3, Budget=200 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 3, 200);\n            break;\n        case 4:\n            printf(\"Src=0, Dest=4, Budget=500 => \");\n            res = findBudgetFlights(network, totalHubs, 0, 4, 500);\n            break;\n        case 5:\n            printf(\"Src=99, Dest=2, Budget=300 => \");\n            res = findBudgetFlights(network, totalHubs, 99, 2, 300);\n            break;\n        default:\n            printf(\"Invalid test number.\\n\");\n            return;\n    }\n\n    // Print results\n    if (res.count == 0) {\n        if (testNum == 5)\n            printf(\"NULL (graceful return)\\n\");\n        else\n            printf(\"NULL\\n\");\n    } else {\n        for (int i = 0; i < res.count; i++) {\n            printf(\"  Route %d: cost $%d\\n\", i+1, res.flights[i]->flightCostUsd);\n        }\n    }\n\n    // Free the result array\n    if (res.flights != NULL) {\n        free(res.flights);\n        res.flights = NULL;\n    }\n}\n\n// --------------------------------------------------------------------\n// Main: build network, show menu once, run one test, then exit\n// --------------------------------------------------------------------\nint main() {\n    const int NUM_HUBS = 7;\n    FlightNode *airportNetwork = NULL;\n\n    // Build an expanded mock network\n    addFlight(&airportNetwork, NUM_HUBS, 0, 1, 150);\n    addFlight(&airportNetwork, NUM_HUBS, 0, 2, 300);\n    addFlight(&airportNetwork, NUM_HUBS, 0, 3, 200);\n    addFlight(&airportNetwork, NUM_HUBS, 0, 3, 180);\n    addFlight(&airportNetwork, NUM_HUBS, 1, 3, 250);\n    addFlight(&airportNetwork, NUM_HUBS, 1, 4, 400);\n    addFlight(&airportNetwork, NUM_HUBS, 2, 3, 100);\n    addFlight(&airportNetwork, NUM_HUBS, 2, 4, 350);\n    addFlight(&airportNetwork, NUM_HUBS, 3, 5, 150);\n    addFlight(&airportNetwork, NUM_HUBS, 4, 5, 250);\n    addFlight(&airportNetwork, NUM_HUBS, 5, 6, 100);\n    addFlight(&airportNetwork, NUM_HUBS, 6, 0, 500);\n\n    // Print the network once for reference\n    printNetwork(airportNetwork, NUM_HUBS);\n\n    printf(\"\\nFlight Budget Search Menu\\n\");\n    printf(\"  1 – Test 1 (under budget, single match)\\n\");\n    printf(\"  2 – Test 2 (exact match)\\n\");\n    printf(\"  3 – Test 3 (multiple matches)\\n\");\n    printf(\"  4 – Test 4 (non‑existent route)\\n\");\n    printf(\"  5 – Test 5 (out‑of‑bounds source)\\n\");\n    printf(\"  0 – Exit\\n\");\n    printf(\"Enter your choice: \");\n\n    int choice;\n    scanf(\"%d\", &choice);\n\n    if (choice >= 1 && choice <= 6) {\n        runTestCase(&airportNetwork, NUM_HUBS, choice);\n    } else if (choice != 0) {\n        printf(\"Invalid choice. Exiting.\\n\");\n    }\n\n    // Clean up the network\n    freeNetwork(&airportNetwork);\n    printf(\"Goodbye.\\n\");\n    return 0;\n}\n\n/* ==========================================\n   --- THE EXAM'S HIDDEN HELPERS (flightNetwork.c) ---\n   In the exam these are in a file you cannot see. Here they\n   are read-only, so the program builds and runs as it does there.\n   ========================================== */\n\nvoid addFlight(FlightNode **network, int totalHubs,\n               int sourceHub, int destHub, int cost) {\n    FlightNode *temp;\n    if(network != NULL && sourceHub >= 0 && sourceHub < totalHubs\n       && destHub >= 0 && destHub < totalHubs && cost >= 0){\n        temp = malloc(sizeof(FlightNode));\n        if(temp != NULL){\n            temp->sourceHubId = sourceHub;\n            temp->destinationHubId = destHub;\n            temp->flightCostUsd = cost;\n            temp->next = *network;\n            *network = temp;\n        }\n    }\n}\n\nvoid freeNetwork(FlightNode **network) {\n    FlightNode *temp;\n    if(network != NULL){\n        while(*network != NULL){\n            temp = *network;\n            *network = temp->next;\n            free(temp);\n        }\n    }\n}\n\nvoid printNetwork(FlightNode *network, int totalHubs) {\n    FlightNode *trav;\n    (void)totalHubs;\n    printf(\"--- Flight Network ---\\n\");\n    for(trav = network; trav != NULL; trav = trav->next){\n        printf(\"Src %d -> Dst %d, cost %d\\n\", trav->sourceHubId, trav->destinationHubId, trav->flightCostUsd);\n    }\n    printf(\"------------------------------------\\n\");\n}\n"
  },
  {
   "name": "flightNetwork",
   "ext": ".h",
   "starterCode": "#ifndef FLIGHT_NETWORK_H\n#define FLIGHT_NETWORK_H\n\n#include <stdlib.h>\n\n// --------------------------------------------------------------------\n// Core data structure: a single flight route (source→destination)\n// --------------------------------------------------------------------\ntypedef struct FlightNode {\n    int sourceHubId;\n    int destinationHubId;\n    int flightCostUsd;\n    struct FlightNode *next;\n} FlightNode;\n\n// --------------------------------------------------------------------\n// Result structure for multiple matches\n// --------------------------------------------------------------------\ntypedef struct {\n    FlightNode **flights;  // dynamically allocated array of pointers\n    int count;             // number of matches\n} FlightSearchResult;\n\n// --------------------------------------------------------------------\n// Core search function – returns all routes within budget\n// --------------------------------------------------------------------\nFlightSearchResult findBudgetFlights(FlightNode **network,\n                                     int totalHubs,\n                                     int sourceHub,\n                                     int destHub,\n                                     int maxBudget);\n\n// --------------------------------------------------------------------\n// Utility function prototypes\n// --------------------------------------------------------------------\nvoid addFlight(FlightNode **network, int totalHubs,\n               int sourceHub, int destHub, int cost);\n\nvoid freeNetwork(FlightNode **network);\n\nvoid printNetwork(FlightNode *network, int totalHubs);\n\n#endif /* FLIGHT_NETWORK_H */\n",
   "code": "#ifndef FLIGHT_NETWORK_H\n#define FLIGHT_NETWORK_H\n\n#include <stdlib.h>\n\n// --------------------------------------------------------------------\n// Core data structure: a single flight route (source→destination)\n// --------------------------------------------------------------------\ntypedef struct FlightNode {\n    int sourceHubId;\n    int destinationHubId;\n    int flightCostUsd;\n    struct FlightNode *next;\n} FlightNode;\n\n// --------------------------------------------------------------------\n// Result structure for multiple matches\n// --------------------------------------------------------------------\ntypedef struct {\n    FlightNode **flights;  // dynamically allocated array of pointers\n    int count;             // number of matches\n} FlightSearchResult;\n\n// --------------------------------------------------------------------\n// Core search function – returns all routes within budget\n// --------------------------------------------------------------------\nFlightSearchResult findBudgetFlights(FlightNode **network,\n                                     int totalHubs,\n                                     int sourceHub,\n                                     int destHub,\n                                     int maxBudget);\n\n// --------------------------------------------------------------------\n// Utility function prototypes\n// --------------------------------------------------------------------\nvoid addFlight(FlightNode **network, int totalHubs,\n               int sourceHub, int destHub, int cost);\n\nvoid freeNetwork(FlightNode **network);\n\nvoid printNetwork(FlightNode *network, int totalHubs);\n\n#endif /* FLIGHT_NETWORK_H */\n"
  },
  {
   "name": "flightSearch",
   "ext": ".c",
   "starterCode": "#include <stdlib.h>\n#include \"flightNetwork.h\"\n\n// --------------------------------------------------------------------\n// Core search function – returns all routes within budget\n// --------------------------------------------------------------------\nFlightSearchResult findBudgetFlights(FlightNode **network,\n                                     int totalHubs,\n                                     int sourceHub,\n                                     int destHub,\n                                     int maxBudget) {\n    // TODO\n}\n",
   "code": "#include <stdlib.h>\n#include \"flightNetwork.h\"\n\n// --------------------------------------------------------------------\n// Core search function – returns all routes within budget\n// --------------------------------------------------------------------\nFlightSearchResult findBudgetFlights(FlightNode **network,\n                                     int totalHubs,\n                                     int sourceHub,\n                                     int destHub,\n                                     int maxBudget) {\n    /*Step 1: Declare the result as \"nothing found\" (count 0, flights NULL), and trav.\n              Read-only, so a plain FlightNode* is enough (like member()).*/\n    FlightSearchResult result = { NULL, 0 };\n    FlightNode *trav;\n    int i;\n\n    /*Step 2: Validate every input. SESE: the search goes inside the if instead of returning\n              early, so a bad input falls through to the one return with count 0.*/\n    if(network != NULL && totalHubs > 0 && sourceHub >= 0 && sourceHub < totalHubs\n       && destHub >= 0 && destHub < totalHubs && maxBudget >= 0){\n\n        /*Step 3: Visit EVERY flight and count the ones that fit: from sourceHub, to destHub,\n                  and a cost at or below the budget (<=, so a cost equal to it fits).*/\n        for(trav = *network; trav != NULL; trav = trav->next){\n            if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub\n               && trav->flightCostUsd <= maxBudget){\n                result.count++;\n            }\n        }\n\n        /*Step 4: If any fit, allocate an array of that many POINTERS, check the malloc, then\n                  walk the list again and store a pointer to each matching node, in list order.\n                  The nodes themselves are not copied or changed.*/\n        if(result.count > 0){\n            result.flights = malloc(sizeof(FlightNode *) * result.count);\n            if(result.flights != NULL){\n                i = 0;\n                for(trav = *network; trav != NULL; trav = trav->next){\n                    if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub\n                       && trav->flightCostUsd <= maxBudget){\n                        result.flights[i] = trav;\n                        i++;\n                    }\n                }\n            }else{\n                result.count = 0;\n            }\n        }\n    }\n    return result;\n}"
  }
 ],
 "fb-lobby": [
  {
   "name": "server",
   "ext": ".h",
   "starterCode": "#ifndef SERVER_H\n#define SERVER_H\n\ntypedef struct {\n    char playerID[11];\n    char username[33];\n    int ping;\n} PlayerDetails;\n\ntypedef struct playerNode {\n    PlayerDetails player;\n    struct playerNode* nextPlayer;\n} playerNode, *PlayerList;\n\n/* --- PROTOTYPES --- */\nvoid addPlayer(PlayerList* server, PlayerDetails newPlayer);\nvoid kickLaggers(PlayerList* server, int maxPing);\n\n#endif\n",
   "code": "#ifndef SERVER_H\n#define SERVER_H\n\ntypedef struct {\n    char playerID[11];\n    char username[33];\n    int ping;\n} PlayerDetails;\n\ntypedef struct playerNode {\n    PlayerDetails player;\n    struct playerNode* nextPlayer;\n} playerNode, *PlayerList;\n\n/* --- PROTOTYPES --- */\nvoid addPlayer(PlayerList* server, PlayerDetails newPlayer);\nvoid kickLaggers(PlayerList* server, int maxPing);\n\n#endif\n"
  },
  {
   "name": "main",
   "ext": ".c",
   "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"server.h\"\n\nvoid displayServer(PlayerList server) {\n    PlayerList trav;\n    int count = 0;\n\n    printf(\"\\n--- ACTIVE LOBBY ---\\n\");\n    for (trav = server; trav != NULL; trav = trav->nextPlayer) {\n        printf(\"[%s] %-15s - %d ms\\n\", trav->player.playerID, trav->player.username, trav->player.ping);\n        count++;\n    }\n\n    if (count == 0) {\n        printf(\"The server is completely empty.\\n\");\n    }\n}\n\nint main(void) {\n    PlayerList lobby = NULL;\n    int numPlayers, threshold;\n    PlayerDetails temp;\n\n    // 1. Read maxPing threshold\n    if (scanf(\"%d\", &threshold) != 1) return 0;\n\n    // 2. Read number of players and populate the server\n    if (scanf(\"%d\", &numPlayers) == 1) {\n        for (int i = 0; i < numPlayers; i++) {\n            scanf(\"%s %s %d\", temp.playerID, temp.username, &temp.ping);\n            addPlayer(&lobby, temp); // Handled by hidden helper\n        }\n    }\n\n    // 3. Process the cleanup\n    printf(\"--- SERVER CLEANUP LOG ---\\n\");\n    kickLaggers(&lobby, threshold);\n\n    // 4. Output remaining players\n    displayServer(lobby);\n\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid kickLaggers(PlayerList* server, int maxPing) {\n\n}\n\n/* ==========================================\n   --- THE EXAM'S HIDDEN HELPERS (server.c) ---\n   In the exam these are in a file you cannot see. Here they\n   are read-only, so the program builds and runs as it does there.\n   ========================================== */\n\nvoid addPlayer(PlayerList* server, PlayerDetails newPlayer) {\n    PlayerList temp;\n    PlayerList* trav;\n\n    for(trav = server; *trav != NULL; trav = &(*trav)->nextPlayer){}\n    temp = malloc(sizeof(playerNode));\n    if(temp != NULL){\n        temp->player = newPlayer;\n        temp->nextPlayer = *trav;\n        *trav = temp;\n    }\n}\n",
   "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"server.h\"\n\nvoid displayServer(PlayerList server) {\n    PlayerList trav;\n    int count = 0;\n\n    printf(\"\\n--- ACTIVE LOBBY ---\\n\");\n    for (trav = server; trav != NULL; trav = trav->nextPlayer) {\n        printf(\"[%s] %-15s - %d ms\\n\", trav->player.playerID, trav->player.username, trav->player.ping);\n        count++;\n    }\n\n    if (count == 0) {\n        printf(\"The server is completely empty.\\n\");\n    }\n}\n\nint main(void) {\n    PlayerList lobby = NULL;\n    int numPlayers, threshold;\n    PlayerDetails temp;\n\n    // 1. Read maxPing threshold\n    if (scanf(\"%d\", &threshold) != 1) return 0;\n\n    // 2. Read number of players and populate the server\n    if (scanf(\"%d\", &numPlayers) == 1) {\n        for (int i = 0; i < numPlayers; i++) {\n            scanf(\"%s %s %d\", temp.playerID, temp.username, &temp.ping);\n            addPlayer(&lobby, temp); // Handled by hidden helper\n        }\n    }\n\n    // 3. Process the cleanup\n    printf(\"--- SERVER CLEANUP LOG ---\\n\");\n    kickLaggers(&lobby, threshold);\n\n    // 4. Output remaining players\n    displayServer(lobby);\n\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid kickLaggers(PlayerList* server, int maxPing) {\n    /*Step 1: Declare temp and trav. trav points at the POINTER to the node being checked\n              (the head first, then the previous player's nextPlayer), like deleteAll().*/\n    PlayerList temp;\n    PlayerList* trav;\n\n    /*Step 2: Traverse the whole list. No trav = ... in the for's third part: trav only moves\n              when the player stays.*/\n    for(trav = server; *trav != NULL;){\n\n        /*Step 3: A ping STRICTLY greater than maxPing is kicked (equal stays): unlink the node,\n                  print, free it. Do NOT move trav: *trav now holds the next player, who has not\n                  been checked yet, so two laggers side by side are both kicked.*/\n        if((*trav)->player.ping > maxPing){\n            temp = *trav;\n            *trav = temp->nextPlayer;\n            printf(\"Kicked: %s (Ping: %d)\\n\", temp->player.username, temp->player.ping);\n            free(temp);\n        }else{\n            trav = &(*trav)->nextPlayer;\n        }\n    }\n}\n\n/* ==========================================\n   --- THE EXAM'S HIDDEN HELPERS (server.c) ---\n   In the exam these are in a file you cannot see. Here they\n   are read-only, so the program builds and runs as it does there.\n   ========================================== */\n\nvoid addPlayer(PlayerList* server, PlayerDetails newPlayer) {\n    PlayerList temp;\n    PlayerList* trav;\n\n    for(trav = server; *trav != NULL; trav = &(*trav)->nextPlayer){}\n    temp = malloc(sizeof(playerNode));\n    if(temp != NULL){\n        temp->player = newPlayer;\n        temp->nextPlayer = *trav;\n        *trav = temp;\n    }\n}\n"
  }
 ]
};

/* Items in more files (exam.json): the tab to open, starter lock, requirements, variant. */
const CSFB_EXAM_META = {
 "fb-rsvp": {
  "active": 2,
  "lock": false,
  "reqs": [
   "pointer"
  ],
  "ver": 3
 },
 "fb-flights": {
  "active": 2,
  "lock": false,
  "reqs": [
   "loop",
   "pointer"
  ],
  "ver": 3
 },
 "fb-lobby": {
  "active": 1,
  "lock": true,
  "reqs": [
   "loop",
   "pointer"
  ],
  "ver": 3
 }
};

/* The exam items' Tasks tab: the Progressive BOSS level's tasks for the same item, checked
   here against these files (the drills' come from coding-starter-finalboss.js). */
const CSFB_EXAM_TASKS = {
 "fb-waitlist": {
  "tasks": [
   {
    "id": "t1",
    "title": "enqueueStudent: the search and the decision",
    "instruction": "Write <code>enqueueStudent</code> up to its decision: declare <code>temp</code> and <code>trav</code>, search from <code>wl</code> for a record with the same <code>studID</code>; if found, print <code>Error: Student &lt;studID&gt; is already on the waitlist.</code>. Then open the <code>else</code>.",
    "why": "A search that stops on a student means the ID is taken; SESE puts the insert in the else.",
    "file": "main.c",
    "scope": "enqueueStudent",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "has",
      "text": "if(*trav != NULL){"
     },
     {
      "kind": "has",
      "text": "printf(\"Error: Student %s is already on the waitlist.\\n\", newStud.studID);"
     },
     {
      "kind": "has",
      "text": "}else{"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a node pointer; trav holds the address of a POINTER: <code>&amp;(*trav)-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = &wl;",
      "say": "<code>wl</code> is ALREADY the address of main's pointer: <code>trav = wl;</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = *wl;",
      "say": "<code>*wl</code> is the first node, not a link's address: <code>trav = wl;</code>."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data.studID != newStud.studID",
      "say": "<code>!=</code> on char arrays compares addresses: <code>strcmp(...) != 0</code>."
     },
     {
      "kind": "not",
      "text": "return;",
      "say": "SESE: no early return. The insert goes in the <code>else</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the search and the decision. Still incomplete: the insert, in the else.",
    "hints": [
     "Levels 76-78.",
     null,
     null
    ]
   },
   {
    "id": "t2",
    "title": "enqueueStudent: the sorted insert",
    "instruction": "In the else: start trav from <code>wl</code> again and walk past every studID that sorts before or equals the new one, then make the node, link it at <code>*trav</code>, print <code>Success: &lt;name&gt; added to waitlist.</code>, and close the else.",
    "why": "Sorted by studID: strcmp(...) &lt;= 0, as insertSorted.",
    "file": "main.c",
    "scope": "enqueueStudent",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next);",
       "for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) < 0; trav = &(*trav)->next){}",
       "for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) < 0; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(waitlistNode));",
      "alts": [
       "temp = (Waitlist)malloc(sizeof(waitlistNode));",
       "temp = (waitlistNode*)malloc(sizeof(waitlistNode));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     },
     {
      "kind": "has",
      "text": "temp->data = newStud;"
     },
     {
      "kind": "has",
      "text": "temp->next = *trav;",
      "alts": []
     },
     {
      "kind": "has",
      "text": "*trav = temp;"
     },
     {
      "kind": "has",
      "text": "printf(\"Success: %s added to waitlist.\\n\", newStud.name);"
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a node pointer; trav holds the address of a POINTER: <code>&amp;(*trav)-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "newStud.studID) > 0",
      "say": "That walks past the IDs that sort AFTER: backwards. <code>&lt;= 0</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav = temp; temp->next = *trav;",
      "say": "After <code>*trav = temp;</code>, <code>*trav</code> IS temp: the node points at itself. Point the node first."
     },
     {
      "kind": "mistake",
      "text": "sizeof(Waitlist)",
      "say": "<code>Waitlist</code> is a pointer: room for an address. The node is <code>sizeof(waitlistNode)</code>."
     },
     {
      "kind": "mistake",
      "text": "temp->next = NULL;",
      "say": "In a sorted insert <code>*trav</code> may lead to records that come after: NULL would cut them off. <code>temp-&gt;next = *trav;</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "enqueueStudent done.",
    "hints": [
     "Levels 79-81.",
     null,
     null
    ]
   },
   {
    "id": "t3",
    "title": "purgeUnpaid: the loop and the test",
    "instruction": "Write <code>purgeUnpaid</code> as far as its test: declare <code>temp</code> and <code>trav</code>, loop over every link from <code>wl</code> with no step, and test <code>hasPaid</code> against 0.",
    "why": "The deleteAll shape: the body decides whether trav moves.",
    "file": "main.c",
    "scope": "purgeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = wl; *trav != NULL;){"
     },
     {
      "kind": "has",
      "text": "if((*trav)->data.hasPaid == 0){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = &wl;",
      "say": "<code>wl</code> is ALREADY the address of main's pointer: <code>trav = wl;</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = *wl;",
      "say": "<code>*wl</code> is the first node, not a link's address: <code>trav = wl;</code>."
     },
     {
      "kind": "not",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: after a delete it would skip the node that slid into place. Step only in the else."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the loop. Still incomplete: the delete and the else.",
    "hints": [
     "for(trav = wl; *trav != NULL;){",
     null,
     null
    ]
   },
   {
    "id": "t4",
    "title": "purgeUnpaid: delete, or step past",
    "instruction": "Hold, unlink, print <code>Purged: &lt;name&gt; (Unpaid fees)</code>, free; else step past. Close the loop.",
    "why": "Print through temp before free; after a delete trav stays, because <code>*trav</code> already holds the next one.",
    "file": "main.c",
    "scope": "purgeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "printf(\"Purged: %s (Unpaid fees)\\n\", temp->data.name);"
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code>, <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(*trav);",
      "say": "After the unlink <code>*trav</code> leads to the NEXT node. The one to free is in <code>temp</code>."
     },
     {
      "kind": "mistake",
      "text": "free(temp); printf(",
      "say": "After <code>free(temp)</code> the record is gone: print first, then free."
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete <code>*trav</code> already holds the next node, unchecked. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too and skips a node. Put it in the <code>else</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "purgeUnpaid done.",
    "hints": [
     "temp = *trav; *trav = temp-&gt;next; printf(...); free(temp);",
     null,
     null
    ]
   }
  ],
  "settings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 "fb-moderation": {
  "tasks": [
   {
    "id": "t1",
    "title": "addComment: the walk",
    "instruction": "Write <code>addComment</code> as far as its walk: declare <code>temp</code> and <code>trav</code>, then walk trav from <code>&amp;p-&gt;comments</code> to the NULL at the end.",
    "why": "Comments go at the end; the list starts at the pointer inside the post.",
    "file": "main.c",
    "scope": "addComment",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a node pointer; trav holds the address of a POINTER: <code>&amp;(*trav)-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = p->comments;",
      "say": "<code>p-&gt;comments</code> is the first node. trav holds a pointer's ADDRESS: <code>&amp;p-&gt;comments</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = &p;",
      "say": "<code>&amp;p</code> is the address of the pointer to the struct, not a link of its list: <code>&amp;p-&gt;comments</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the walk. Still incomplete: the node.",
    "hints": [
     "Level 85.",
     null,
     null
    ]
   },
   {
    "id": "t2",
    "title": "addComment: the node, counted",
    "instruction": "Make the node, check it, fill it, link it at <code>*trav</code>, count it in <code>p-&gt;commentCount</code>, and print <code>Success: Comment added by &lt;username&gt;.</code>.",
    "why": "commentCount is kept by hand, inside the if.",
    "file": "main.c",
    "scope": "addComment",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(commentNode));",
      "alts": [
       "temp = (CommentList)malloc(sizeof(commentNode));",
       "temp = (commentNode*)malloc(sizeof(commentNode));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     },
     {
      "kind": "has",
      "text": "temp->comment = newComment;"
     },
     {
      "kind": "has",
      "text": "temp->next = *trav;",
      "alts": [
       "temp->next = NULL;"
      ]
     },
     {
      "kind": "has",
      "text": "*trav = temp;"
     },
     {
      "kind": "has",
      "text": "p->commentCount++;",
      "alts": [
       "++p->commentCount;",
       "p->commentCount += 1;",
       "p->commentCount = p->commentCount + 1;"
      ]
     },
     {
      "kind": "has",
      "text": "printf(\"Success: Comment added by %s.\\n\", newComment.username);"
     },
     {
      "kind": "mistake",
      "text": "*trav = temp; temp->next = *trav;",
      "say": "After <code>*trav = temp;</code>, <code>*trav</code> IS temp: the node points at itself. Point the node first."
     },
     {
      "kind": "mistake",
      "text": "sizeof(CommentList)",
      "say": "<code>CommentList</code> is a pointer: room for an address. The node is <code>sizeof(commentNode)</code>."
     },
     {
      "kind": "mistake",
      "text": "} p->commentCount++;",
      "say": "Count inside the if: only a record that was really added."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "addComment done.",
    "hints": [
     "Level 86.",
     null,
     null
    ]
   },
   {
    "id": "t3",
    "title": "deleteFlagged: the loop and the test",
    "instruction": "Write <code>deleteFlagged</code> as far as its test: declare <code>temp</code> and <code>trav</code>, loop over every link from <code>&amp;p-&gt;comments</code> with no step, and test <code>isOffensive</code> against 1.",
    "why": "The deleteAll shape: the body decides whether trav moves.",
    "file": "main.c",
    "scope": "deleteFlagged",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = &p->comments; *trav != NULL;){"
     },
     {
      "kind": "has",
      "text": "if((*trav)->comment.isOffensive == 1){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = p->comments;",
      "say": "<code>p-&gt;comments</code> is the first node. trav holds a pointer's ADDRESS: <code>&amp;p-&gt;comments</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = &p;",
      "say": "<code>&amp;p</code> is the address of the pointer to the struct, not a link of its list: <code>&amp;p-&gt;comments</code>."
     },
     {
      "kind": "not",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: after a delete it would skip the node that slid into place. Step only in the else."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the loop. Still incomplete: the delete and the else.",
    "hints": [
     "for(trav = &amp;p-&gt;comments; *trav != NULL;){",
     null,
     null
    ]
   },
   {
    "id": "t4",
    "title": "deleteFlagged: delete, or step past",
    "instruction": "Hold, unlink, print <code>Deleted flagged comment by: &lt;username&gt;</code>, free, count down <code>p-&gt;commentCount</code>; else step past. Close the loop.",
    "why": "Print through temp before free; after a delete trav stays, because <code>*trav</code> already holds the next one.",
    "file": "main.c",
    "scope": "deleteFlagged",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "printf(\"Deleted flagged comment by: %s\\n\", temp->comment.username);"
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "has",
      "text": "p->commentCount--;",
      "alts": [
       "--p->commentCount;",
       "p->commentCount -= 1;",
       "p->commentCount = p->commentCount - 1;"
      ]
     },
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code>, <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(*trav);",
      "say": "After the unlink <code>*trav</code> leads to the NEXT node. The one to free is in <code>temp</code>."
     },
     {
      "kind": "mistake",
      "text": "free(temp); printf(",
      "say": "After <code>free(temp)</code> the record is gone: print first, then free."
     },
     {
      "kind": "mistake",
      "text": "}else{ p->commentCount--;",
      "say": "The else keeps the record: nothing to count down."
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete <code>*trav</code> already holds the next node, unchecked. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too and skips a node. Put it in the <code>else</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "deleteFlagged done.",
    "hints": [
     "temp = *trav; *trav = temp-&gt;next; printf(...); free(temp);",
     null,
     null
    ]
   }
  ],
  "settings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 "fb-rsvp": {
  "tasks": [
   {
    "id": "t1",
    "title": "removeAt: the result and the range",
    "instruction": "<code>removed</code> starts false; open the range check.",
    "why": "One return at the end; a bad index leaves it false.",
    "file": "cancel.c",
    "scope": "removeAt",
    "checks": [
     {
      "kind": "has",
      "text": "bool removed = false;"
     },
     {
      "kind": "has",
      "text": "if(index >= 0 && index < list->length){"
     },
     {
      "kind": "mistake",
      "text": "index <= list->length",
      "say": "The last element is at <code>length - 1</code>: <code>index &lt; list-&gt;length</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: removeAt's check.",
    "hints": [
     "Level 104.",
     null,
     null
    ]
   },
   {
    "id": "t2",
    "title": "removeAt: the delete, one return",
    "instruction": "<code>length--</code>, one memmove left, true; close the if and return <code>removed</code>.",
    "why": "The teacher's deleteElem: count first, then the shift.",
    "file": "cancel.c",
    "scope": "removeAt",
    "checks": [
     {
      "kind": "has",
      "text": "list->length--;",
      "alts": [
       "--list->length;",
       "list->length -= 1;",
       "list->length = list->length - 1;"
      ]
     },
     {
      "kind": "has",
      "text": "memmove(list->items + index, list->items + index + 1, sizeof(Participant) * (list->length - index));",
      "alts": [
       "memmove(&list->items[index], &list->items[index + 1], sizeof(Participant) * (list->length - index));"
      ]
     },
     {
      "kind": "has",
      "text": "removed = true;"
     },
     {
      "kind": "has",
      "text": "return removed;"
     },
     {
      "kind": "mistake",
      "text": "(list->length - index - 1)",
      "say": "Count AFTER <code>list-&gt;length--</code>: <code>list-&gt;length - index</code> is already the number left to move."
     },
     {
      "kind": "mistake",
      "text": "sizeof(ArrayList)",
      "say": "One element is a <code>Participant</code>: <code>sizeof(Participant)</code> times how many."
     },
     {
      "kind": "mistake",
      "text": "memmove(list->items + index + 1, list->items + index,",
      "say": "That shifts RIGHT (an insert). A delete pulls the rest LEFT: to <code>items + index</code>, from <code>items + index + 1</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: removeAt done.",
    "hints": [
     "Level 104.",
     null,
     null
    ]
   },
   {
    "id": "t3",
    "title": "cancel: registered first",
    "instruction": "Search registered with <code>findParticipant</code>; if found (not -1), remove it and say so.",
    "why": "findParticipant is the teacher's search: an index, or -1.",
    "file": "cancel.c",
    "scope": "cancel",
    "checks": [
     {
      "kind": "has",
      "text": "int i = findParticipant(regList, name); if(i != -1){ removeAt(regList, i); printf(\"%s removed from registered list.\\n\", name);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: removed from registered.",
    "hints": [
     "findParticipant(regList, name), then if(i != -1){ removeAt(regList, i); printf(...); }",
     null,
     null
    ]
   },
   {
    "id": "t4",
    "title": "cancel: promote the first one waiting",
    "instruction": "If anyone waits: append items[0] to registered, print it, THEN remove index 0 from the waitlist.",
    "why": "Print before removeAt: the shift puts the next person in items[0].",
    "file": "cancel.c",
    "scope": "cancel",
    "checks": [
     {
      "kind": "has",
      "text": "if(waitList->length > 0){"
     },
     {
      "kind": "has",
      "text": "appendItem(regList, waitList->items[0].name);"
     },
     {
      "kind": "has",
      "text": "printf(\"%s promoted from waitlist to registered.\\n\", waitList->items[0].name);"
     },
     {
      "kind": "has",
      "text": "removeAt(waitList, 0);"
     },
     {
      "kind": "mistake",
      "text": "items[waitList->length - 1]",
      "say": "First come, first served: the first person waiting is <code>items[0]</code>."
     },
     {
      "kind": "mistake",
      "text": "appendItem(waitList,",
      "say": "The name goes INTO registered: <code>appendItem(regList, ...)</code>."
     },
     {
      "kind": "mistake",
      "text": "waitList->length >= 0",
      "say": "An empty waitlist has length 0: promote only when <code>waitList-&gt;length &gt; 0</code>."
     },
     {
      "kind": "mistake",
      "text": "removeAt(waitList, 0); printf(",
      "say": "Print FIRST. After <code>removeAt(waitList, 0)</code> the next person has slid into items[0], and you would print the wrong name."
     },
     {
      "kind": "mistake",
      "text": "removeAt(regList, 0);",
      "say": "The promoted person leaves the WAITLIST: <code>removeAt(waitList, 0)</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the promotion.",
    "hints": [
     "Level 105.",
     null,
     null
    ]
   },
   {
    "id": "t5",
    "title": "cancel: else the waitlist",
    "instruction": "Not registered: search the waitlist the same way; if found, remove it and say so.",
    "why": "The same search on the other list.",
    "file": "cancel.c",
    "scope": "cancel",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ i = findParticipant(waitList, name); if(i != -1){ removeAt(waitList, i); printf(\"%s removed from waitlist.\\n\", name);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: removed from the waitlist.",
    "hints": [
     "}else{ i = findParticipant(waitList, name); if(i != -1){ removeAt(waitList, i); printf(...);",
     null,
     null
    ]
   },
   {
    "id": "t6",
    "title": "cancel: in neither",
    "instruction": "Else: print <code>Error: &lt;name&gt; is not registered or waitlisted.</code> Close both ifs.",
    "why": "Every name ends in exactly one message.",
    "file": "cancel.c",
    "scope": "cancel",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"Error: %s is not registered or waitlisted.\\n\", name);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Workshop RSVP &amp; Waitlist Manager: done, from empty bodies.",
    "hints": [
     "}else{ printf(\"Error: ...\", name); } }",
     null,
     null
    ]
   }
  ],
  "settings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 "fb-flights": {
  "tasks": [
   {
    "id": "t1",
    "title": "Declarations",
    "instruction": "<code>result</code> as nothing found, a plain <code>trav</code>, and <code>i</code>.",
    "why": "A struct to return; a walker that only looks; an index for the array.",
    "file": "flightSearch.c",
    "scope": "findBudgetFlights",
    "checks": [
     {
      "kind": "has",
      "text": "FlightSearchResult result = { NULL, 0 };"
     },
     {
      "kind": "has",
      "text": "FlightNode *trav;"
     },
     {
      "kind": "has",
      "text": "int i;"
     },
     {
      "kind": "mistake",
      "text": "FlightSearchResult result;",
      "say": "Start it as \"nothing found\": <code>FlightSearchResult result = { NULL, 0 };</code>. Every path then returns something sensible."
     },
     {
      "kind": "mistake",
      "text": "result = { 0, NULL }",
      "say": "The struct lists <code>flights</code> first, then <code>count</code>: <code>{ NULL, 0 }</code>."
     },
     {
      "kind": "not",
      "text": "FlightNode **trav;",
      "say": "This function only LOOKS at the flights: a plain <code>FlightNode *trav</code> is enough, as in member(). A pointer to a pointer is for changing links."
     },
     {
      "kind": "not",
      "text": "FlightNode** trav;",
      "say": "This function only LOOKS at the flights: a plain <code>FlightNode *trav</code> is enough, as in member(). A pointer to a pointer is for changing links."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: declarations.",
    "hints": [
     "Level 101.",
     null,
     null
    ]
   },
   {
    "id": "t2",
    "title": "One if around the work",
    "instruction": "Check every input in one <code>if</code> that wraps the rest.",
    "why": "SESE: no early return for a bad input.",
    "file": "flightSearch.c",
    "scope": "findBudgetFlights",
    "checks": [
     {
      "kind": "has",
      "text": "if(network != NULL && totalHubs > 0 && sourceHub >= 0 && sourceHub < totalHubs && destHub >= 0 && destHub < totalHubs && maxBudget >= 0){"
     },
     {
      "kind": "mistake",
      "text": "maxBudget > 0",
      "say": "A budget of 0 is still a budget: <code>maxBudget &gt;= 0</code>."
     },
     {
      "kind": "mistake",
      "text": "sourceHub <= totalHubs",
      "say": "Hubs run from 0 to totalHubs - 1: <code>sourceHub &lt; totalHubs</code>."
     },
     {
      "kind": "mistake",
      "text": "destHub <= totalHubs",
      "say": "Hubs run from 0 to totalHubs - 1: <code>destHub &lt; totalHubs</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the validation.",
    "hints": [
     "Level 102.",
     null,
     null
    ]
   },
   {
    "id": "t3",
    "title": "Count",
    "instruction": "Walk from <code>*network</code>; count every flight that fits.",
    "why": "The count says how big the array must be.",
    "file": "flightSearch.c",
    "scope": "findBudgetFlights",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = *network; trav != NULL; trav = trav->next){"
     },
     {
      "kind": "has",
      "text": "if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub\n   && trav->flightCostUsd <= maxBudget){"
     },
     {
      "kind": "has",
      "text": "result.count++;",
      "alts": [
       "++result.count;",
       "result.count += 1;",
       "result.count = result.count + 1;"
      ]
     },
     {
      "kind": "mistake",
      "text": "(trav = network;",
      "say": "<code>network</code> is the ADDRESS of the head pointer (a <code>FlightNode **</code>). A plain trav starts on the first flight itself: <code>trav = *network</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = &network;",
      "say": "<code>&amp;network</code> is the address of this function's own parameter. The first flight is <code>*network</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = &(*trav)->next",
      "say": "That is the step of a pointer-to-pointer trav. A plain trav steps with <code>trav = trav-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = trav->next",
      "say": "trav is a plain <code>FlightNode *</code> here: ask <code>trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "flightCostUsd < maxBudget",
      "say": "A cost EQUAL to the budget fits (Test 2 is an exact match): <code>&lt;=</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the count.",
    "hints": [
     "Level 102.",
     null,
     null
    ]
   },
   {
    "id": "t4",
    "title": "Allocate and check",
    "instruction": "If any fit: room for that many pointers, then the malloc check.",
    "why": "An array of addresses, not of flights.",
    "file": "flightSearch.c",
    "scope": "findBudgetFlights",
    "checks": [
     {
      "kind": "has",
      "text": "if(result.count > 0){"
     },
     {
      "kind": "has",
      "text": "result.flights = malloc(sizeof(FlightNode *) * result.count);",
      "alts": [
       "result.flights = (FlightNode **)malloc(sizeof(FlightNode *) * result.count);",
       "result.flights = malloc(result.count * sizeof(FlightNode *));"
      ]
     },
     {
      "kind": "has",
      "text": "if(result.flights != NULL){"
     },
     {
      "kind": "mistake",
      "text": "malloc(sizeof(FlightNode) *",
      "say": "That is room for whole flights. The array holds POINTERS to flights already in the list: <code>sizeof(FlightNode *)</code>."
     },
     {
      "kind": "mistake",
      "text": "malloc(sizeof(FlightNode *));",
      "say": "Room for one pointer only. You need <code>result.count</code> of them: <code>sizeof(FlightNode *) * result.count</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the array.",
    "hints": [
     "Level 103.",
     null,
     null
    ]
   },
   {
    "id": "t5",
    "title": "Fill, or count 0",
    "instruction": "Walk again storing each match's pointer; else (no memory) count 0. Close both ifs.",
    "why": "Same walk, same test, same flights, in order.",
    "file": "flightSearch.c",
    "scope": "findBudgetFlights",
    "checks": [
     {
      "kind": "has",
      "text": "i = 0;"
     },
     {
      "kind": "has",
      "text": "for(trav = *network; trav != NULL; trav = trav->next){"
     },
     {
      "kind": "has",
      "text": "if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub\n   && trav->flightCostUsd <= maxBudget){"
     },
     {
      "kind": "has",
      "text": "result.flights[i] = trav;"
     },
     {
      "kind": "has",
      "text": "i++;",
      "alts": [
       "++i;",
       "i += 1;",
       "i = i + 1;"
      ]
     },
     {
      "kind": "has",
      "text": "}else{ result.count = 0;"
     },
     {
      "kind": "mistake",
      "text": "(trav = network;",
      "say": "<code>network</code> is the ADDRESS of the head pointer (a <code>FlightNode **</code>). A plain trav starts on the first flight itself: <code>trav = *network</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = &network;",
      "say": "<code>&amp;network</code> is the address of this function's own parameter. The first flight is <code>*network</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = &(*trav)->next",
      "say": "That is the step of a pointer-to-pointer trav. A plain trav steps with <code>trav = trav-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = trav->next",
      "say": "trav is a plain <code>FlightNode *</code> here: ask <code>trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "flightCostUsd < maxBudget",
      "say": "A cost EQUAL to the budget fits (Test 2 is an exact match): <code>&lt;=</code>."
     },
     {
      "kind": "mistake",
      "text": "result.flights[i] = *trav;",
      "say": "Store the POINTER, <code>trav</code>. <code>*trav</code> would be a copy of the whole flight, and the array holds addresses."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: filled.",
    "hints": [
     "Level 103.",
     null,
     null
    ]
   },
   {
    "id": "t6",
    "title": "One return",
    "instruction": "Close the validation if; return <code>result</code>, once.",
    "why": "One exit for every path.",
    "file": "flightSearch.c",
    "scope": "findBudgetFlights",
    "checks": [
     {
      "kind": "has",
      "text": "return result;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Flight Connections Budget Search: done, from an empty body.",
    "hints": [
     "Level 102.",
     null,
     null
    ]
   }
  ],
  "settings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 "fb-lobby": {
  "tasks": [
   {
    "id": "t1",
    "title": "The loop and the test",
    "instruction": "Declare <code>temp</code> and <code>trav</code>; loop over every link from <code>server</code> with no step; test the ping, strictly greater than <code>maxPing</code>.",
    "why": "deleteAll's shape: the body decides whether trav moves.",
    "file": "main.c",
    "scope": "kickLaggers",
    "checks": [
     {
      "kind": "has",
      "text": "PlayerList temp;"
     },
     {
      "kind": "has",
      "text": "PlayerList* trav;"
     },
     {
      "kind": "has",
      "text": "for(trav = server; *trav != NULL;){"
     },
     {
      "kind": "has",
      "text": "if((*trav)->player.ping > maxPing){"
     },
     {
      "kind": "mistake",
      "text": "->player.ping >= maxPing",
      "say": "STRICTLY greater: a ping equal to the max stays (Test 3)."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->ping",
      "say": "ping is inside the record <code>player</code>: <code>(*trav)-&gt;player.ping</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav = &server;",
      "say": "<code>server</code> is ALREADY the address of main's pointer: <code>trav = server;</code>."
     },
     {
      "kind": "not",
      "text": "*trav != NULL; trav = &(*trav)->nextPlayer)",
      "say": "No step in the header: it would move trav after a kick too, skipping the player who just slid into place. The else moves trav."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the loop. Still incomplete: the kick and the else.",
    "hints": [
     "for(trav = server; *trav != NULL;){",
     null,
     null
    ]
   },
   {
    "id": "t2",
    "title": "Kick: unlink, print, free",
    "instruction": "Hold the player in <code>temp</code>, unlink it (<code>*trav = temp-&gt;nextPlayer</code>), print <code>Kicked: &lt;username&gt; (Ping: &lt;ping&gt;)</code>, free it.",
    "why": "Print through temp BEFORE free: after free the player is gone.",
    "file": "main.c",
    "scope": "kickLaggers",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->nextPlayer;",
      "alts": [
       "*trav = (*trav)->nextPlayer;"
      ]
     },
     {
      "kind": "has",
      "text": "printf(\"Kicked: %s (Ping: %d)\\n\", temp->player.username, temp->player.ping);"
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->nextPlayer;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;nextPlayer</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(temp); printf(",
      "say": "Print first: after <code>free(temp)</code> its username is gone."
     },
     {
      "kind": "mistake",
      "text": "->next;",
      "say": "This node's link is called <code>nextPlayer</code> (server.h)."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Checkpoint: the kick. Still incomplete: the else.",
    "hints": [
     "temp = *trav; *trav = temp-&gt;nextPlayer; printf(...); free(temp);",
     null,
     null
    ]
   },
   {
    "id": "t3",
    "title": "Else step past",
    "instruction": "Else: step past the player who stays. Close the loop.",
    "why": "After a kick trav stays: <code>*trav</code> already holds the next player, not yet checked, so two laggers side by side are both kicked.",
    "file": "main.c",
    "scope": "kickLaggers",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->nextPlayer;"
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->nextPlayer;",
      "say": "After a kick, <code>*trav</code> ALREADY holds the next player. Stepping now skips them. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->nextPlayer;",
      "say": "A step after the if runs after a kick too, and skips the player who slid into place. Put it in an <code>else</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Gaming Server Cleanup: done, from an empty body.",
    "hints": [
     "}else{ trav = &amp;(*trav)-&gt;nextPlayer; }",
     null,
     null
    ]
   }
  ],
  "settings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 }
};

const CSFB_TESTS = {"fb-waitlist":[{"name":"Test case 1","stdin":"5\nADD 20230002 Bob 0\nADD 20230004 Diana 1\nADD 20230001 Alice 1\nADD 20230003 Charlie 0\nPURGE\n","expected":"Success: Bob added to waitlist.\nSuccess: Diana added to waitlist.\nSuccess: Alice added to waitlist.\nSuccess: Charlie added to waitlist.\nPurged: Bob (Unpaid fees)\nPurged: Charlie (Unpaid fees)\n\n--- FINAL WAITLIST ---\n[20230001] Alice           - Cleared\n[20230004] Diana           - Cleared"},{"name":"Test case 2","stdin":"3\nADD 19101010 Edward 1\nADD 19101010 Edward 1\nADD 19101011 Frank 1\n","expected":"Success: Edward added to waitlist.\nError: Student 19101010 is already on the waitlist.\nSuccess: Frank added to waitlist.\n\n--- FINAL WAITLIST ---\n[19101010] Edward          - Cleared\n[19101011] Frank           - Cleared"},{"name":"Test case 3","stdin":"5\nADD 1001 Greg 0\nADD 1002 Hannah 0\nADD 1003 Ian 0\nADD 1004 Jenny 0\nPURGE\n","expected":"Success: Greg added to waitlist.\nSuccess: Hannah added to waitlist.\nSuccess: Ian added to waitlist.\nSuccess: Jenny added to waitlist.\nPurged: Greg (Unpaid fees)\nPurged: Hannah (Unpaid fees)\nPurged: Ian (Unpaid fees)\nPurged: Jenny (Unpaid fees)\n\n--- FINAL WAITLIST ---\nThe waitlist is empty."},{"name":"Test case 4","stdin":"4\nADD 8888 Kara 1\nADD 9999 Liam 1\nADD 7777 Mia 1\nPURGE\n","expected":"Success: Kara added to waitlist.\nSuccess: Liam added to waitlist.\nSuccess: Mia added to waitlist.\n\n--- FINAL WAITLIST ---\n[7777] Mia             - Cleared\n[8888] Kara            - Cleared\n[9999] Liam            - Cleared"},{"name":"Test case 5","stdin":"6\nADD 5001 Ned 0\nPURGE\nADD 5002 Olive 1\nADD 5003 Pete 0\nPURGE\nADD 5004 Quinn 1\n","expected":"Success: Ned added to waitlist.\nPurged: Ned (Unpaid fees)\nSuccess: Olive added to waitlist.\nSuccess: Pete added to waitlist.\nPurged: Pete (Unpaid fees)\nSuccess: Quinn added to waitlist.\n\n--- FINAL WAITLIST ---\n[5002] Olive           - Cleared\n[5004] Quinn           - Cleared"}],"fb-moderation":[{"name":"Test case 1","stdin":"4\nADD C01 Hater1 1 Awful_code\nADD C02 Hater2 1 Uninstall_plz\nADD C03 Hater3 1 Trash\nMODERATE\n","expected":"Success: Comment added by Hater1.\nSuccess: Comment added by Hater2.\nSuccess: Comment added by Hater3.\nDeleted flagged comment by: Hater1\nDeleted flagged comment by: Hater2\nDeleted flagged comment by: Hater3\n\n--- POST DETAILS ---\nAuthor: CrisMilitante\nContent: Just_finished_coding_my_Linked_List_project!\nTotal Comments: 0\n--- COMMENT SECTION ---\n[No comments yet]"},{"name":"Test case 2","stdin":"5\nADD C01 Alice 0 Great_job!\nADD C02 Bob 0 Keep_it_up!\nADD C03 Troll99 1 U_suck_lol\nADD C04 Charlie 0 Nice_work!\nMODERATE\n","expected":"Success: Comment added by Alice.\nSuccess: Comment added by Bob.\nSuccess: Comment added by Troll99.\nSuccess: Comment added by Charlie.\nDeleted flagged comment by: Troll99\n\n--- POST DETAILS ---\nAuthor: CrisMilitante\nContent: Just_finished_coding_my_Linked_List_project!\nTotal Comments: 3\n--- COMMENT SECTION ---\nAlice: Great_job!\nBob: Keep_it_up!\nCharlie: Nice_work!"},{"name":"Test case 3","stdin":"5\nADD C01 GoodGuy 0 First!\nADD C02 Spammer1 1 Buy_crypto!\nADD C03 Spammer2 1 Scam_link_here\nADD C04 Spammer3 1 Follow_me_plz\nMODERATE\n","expected":"Success: Comment added by GoodGuy.\nSuccess: Comment added by Spammer1.\nSuccess: Comment added by Spammer2.\nSuccess: Comment added by Spammer3.\nDeleted flagged comment by: Spammer1\nDeleted flagged comment by: Spammer2\nDeleted flagged comment by: Spammer3\n\n--- POST DETAILS ---\nAuthor: CrisMilitante\nContent: Just_finished_coding_my_Linked_List_project!\nTotal Comments: 1\n--- COMMENT SECTION ---\nGoodGuy: First!"},{"name":"Test case 4","stdin":"4\nADD X01 HappyDev 0 Looks_great!\nADD X02 Student 0 Helped_me_a_lot!\nMODERATE\nADD X03 Mentor 0 Clean_logic!\n","expected":"Success: Comment added by HappyDev.\nSuccess: Comment added by Student.\nSuccess: Comment added by Mentor.\n\n--- POST DETAILS ---\nAuthor: CrisMilitante\nContent: Just_finished_coding_my_Linked_List_project!\nTotal Comments: 3\n--- COMMENT SECTION ---\nHappyDev: Looks_great!\nStudent: Helped_me_a_lot!\nMentor: Clean_logic!"},{"name":"Test case 5","stdin":"6\nADD 001 UserA 0 Hello\nADD 002 UserB 1 Spam\nMODERATE\nADD 003 UserC 1 More_Spam\nMODERATE\nADD 004 UserD 0 Bye\n","expected":"Success: Comment added by UserA.\nSuccess: Comment added by UserB.\nDeleted flagged comment by: UserB\nSuccess: Comment added by UserC.\nDeleted flagged comment by: UserC\nSuccess: Comment added by UserD.\n\n--- POST DETAILS ---\nAuthor: CrisMilitante\nContent: Just_finished_coding_my_Linked_List_project!\nTotal Comments: 2\n--- COMMENT SECTION ---\nUserA: Hello\nUserD: Bye"}],"fb-rsvp":[{"name":"Test case 1 (cancel registered with waitlist promotion)","stdin":"1\n","expected":"Enter test case number (1-5):\n  1 - Cancel registered with waitlist promotion\n  2 - Cancel registered with empty waitlist\n  3 - Cancel waitlisted person\n  4 - Cancel non-existent person\n  5 - Cancel last person in waitlist\nChoice: === Test 1: Cancel Registered Person with Waitlist Promotion ===\nBefore:\nRegistered List (5/5):\n  1. P1\n  2. P2\n  3. P3\n  4. P4\n  5. P5\nWaitlist (2/5):\n  1. W1\n  2. W2\nP3 removed from registered list.\nW1 promoted from waitlist to registered.\n\nAfter cancelling P3:\nRegistered List (5/5):\n  1. P1\n  2. P2\n  3. P4\n  4. P5\n  5. W1\nWaitlist (1/5):\n  1. W2\n(Expected: P3 removed, W1 promoted, W2 now first on waitlist)"},{"name":"Test case 2 (cancel registered with empty waitlist)","stdin":"2\n","expected":"Enter test case number (1-5):\n  1 - Cancel registered with waitlist promotion\n  2 - Cancel registered with empty waitlist\n  3 - Cancel waitlisted person\n  4 - Cancel non-existent person\n  5 - Cancel last person in waitlist\nChoice: === Test 2: Cancel Registered Person with Empty Waitlist ===\nBefore:\nRegistered List (5/5):\n  1. P1\n  2. P2\n  3. P3\n  4. P4\n  5. P5\nWaitlist (0/5):\n  (empty)\nP2 removed from registered list.\n\nAfter cancelling P2:\nRegistered List (4/5):\n  1. P1\n  2. P3\n  3. P4\n  4. P5\nWaitlist (0/5):\n  (empty)\n(Expected: P2 removed, list now 4, waitlist empty)"},{"name":"Test case 3 (cancel waitlisted person)","stdin":"3\n","expected":"Enter test case number (1-5):\n  1 - Cancel registered with waitlist promotion\n  2 - Cancel registered with empty waitlist\n  3 - Cancel waitlisted person\n  4 - Cancel non-existent person\n  5 - Cancel last person in waitlist\nChoice: === Test 3: Cancel Waitlisted Person ===\nBefore:\nRegistered List (5/5):\n  1. P1\n  2. P2\n  3. P3\n  4. P4\n  5. P5\nWaitlist (3/5):\n  1. W1\n  2. W2\n  3. W3\nW2 removed from waitlist.\n\nAfter cancelling W2:\nRegistered List (5/5):\n  1. P1\n  2. P2\n  3. P3\n  4. P4\n  5. P5\nWaitlist (2/5):\n  1. W1\n  2. W3\n(Expected: W2 removed, W1 stays first, W3 moves to second, reg unchanged)"},{"name":"Test case 4 (cancel non-existent person)","stdin":"4\n","expected":"Enter test case number (1-5):\n  1 - Cancel registered with waitlist promotion\n  2 - Cancel registered with empty waitlist\n  3 - Cancel waitlisted person\n  4 - Cancel non-existent person\n  5 - Cancel last person in waitlist\nChoice: === Test 4: Cancel Non-Existent Person ===\nBefore:\nRegistered List (1/5):\n  1. Alice\nWaitlist (1/5):\n  1. Bob\nAttempting to cancel 'Charlie':\nError: Charlie is not registered or waitlisted.\n\nAfter attempt:\nRegistered List (1/5):\n  1. Alice\nWaitlist (1/5):\n  1. Bob\n(Expected: Error message, lists unchanged)"},{"name":"Test case 5 (cancel last person in waitlist)","stdin":"5\n","expected":"Enter test case number (1-5):\n  1 - Cancel registered with waitlist promotion\n  2 - Cancel registered with empty waitlist\n  3 - Cancel waitlisted person\n  4 - Cancel non-existent person\n  5 - Cancel last person in waitlist\nChoice: === Test 5: Cancel Last Person in Waitlist ===\nBefore:\nRegistered List (5/5):\n  1. P1\n  2. P2\n  3. P3\n  4. P4\n  5. P5\nWaitlist (1/5):\n  1. Only\nOnly removed from waitlist.\n\nAfter cancelling Only:\nRegistered List (5/5):\n  1. P1\n  2. P2\n  3. P3\n  4. P4\n  5. P5\nWaitlist (0/5):\n  (empty)\n(Expected: Waitlist empty, reg unchanged)"}],"fb-flights":[{"name":"Test case 1 (under budget, single match)","stdin":"1\n","expected":"--- Flight Network ---\nSrc 6 -> Dst 0, cost 500\nSrc 5 -> Dst 6, cost 100\nSrc 4 -> Dst 5, cost 250\nSrc 3 -> Dst 5, cost 150\nSrc 2 -> Dst 4, cost 350\nSrc 2 -> Dst 3, cost 100\nSrc 1 -> Dst 4, cost 400\nSrc 1 -> Dst 3, cost 250\nSrc 0 -> Dst 3, cost 180\nSrc 0 -> Dst 3, cost 200\nSrc 0 -> Dst 2, cost 300\nSrc 0 -> Dst 1, cost 150\n------------------------------------\n\nFlight Budget Search Menu\n  1 – Test 1 (under budget, single match)\n  2 – Test 2 (exact match)\n  3 – Test 3 (multiple matches)\n  4 – Test 4 (non‑existent route)\n  5 – Test 5 (out‑of‑bounds source)\n  0 – Exit\nEnter your choice:\n--- Test 1 ---\nSrc=0, Dest=1, Budget=200 =>   Route 1: cost $150\nGoodbye."},{"name":"Test case 2 (exact match)","stdin":"2\n","expected":"--- Flight Network ---\nSrc 6 -> Dst 0, cost 500\nSrc 5 -> Dst 6, cost 100\nSrc 4 -> Dst 5, cost 250\nSrc 3 -> Dst 5, cost 150\nSrc 2 -> Dst 4, cost 350\nSrc 2 -> Dst 3, cost 100\nSrc 1 -> Dst 4, cost 400\nSrc 1 -> Dst 3, cost 250\nSrc 0 -> Dst 3, cost 180\nSrc 0 -> Dst 3, cost 200\nSrc 0 -> Dst 2, cost 300\nSrc 0 -> Dst 1, cost 150\n------------------------------------\n\nFlight Budget Search Menu\n  1 – Test 1 (under budget, single match)\n  2 – Test 2 (exact match)\n  3 – Test 3 (multiple matches)\n  4 – Test 4 (non‑existent route)\n  5 – Test 5 (out‑of‑bounds source)\n  0 – Exit\nEnter your choice:\n--- Test 2 ---\nSrc=0, Dest=2, Budget=300 =>   Route 1: cost $300\nGoodbye."},{"name":"Test case 3 (multiple matches)","stdin":"3\n","expected":"--- Flight Network ---\nSrc 6 -> Dst 0, cost 500\nSrc 5 -> Dst 6, cost 100\nSrc 4 -> Dst 5, cost 250\nSrc 3 -> Dst 5, cost 150\nSrc 2 -> Dst 4, cost 350\nSrc 2 -> Dst 3, cost 100\nSrc 1 -> Dst 4, cost 400\nSrc 1 -> Dst 3, cost 250\nSrc 0 -> Dst 3, cost 180\nSrc 0 -> Dst 3, cost 200\nSrc 0 -> Dst 2, cost 300\nSrc 0 -> Dst 1, cost 150\n------------------------------------\n\nFlight Budget Search Menu\n  1 – Test 1 (under budget, single match)\n  2 – Test 2 (exact match)\n  3 – Test 3 (multiple matches)\n  4 – Test 4 (non‑existent route)\n  5 – Test 5 (out‑of‑bounds source)\n  0 – Exit\nEnter your choice:\n--- Test 3 ---\nSrc=0, Dest=3, Budget=200 =>   Route 1: cost $180\n  Route 2: cost $200\nGoodbye."},{"name":"Test case 4 (non-existent route)","stdin":"4\n","expected":"--- Flight Network ---\nSrc 6 -> Dst 0, cost 500\nSrc 5 -> Dst 6, cost 100\nSrc 4 -> Dst 5, cost 250\nSrc 3 -> Dst 5, cost 150\nSrc 2 -> Dst 4, cost 350\nSrc 2 -> Dst 3, cost 100\nSrc 1 -> Dst 4, cost 400\nSrc 1 -> Dst 3, cost 250\nSrc 0 -> Dst 3, cost 180\nSrc 0 -> Dst 3, cost 200\nSrc 0 -> Dst 2, cost 300\nSrc 0 -> Dst 1, cost 150\n------------------------------------\n\nFlight Budget Search Menu\n  1 – Test 1 (under budget, single match)\n  2 – Test 2 (exact match)\n  3 – Test 3 (multiple matches)\n  4 – Test 4 (non‑existent route)\n  5 – Test 5 (out‑of‑bounds source)\n  0 – Exit\nEnter your choice:\n--- Test 4 ---\nSrc=0, Dest=4, Budget=500 => NULL\nGoodbye."},{"name":"Test case 5 (out-of-bounds source)","stdin":"5\n","expected":"--- Flight Network ---\nSrc 6 -> Dst 0, cost 500\nSrc 5 -> Dst 6, cost 100\nSrc 4 -> Dst 5, cost 250\nSrc 3 -> Dst 5, cost 150\nSrc 2 -> Dst 4, cost 350\nSrc 2 -> Dst 3, cost 100\nSrc 1 -> Dst 4, cost 400\nSrc 1 -> Dst 3, cost 250\nSrc 0 -> Dst 3, cost 180\nSrc 0 -> Dst 3, cost 200\nSrc 0 -> Dst 2, cost 300\nSrc 0 -> Dst 1, cost 150\n------------------------------------\n\nFlight Budget Search Menu\n  1 – Test 1 (under budget, single match)\n  2 – Test 2 (exact match)\n  3 – Test 3 (multiple matches)\n  4 – Test 4 (non‑existent route)\n  5 – Test 5 (out‑of‑bounds source)\n  0 – Exit\nEnter your choice:\n--- Test 5 ---\nSrc=99, Dest=2, Budget=300 => NULL (graceful return)\nGoodbye."}],"fb-lobby":[{"name":"Test case 1 (two laggers, apart)","stdin":"100\n4\nP01 NoobSlayer 45\nP02 LagKing 250\nP03 TryHard 12\nP04 WifiDrop 105\n","expected":"--- SERVER CLEANUP LOG ---\nKicked: LagKing (Ping: 250)\nKicked: WifiDrop (Ping: 105)\n\n--- ACTIVE LOBBY ---\n[P01] NoobSlayer      - 45 ms\n[P03] TryHard         - 12 ms"},{"name":"Test case 2 (three laggers in a row)","stdin":"80\n4\nP01 RubberBand 150\nP02 FrameDrop 99\nP03 RageQuit 300\nP04 SmoothPing 20\n","expected":"--- SERVER CLEANUP LOG ---\nKicked: RubberBand (Ping: 150)\nKicked: FrameDrop (Ping: 99)\nKicked: RageQuit (Ping: 300)\n\n--- ACTIVE LOBBY ---\n[P04] SmoothPing      - 20 ms"},{"name":"Test case 3 (a ping equal to the max stays)","stdin":"120\n3\nP01 FastBoi 15\nP02 EdgeCase1 120\nP03 EdgeCase2 120\n","expected":"--- SERVER CLEANUP LOG ---\n\n--- ACTIVE LOBBY ---\n[P01] FastBoi         - 15 ms\n[P02] EdgeCase1       - 120 ms\n[P03] EdgeCase2       - 120 ms"},{"name":"Test case 4 (everyone kicked)","stdin":"50\n3\nP01 HeavyLag 800\nP02 Spike 400\nP03 Disconnect 999\n","expected":"--- SERVER CLEANUP LOG ---\nKicked: HeavyLag (Ping: 800)\nKicked: Spike (Ping: 400)\nKicked: Disconnect (Ping: 999)\n\n--- ACTIVE LOBBY ---\nThe server is completely empty."},{"name":"Test case 5 (no one kicked)","stdin":"200\n3\nP01 LAN_Party 5\nP02 FiberOptic 10\nP03 Streamer 15\n","expected":"--- SERVER CLEANUP LOG ---\n\n--- ACTIVE LOBBY ---\n[P01] LAN_Party       - 5 ms\n[P02] FiberOptic      - 10 ms\n[P03] Streamer        - 15 ms"}],"fb-bp-insertfirst":[{"name":"a typical run","stdin":"6\nINSERTFIRST github 26\nINSERTFIRST news 27\nINSERTFIRST google 25\nINSERTFIRST github 9\nINSERTFIRST youtube 27\nSHOW\n","expected":"Visited: github(26)\nVisited: news(27)\nVisited: google(25)\nVisited: github(9)\nVisited: youtube(27)\nHistory: youtube(27), github(9), google(25), news(27), github(26)\n\n--- FINAL ---\nHistory: youtube(27), github(9), google(25), news(27), github(26)"},{"name":"duplicates side by side","stdin":"7\nINSERTFIRST news 4\nINSERTFIRST mail 4\nINSERTFIRST news 30\nINSERTFIRST reddit 4\nINSERTFIRST mail 1\nINSERTFIRST news 4\nSHOW\n","expected":"Visited: news(4)\nVisited: mail(4)\nVisited: news(30)\nVisited: reddit(4)\nVisited: mail(1)\nVisited: news(4)\nHistory: news(4), mail(1), reddit(4), news(30), mail(4), news(4)\n\n--- FINAL ---\nHistory: news(4), mail(1), reddit(4), news(30), mail(4), news(4)"},{"name":"starting empty","stdin":"4\nSHOW\nINSERTFIRST youtube 6\nINSERTFIRST news 4\nSHOW\n","expected":"History: (empty)\nVisited: youtube(6)\nVisited: news(4)\nHistory: news(4), youtube(6)\n\n--- FINAL ---\nHistory: news(4), youtube(6)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST youtube 14\nINSERTFIRST mail 27\nINSERTFIRST maps 22\nINSERTFIRST mail 27\nINSERTFIRST youtube 22\nINSERTFIRST github 30\nINSERTFIRST wiki 11\nINSERTFIRST youtube 25\nINSERTFIRST google 20\nINSERTFIRST news 27\nINSERTFIRST mail 27\nINSERTFIRST news 22\nINSERTFIRST news 20\nINSERTFIRST reddit 4\nINSERTFIRST reddit 25\nSHOW\nINSERTFIRST wiki 3\n","expected":"Visited: youtube(14)\nVisited: mail(27)\nVisited: maps(22)\nVisited: mail(27)\nVisited: youtube(22)\nVisited: github(30)\nVisited: wiki(11)\nVisited: youtube(25)\nVisited: google(20)\nVisited: news(27)\nVisited: mail(27)\nVisited: news(22)\nVisited: news(20)\nVisited: reddit(4)\nVisited: reddit(25)\nHistory: reddit(25), reddit(4), news(20), news(22), mail(27), news(27), google(20), youtube(25), wiki(11), github(30), youtube(22), mail(27), maps(22), mail(27), youtube(14)\nVisited: wiki(3)\n\n--- FINAL ---\nHistory: wiki(3), reddit(25), reddit(4), news(20), news(22), mail(27), news(27), google(20), youtube(25), wiki(11), github(30), youtube(22), mail(27), maps(22), mail(27), youtube(14)"},{"name":"a single record","stdin":"4\nINSERTFIRST wiki 27\nSHOW\nINSERTFIRST maps 15\nINSERTFIRST youtube 25\n","expected":"Visited: wiki(27)\nHistory: wiki(27)\nVisited: maps(15)\nVisited: youtube(25)\n\n--- FINAL ---\nHistory: youtube(25), maps(15), wiki(27)"}],"fb-bp-insertlast":[{"name":"a typical run","stdin":"6\nINSERTLAST Nina 5\nINSERTLAST Migo 5\nINSERTLAST Nina 2\nINSERTLAST Nina 1\nINSERTLAST Sam 5\nSHOW\n","expected":"Queued: Nina(5)\nQueued: Migo(5)\nQueued: Nina(2)\nQueued: Nina(1)\nQueued: Sam(5)\nQueue: Nina(5), Migo(5), Nina(2), Nina(1), Sam(5)\n\n--- FINAL ---\nQueue: Nina(5), Migo(5), Nina(2), Nina(1), Sam(5)"},{"name":"duplicates side by side","stdin":"7\nINSERTLAST Lara 4\nINSERTLAST Rina 4\nINSERTLAST Lara 4\nINSERTLAST Tess 4\nINSERTLAST Rina 1\nINSERTLAST Lara 4\nSHOW\n","expected":"Queued: Lara(4)\nQueued: Rina(4)\nQueued: Lara(4)\nQueued: Tess(4)\nQueued: Rina(1)\nQueued: Lara(4)\nQueue: Lara(4), Rina(4), Lara(4), Tess(4), Rina(1), Lara(4)\n\n--- FINAL ---\nQueue: Lara(4), Rina(4), Lara(4), Tess(4), Rina(1), Lara(4)"},{"name":"starting empty","stdin":"4\nSHOW\nINSERTLAST Oscar 5\nINSERTLAST Nina 4\nSHOW\n","expected":"Queue: (empty)\nQueued: Oscar(5)\nQueued: Nina(4)\nQueue: Oscar(5), Nina(4)\n\n--- FINAL ---\nQueue: Oscar(5), Nina(4)"},{"name":"a longer mix","stdin":"17\nINSERTLAST Tess 4\nINSERTLAST Tess 1\nINSERTLAST Lara 2\nINSERTLAST Paolo 2\nINSERTLAST Oscar 3\nSHOW\nINSERTLAST Rina 4\nINSERTLAST Paolo 5\nSHOW\nINSERTLAST Rina 2\nSHOW\nINSERTLAST Rina 5\nINSERTLAST Rina 5\nINSERTLAST Paolo 2\nINSERTLAST Nina 2\nINSERTLAST Migo 1\nSHOW\n","expected":"Queued: Tess(4)\nQueued: Tess(1)\nQueued: Lara(2)\nQueued: Paolo(2)\nQueued: Oscar(3)\nQueue: Tess(4), Tess(1), Lara(2), Paolo(2), Oscar(3)\nQueued: Rina(4)\nQueued: Paolo(5)\nQueue: Tess(4), Tess(1), Lara(2), Paolo(2), Oscar(3), Rina(4), Paolo(5)\nQueued: Rina(2)\nQueue: Tess(4), Tess(1), Lara(2), Paolo(2), Oscar(3), Rina(4), Paolo(5), Rina(2)\nQueued: Rina(5)\nQueued: Rina(5)\nQueued: Paolo(2)\nQueued: Nina(2)\nQueued: Migo(1)\nQueue: Tess(4), Tess(1), Lara(2), Paolo(2), Oscar(3), Rina(4), Paolo(5), Rina(2), Rina(5), Rina(5), Paolo(2), Nina(2), Migo(1)\n\n--- FINAL ---\nQueue: Tess(4), Tess(1), Lara(2), Paolo(2), Oscar(3), Rina(4), Paolo(5), Rina(2), Rina(5), Rina(5), Paolo(2), Nina(2), Migo(1)"},{"name":"a single record","stdin":"4\nINSERTLAST Nina 3\nSHOW\nINSERTLAST Sam 2\nINSERTLAST Migo 4\n","expected":"Queued: Nina(3)\nQueue: Nina(3)\nQueued: Sam(2)\nQueued: Migo(4)\n\n--- FINAL ---\nQueue: Nina(3), Sam(2), Migo(4)"}],"fb-bp-insertsorted":[{"name":"a typical run","stdin":"6\nINSERTSORTED Dino 123\nINSERTSORTED Dino 144\nINSERTSORTED Dino 144\nINSERTSORTED Dino 142\nINSERTSORTED Ben 144\nSHOW\n","expected":"Lined up: Dino(123)\nLined up: Dino(144)\nLined up: Dino(144)\nLined up: Dino(142)\nLined up: Ben(144)\nLine: Dino(123), Dino(142), Dino(144), Dino(144), Ben(144)\n\n--- FINAL ---\nLine: Dino(123), Dino(142), Dino(144), Dino(144), Ben(144)"},{"name":"duplicates side by side","stdin":"7\nINSERTSORTED Hugo 122\nINSERTSORTED Dino 122\nINSERTSORTED Hugo 150\nINSERTSORTED Carla 122\nINSERTSORTED Dino 121\nINSERTSORTED Hugo 122\nSHOW\n","expected":"Lined up: Hugo(122)\nLined up: Dino(122)\nLined up: Hugo(150)\nLined up: Carla(122)\nLined up: Dino(121)\nLined up: Hugo(122)\nLine: Dino(121), Hugo(122), Dino(122), Carla(122), Hugo(122), Hugo(150)\n\n--- FINAL ---\nLine: Dino(121), Hugo(122), Dino(122), Carla(122), Hugo(122), Hugo(150)"},{"name":"starting empty","stdin":"4\nSHOW\nINSERTSORTED Fred 136\nINSERTSORTED Dino 142\nSHOW\n","expected":"Line: (empty)\nLined up: Fred(136)\nLined up: Dino(142)\nLine: Fred(136), Dino(142)\n\n--- FINAL ---\nLine: Fred(136), Dino(142)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Dino 121\nINSERTSORTED Hugo 149\nINSERTSORTED Ella 144\nINSERTSORTED Dino 149\nINSERTSORTED Ben 134\nINSERTSORTED Ella 144\nSHOW\nINSERTSORTED Dino 144\nINSERTSORTED Dino 149\nINSERTSORTED Ana 122\nINSERTSORTED Ben 146\nSHOW\nINSERTSORTED Dino 146\nINSERTSORTED Hugo 140\nSHOW\nINSERTSORTED Fred 135\nSHOW\n","expected":"Lined up: Dino(121)\nLined up: Hugo(149)\nLined up: Ella(144)\nLined up: Dino(149)\nLined up: Ben(134)\nLined up: Ella(144)\nLine: Dino(121), Ben(134), Ella(144), Ella(144), Hugo(149), Dino(149)\nLined up: Dino(144)\nLined up: Dino(149)\nLined up: Ana(122)\nLined up: Ben(146)\nLine: Dino(121), Ana(122), Ben(134), Ella(144), Ella(144), Dino(144), Ben(146), Hugo(149), Dino(149), Dino(149)\nLined up: Dino(146)\nLined up: Hugo(140)\nLine: Dino(121), Ana(122), Ben(134), Hugo(140), Ella(144), Ella(144), Dino(144), Ben(146), Dino(146), Hugo(149), Dino(149), Dino(149)\nLined up: Fred(135)\nLine: Dino(121), Ana(122), Ben(134), Fred(135), Hugo(140), Ella(144), Ella(144), Dino(144), Ben(146), Dino(146), Hugo(149), Dino(149), Dino(149)\n\n--- FINAL ---\nLine: Dino(121), Ana(122), Ben(134), Fred(135), Hugo(140), Ella(144), Ella(144), Dino(144), Ben(146), Dino(146), Hugo(149), Dino(149), Dino(149)"},{"name":"a single record","stdin":"4\nINSERTSORTED Gina 124\nSHOW\nINSERTSORTED Fred 141\nINSERTSORTED Dino 134\n","expected":"Lined up: Gina(124)\nLine: Gina(124)\nLined up: Fred(141)\nLined up: Dino(134)\n\n--- FINAL ---\nLine: Gina(124), Dino(134), Fred(141)"}],"fb-bp-member":[{"name":"a typical run","stdin":"5\nJade 6\nKurt 21\nPia 10\nJade 40\nJade 21\n3\nMEMBER Ivan\nSHOW\nMEMBER Ivan\n","expected":"member Ivan -> 0\nInside: Jade(6), Kurt(21), Pia(10), Jade(40), Jade(21)\nmember Ivan -> 0\n\n--- FINAL ---\nInside: Jade(6), Kurt(21), Pia(10), Jade(40), Jade(21)"},{"name":"duplicates side by side","stdin":"6\nIvan 4\nOmar 4\nIvan 40\nLea 4\nOmar 1\nIvan 4\n2\nMEMBER Ivan\nMEMBER Ivan\n","expected":"member Ivan -> 1\nmember Ivan -> 1\n\n--- FINAL ---\nInside: Ivan(4), Omar(4), Ivan(40), Lea(4), Omar(1), Ivan(4)"},{"name":"starting empty","stdin":"0\n3\nSHOW\nMEMBER Ivan\nSHOW\n","expected":"Inside: (empty)\nmember Ivan -> 0\nInside: (empty)\n\n--- FINAL ---\nInside: (empty)"},{"name":"a longer mix","stdin":"8\nNadia 6\nNadia 14\nMarco 1\nJade 39\nNadia 34\nKurt 29\nMarco 39\nOmar 40\n8\nMEMBER Ivan\nMEMBER Ivan\nMEMBER Ivan\nSHOW\nSHOW\nMEMBER Ivan\nSHOW\nMEMBER Ivan\n","expected":"member Ivan -> 0\nmember Ivan -> 0\nmember Ivan -> 0\nInside: Nadia(6), Nadia(14), Marco(1), Jade(39), Nadia(34), Kurt(29), Marco(39), Omar(40)\nInside: Nadia(6), Nadia(14), Marco(1), Jade(39), Nadia(34), Kurt(29), Marco(39), Omar(40)\nmember Ivan -> 0\nInside: Nadia(6), Nadia(14), Marco(1), Jade(39), Nadia(34), Kurt(29), Marco(39), Omar(40)\nmember Ivan -> 0\n\n--- FINAL ---\nInside: Nadia(6), Nadia(14), Marco(1), Jade(39), Nadia(34), Kurt(29), Marco(39), Omar(40)"},{"name":"a single record","stdin":"1\nJade 5\n3\nSHOW\nMEMBER Ivan\nSHOW\n","expected":"Inside: Jade(5)\nmember Ivan -> 0\nInside: Jade(5)\n\n--- FINAL ---\nInside: Jade(5)"}],"fb-bp-deletefirst":[{"name":"a typical run","stdin":"5\nIan 16\nAbby 11\nIan 8\nIan 8\nIan 11\n3\nDELETEFIRST\nSHOW\nDELETEFIRST\n","expected":"Printed: Ian(16)\nQueue: Abby(11), Ian(8), Ian(8), Ian(11)\nPrinted: Abby(11)\n\n--- FINAL ---\nQueue: Ian(8), Ian(8), Ian(11)"},{"name":"duplicates side by side","stdin":"6\nErin 4\nHana 4\nErin 20\nIan 4\nHana 1\nErin 4\n3\nDELETEFIRST\nDELETEFIRST\nSHOW\n","expected":"Printed: Erin(4)\nPrinted: Hana(4)\nQueue: Erin(20), Ian(4), Hana(1), Erin(4)\n\n--- FINAL ---\nQueue: Erin(20), Ian(4), Hana(1), Erin(4)"},{"name":"starting empty","stdin":"0\n3\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Queue: (empty)\nQueue: (empty)\n\n--- FINAL ---\nQueue: (empty)"},{"name":"a longer mix","stdin":"8\nAbby 16\nErin 6\nDrew 4\nErin 7\nHana 14\nErin 12\nCora 3\nGabe 16\n8\nSHOW\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nSHOW\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\n","expected":"Queue: Abby(16), Erin(6), Drew(4), Erin(7), Hana(14), Erin(12), Cora(3), Gabe(16)\nPrinted: Abby(16)\nPrinted: Erin(6)\nPrinted: Drew(4)\nQueue: Erin(7), Hana(14), Erin(12), Cora(3), Gabe(16)\nPrinted: Erin(7)\nPrinted: Hana(14)\nPrinted: Erin(12)\n\n--- FINAL ---\nQueue: Cora(3), Gabe(16)"},{"name":"a single record","stdin":"1\nCora 1\n3\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Queue: Cora(1)\nPrinted: Cora(1)\nQueue: (empty)\n\n--- FINAL ---\nQueue: (empty)"}],"fb-bp-deletelast":[{"name":"a typical run","stdin":"5\npaste 17\nitalic 30\npaste 20\npaste 37\nerase 30\n3\nDELETELAST\nSHOW\nDELETELAST\n","expected":"Undone: erase(30)\nEdits: paste(17), italic(30), paste(20), paste(37)\nUndone: paste(37)\n\n--- FINAL ---\nEdits: paste(17), italic(30), paste(20)"},{"name":"duplicates side by side","stdin":"6\ntype 4\npaste 4\ntype 40\nindent 4\npaste 1\ntype 4\n3\nDELETELAST\nDELETELAST\nSHOW\n","expected":"Undone: type(4)\nUndone: paste(1)\nEdits: type(4), paste(4), type(40), indent(4)\n\n--- FINAL ---\nEdits: type(4), paste(4), type(40), indent(4)"},{"name":"starting empty","stdin":"0\n3\nSHOW\nDELETELAST\nSHOW\n","expected":"Edits: (empty)\nEdits: (empty)\n\n--- FINAL ---\nEdits: (empty)"},{"name":"a longer mix","stdin":"8\ncut 28\nerase 29\ncut 16\ncopy 27\npaste 21\nbold 17\nitalic 29\ncopy 33\n8\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\n","expected":"Undone: copy(33)\nUndone: italic(29)\nUndone: bold(17)\nUndone: paste(21)\nUndone: copy(27)\nUndone: cut(16)\nUndone: erase(29)\nUndone: cut(28)\n\n--- FINAL ---\nEdits: (empty)"},{"name":"a single record","stdin":"1\nindent 37\n3\nSHOW\nDELETELAST\nSHOW\n","expected":"Edits: indent(37)\nUndone: indent(37)\nEdits: (empty)\n\n--- FINAL ---\nEdits: (empty)"}],"fb-bp-deleteelem":[{"name":"a typical run","stdin":"5\nReyes 3\nReyes 8\nCruz 1\nReyes 5\nTan 8\n3\nDELETEELEM Cruz\nSHOW\nDELETEELEM Cruz\n","expected":"Left: Cruz(1)\nWaiting: Reyes(3), Reyes(8), Reyes(5), Tan(8)\n\n--- FINAL ---\nWaiting: Reyes(3), Reyes(8), Reyes(5), Tan(8)"},{"name":"duplicates side by side","stdin":"6\nLim 4\nTan 4\nLim 8\nSantos 4\nTan 1\nLim 4\n3\nDELETEELEM Lim\nSHOW\nDELETEELEM Lim\n","expected":"Left: Lim(4)\nWaiting: Tan(4), Lim(8), Santos(4), Tan(1), Lim(4)\nLeft: Lim(8)\n\n--- FINAL ---\nWaiting: Tan(4), Santos(4), Tan(1), Lim(4)"},{"name":"starting empty","stdin":"0\n3\nSHOW\nDELETEELEM Cruz\nSHOW\n","expected":"Waiting: (empty)\nWaiting: (empty)\n\n--- FINAL ---\nWaiting: (empty)"},{"name":"a longer mix","stdin":"8\nCruz 2\nGarcia 6\nTan 7\nReyes 4\nLim 5\nGarcia 5\nReyes 5\nTan 8\n8\nDELETEELEM Cruz\nDELETEELEM Cruz\nDELETEELEM Cruz\nDELETEELEM Cruz\nDELETEELEM Cruz\nDELETEELEM Cruz\nSHOW\nDELETEELEM Cruz\n","expected":"Left: Cruz(2)\nWaiting: Garcia(6), Tan(7), Reyes(4), Lim(5), Garcia(5), Reyes(5), Tan(8)\n\n--- FINAL ---\nWaiting: Garcia(6), Tan(7), Reyes(4), Lim(5), Garcia(5), Reyes(5), Tan(8)"},{"name":"a single record","stdin":"1\nTan 2\n3\nSHOW\nDELETEELEM Cruz\nSHOW\n","expected":"Waiting: Tan(2)\nWaiting: Tan(2)\n\n--- FINAL ---\nWaiting: Tan(2)"}],"fb-bp-deleteall":[{"name":"a typical run","stdin":"5\nCarla 4\nElla 5\nBen 4\nCarla 6\nAna 5\n3\nDELETEALL 1\nSHOW\nDELETEALL 1\n","expected":"On board: Carla(4), Ella(5), Ben(4), Carla(6), Ana(5)\n\n--- FINAL ---\nOn board: Carla(4), Ella(5), Ben(4), Carla(6), Ana(5)"},{"name":"duplicates side by side","stdin":"6\nAna 4\nHugo 4\nAna 6\nBen 4\nHugo 1\nAna 4\n2\nDELETEALL 4\nSHOW\n","expected":"Got off: Ana(4)\nGot off: Hugo(4)\nGot off: Ben(4)\nGot off: Ana(4)\nOn board: Ana(6), Hugo(1)\n\n--- FINAL ---\nOn board: Ana(6), Hugo(1)"},{"name":"starting empty","stdin":"0\n3\nSHOW\nDELETEALL 1\nSHOW\n","expected":"On board: (empty)\nOn board: (empty)\n\n--- FINAL ---\nOn board: (empty)"},{"name":"a longer mix","stdin":"8\nFred 3\nAna 5\nElla 4\nFred 2\nAna 4\nFred 2\nGina 4\nHugo 5\n8\nDELETEALL 1\nDELETEALL 1\nSHOW\nDELETEALL 1\nDELETEALL 1\nDELETEALL 1\nSHOW\nDELETEALL 1\n","expected":"On board: Fred(3), Ana(5), Ella(4), Fred(2), Ana(4), Fred(2), Gina(4), Hugo(5)\nOn board: Fred(3), Ana(5), Ella(4), Fred(2), Ana(4), Fred(2), Gina(4), Hugo(5)\n\n--- FINAL ---\nOn board: Fred(3), Ana(5), Ella(4), Fred(2), Ana(4), Fred(2), Gina(4), Hugo(5)"},{"name":"a single record","stdin":"1\nCarla 1\n3\nSHOW\nDELETEALL 1\nSHOW\n","expected":"On board: Carla(1)\nGot off: Carla(1)\nOn board: (empty)\n\n--- FINAL ---\nOn board: (empty)"}],"fb-bp-deletemultiples":[{"name":"a typical run","stdin":"5\nLara 27\nRina 23\nPaolo 22\nLara 2\nPaolo 23\n3\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\n","expected":"Winner: Paolo(22)\nWinner: Lara(2)\nBox: Lara(27), Rina(23), Paolo(23)\n\n--- FINAL ---\nBox: Lara(27), Rina(23), Paolo(23)"},{"name":"duplicates side by side","stdin":"6\nPaolo 4\nTess 4\nPaolo 30\nNina 4\nTess 1\nPaolo 4\n3\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\n","expected":"Winner: Paolo(4)\nWinner: Tess(4)\nWinner: Paolo(30)\nWinner: Nina(4)\nWinner: Paolo(4)\nBox: Tess(1)\n\n--- FINAL ---\nBox: Tess(1)"},{"name":"starting empty","stdin":"0\n3\nSHOW\nDELETEMULTIPLES 2\nSHOW\n","expected":"Box: (empty)\nBox: (empty)\n\n--- FINAL ---\nBox: (empty)"},{"name":"a longer mix","stdin":"8\nRina 22\nPaolo 2\nPaolo 11\nSam 10\nLara 24\nOscar 22\nRina 21\nOscar 15\n8\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nSHOW\nSHOW\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\n","expected":"Winner: Rina(22)\nWinner: Paolo(2)\nWinner: Sam(10)\nWinner: Lara(24)\nWinner: Oscar(22)\nBox: Paolo(11), Rina(21), Oscar(15)\nBox: Paolo(11), Rina(21), Oscar(15)\n\n--- FINAL ---\nBox: Paolo(11), Rina(21), Oscar(15)"},{"name":"a single record","stdin":"1\nLara 15\n5\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\n","expected":"Box: Lara(15)\nBox: Lara(15)\nWinner: Lara(15)\nBox: (empty)\n\n--- FINAL ---\nBox: (empty)"}],"fb-bp-initlist":[{"name":"a typical run","stdin":"5\nCarla 4\nCarla 5\nHugo 2\nCarla 8\nBen 5\n1\nSHOW\n","expected":"Guests: Carla(4), Carla(5), Hugo(2), Carla(8), Ben(5)\n\n--- FINAL ---\nGuests: Carla(4), Carla(5), Hugo(2), Carla(8), Ben(5)"},{"name":"duplicates side by side","stdin":"6\nGina 4\nBen 4\nGina 8\nHugo 4\nBen 1\nGina 4\n1\nSHOW\n","expected":"Guests: Gina(4), Ben(4), Gina(8), Hugo(4), Ben(1), Gina(4)\n\n--- FINAL ---\nGuests: Gina(4), Ben(4), Gina(8), Hugo(4), Ben(1), Gina(4)"},{"name":"starting empty","stdin":"0\n1\nSHOW\n","expected":"Guests: (empty)\n\n--- FINAL ---\nGuests: (empty)"},{"name":"a longer mix","stdin":"8\nCarla 7\nElla 2\nBen 5\nDino 4\nFred 1\nBen 6\nBen 2\nElla 2\n8\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\n","expected":"Guests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)\n\n--- FINAL ---\nGuests: Carla(7), Ella(2), Ben(5), Dino(4), Fred(1), Ben(6), Ben(2), Ella(2)"},{"name":"a single record","stdin":"1\nElla 3\n1\nSHOW\n","expected":"Guests: Ella(3)\n\n--- FINAL ---\nGuests: Ella(3)"}],"fb-bp-displaylist":[{"name":"a typical run","stdin":"5\nBaguio 9\nIloilo 2\nNaga 3\nBaguio 4\nDavao 2\n1\nSHOW\n","expected":"Departures: Baguio(9), Iloilo(2), Naga(3), Baguio(4), Davao(2)\n\n--- FINAL ---\nDepartures: Baguio(9), Iloilo(2), Naga(3), Baguio(4), Davao(2)"},{"name":"duplicates side by side","stdin":"6\nManila 4\nIloilo 4\nManila 8\nNaga 4\nIloilo 1\nManila 4\n1\nSHOW\n","expected":"Departures: Manila(4), Iloilo(4), Manila(8), Naga(4), Iloilo(1), Manila(4)\n\n--- FINAL ---\nDepartures: Manila(4), Iloilo(4), Manila(8), Naga(4), Iloilo(1), Manila(4)"},{"name":"starting empty","stdin":"0\n1\nSHOW\n","expected":"Departures: (empty)\n\n--- FINAL ---\nDepartures: (empty)"},{"name":"a longer mix","stdin":"8\nTarlac 1\nLegazpi 4\nCebu 8\nCebu 8\nManila 1\nIloilo 8\nIloilo 4\nDavao 5\n8\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\nSHOW\n","expected":"Departures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)\n\n--- FINAL ---\nDepartures: Tarlac(1), Legazpi(4), Cebu(8), Cebu(8), Manila(1), Iloilo(8), Iloilo(4), Davao(5)"},{"name":"a single record","stdin":"1\nDavao 8\n1\nSHOW\n","expected":"Departures: Davao(8)\n\n--- FINAL ---\nDepartures: Davao(8)"}],"fb-bp-freelist":[{"name":"a typical run","stdin":"5\nGabe 5\nBryan 2\nAbby 3\nGabe 4\nErin 2\n2\nFREELIST\nSHOW\n","expected":"Board: (empty)\n\n--- FINAL ---\nBoard: (empty)"},{"name":"duplicates side by side","stdin":"6\nDrew 4\nGabe 4\nDrew 4\nBryan 4\nGabe 1\nDrew 4\n3\nFREELIST\nFREELIST\nSHOW\n","expected":"Board: (empty)\n\n--- FINAL ---\nBoard: (empty)"},{"name":"starting empty","stdin":"0\n3\nSHOW\nFREELIST\nSHOW\n","expected":"Board: (empty)\nBoard: (empty)\n\n--- FINAL ---\nBoard: (empty)"},{"name":"a longer mix","stdin":"8\nErin 1\nHana 5\nDrew 3\nDrew 3\nCora 1\nErin 5\nGabe 2\nCora 5\n8\nFREELIST\nSHOW\nFREELIST\nFREELIST\nFREELIST\nSHOW\nSHOW\nFREELIST\n","expected":"Board: (empty)\nBoard: (empty)\nBoard: (empty)\n\n--- FINAL ---\nBoard: (empty)"},{"name":"a single record","stdin":"1\nHana 3\n3\nSHOW\nFREELIST\nSHOW\n","expected":"Board: Hana(3)\nBoard: (empty)\n\n--- FINAL ---\nBoard: (empty)"}],"fb-bp-insertfirst-insertlast":[{"name":"a typical run","stdin":"6\nINSERTFIRST Kurt 16\nINSERTLAST Ivan 19\nINSERTFIRST Nadia 23\nINSERTLAST Kurt 16\nINSERTFIRST Omar 19\nSHOW\n","expected":"Priority: Kurt(16)\nIn line: Ivan(19)\nPriority: Nadia(23)\nIn line: Kurt(16)\nPriority: Omar(19)\nLine: Omar(19), Nadia(23), Kurt(16), Ivan(19), Kurt(16)\n\n--- FINAL ---\nLine: Omar(19), Nadia(23), Kurt(16), Ivan(19), Kurt(16)"},{"name":"duplicates side by side","stdin":"7\nINSERTFIRST Ivan 4\nINSERTLAST Jade 4\nINSERTFIRST Ivan 30\nINSERTLAST Pia 4\nINSERTFIRST Jade 1\nINSERTLAST Ivan 4\nSHOW\n","expected":"Priority: Ivan(4)\nIn line: Jade(4)\nPriority: Ivan(30)\nIn line: Pia(4)\nPriority: Jade(1)\nIn line: Ivan(4)\nLine: Jade(1), Ivan(30), Ivan(4), Jade(4), Pia(4), Ivan(4)\n\n--- FINAL ---\nLine: Jade(1), Ivan(30), Ivan(4), Jade(4), Pia(4), Ivan(4)"},{"name":"starting empty","stdin":"4\nSHOW\nINSERTFIRST Kurt 22\nINSERTLAST Pia 27\nSHOW\n","expected":"Line: (empty)\nPriority: Kurt(22)\nIn line: Pia(27)\nLine: Kurt(22), Pia(27)\n\n--- FINAL ---\nLine: Kurt(22), Pia(27)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST Pia 27\nINSERTLAST Omar 12\nINSERTFIRST Lea 14\nINSERTLAST Omar 12\nINSERTLAST Omar 14\nINSERTFIRST Lea 21\nINSERTLAST Omar 12\nINSERTFIRST Nadia 25\nINSERTLAST Omar 21\nSHOW\nSHOW\nINSERTFIRST Lea 25\nINSERTFIRST Kurt 18\nINSERTFIRST Nadia 25\nINSERTLAST Omar 12\nINSERTLAST Ivan 12\nINSERTFIRST Jade 18\n","expected":"Priority: Pia(27)\nIn line: Omar(12)\nPriority: Lea(14)\nIn line: Omar(12)\nIn line: Omar(14)\nPriority: Lea(21)\nIn line: Omar(12)\nPriority: Nadia(25)\nIn line: Omar(21)\nLine: Nadia(25), Lea(21), Lea(14), Pia(27), Omar(12), Omar(12), Omar(14), Omar(12), Omar(21)\nLine: Nadia(25), Lea(21), Lea(14), Pia(27), Omar(12), Omar(12), Omar(14), Omar(12), Omar(21)\nPriority: Lea(25)\nPriority: Kurt(18)\nPriority: Nadia(25)\nIn line: Omar(12)\nIn line: Ivan(12)\nPriority: Jade(18)\n\n--- FINAL ---\nLine: Jade(18), Nadia(25), Kurt(18), Lea(25), Nadia(25), Lea(21), Lea(14), Pia(27), Omar(12), Omar(12), Omar(14), Omar(12), Omar(21), Omar(12), Ivan(12)"},{"name":"a single record","stdin":"5\nINSERTFIRST Kurt 30\nSHOW\nINSERTLAST Kurt 8\nINSERTFIRST Nadia 3\nINSERTLAST Omar 10\n","expected":"Priority: Kurt(30)\nLine: Kurt(30)\nIn line: Kurt(8)\nPriority: Nadia(3)\nIn line: Omar(10)\n\n--- FINAL ---\nLine: Nadia(3), Kurt(30), Kurt(8), Omar(10)"}],"fb-bp-insertsorted-insertfirst":[{"name":"a typical run","stdin":"6\nINSERTSORTED Outreach 2\nINSERTFIRST Election 2\nINSERTSORTED Election 11\nINSERTFIRST Outreach 2\nINSERTSORTED Outreach 2\nSHOW\n","expected":"Posted: Outreach(2)\nPinned: Election(2)\nPosted: Election(11)\nPinned: Outreach(2)\nPosted: Outreach(2)\nBoard: Outreach(2), Election(2), Outreach(2), Outreach(2), Election(11)\n\n--- FINAL ---\nBoard: Outreach(2), Election(2), Outreach(2), Outreach(2), Election(11)"},{"name":"duplicates side by side","stdin":"7\nINSERTSORTED Meeting 4\nINSERTFIRST Election 4\nINSERTSORTED Meeting 30\nINSERTFIRST Fair 4\nINSERTSORTED Election 1\nINSERTFIRST Meeting 4\nSHOW\n","expected":"Posted: Meeting(4)\nPinned: Election(4)\nPosted: Meeting(30)\nPinned: Fair(4)\nPosted: Election(1)\nPinned: Meeting(4)\nBoard: Meeting(4), Election(1), Fair(4), Election(4), Meeting(4), Meeting(30)\n\n--- FINAL ---\nBoard: Meeting(4), Election(1), Fair(4), Election(4), Meeting(4), Meeting(30)"},{"name":"starting empty","stdin":"4\nSHOW\nINSERTSORTED Concert 27\nINSERTFIRST Meeting 26\nSHOW\n","expected":"Board: (empty)\nPosted: Concert(27)\nPinned: Meeting(26)\nBoard: Meeting(26), Concert(27)\n\n--- FINAL ---\nBoard: Meeting(26), Concert(27)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Seminar 16\nINSERTFIRST Seminar 8\nINSERTSORTED Outreach 28\nSHOW\nINSERTFIRST Seminar 8\nINSERTFIRST Outreach 21\nSHOW\nINSERTSORTED Tryouts 27\nINSERTSORTED Seminar 8\nINSERTFIRST Meeting 13\nSHOW\nINSERTSORTED Outreach 8\nINSERTFIRST Seminar 27\nINSERTFIRST Meeting 18\nINSERTSORTED Meeting 27\nSHOW\nINSERTSORTED Concert 7\n","expected":"Posted: Seminar(16)\nPinned: Seminar(8)\nPosted: Outreach(28)\nBoard: Seminar(8), Seminar(16), Outreach(28)\nPinned: Seminar(8)\nPinned: Outreach(21)\nBoard: Outreach(21), Seminar(8), Seminar(8), Seminar(16), Outreach(28)\nPosted: Tryouts(27)\nPosted: Seminar(8)\nPinned: Meeting(13)\nBoard: Meeting(13), Seminar(8), Outreach(21), Seminar(8), Seminar(8), Seminar(16), Tryouts(27), Outreach(28)\nPosted: Outreach(8)\nPinned: Seminar(27)\nPinned: Meeting(18)\nPosted: Meeting(27)\nBoard: Meeting(18), Seminar(27), Outreach(8), Meeting(13), Seminar(8), Outreach(21), Seminar(8), Seminar(8), Seminar(16), Tryouts(27), Meeting(27), Outreach(28)\nPosted: Concert(7)\n\n--- FINAL ---\nBoard: Concert(7), Meeting(18), Seminar(27), Outreach(8), Meeting(13), Seminar(8), Outreach(21), Seminar(8), Seminar(8), Seminar(16), Tryouts(27), Meeting(27), Outreach(28)"},{"name":"a single record","stdin":"5\nINSERTSORTED Fair 28\nSHOW\nINSERTFIRST Tryouts 12\nINSERTSORTED Fair 15\nINSERTFIRST Meeting 18\n","expected":"Posted: Fair(28)\nBoard: Fair(28)\nPinned: Tryouts(12)\nPosted: Fair(15)\nPinned: Meeting(18)\n\n--- FINAL ---\nBoard: Meeting(18), Tryouts(12), Fair(15), Fair(28)"}],"fb-bp-insertsorted-insertlast":[{"name":"a typical run","stdin":"6\nINSERTSORTED Ian 11\nINSERTLAST Gabe 14\nINSERTSORTED Erin 14\nINSERTLAST Ian 9\nINSERTSORTED Hana 14\nSHOW\n","expected":"Scheduled: Ian(11)\nWalk-in: Gabe(14)\nScheduled: Erin(14)\nWalk-in: Ian(9)\nScheduled: Hana(14)\nProgram: Ian(11), Gabe(14), Erin(14), Ian(9), Hana(14)\n\n--- FINAL ---\nProgram: Ian(11), Gabe(14), Erin(14), Ian(9), Hana(14)"},{"name":"duplicates side by side","stdin":"7\nINSERTSORTED Abby 10\nINSERTLAST Bryan 10\nINSERTSORTED Abby 16\nINSERTLAST Cora 10\nINSERTSORTED Bryan 9\nINSERTLAST Abby 10\nSHOW\n","expected":"Scheduled: Abby(10)\nWalk-in: Bryan(10)\nScheduled: Abby(16)\nWalk-in: Cora(10)\nScheduled: Bryan(9)\nWalk-in: Abby(10)\nProgram: Bryan(9), Abby(10), Bryan(10), Abby(16), Cora(10), Abby(10)\n\n--- FINAL ---\nProgram: Bryan(9), Abby(10), Bryan(10), Abby(16), Cora(10), Abby(10)"},{"name":"starting empty","stdin":"4\nSHOW\nINSERTSORTED Cora 10\nINSERTLAST Hana 9\nSHOW\n","expected":"Program: (empty)\nScheduled: Cora(10)\nWalk-in: Hana(9)\nProgram: Cora(10), Hana(9)\n\n--- FINAL ---\nProgram: Cora(10), Hana(9)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Bryan 10\nINSERTLAST Ian 11\nINSERTSORTED Bryan 9\nINSERTLAST Erin 8\nINSERTLAST Hana 11\nSHOW\nINSERTLAST Abby 8\nINSERTSORTED Gabe 16\nINSERTLAST Erin 16\nINSERTLAST Gabe 15\nINSERTSORTED Gabe 10\nSHOW\nINSERTSORTED Cora 9\nINSERTSORTED Erin 12\nINSERTSORTED Ian 8\nINSERTLAST Drew 16\nINSERTLAST Ian 10\n","expected":"Scheduled: Bryan(10)\nWalk-in: Ian(11)\nScheduled: Bryan(9)\nWalk-in: Erin(8)\nWalk-in: Hana(11)\nProgram: Bryan(9), Bryan(10), Ian(11), Erin(8), Hana(11)\nWalk-in: Abby(8)\nScheduled: Gabe(16)\nWalk-in: Erin(16)\nWalk-in: Gabe(15)\nScheduled: Gabe(10)\nProgram: Bryan(9), Bryan(10), Gabe(10), Ian(11), Erin(8), Hana(11), Abby(8), Gabe(16), Erin(16), Gabe(15)\nScheduled: Cora(9)\nScheduled: Erin(12)\nScheduled: Ian(8)\nWalk-in: Drew(16)\nWalk-in: Ian(10)\n\n--- FINAL ---\nProgram: Ian(8), Bryan(9), Cora(9), Bryan(10), Gabe(10), Ian(11), Erin(8), Hana(11), Abby(8), Erin(12), Gabe(16), Erin(16), Gabe(15), Drew(16), Ian(10)"},{"name":"a single record","stdin":"5\nINSERTSORTED Erin 16\nSHOW\nINSERTLAST Hana 15\nINSERTSORTED Gabe 17\nINSERTLAST Drew 17\n","expected":"Scheduled: Erin(16)\nProgram: Erin(16)\nWalk-in: Hana(15)\nScheduled: Gabe(17)\nWalk-in: Drew(17)\n\n--- FINAL ---\nProgram: Erin(16), Hana(15), Gabe(17), Drew(17)"}],"fb-bp-insertfirst-member":[{"name":"a typical run","stdin":"8\nINSERTFIRST Rina 16\nINSERTFIRST Lara 7\nINSERTFIRST Rina 15\nINSERTFIRST Rina 8\nINSERTFIRST Rina 7\nMEMBER Rina\nSHOW\nMEMBER Migo\n","expected":"Saved: Rina(16)\nSaved: Lara(7)\nSaved: Rina(15)\nSaved: Rina(8)\nSaved: Rina(7)\nmember Rina -> 1\nContacts: Rina(7), Rina(8), Rina(15), Lara(7), Rina(16)\nmember Migo -> 0\n\n--- FINAL ---\nContacts: Rina(7), Rina(8), Rina(15), Lara(7), Rina(16)"},{"name":"duplicates side by side","stdin":"8\nINSERTFIRST Migo 4\nINSERTFIRST Sam 4\nINSERTFIRST Migo 20\nINSERTFIRST Lara 4\nINSERTFIRST Sam 1\nINSERTFIRST Migo 4\nMEMBER Migo\nMEMBER Migo\n","expected":"Saved: Migo(4)\nSaved: Sam(4)\nSaved: Migo(20)\nSaved: Lara(4)\nSaved: Sam(1)\nSaved: Migo(4)\nmember Migo -> 1\nmember Migo -> 1\n\n--- FINAL ---\nContacts: Migo(4), Sam(1), Lara(4), Migo(20), Sam(4), Migo(4)"},{"name":"starting empty","stdin":"7\nSHOW\nMEMBER Lara\nSHOW\nINSERTFIRST Lara 6\nINSERTFIRST Rina 1\nMEMBER Rina\nSHOW\n","expected":"Contacts: (empty)\nmember Lara -> 0\nContacts: (empty)\nSaved: Lara(6)\nSaved: Rina(1)\nmember Rina -> 1\nContacts: Rina(1), Lara(6)\n\n--- FINAL ---\nContacts: Rina(1), Lara(6)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST Tess 16\nINSERTFIRST Paolo 1\nINSERTFIRST Lara 5\nINSERTFIRST Migo 7\nINSERTFIRST Lara 1\nSHOW\nMEMBER Paolo\nMEMBER Lara\nMEMBER Nina\nSHOW\nINSERTFIRST Tess 1\nMEMBER Nina\nMEMBER Nina\nINSERTFIRST Paolo 2\nINSERTFIRST Migo 18\nINSERTFIRST Tess 1\nSHOW\n","expected":"Saved: Tess(16)\nSaved: Paolo(1)\nSaved: Lara(5)\nSaved: Migo(7)\nSaved: Lara(1)\nContacts: Lara(1), Migo(7), Lara(5), Paolo(1), Tess(16)\nmember Paolo -> 1\nmember Lara -> 1\nmember Nina -> 0\nContacts: Lara(1), Migo(7), Lara(5), Paolo(1), Tess(16)\nSaved: Tess(1)\nmember Nina -> 0\nmember Nina -> 0\nSaved: Paolo(2)\nSaved: Migo(18)\nSaved: Tess(1)\nContacts: Tess(1), Migo(18), Paolo(2), Tess(1), Lara(1), Migo(7), Lara(5), Paolo(1), Tess(16)\n\n--- FINAL ---\nContacts: Tess(1), Migo(18), Paolo(2), Tess(1), Lara(1), Migo(7), Lara(5), Paolo(1), Tess(16)"},{"name":"a single record","stdin":"4\nINSERTFIRST Lara 9\nSHOW\nMEMBER Lara\nSHOW\n","expected":"Saved: Lara(9)\nContacts: Lara(9)\nmember Lara -> 1\nContacts: Lara(9)\n\n--- FINAL ---\nContacts: Lara(9)"}],"fb-bp-insertlast-member":[{"name":"a typical run","stdin":"8\nINSERTLAST Ana 8\nINSERTLAST Ben 5\nINSERTLAST Carla 4\nINSERTLAST Ana 5\nINSERTLAST Ben 5\nMEMBER Carla\nSHOW\nMEMBER Dino\n","expected":"Signed: Ana(8)\nSigned: Ben(5)\nSigned: Carla(4)\nSigned: Ana(5)\nSigned: Ben(5)\nmember Carla -> 1\nGuest book: Ana(8), Ben(5), Carla(4), Ana(5), Ben(5)\nmember Dino -> 0\n\n--- FINAL ---\nGuest book: Ana(8), Ben(5), Carla(4), Ana(5), Ben(5)"},{"name":"duplicates side by side","stdin":"8\nINSERTLAST Ana 4\nINSERTLAST Dino 4\nINSERTLAST Ana 8\nINSERTLAST Ella 4\nINSERTLAST Dino 1\nINSERTLAST Ana 4\nMEMBER Ana\nMEMBER Ana\n","expected":"Signed: Ana(4)\nSigned: Dino(4)\nSigned: Ana(8)\nSigned: Ella(4)\nSigned: Dino(1)\nSigned: Ana(4)\nmember Ana -> 1\nmember Ana -> 1\n\n--- FINAL ---\nGuest book: Ana(4), Dino(4), Ana(8), Ella(4), Dino(1), Ana(4)"},{"name":"starting empty","stdin":"7\nSHOW\nMEMBER Ana\nSHOW\nINSERTLAST Carla 3\nINSERTLAST Hugo 5\nMEMBER Carla\nSHOW\n","expected":"Guest book: (empty)\nmember Ana -> 0\nGuest book: (empty)\nSigned: Carla(3)\nSigned: Hugo(5)\nmember Carla -> 1\nGuest book: Carla(3), Hugo(5)\n\n--- FINAL ---\nGuest book: Carla(3), Hugo(5)"},{"name":"a longer mix","stdin":"17\nINSERTLAST Gina 3\nINSERTLAST Ella 5\nINSERTLAST Carla 5\nMEMBER Gina\nMEMBER Carla\nINSERTLAST Carla 9\nINSERTLAST Ben 4\nMEMBER Ana\nINSERTLAST Ella 4\nSHOW\nINSERTLAST Gina 4\nMEMBER Ana\nMEMBER Ben\nINSERTLAST Ella 2\nMEMBER Ana\nMEMBER Carla\nMEMBER Ana\n","expected":"Signed: Gina(3)\nSigned: Ella(5)\nSigned: Carla(5)\nmember Gina -> 1\nmember Carla -> 1\nSigned: Carla(9)\nSigned: Ben(4)\nmember Ana -> 0\nSigned: Ella(4)\nGuest book: Gina(3), Ella(5), Carla(5), Carla(9), Ben(4), Ella(4)\nSigned: Gina(4)\nmember Ana -> 0\nmember Ben -> 1\nSigned: Ella(2)\nmember Ana -> 0\nmember Carla -> 1\nmember Ana -> 0\n\n--- FINAL ---\nGuest book: Gina(3), Ella(5), Carla(5), Carla(9), Ben(4), Ella(4), Gina(4), Ella(2)"},{"name":"a single record","stdin":"4\nINSERTLAST Hugo 7\nSHOW\nMEMBER Hugo\nSHOW\n","expected":"Signed: Hugo(7)\nGuest book: Hugo(7)\nmember Hugo -> 1\nGuest book: Hugo(7)\n\n--- FINAL ---\nGuest book: Hugo(7)"}],"fb-bp-insertsorted-member":[{"name":"a typical run","stdin":"8\nINSERTSORTED Santos 147\nINSERTSORTED Bautista 609\nINSERTSORTED Reyes 354\nINSERTSORTED Santos 586\nINSERTSORTED Lim 609\nMEMBER Bautista\nSHOW\nMEMBER Cruz\n","expected":"Listed: Santos(147)\nListed: Bautista(609)\nListed: Reyes(354)\nListed: Santos(586)\nListed: Lim(609)\nmember Bautista -> 1\nPhone book: Bautista(609), Lim(609), Reyes(354), Santos(147), Santos(586)\nmember Cruz -> 0\n\n--- FINAL ---\nPhone book: Bautista(609), Lim(609), Reyes(354), Santos(147), Santos(586)"},{"name":"duplicates side by side","stdin":"8\nINSERTSORTED Santos 102\nINSERTSORTED Lim 102\nINSERTSORTED Santos 998\nINSERTSORTED Reyes 102\nINSERTSORTED Lim 101\nINSERTSORTED Santos 102\nMEMBER Santos\nMEMBER Santos\n","expected":"Listed: Santos(102)\nListed: Lim(102)\nListed: Santos(998)\nListed: Reyes(102)\nListed: Lim(101)\nListed: Santos(102)\nmember Santos -> 1\nmember Santos -> 1\n\n--- FINAL ---\nPhone book: Lim(102), Lim(101), Reyes(102), Santos(102), Santos(998), Santos(102)"},{"name":"starting empty","stdin":"7\nSHOW\nMEMBER Cruz\nSHOW\nINSERTSORTED Santos 829\nINSERTSORTED Reyes 818\nMEMBER Reyes\nSHOW\n","expected":"Phone book: (empty)\nmember Cruz -> 0\nPhone book: (empty)\nListed: Santos(829)\nListed: Reyes(818)\nmember Reyes -> 1\nPhone book: Reyes(818), Santos(829)\n\n--- FINAL ---\nPhone book: Reyes(818), Santos(829)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Bautista 932\nINSERTSORTED Santos 994\nINSERTSORTED Reyes 660\nSHOW\nSHOW\nMEMBER Cruz\nSHOW\nINSERTSORTED Cruz 911\nMEMBER Cruz\nINSERTSORTED Aquino 218\nINSERTSORTED Lim 695\nMEMBER Aquino\nINSERTSORTED Aquino 421\nMEMBER Tan\nINSERTSORTED Aquino 461\nINSERTSORTED Garcia 537\nINSERTSORTED Aquino 911\n","expected":"Listed: Bautista(932)\nListed: Santos(994)\nListed: Reyes(660)\nPhone book: Bautista(932), Reyes(660), Santos(994)\nPhone book: Bautista(932), Reyes(660), Santos(994)\nmember Cruz -> 0\nPhone book: Bautista(932), Reyes(660), Santos(994)\nListed: Cruz(911)\nmember Cruz -> 1\nListed: Aquino(218)\nListed: Lim(695)\nmember Aquino -> 1\nListed: Aquino(421)\nmember Tan -> 0\nListed: Aquino(461)\nListed: Garcia(537)\nListed: Aquino(911)\n\n--- FINAL ---\nPhone book: Aquino(218), Aquino(421), Aquino(461), Aquino(911), Bautista(932), Cruz(911), Garcia(537), Lim(695), Reyes(660), Santos(994)"},{"name":"a single record","stdin":"4\nINSERTSORTED Reyes 550\nSHOW\nMEMBER Reyes\nSHOW\n","expected":"Listed: Reyes(550)\nPhone book: Reyes(550)\nmember Reyes -> 1\nPhone book: Reyes(550)\n\n--- FINAL ---\nPhone book: Reyes(550)"}],"fb-bp-insertfirst-deletefirst":[{"name":"a typical run","stdin":"8\nINSERTFIRST red 6\nINSERTFIRST green 8\nINSERTFIRST blue 11\nINSERTFIRST red 12\nINSERTFIRST white 8\nDELETEFIRST\nSHOW\nDELETEFIRST\n","expected":"Stacked: red(6)\nStacked: green(8)\nStacked: blue(11)\nStacked: red(12)\nStacked: white(8)\nTaken: white(8)\nStack: red(12), blue(11), green(8), red(6)\nTaken: red(12)\n\n--- FINAL ---\nStack: blue(11), green(8), red(6)"},{"name":"duplicates side by side","stdin":"9\nINSERTFIRST black 8\nINSERTFIRST white 8\nINSERTFIRST black 12\nINSERTFIRST green 8\nINSERTFIRST white 7\nINSERTFIRST black 8\nDELETEFIRST\nDELETEFIRST\nSHOW\n","expected":"Stacked: black(8)\nStacked: white(8)\nStacked: black(12)\nStacked: green(8)\nStacked: white(7)\nStacked: black(8)\nTaken: black(8)\nTaken: white(7)\nStack: green(8), black(12), white(8), black(8)\n\n--- FINAL ---\nStack: green(8), black(12), white(8), black(8)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEFIRST\nSHOW\nINSERTFIRST black 12\nINSERTFIRST green 9\nDELETEFIRST\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Stack: (empty)\nStack: (empty)\nStacked: black(12)\nStacked: green(9)\nTaken: green(9)\nStack: black(12)\nTaken: black(12)\nStack: (empty)\n\n--- FINAL ---\nStack: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST red 11\nINSERTFIRST black 7\nINSERTFIRST green 12\nINSERTFIRST red 7\nINSERTFIRST white 7\nINSERTFIRST red 12\nINSERTFIRST red 9\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nINSERTFIRST white 12\nINSERTFIRST white 10\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nINSERTFIRST yellow 12\n","expected":"Stacked: red(11)\nStacked: black(7)\nStacked: green(12)\nStacked: red(7)\nStacked: white(7)\nStacked: red(12)\nStacked: red(9)\nTaken: red(9)\nTaken: red(12)\nTaken: white(7)\nStacked: white(12)\nStacked: white(10)\nTaken: white(10)\nTaken: white(12)\nTaken: red(7)\nTaken: green(12)\nStacked: yellow(12)\n\n--- FINAL ---\nStack: yellow(12), black(7), red(11)"},{"name":"a single record","stdin":"4\nINSERTFIRST black 8\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Stacked: black(8)\nStack: black(8)\nTaken: black(8)\nStack: (empty)\n\n--- FINAL ---\nStack: (empty)"}],"fb-bp-insertfirst-deletelast":[{"name":"a typical run","stdin":"8\nINSERTFIRST Boss 11\nINSERTFIRST Nina 53\nINSERTFIRST Mom 8\nINSERTFIRST Boss 33\nINSERTFIRST Migo 53\nDELETELAST\nSHOW\nDELETELAST\n","expected":"Logged: Boss(11)\nLogged: Nina(53)\nLogged: Mom(8)\nLogged: Boss(33)\nLogged: Migo(53)\nDropped: Boss(11)\nCalls: Migo(53), Boss(33), Mom(8), Nina(53)\nDropped: Nina(53)\n\n--- FINAL ---\nCalls: Migo(53), Boss(33), Mom(8)"},{"name":"duplicates side by side","stdin":"9\nINSERTFIRST Boss 4\nINSERTFIRST Dad 4\nINSERTFIRST Boss 60\nINSERTFIRST Nina 4\nINSERTFIRST Dad 1\nINSERTFIRST Boss 4\nDELETELAST\nDELETELAST\nSHOW\n","expected":"Logged: Boss(4)\nLogged: Dad(4)\nLogged: Boss(60)\nLogged: Nina(4)\nLogged: Dad(1)\nLogged: Boss(4)\nDropped: Boss(4)\nDropped: Dad(4)\nCalls: Boss(4), Dad(1), Nina(4), Boss(60)\n\n--- FINAL ---\nCalls: Boss(4), Dad(1), Nina(4), Boss(60)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETELAST\nSHOW\nINSERTFIRST Mom 8\nINSERTFIRST Dad 39\nDELETELAST\nSHOW\nDELETELAST\nSHOW\n","expected":"Calls: (empty)\nCalls: (empty)\nLogged: Mom(8)\nLogged: Dad(39)\nDropped: Mom(8)\nCalls: Dad(39)\nDropped: Dad(39)\nCalls: (empty)\n\n--- FINAL ---\nCalls: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST Lara 32\nINSERTFIRST Tess 8\nINSERTFIRST Mom 36\nINSERTFIRST Tess 32\nINSERTFIRST Tess 55\nINSERTFIRST Nina 42\nINSERTFIRST Nina 1\nINSERTFIRST Lara 45\nSHOW\nINSERTFIRST Nina 43\nINSERTFIRST Oscar 38\nINSERTFIRST Migo 11\nSHOW\nINSERTFIRST Nina 32\nINSERTFIRST Oscar 14\nDELETELAST\nINSERTFIRST Nina 42\n","expected":"Logged: Lara(32)\nLogged: Tess(8)\nLogged: Mom(36)\nLogged: Tess(32)\nLogged: Tess(55)\nLogged: Nina(42)\nLogged: Nina(1)\nLogged: Lara(45)\nCalls: Lara(45), Nina(1), Nina(42), Tess(55), Tess(32), Mom(36), Tess(8), Lara(32)\nLogged: Nina(43)\nLogged: Oscar(38)\nLogged: Migo(11)\nCalls: Migo(11), Oscar(38), Nina(43), Lara(45), Nina(1), Nina(42), Tess(55), Tess(32), Mom(36), Tess(8), Lara(32)\nLogged: Nina(32)\nLogged: Oscar(14)\nDropped: Lara(32)\nLogged: Nina(42)\n\n--- FINAL ---\nCalls: Nina(42), Oscar(14), Nina(32), Migo(11), Oscar(38), Nina(43), Lara(45), Nina(1), Nina(42), Tess(55), Tess(32), Mom(36), Tess(8)"},{"name":"a single record","stdin":"4\nINSERTFIRST Boss 18\nSHOW\nDELETELAST\nSHOW\n","expected":"Logged: Boss(18)\nCalls: Boss(18)\nDropped: Boss(18)\nCalls: (empty)\n\n--- FINAL ---\nCalls: (empty)"}],"fb-bp-insertfirst-deleteelem":[{"name":"a typical run","stdin":"8\nINSERTFIRST report 3\nINSERTFIRST slides 5\nINSERTFIRST report 3\nINSERTFIRST report 2\nINSERTFIRST email 5\nDELETEELEM report\nSHOW\nDELETEELEM report\n","expected":"Stuck: report(3)\nStuck: slides(5)\nStuck: report(3)\nStuck: report(2)\nStuck: email(5)\nDone: report(2)\nPile: email(5), report(3), slides(5), report(3)\nDone: report(3)\n\n--- FINAL ---\nPile: email(5), slides(5), report(3)"},{"name":"duplicates side by side","stdin":"9\nINSERTFIRST report 4\nINSERTFIRST call 4\nINSERTFIRST report 4\nINSERTFIRST review 4\nINSERTFIRST call 1\nINSERTFIRST report 4\nDELETEELEM report\nSHOW\nDELETEELEM report\n","expected":"Stuck: report(4)\nStuck: call(4)\nStuck: report(4)\nStuck: review(4)\nStuck: call(1)\nStuck: report(4)\nDone: report(4)\nPile: call(1), review(4), report(4), call(4), report(4)\nDone: report(4)\n\n--- FINAL ---\nPile: call(1), review(4), call(4), report(4)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEELEM email\nSHOW\nINSERTFIRST review 2\nINSERTFIRST review 3\nDELETEELEM review\nSHOW\nDELETEELEM review\nSHOW\n","expected":"Pile: (empty)\nPile: (empty)\nStuck: review(2)\nStuck: review(3)\nDone: review(3)\nPile: review(2)\nDone: review(2)\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST budget 4\nINSERTFIRST slides 3\nINSERTFIRST slides 2\nINSERTFIRST budget 2\nDELETEELEM slides\nINSERTFIRST slides 2\nSHOW\nDELETEELEM email\nDELETEELEM slides\nINSERTFIRST email 5\nINSERTFIRST budget 5\nINSERTFIRST slides 2\nDELETEELEM budget\nDELETEELEM slides\nINSERTFIRST review 2\nDELETEELEM budget\nSHOW\n","expected":"Stuck: budget(4)\nStuck: slides(3)\nStuck: slides(2)\nStuck: budget(2)\nDone: slides(2)\nStuck: slides(2)\nPile: slides(2), budget(2), slides(3), budget(4)\nDone: slides(2)\nStuck: email(5)\nStuck: budget(5)\nStuck: slides(2)\nDone: budget(5)\nDone: slides(2)\nStuck: review(2)\nDone: budget(2)\nPile: review(2), email(5), slides(3), budget(4)\n\n--- FINAL ---\nPile: review(2), email(5), slides(3), budget(4)"},{"name":"a single record","stdin":"4\nINSERTFIRST email 4\nSHOW\nDELETEELEM email\nSHOW\n","expected":"Stuck: email(4)\nPile: email(4)\nDone: email(4)\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"}],"fb-bp-insertfirst-deleteall":[{"name":"a typical run","stdin":"8\nINSERTFIRST Hana 1\nINSERTFIRST Bryan 2\nINSERTFIRST Ian 2\nINSERTFIRST Hana 6\nINSERTFIRST Erin 2\nDELETEALL 2\nSHOW\nDELETEALL 6\n","expected":"Received: Hana(1)\nReceived: Bryan(2)\nReceived: Ian(2)\nReceived: Hana(6)\nReceived: Erin(2)\nDeleted: Erin(2)\nDeleted: Ian(2)\nDeleted: Bryan(2)\nInbox: Hana(6), Hana(1)\nDeleted: Hana(6)\n\n--- FINAL ---\nInbox: Hana(1)"},{"name":"duplicates side by side","stdin":"8\nINSERTFIRST Drew 4\nINSERTFIRST Hana 4\nINSERTFIRST Drew 6\nINSERTFIRST Gabe 4\nINSERTFIRST Hana 1\nINSERTFIRST Drew 4\nDELETEALL 4\nSHOW\n","expected":"Received: Drew(4)\nReceived: Hana(4)\nReceived: Drew(6)\nReceived: Gabe(4)\nReceived: Hana(1)\nReceived: Drew(4)\nDeleted: Drew(4)\nDeleted: Gabe(4)\nDeleted: Hana(4)\nDeleted: Drew(4)\nInbox: Hana(1), Drew(6)\n\n--- FINAL ---\nInbox: Hana(1), Drew(6)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEALL 1\nSHOW\nINSERTFIRST Erin 5\nINSERTFIRST Cora 6\nDELETEALL 5\nSHOW\nDELETEALL 6\nSHOW\n","expected":"Inbox: (empty)\nInbox: (empty)\nReceived: Erin(5)\nReceived: Cora(6)\nDeleted: Erin(5)\nInbox: Cora(6)\nDeleted: Cora(6)\nInbox: (empty)\n\n--- FINAL ---\nInbox: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST Erin 5\nINSERTFIRST Gabe 6\nINSERTFIRST Drew 3\nINSERTFIRST Gabe 5\nINSERTFIRST Abby 6\nSHOW\nINSERTFIRST Drew 5\nDELETEALL 5\nSHOW\nDELETEALL 6\nINSERTFIRST Ian 3\nDELETEALL 3\nSHOW\nDELETEALL 1\nINSERTFIRST Erin 1\nINSERTFIRST Gabe 2\nINSERTFIRST Ian 6\n","expected":"Received: Erin(5)\nReceived: Gabe(6)\nReceived: Drew(3)\nReceived: Gabe(5)\nReceived: Abby(6)\nInbox: Abby(6), Gabe(5), Drew(3), Gabe(6), Erin(5)\nReceived: Drew(5)\nDeleted: Drew(5)\nDeleted: Gabe(5)\nDeleted: Erin(5)\nInbox: Abby(6), Drew(3), Gabe(6)\nDeleted: Abby(6)\nDeleted: Gabe(6)\nReceived: Ian(3)\nDeleted: Ian(3)\nDeleted: Drew(3)\nInbox: (empty)\nReceived: Erin(1)\nReceived: Gabe(2)\nReceived: Ian(6)\n\n--- FINAL ---\nInbox: Ian(6), Gabe(2), Erin(1)"},{"name":"a single record","stdin":"4\nINSERTFIRST Ian 6\nSHOW\nDELETEALL 6\nSHOW\n","expected":"Received: Ian(6)\nInbox: Ian(6)\nDeleted: Ian(6)\nInbox: (empty)\n\n--- FINAL ---\nInbox: (empty)"}],"fb-bp-insertfirst-deletemultiples":[{"name":"a typical run","stdin":"8\nINSERTFIRST sugar 7\nINSERTFIRST flour 24\nINSERTFIRST sugar 3\nINSERTFIRST sugar 12\nINSERTFIRST milk 24\nDELETEMULTIPLES 3\nSHOW\nDELETEMULTIPLES 2\n","expected":"Stored: sugar(7)\nStored: flour(24)\nStored: sugar(3)\nStored: sugar(12)\nStored: milk(24)\nShipped: milk(24)\nShipped: sugar(12)\nShipped: sugar(3)\nShipped: flour(24)\nStockroom: sugar(7)\n\n--- FINAL ---\nStockroom: sugar(7)"},{"name":"duplicates side by side","stdin":"9\nINSERTFIRST milk 4\nINSERTFIRST rice 4\nINSERTFIRST milk 24\nINSERTFIRST soap 4\nINSERTFIRST rice 1\nINSERTFIRST milk 4\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\n","expected":"Stored: milk(4)\nStored: rice(4)\nStored: milk(24)\nStored: soap(4)\nStored: rice(1)\nStored: milk(4)\nShipped: milk(4)\nShipped: soap(4)\nShipped: milk(24)\nShipped: rice(4)\nShipped: milk(4)\nStockroom: rice(1)\n\n--- FINAL ---\nStockroom: rice(1)"},{"name":"starting empty","stdin":"14\nSHOW\nDELETEMULTIPLES 2\nSHOW\nINSERTFIRST flour 2\nINSERTFIRST milk 21\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nSHOW\n","expected":"Stockroom: (empty)\nStockroom: (empty)\nStored: flour(2)\nStored: milk(21)\nShipped: flour(2)\nStockroom: milk(21)\nStockroom: milk(21)\n\n--- FINAL ---\nStockroom: milk(21)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST milk 21\nINSERTFIRST sugar 16\nINSERTFIRST salt 24\nINSERTFIRST salt 16\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nINSERTFIRST eggs 21\nDELETEMULTIPLES 2\nINSERTFIRST eggs 21\nSHOW\nINSERTFIRST soap 17\nINSERTFIRST salt 23\nSHOW\nDELETEMULTIPLES 3\nINSERTFIRST salt 17\nINSERTFIRST salt 17\n","expected":"Stored: milk(21)\nStored: sugar(16)\nStored: salt(24)\nStored: salt(16)\nShipped: salt(16)\nShipped: salt(24)\nShipped: sugar(16)\nStored: eggs(21)\nStored: eggs(21)\nStockroom: eggs(21), eggs(21), milk(21)\nStored: soap(17)\nStored: salt(23)\nStockroom: salt(23), soap(17), eggs(21), eggs(21), milk(21)\nShipped: eggs(21)\nShipped: eggs(21)\nShipped: milk(21)\nStored: salt(17)\nStored: salt(17)\n\n--- FINAL ---\nStockroom: salt(17), salt(17), salt(23), soap(17)"},{"name":"a single record","stdin":"6\nINSERTFIRST oil 8\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\n","expected":"Stored: oil(8)\nStockroom: oil(8)\nStockroom: oil(8)\nShipped: oil(8)\nStockroom: (empty)\n\n--- FINAL ---\nStockroom: (empty)"}],"fb-bp-insertlast-deletefirst":[{"name":"a typical run","stdin":"8\nINSERTLAST Lea 4\nINSERTLAST Lea 3\nINSERTLAST Kurt 1\nINSERTLAST Lea 4\nINSERTLAST Ivan 3\nDELETEFIRST\nSHOW\nDELETEFIRST\n","expected":"Ordered: Lea(4)\nOrdered: Lea(3)\nOrdered: Kurt(1)\nOrdered: Lea(4)\nOrdered: Ivan(3)\nServed: Lea(4)\nOrders: Lea(3), Kurt(1), Lea(4), Ivan(3)\nServed: Lea(3)\n\n--- FINAL ---\nOrders: Kurt(1), Lea(4), Ivan(3)"},{"name":"duplicates side by side","stdin":"9\nINSERTLAST Pia 4\nINSERTLAST Ivan 4\nINSERTLAST Pia 4\nINSERTLAST Jade 4\nINSERTLAST Ivan 1\nINSERTLAST Pia 4\nDELETEFIRST\nDELETEFIRST\nSHOW\n","expected":"Ordered: Pia(4)\nOrdered: Ivan(4)\nOrdered: Pia(4)\nOrdered: Jade(4)\nOrdered: Ivan(1)\nOrdered: Pia(4)\nServed: Pia(4)\nServed: Ivan(4)\nOrders: Pia(4), Jade(4), Ivan(1), Pia(4)\n\n--- FINAL ---\nOrders: Pia(4), Jade(4), Ivan(1), Pia(4)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEFIRST\nSHOW\nINSERTLAST Jade 4\nINSERTLAST Nadia 4\nDELETEFIRST\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Orders: (empty)\nOrders: (empty)\nOrdered: Jade(4)\nOrdered: Nadia(4)\nServed: Jade(4)\nOrders: Nadia(4)\nServed: Nadia(4)\nOrders: (empty)\n\n--- FINAL ---\nOrders: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTLAST Marco 1\nINSERTLAST Kurt 2\nINSERTLAST Ivan 4\nDELETEFIRST\nINSERTLAST Pia 3\nDELETEFIRST\nINSERTLAST Marco 1\nDELETEFIRST\nINSERTLAST Pia 4\nDELETEFIRST\nSHOW\nSHOW\nDELETEFIRST\nINSERTLAST Kurt 4\nDELETEFIRST\nDELETEFIRST\nINSERTLAST Nadia 3\n","expected":"Ordered: Marco(1)\nOrdered: Kurt(2)\nOrdered: Ivan(4)\nServed: Marco(1)\nOrdered: Pia(3)\nServed: Kurt(2)\nOrdered: Marco(1)\nServed: Ivan(4)\nOrdered: Pia(4)\nServed: Pia(3)\nOrders: Marco(1), Pia(4)\nOrders: Marco(1), Pia(4)\nServed: Marco(1)\nOrdered: Kurt(4)\nServed: Pia(4)\nServed: Kurt(4)\nOrdered: Nadia(3)\n\n--- FINAL ---\nOrders: Nadia(3)"},{"name":"a single record","stdin":"4\nINSERTLAST Kurt 3\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Ordered: Kurt(3)\nOrders: Kurt(3)\nServed: Kurt(3)\nOrders: (empty)\n\n--- FINAL ---\nOrders: (empty)"}],"fb-bp-insertlast-deletelast":[{"name":"a typical run","stdin":"8\nINSERTLAST fuel 15\nINSERTLAST fuel 47\nINSERTLAST coal 56\nINSERTLAST fuel 58\nINSERTLAST fuel 47\nDELETELAST\nSHOW\nDELETELAST\n","expected":"Coupled: fuel(15)\nCoupled: fuel(47)\nCoupled: coal(56)\nCoupled: fuel(58)\nCoupled: fuel(47)\nUncoupled: fuel(47)\nTrain: fuel(15), fuel(47), coal(56), fuel(58)\nUncoupled: fuel(58)\n\n--- FINAL ---\nTrain: fuel(15), fuel(47), coal(56)"},{"name":"duplicates side by side","stdin":"9\nINSERTLAST wood 12\nINSERTLAST grain 12\nINSERTLAST wood 60\nINSERTLAST coal 12\nINSERTLAST grain 11\nINSERTLAST wood 12\nDELETELAST\nDELETELAST\nSHOW\n","expected":"Coupled: wood(12)\nCoupled: grain(12)\nCoupled: wood(60)\nCoupled: coal(12)\nCoupled: grain(11)\nCoupled: wood(12)\nUncoupled: wood(12)\nUncoupled: grain(11)\nTrain: wood(12), grain(12), wood(60), coal(12)\n\n--- FINAL ---\nTrain: wood(12), grain(12), wood(60), coal(12)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETELAST\nSHOW\nINSERTLAST fuel 46\nINSERTLAST wood 47\nDELETELAST\nSHOW\nDELETELAST\nSHOW\n","expected":"Train: (empty)\nTrain: (empty)\nCoupled: fuel(46)\nCoupled: wood(47)\nUncoupled: wood(47)\nTrain: fuel(46)\nUncoupled: fuel(46)\nTrain: (empty)\n\n--- FINAL ---\nTrain: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTLAST steel 39\nINSERTLAST rice 46\nINSERTLAST cement 48\nSHOW\nDELETELAST\nDELETELAST\nINSERTLAST sand 17\nINSERTLAST coal 40\nINSERTLAST steel 13\nINSERTLAST sand 39\nINSERTLAST cement 43\nDELETELAST\nSHOW\nINSERTLAST steel 39\nDELETELAST\nINSERTLAST steel 39\nINSERTLAST cement 57\n","expected":"Coupled: steel(39)\nCoupled: rice(46)\nCoupled: cement(48)\nTrain: steel(39), rice(46), cement(48)\nUncoupled: cement(48)\nUncoupled: rice(46)\nCoupled: sand(17)\nCoupled: coal(40)\nCoupled: steel(13)\nCoupled: sand(39)\nCoupled: cement(43)\nUncoupled: cement(43)\nTrain: steel(39), sand(17), coal(40), steel(13), sand(39)\nCoupled: steel(39)\nUncoupled: steel(39)\nCoupled: steel(39)\nCoupled: cement(57)\n\n--- FINAL ---\nTrain: steel(39), sand(17), coal(40), steel(13), sand(39), steel(39), cement(57)"},{"name":"a single record","stdin":"4\nINSERTLAST grain 21\nSHOW\nDELETELAST\nSHOW\n","expected":"Coupled: grain(21)\nTrain: grain(21)\nUncoupled: grain(21)\nTrain: (empty)\n\n--- FINAL ---\nTrain: (empty)"}],"fb-bp-insertlast-deleteelem":[{"name":"a typical run","stdin":"8\nINSERTLAST Matilda 6\nINSERTLAST Hamlet 13\nINSERTLAST Ulysses 6\nINSERTLAST Matilda 11\nINSERTLAST Dune 13\nDELETEELEM Matilda\nSHOW\nDELETEELEM Matilda\n","expected":"Held: Matilda(6)\nHeld: Hamlet(13)\nHeld: Ulysses(6)\nHeld: Matilda(11)\nHeld: Dune(13)\nPicked up: Matilda(6)\nHolds: Hamlet(13), Ulysses(6), Matilda(11), Dune(13)\nPicked up: Matilda(11)\n\n--- FINAL ---\nHolds: Hamlet(13), Ulysses(6), Dune(13)"},{"name":"duplicates side by side","stdin":"9\nINSERTLAST Emma 4\nINSERTLAST Matilda 4\nINSERTLAST Emma 14\nINSERTLAST Dune 4\nINSERTLAST Matilda 1\nINSERTLAST Emma 4\nDELETEELEM Emma\nSHOW\nDELETEELEM Emma\n","expected":"Held: Emma(4)\nHeld: Matilda(4)\nHeld: Emma(14)\nHeld: Dune(4)\nHeld: Matilda(1)\nHeld: Emma(4)\nPicked up: Emma(4)\nHolds: Matilda(4), Emma(14), Dune(4), Matilda(1), Emma(4)\nPicked up: Emma(14)\n\n--- FINAL ---\nHolds: Matilda(4), Dune(4), Matilda(1), Emma(4)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEELEM Dune\nSHOW\nINSERTLAST Ulysses 14\nINSERTLAST Beloved 6\nDELETEELEM Ulysses\nSHOW\nDELETEELEM Beloved\nSHOW\n","expected":"Holds: (empty)\nHolds: (empty)\nHeld: Ulysses(14)\nHeld: Beloved(6)\nPicked up: Ulysses(14)\nHolds: Beloved(6)\nPicked up: Beloved(6)\nHolds: (empty)\n\n--- FINAL ---\nHolds: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTLAST Emma 10\nINSERTLAST Beloved 8\nINSERTLAST Matilda 12\nSHOW\nDELETEELEM Beloved\nSHOW\nDELETEELEM Emma\nINSERTLAST Matilda 12\nINSERTLAST Hamlet 9\nINSERTLAST Hamlet 9\nSHOW\nDELETEELEM Matilda\nDELETEELEM Hamlet\nINSERTLAST Ulysses 4\nDELETEELEM Hamlet\nINSERTLAST Emma 8\nDELETEELEM Dune\n","expected":"Held: Emma(10)\nHeld: Beloved(8)\nHeld: Matilda(12)\nHolds: Emma(10), Beloved(8), Matilda(12)\nPicked up: Beloved(8)\nHolds: Emma(10), Matilda(12)\nPicked up: Emma(10)\nHeld: Matilda(12)\nHeld: Hamlet(9)\nHeld: Hamlet(9)\nHolds: Matilda(12), Matilda(12), Hamlet(9), Hamlet(9)\nPicked up: Matilda(12)\nPicked up: Hamlet(9)\nHeld: Ulysses(4)\nPicked up: Hamlet(9)\nHeld: Emma(8)\n\n--- FINAL ---\nHolds: Matilda(12), Ulysses(4), Emma(8)"},{"name":"a single record","stdin":"4\nINSERTLAST Hamlet 10\nSHOW\nDELETEELEM Hamlet\nSHOW\n","expected":"Held: Hamlet(10)\nHolds: Hamlet(10)\nPicked up: Hamlet(10)\nHolds: (empty)\n\n--- FINAL ---\nHolds: (empty)"}],"fb-bp-insertlast-deleteall":[{"name":"a typical run","stdin":"8\nINSERTLAST Carla 1\nINSERTLAST Gina 3\nINSERTLAST Ella 3\nINSERTLAST Carla 1\nINSERTLAST Fred 3\nDELETEALL 3\nSHOW\nDELETEALL 1\n","expected":"Signed up: Carla(1)\nSigned up: Gina(3)\nSigned up: Ella(3)\nSigned up: Carla(1)\nSigned up: Fred(3)\nRemoved: Gina(3)\nRemoved: Ella(3)\nRemoved: Fred(3)\nSign-up: Carla(1), Carla(1)\nRemoved: Carla(1)\nRemoved: Carla(1)\n\n--- FINAL ---\nSign-up: (empty)"},{"name":"duplicates side by side","stdin":"8\nINSERTLAST Ella 4\nINSERTLAST Carla 4\nINSERTLAST Ella 4\nINSERTLAST Gina 4\nINSERTLAST Carla 1\nINSERTLAST Ella 4\nDELETEALL 4\nSHOW\n","expected":"Signed up: Ella(4)\nSigned up: Carla(4)\nSigned up: Ella(4)\nSigned up: Gina(4)\nSigned up: Carla(1)\nSigned up: Ella(4)\nRemoved: Ella(4)\nRemoved: Carla(4)\nRemoved: Ella(4)\nRemoved: Gina(4)\nRemoved: Ella(4)\nSign-up: Carla(1)\n\n--- FINAL ---\nSign-up: Carla(1)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEALL 1\nSHOW\nINSERTLAST Fred 1\nINSERTLAST Carla 4\nDELETEALL 1\nSHOW\nDELETEALL 4\nSHOW\n","expected":"Sign-up: (empty)\nSign-up: (empty)\nSigned up: Fred(1)\nSigned up: Carla(4)\nRemoved: Fred(1)\nSign-up: Carla(4)\nRemoved: Carla(4)\nSign-up: (empty)\n\n--- FINAL ---\nSign-up: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTLAST Fred 3\nINSERTLAST Ella 4\nINSERTLAST Hugo 1\nSHOW\nDELETEALL 4\nINSERTLAST Gina 2\nINSERTLAST Fred 1\nINSERTLAST Fred 4\nDELETEALL 1\nINSERTLAST Carla 4\nDELETEALL 4\nINSERTLAST Dino 1\nINSERTLAST Hugo 4\nINSERTLAST Ella 2\nDELETEALL 5\nINSERTLAST Ana 1\nINSERTLAST Carla 3\n","expected":"Signed up: Fred(3)\nSigned up: Ella(4)\nSigned up: Hugo(1)\nSign-up: Fred(3), Ella(4), Hugo(1)\nRemoved: Ella(4)\nSigned up: Gina(2)\nSigned up: Fred(1)\nSigned up: Fred(4)\nRemoved: Hugo(1)\nRemoved: Fred(1)\nSigned up: Carla(4)\nRemoved: Fred(4)\nRemoved: Carla(4)\nSigned up: Dino(1)\nSigned up: Hugo(4)\nSigned up: Ella(2)\nSigned up: Ana(1)\nSigned up: Carla(3)\n\n--- FINAL ---\nSign-up: Fred(3), Gina(2), Dino(1), Hugo(4), Ella(2), Ana(1), Carla(3)"},{"name":"a single record","stdin":"4\nINSERTLAST Ella 4\nSHOW\nDELETEALL 4\nSHOW\n","expected":"Signed up: Ella(4)\nSign-up: Ella(4)\nRemoved: Ella(4)\nSign-up: (empty)\n\n--- FINAL ---\nSign-up: (empty)"}],"fb-bp-insertlast-deletemultiples":[{"name":"a typical run","stdin":"8\nINSERTLAST Oscar 6\nINSERTLAST Lara 16\nINSERTLAST Nina 30\nINSERTLAST Oscar 15\nINSERTLAST Rina 16\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\n","expected":"Seated: Oscar(6)\nSeated: Lara(16)\nSeated: Nina(30)\nSeated: Oscar(15)\nSeated: Rina(16)\nBackstage: Oscar(6)\nBackstage: Lara(16)\nBackstage: Nina(30)\nBackstage: Rina(16)\nTheater: Oscar(15)\n\n--- FINAL ---\nTheater: Oscar(15)"},{"name":"duplicates side by side","stdin":"9\nINSERTLAST Paolo 4\nINSERTLAST Rina 4\nINSERTLAST Paolo 30\nINSERTLAST Lara 4\nINSERTLAST Rina 1\nINSERTLAST Paolo 4\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\n","expected":"Seated: Paolo(4)\nSeated: Rina(4)\nSeated: Paolo(30)\nSeated: Lara(4)\nSeated: Rina(1)\nSeated: Paolo(4)\nBackstage: Paolo(4)\nBackstage: Rina(4)\nBackstage: Paolo(30)\nBackstage: Lara(4)\nBackstage: Paolo(4)\nTheater: Rina(1)\n\n--- FINAL ---\nTheater: Rina(1)"},{"name":"starting empty","stdin":"14\nSHOW\nDELETEMULTIPLES 2\nSHOW\nINSERTLAST Rina 10\nINSERTLAST Migo 1\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nSHOW\n","expected":"Theater: (empty)\nTheater: (empty)\nSeated: Rina(10)\nSeated: Migo(1)\nBackstage: Rina(10)\nTheater: Migo(1)\nTheater: Migo(1)\n\n--- FINAL ---\nTheater: Migo(1)"},{"name":"a longer mix","stdin":"17\nINSERTLAST Tess 13\nINSERTLAST Lara 20\nINSERTLAST Migo 3\nINSERTLAST Migo 16\nINSERTLAST Tess 20\nDELETEMULTIPLES 2\nDELETEMULTIPLES 3\nSHOW\nSHOW\nDELETEMULTIPLES 2\nSHOW\nINSERTLAST Lara 9\nINSERTLAST Lara 13\nINSERTLAST Lara 9\nINSERTLAST Lara 13\nDELETEMULTIPLES 3\nSHOW\n","expected":"Seated: Tess(13)\nSeated: Lara(20)\nSeated: Migo(3)\nSeated: Migo(16)\nSeated: Tess(20)\nBackstage: Lara(20)\nBackstage: Migo(16)\nBackstage: Tess(20)\nBackstage: Migo(3)\nTheater: Tess(13)\nTheater: Tess(13)\nTheater: Tess(13)\nSeated: Lara(9)\nSeated: Lara(13)\nSeated: Lara(9)\nSeated: Lara(13)\nBackstage: Lara(9)\nBackstage: Lara(9)\nTheater: Tess(13), Lara(13), Lara(13)\n\n--- FINAL ---\nTheater: Tess(13), Lara(13), Lara(13)"},{"name":"a single record","stdin":"6\nINSERTLAST Rina 28\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\n","expected":"Seated: Rina(28)\nTheater: Rina(28)\nTheater: Rina(28)\nBackstage: Rina(28)\nTheater: (empty)\n\n--- FINAL ---\nTheater: (empty)"}],"fb-bp-insertsorted-deletefirst":[{"name":"a typical run","stdin":"8\nINSERTSORTED Nadia 3\nINSERTSORTED Kurt 2\nINSERTSORTED Kurt 3\nINSERTSORTED Nadia 5\nINSERTSORTED Lea 2\nDELETEFIRST\nSHOW\nDELETEFIRST\n","expected":"Admitted: Nadia(3)\nAdmitted: Kurt(2)\nAdmitted: Kurt(3)\nAdmitted: Nadia(5)\nAdmitted: Lea(2)\nSeen: Kurt(2)\nER: Lea(2), Nadia(3), Kurt(3), Nadia(5)\nSeen: Lea(2)\n\n--- FINAL ---\nER: Nadia(3), Kurt(3), Nadia(5)"},{"name":"duplicates side by side","stdin":"9\nINSERTSORTED Kurt 4\nINSERTSORTED Jade 4\nINSERTSORTED Kurt 4\nINSERTSORTED Lea 4\nINSERTSORTED Jade 1\nINSERTSORTED Kurt 4\nDELETEFIRST\nDELETEFIRST\nSHOW\n","expected":"Admitted: Kurt(4)\nAdmitted: Jade(4)\nAdmitted: Kurt(4)\nAdmitted: Lea(4)\nAdmitted: Jade(1)\nAdmitted: Kurt(4)\nSeen: Jade(1)\nSeen: Kurt(4)\nER: Jade(4), Kurt(4), Lea(4), Kurt(4)\n\n--- FINAL ---\nER: Jade(4), Kurt(4), Lea(4), Kurt(4)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEFIRST\nSHOW\nINSERTSORTED Nadia 2\nINSERTSORTED Kurt 5\nDELETEFIRST\nSHOW\nDELETEFIRST\nSHOW\n","expected":"ER: (empty)\nER: (empty)\nAdmitted: Nadia(2)\nAdmitted: Kurt(5)\nSeen: Nadia(2)\nER: Kurt(5)\nSeen: Kurt(5)\nER: (empty)\n\n--- FINAL ---\nER: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Nadia 1\nINSERTSORTED Lea 2\nINSERTSORTED Marco 1\nINSERTSORTED Kurt 4\nSHOW\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nINSERTSORTED Ivan 5\nINSERTSORTED Ivan 5\nDELETEFIRST\nSHOW\nINSERTSORTED Ivan 5\nINSERTSORTED Ivan 5\nINSERTSORTED Nadia 4\n","expected":"Admitted: Nadia(1)\nAdmitted: Lea(2)\nAdmitted: Marco(1)\nAdmitted: Kurt(4)\nER: Nadia(1), Marco(1), Lea(2), Kurt(4)\nSeen: Nadia(1)\nSeen: Marco(1)\nSeen: Lea(2)\nSeen: Kurt(4)\nAdmitted: Ivan(5)\nAdmitted: Ivan(5)\nSeen: Ivan(5)\nER: Ivan(5)\nAdmitted: Ivan(5)\nAdmitted: Ivan(5)\nAdmitted: Nadia(4)\n\n--- FINAL ---\nER: Nadia(4), Ivan(5), Ivan(5), Ivan(5)"},{"name":"a single record","stdin":"4\nINSERTSORTED Nadia 2\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Admitted: Nadia(2)\nER: Nadia(2)\nSeen: Nadia(2)\nER: (empty)\n\n--- FINAL ---\nER: (empty)"}],"fb-bp-insertsorted-deletelast":[{"name":"a typical run","stdin":"8\nINSERTSORTED Cora 54\nINSERTSORTED Erin 29\nINSERTSORTED Bryan 44\nINSERTSORTED Cora 32\nINSERTSORTED Bryan 29\nDELETELAST\nSHOW\nDELETELAST\n","expected":"Bid: Cora(54)\nBid: Erin(29)\nBid: Bryan(44)\nBid: Cora(32)\nBid: Bryan(29)\nWon: Cora(54)\nBids: Erin(29), Bryan(29), Cora(32), Bryan(44)\nWon: Bryan(44)\n\n--- FINAL ---\nBids: Erin(29), Bryan(29), Cora(32)"},{"name":"duplicates side by side","stdin":"9\nINSERTSORTED Hana 12\nINSERTSORTED Abby 12\nINSERTSORTED Hana 90\nINSERTSORTED Bryan 12\nINSERTSORTED Abby 11\nINSERTSORTED Hana 12\nDELETELAST\nDELETELAST\nSHOW\n","expected":"Bid: Hana(12)\nBid: Abby(12)\nBid: Hana(90)\nBid: Bryan(12)\nBid: Abby(11)\nBid: Hana(12)\nWon: Hana(90)\nWon: Hana(12)\nBids: Abby(11), Hana(12), Abby(12), Bryan(12)\n\n--- FINAL ---\nBids: Abby(11), Hana(12), Abby(12), Bryan(12)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETELAST\nSHOW\nINSERTSORTED Bryan 27\nINSERTSORTED Cora 59\nDELETELAST\nSHOW\nDELETELAST\nSHOW\n","expected":"Bids: (empty)\nBids: (empty)\nBid: Bryan(27)\nBid: Cora(59)\nWon: Cora(59)\nBids: Bryan(27)\nWon: Bryan(27)\nBids: (empty)\n\n--- FINAL ---\nBids: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Ian 70\nINSERTSORTED Abby 29\nINSERTSORTED Hana 79\nDELETELAST\nINSERTSORTED Drew 61\nINSERTSORTED Abby 29\nDELETELAST\nSHOW\nINSERTSORTED Drew 29\nSHOW\nDELETELAST\nINSERTSORTED Drew 74\nDELETELAST\nINSERTSORTED Drew 29\nDELETELAST\nINSERTSORTED Drew 29\nDELETELAST\n","expected":"Bid: Ian(70)\nBid: Abby(29)\nBid: Hana(79)\nWon: Hana(79)\nBid: Drew(61)\nBid: Abby(29)\nWon: Ian(70)\nBids: Abby(29), Abby(29), Drew(61)\nBid: Drew(29)\nBids: Abby(29), Abby(29), Drew(29), Drew(61)\nWon: Drew(61)\nBid: Drew(74)\nWon: Drew(74)\nBid: Drew(29)\nWon: Drew(29)\nBid: Drew(29)\nWon: Drew(29)\n\n--- FINAL ---\nBids: Abby(29), Abby(29), Drew(29)"},{"name":"a single record","stdin":"4\nINSERTSORTED Ian 73\nSHOW\nDELETELAST\nSHOW\n","expected":"Bid: Ian(73)\nBids: Ian(73)\nWon: Ian(73)\nBids: (empty)\n\n--- FINAL ---\nBids: (empty)"}],"fb-bp-insertsorted-deleteelem":[{"name":"a typical run","stdin":"8\nINSERTSORTED Santos 2\nINSERTSORTED Cruz 3\nINSERTSORTED Cruz 2\nINSERTSORTED Santos 2\nINSERTSORTED Lim 3\nDELETEELEM Cruz\nSHOW\nDELETEELEM Santos\n","expected":"Enrolled: Santos(2)\nEnrolled: Cruz(3)\nEnrolled: Cruz(2)\nEnrolled: Santos(2)\nEnrolled: Lim(3)\nDropped: Cruz(3)\nClass: Cruz(2), Lim(3), Santos(2), Santos(2)\nDropped: Santos(2)\n\n--- FINAL ---\nClass: Cruz(2), Lim(3), Santos(2)"},{"name":"duplicates side by side","stdin":"9\nINSERTSORTED Lim 4\nINSERTSORTED Tan 4\nINSERTSORTED Lim 4\nINSERTSORTED Santos 4\nINSERTSORTED Tan 1\nINSERTSORTED Lim 4\nDELETEELEM Lim\nSHOW\nDELETEELEM Lim\n","expected":"Enrolled: Lim(4)\nEnrolled: Tan(4)\nEnrolled: Lim(4)\nEnrolled: Santos(4)\nEnrolled: Tan(1)\nEnrolled: Lim(4)\nDropped: Lim(4)\nClass: Lim(4), Lim(4), Santos(4), Tan(4), Tan(1)\nDropped: Lim(4)\n\n--- FINAL ---\nClass: Lim(4), Santos(4), Tan(4), Tan(1)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEELEM Cruz\nSHOW\nINSERTSORTED Lim 3\nINSERTSORTED Cruz 3\nDELETEELEM Lim\nSHOW\nDELETEELEM Cruz\nSHOW\n","expected":"Class: (empty)\nClass: (empty)\nEnrolled: Lim(3)\nEnrolled: Cruz(3)\nDropped: Lim(3)\nClass: Cruz(3)\nDropped: Cruz(3)\nClass: (empty)\n\n--- FINAL ---\nClass: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Tan 3\nINSERTSORTED Lim 3\nINSERTSORTED Garcia 2\nDELETEELEM Cruz\nDELETEELEM Lim\nDELETEELEM Garcia\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\nSHOW\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\nINSERTSORTED Tan 3\n","expected":"Enrolled: Tan(3)\nEnrolled: Lim(3)\nEnrolled: Garcia(2)\nDropped: Lim(3)\nDropped: Garcia(2)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\nClass: Tan(3), Tan(3), Tan(3), Tan(3), Tan(3), Tan(3)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\nEnrolled: Tan(3)\n\n--- FINAL ---\nClass: Tan(3), Tan(3), Tan(3), Tan(3), Tan(3), Tan(3), Tan(3), Tan(3), Tan(3), Tan(3), Tan(3)"},{"name":"a single record","stdin":"4\nINSERTSORTED Cruz 4\nSHOW\nDELETEELEM Cruz\nSHOW\n","expected":"Enrolled: Cruz(4)\nClass: Cruz(4)\nDropped: Cruz(4)\nClass: (empty)\n\n--- FINAL ---\nClass: (empty)"}],"fb-bp-insertsorted-deleteall":[{"name":"a typical run","stdin":"8\nINSERTSORTED Gina 5\nINSERTSORTED Carla 1\nINSERTSORTED Gina 2\nINSERTSORTED Gina 4\nINSERTSORTED Dino 1\nDELETEALL 1\nSHOW\nDELETEALL 4\n","expected":"Boarded: Gina(5)\nBoarded: Carla(1)\nBoarded: Gina(2)\nBoarded: Gina(4)\nBoarded: Dino(1)\nGot off: Carla(1)\nGot off: Dino(1)\nElevator: Gina(2), Gina(4), Gina(5)\nGot off: Gina(4)\n\n--- FINAL ---\nElevator: Gina(2), Gina(5)"},{"name":"duplicates side by side","stdin":"8\nINSERTSORTED Hugo 4\nINSERTSORTED Dino 4\nINSERTSORTED Hugo 8\nINSERTSORTED Carla 4\nINSERTSORTED Dino 1\nINSERTSORTED Hugo 4\nDELETEALL 4\nSHOW\n","expected":"Boarded: Hugo(4)\nBoarded: Dino(4)\nBoarded: Hugo(8)\nBoarded: Carla(4)\nBoarded: Dino(1)\nBoarded: Hugo(4)\nGot off: Hugo(4)\nGot off: Dino(4)\nGot off: Carla(4)\nGot off: Hugo(4)\nElevator: Dino(1), Hugo(8)\n\n--- FINAL ---\nElevator: Dino(1), Hugo(8)"},{"name":"starting empty","stdin":"9\nSHOW\nDELETEALL 1\nSHOW\nINSERTSORTED Ben 6\nINSERTSORTED Fred 8\nDELETEALL 8\nSHOW\nDELETEALL 6\nSHOW\n","expected":"Elevator: (empty)\nElevator: (empty)\nBoarded: Ben(6)\nBoarded: Fred(8)\nGot off: Fred(8)\nElevator: Ben(6)\nGot off: Ben(6)\nElevator: (empty)\n\n--- FINAL ---\nElevator: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Gina 3\nINSERTSORTED Dino 9\nINSERTSORTED Ella 8\nDELETEALL 8\nDELETEALL 9\nINSERTSORTED Fred 1\nINSERTSORTED Ana 1\nDELETEALL 1\nINSERTSORTED Ben 5\nDELETEALL 5\nINSERTSORTED Gina 3\nINSERTSORTED Fred 2\nSHOW\nDELETEALL 3\nINSERTSORTED Ben 9\nINSERTSORTED Ben 2\nINSERTSORTED Fred 2\n","expected":"Boarded: Gina(3)\nBoarded: Dino(9)\nBoarded: Ella(8)\nGot off: Ella(8)\nGot off: Dino(9)\nBoarded: Fred(1)\nBoarded: Ana(1)\nGot off: Fred(1)\nGot off: Ana(1)\nBoarded: Ben(5)\nGot off: Ben(5)\nBoarded: Gina(3)\nBoarded: Fred(2)\nElevator: Fred(2), Gina(3), Gina(3)\nGot off: Gina(3)\nGot off: Gina(3)\nBoarded: Ben(9)\nBoarded: Ben(2)\nBoarded: Fred(2)\n\n--- FINAL ---\nElevator: Fred(2), Ben(2), Fred(2), Ben(9)"},{"name":"a single record","stdin":"4\nINSERTSORTED Ana 7\nSHOW\nDELETEALL 7\nSHOW\n","expected":"Boarded: Ana(7)\nElevator: Ana(7)\nGot off: Ana(7)\nElevator: (empty)\n\n--- FINAL ---\nElevator: (empty)"}],"fb-bp-insertsorted-deletemultiples":[{"name":"a typical run","stdin":"8\nINSERTSORTED NBA234 5\nINSERTSORTED NBA234 12\nINSERTSORTED QZN101 9\nINSERTSORTED NBA234 1\nINSERTSORTED CAR555 12\nDELETEMULTIPLES 3\nSHOW\nDELETEMULTIPLES 5\n","expected":"Parked: NBA234(5)\nParked: NBA234(12)\nParked: QZN101(9)\nParked: NBA234(1)\nParked: CAR555(12)\nTowed: QZN101(9)\nTowed: NBA234(12)\nTowed: CAR555(12)\nGarage: NBA234(1), NBA234(5)\nTowed: NBA234(5)\n\n--- FINAL ---\nGarage: NBA234(1)"},{"name":"duplicates side by side","stdin":"9\nINSERTSORTED MNL808 4\nINSERTSORTED CAR555 4\nINSERTSORTED MNL808 12\nINSERTSORTED DVO777 4\nINSERTSORTED CAR555 1\nINSERTSORTED MNL808 4\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\n","expected":"Parked: MNL808(4)\nParked: CAR555(4)\nParked: MNL808(12)\nParked: DVO777(4)\nParked: CAR555(1)\nParked: MNL808(4)\nTowed: MNL808(4)\nTowed: CAR555(4)\nTowed: DVO777(4)\nTowed: MNL808(4)\nTowed: MNL808(12)\nGarage: CAR555(1)\n\n--- FINAL ---\nGarage: CAR555(1)"},{"name":"starting empty","stdin":"14\nSHOW\nDELETEMULTIPLES 2\nSHOW\nINSERTSORTED DVO777 3\nINSERTSORTED CAR555 11\nDELETEMULTIPLES 3\nSHOW\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nSHOW\n","expected":"Garage: (empty)\nGarage: (empty)\nParked: DVO777(3)\nParked: CAR555(11)\nTowed: DVO777(3)\nGarage: CAR555(11)\nGarage: CAR555(11)\n\n--- FINAL ---\nGarage: CAR555(11)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED CEB321 5\nINSERTSORTED CEB321 9\nINSERTSORTED DVO777 3\nINSERTSORTED MNL808 10\nINSERTSORTED QZN101 7\nSHOW\nINSERTSORTED QZN101 3\nINSERTSORTED CEB321 5\nINSERTSORTED NBA234 5\nINSERTSORTED QZN101 10\nDELETEMULTIPLES 5\nINSERTSORTED DVO777 5\nDELETEMULTIPLES 3\nDELETEMULTIPLES 5\nINSERTSORTED DVO777 11\nDELETEMULTIPLES 2\nINSERTSORTED QZN101 7\n","expected":"Parked: CEB321(5)\nParked: CEB321(9)\nParked: DVO777(3)\nParked: MNL808(10)\nParked: QZN101(7)\nGarage: DVO777(3), CEB321(5), QZN101(7), CEB321(9), MNL808(10)\nParked: QZN101(3)\nParked: CEB321(5)\nParked: NBA234(5)\nParked: QZN101(10)\nTowed: CEB321(5)\nTowed: CEB321(5)\nTowed: NBA234(5)\nTowed: MNL808(10)\nTowed: QZN101(10)\nParked: DVO777(5)\nTowed: DVO777(3)\nTowed: QZN101(3)\nTowed: CEB321(9)\nTowed: DVO777(5)\nParked: DVO777(11)\nParked: QZN101(7)\n\n--- FINAL ---\nGarage: QZN101(7), QZN101(7), DVO777(11)"},{"name":"a single record","stdin":"6\nINSERTSORTED DVO777 12\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\n","expected":"Parked: DVO777(12)\nGarage: DVO777(12)\nGarage: DVO777(12)\nTowed: DVO777(12)\nGarage: (empty)\n\n--- FINAL ---\nGarage: (empty)"}],"fb-bp-insertfirst-freelist":[{"name":"a typical run","stdin":"9\nINSERTFIRST honey 88\nINSERTFIRST choco 78\nINSERTFIRST choco 81\nINSERTFIRST honey 84\nINSERTFIRST syrup 78\nFREELIST\nSHOW\nINSERTFIRST syrup 57\nINSERTFIRST choco 60\n","expected":"Flipped: honey(88)\nFlipped: choco(78)\nFlipped: choco(81)\nFlipped: honey(84)\nFlipped: syrup(78)\nStack: (empty)\nFlipped: syrup(57)\nFlipped: choco(60)\n\n--- FINAL ---\nStack: choco(60), syrup(57)"},{"name":"duplicates side by side","stdin":"9\nINSERTFIRST honey 52\nINSERTFIRST banana 52\nINSERTFIRST honey 90\nINSERTFIRST choco 52\nINSERTFIRST banana 51\nINSERTFIRST honey 52\nFREELIST\nFREELIST\nSHOW\n","expected":"Flipped: honey(52)\nFlipped: banana(52)\nFlipped: honey(90)\nFlipped: choco(52)\nFlipped: banana(51)\nFlipped: honey(52)\nStack: (empty)\n\n--- FINAL ---\nStack: (empty)"},{"name":"starting empty","stdin":"8\nSHOW\nFREELIST\nSHOW\nINSERTFIRST banana 64\nINSERTFIRST syrup 81\nSHOW\nFREELIST\nSHOW\n","expected":"Stack: (empty)\nStack: (empty)\nFlipped: banana(64)\nFlipped: syrup(81)\nStack: syrup(81), banana(64)\nStack: (empty)\n\n--- FINAL ---\nStack: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTFIRST honey 77\nINSERTFIRST honey 73\nINSERTFIRST choco 51\nINSERTFIRST honey 77\nINSERTFIRST choco 74\nINSERTFIRST banana 52\nINSERTFIRST choco 77\nINSERTFIRST butter 83\nINSERTFIRST choco 74\nSHOW\nFREELIST\nINSERTFIRST banana 59\nINSERTFIRST banana 59\nINSERTFIRST choco 71\nFREELIST\nSHOW\nINSERTFIRST jam 79\n","expected":"Flipped: honey(77)\nFlipped: honey(73)\nFlipped: choco(51)\nFlipped: honey(77)\nFlipped: choco(74)\nFlipped: banana(52)\nFlipped: choco(77)\nFlipped: butter(83)\nFlipped: choco(74)\nStack: choco(74), butter(83), choco(77), banana(52), choco(74), honey(77), choco(51), honey(73), honey(77)\nFlipped: banana(59)\nFlipped: banana(59)\nFlipped: choco(71)\nStack: (empty)\nFlipped: jam(79)\n\n--- FINAL ---\nStack: jam(79)"},{"name":"a single record","stdin":"6\nINSERTFIRST honey 50\nSHOW\nFREELIST\nSHOW\nINSERTFIRST syrup 82\nINSERTFIRST syrup 88\n","expected":"Flipped: honey(50)\nStack: honey(50)\nStack: (empty)\nFlipped: syrup(82)\nFlipped: syrup(88)\n\n--- FINAL ---\nStack: syrup(88), syrup(82)"}],"fb-bp-insertlast-freelist":[{"name":"a typical run","stdin":"9\nINSERTLAST milk 8\nINSERTLAST eggs 1\nINSERTLAST rice 1\nINSERTLAST milk 4\nINSERTLAST oil 1\nFREELIST\nSHOW\nINSERTLAST rice 4\nINSERTLAST oil 4\n","expected":"Added: milk(8)\nAdded: eggs(1)\nAdded: rice(1)\nAdded: milk(4)\nAdded: oil(1)\nCart: (empty)\nAdded: rice(4)\nAdded: oil(4)\n\n--- FINAL ---\nCart: rice(4), oil(4)"},{"name":"duplicates side by side","stdin":"9\nINSERTLAST salt 4\nINSERTLAST oil 4\nINSERTLAST salt 10\nINSERTLAST rice 4\nINSERTLAST oil 1\nINSERTLAST salt 4\nFREELIST\nFREELIST\nSHOW\n","expected":"Added: salt(4)\nAdded: oil(4)\nAdded: salt(10)\nAdded: rice(4)\nAdded: oil(1)\nAdded: salt(4)\nCart: (empty)\n\n--- FINAL ---\nCart: (empty)"},{"name":"starting empty","stdin":"8\nSHOW\nFREELIST\nSHOW\nINSERTLAST rice 7\nINSERTLAST rice 3\nSHOW\nFREELIST\nSHOW\n","expected":"Cart: (empty)\nCart: (empty)\nAdded: rice(7)\nAdded: rice(3)\nCart: rice(7), rice(3)\nCart: (empty)\n\n--- FINAL ---\nCart: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTLAST milk 6\nINSERTLAST sugar 3\nINSERTLAST rice 1\nFREELIST\nINSERTLAST soap 5\nINSERTLAST sugar 7\nSHOW\nINSERTLAST soap 5\nSHOW\nINSERTLAST rice 4\nINSERTLAST soap 5\nINSERTLAST soap 5\nINSERTLAST soap 7\nINSERTLAST soap 7\nINSERTLAST soap 5\nINSERTLAST sugar 10\nFREELIST\n","expected":"Added: milk(6)\nAdded: sugar(3)\nAdded: rice(1)\nAdded: soap(5)\nAdded: sugar(7)\nCart: soap(5), sugar(7)\nAdded: soap(5)\nCart: soap(5), sugar(7), soap(5)\nAdded: rice(4)\nAdded: soap(5)\nAdded: soap(5)\nAdded: soap(7)\nAdded: soap(7)\nAdded: soap(5)\nAdded: sugar(10)\n\n--- FINAL ---\nCart: (empty)"},{"name":"a single record","stdin":"6\nINSERTLAST eggs 9\nSHOW\nFREELIST\nSHOW\nINSERTLAST sugar 10\nINSERTLAST milk 9\n","expected":"Added: eggs(9)\nCart: eggs(9)\nCart: (empty)\nAdded: sugar(10)\nAdded: milk(9)\n\n--- FINAL ---\nCart: sugar(10), milk(9)"}],"fb-bp-insertsorted-freelist":[{"name":"a typical run","stdin":"9\nINSERTSORTED cook 18\nINSERTSORTED email 9\nINSERTSORTED cook 6\nINSERTSORTED cook 20\nINSERTSORTED gym 9\nFREELIST\nSHOW\nINSERTSORTED read 20\nINSERTSORTED call 22\n","expected":"Planned: cook(18)\nPlanned: email(9)\nPlanned: cook(6)\nPlanned: cook(20)\nPlanned: gym(9)\nToday: (empty)\nPlanned: read(20)\nPlanned: call(22)\n\n--- FINAL ---\nToday: read(20), call(22)"},{"name":"duplicates side by side","stdin":"9\nINSERTSORTED laundry 8\nINSERTSORTED email 8\nINSERTSORTED laundry 22\nINSERTSORTED call 8\nINSERTSORTED email 7\nINSERTSORTED laundry 8\nFREELIST\nFREELIST\nSHOW\n","expected":"Planned: laundry(8)\nPlanned: email(8)\nPlanned: laundry(22)\nPlanned: call(8)\nPlanned: email(7)\nPlanned: laundry(8)\nToday: (empty)\n\n--- FINAL ---\nToday: (empty)"},{"name":"starting empty","stdin":"8\nSHOW\nFREELIST\nSHOW\nINSERTSORTED cook 6\nINSERTSORTED lunch 18\nSHOW\nFREELIST\nSHOW\n","expected":"Today: (empty)\nToday: (empty)\nPlanned: cook(6)\nPlanned: lunch(18)\nToday: cook(6), lunch(18)\nToday: (empty)\n\n--- FINAL ---\nToday: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED call 7\nINSERTSORTED laundry 10\nINSERTSORTED cook 11\nFREELIST\nSHOW\nSHOW\nINSERTSORTED cook 9\nSHOW\nINSERTSORTED lunch 7\nINSERTSORTED laundry 8\nINSERTSORTED laundry 9\nSHOW\nINSERTSORTED lunch 9\nINSERTSORTED lunch 9\nINSERTSORTED lunch 7\nINSERTSORTED cook 7\nINSERTSORTED lunch 8\n","expected":"Planned: call(7)\nPlanned: laundry(10)\nPlanned: cook(11)\nToday: (empty)\nToday: (empty)\nPlanned: cook(9)\nToday: cook(9)\nPlanned: lunch(7)\nPlanned: laundry(8)\nPlanned: laundry(9)\nToday: lunch(7), laundry(8), cook(9), laundry(9)\nPlanned: lunch(9)\nPlanned: lunch(9)\nPlanned: lunch(7)\nPlanned: cook(7)\nPlanned: lunch(8)\n\n--- FINAL ---\nToday: lunch(7), lunch(7), cook(7), laundry(8), lunch(8), cook(9), laundry(9), lunch(9), lunch(9)"},{"name":"a single record","stdin":"6\nINSERTSORTED call 11\nSHOW\nFREELIST\nSHOW\nINSERTSORTED lunch 20\nINSERTSORTED email 15\n","expected":"Planned: call(11)\nToday: call(11)\nToday: (empty)\nPlanned: lunch(20)\nPlanned: email(15)\n\n--- FINAL ---\nToday: email(15), lunch(20)"}],"fb-bp-member-deletefirst":[{"name":"a typical run","stdin":"5\nCAR555 2\nQZN101 2\nXYZ789 2\nCAR555 1\nABC123 2\n5\nMEMBER ABC123\nDELETEFIRST\nSHOW\nMEMBER ABC123\nDELETEFIRST\n","expected":"member ABC123 -> 1\nBoarded: CAR555(2)\nDock: QZN101(2), XYZ789(2), CAR555(1), ABC123(2)\nmember ABC123 -> 1\nBoarded: QZN101(2)\n\n--- FINAL ---\nDock: XYZ789(2), CAR555(1), ABC123(2)"},{"name":"duplicates side by side","stdin":"6\nDVO777 4\nQZN101 4\nDVO777 4\nCEB321 4\nQZN101 1\nDVO777 4\n5\nMEMBER DVO777\nDELETEFIRST\nDELETEFIRST\nSHOW\nMEMBER DVO777\n","expected":"member DVO777 -> 1\nBoarded: DVO777(4)\nBoarded: QZN101(4)\nDock: DVO777(4), CEB321(4), QZN101(1), DVO777(4)\nmember DVO777 -> 1\n\n--- FINAL ---\nDock: DVO777(4), CEB321(4), QZN101(1), DVO777(4)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nMEMBER ABC123\nDELETEFIRST\nSHOW\n","expected":"Dock: (empty)\nmember ABC123 -> 0\nDock: (empty)\n\n--- FINAL ---\nDock: (empty)"},{"name":"a longer mix","stdin":"8\nCEB321 3\nABC123 1\nDVO777 1\nDVO777 4\nMNL808 3\nABC123 2\nABC123 1\nDVO777 1\n8\nMEMBER ABC123\nDELETEFIRST\nMEMBER ABC123\nSHOW\nMEMBER ABC123\nMEMBER ABC123\nMEMBER ABC123\nDELETEFIRST\n","expected":"member ABC123 -> 1\nBoarded: CEB321(3)\nmember ABC123 -> 1\nDock: ABC123(1), DVO777(1), DVO777(4), MNL808(3), ABC123(2), ABC123(1), DVO777(1)\nmember ABC123 -> 1\nmember ABC123 -> 1\nmember ABC123 -> 1\nBoarded: ABC123(1)\n\n--- FINAL ---\nDock: DVO777(1), DVO777(4), MNL808(3), ABC123(2), ABC123(1), DVO777(1)"},{"name":"a single record","stdin":"1\nMNL808 2\n5\nSHOW\nMEMBER ABC123\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Dock: MNL808(2)\nmember ABC123 -> 0\nDock: MNL808(2)\nBoarded: MNL808(2)\nDock: (empty)\n\n--- FINAL ---\nDock: (empty)"}],"fb-bp-member-deletelast":[{"name":"a typical run","stdin":"5\nUlysses 325\nDune 487\nHamlet 373\nUlysses 291\nMatilda 487\n5\nMEMBER Dune\nDELETELAST\nSHOW\nMEMBER Dune\nDELETELAST\n","expected":"member Dune -> 1\nTaken: Matilda(487)\nPile: Ulysses(325), Dune(487), Hamlet(373), Ulysses(291)\nmember Dune -> 1\nTaken: Ulysses(291)\n\n--- FINAL ---\nPile: Ulysses(325), Dune(487), Hamlet(373)"},{"name":"duplicates side by side","stdin":"6\nHamlet 102\nEmma 102\nHamlet 500\nDune 102\nEmma 101\nHamlet 102\n5\nMEMBER Hamlet\nDELETELAST\nDELETELAST\nSHOW\nMEMBER Hamlet\n","expected":"member Hamlet -> 1\nTaken: Hamlet(102)\nTaken: Emma(101)\nPile: Hamlet(102), Emma(102), Hamlet(500), Dune(102)\nmember Hamlet -> 1\n\n--- FINAL ---\nPile: Hamlet(102), Emma(102), Hamlet(500), Dune(102)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nMEMBER Dune\nDELETELAST\nSHOW\n","expected":"Pile: (empty)\nmember Dune -> 0\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"},{"name":"a longer mix","stdin":"8\nCoraline 171\nHamlet 428\nHamlet 244\nEmma 380\nHamlet 373\nMatilda 109\nDune 158\nHamlet 383\n8\nMEMBER Dune\nMEMBER Dune\nDELETELAST\nMEMBER Dune\nMEMBER Dune\nMEMBER Dune\nMEMBER Dune\nDELETELAST\n","expected":"member Dune -> 1\nmember Dune -> 1\nTaken: Hamlet(383)\nmember Dune -> 1\nmember Dune -> 1\nmember Dune -> 1\nmember Dune -> 1\nTaken: Dune(158)\n\n--- FINAL ---\nPile: Coraline(171), Hamlet(428), Hamlet(244), Emma(380), Hamlet(373), Matilda(109)"},{"name":"a single record","stdin":"1\nDune 176\n5\nSHOW\nMEMBER Dune\nSHOW\nDELETELAST\nSHOW\n","expected":"Pile: Dune(176)\nmember Dune -> 1\nPile: Dune(176)\nTaken: Dune(176)\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"}],"fb-bp-member-deleteelem":[{"name":"a typical run","stdin":"5\nCruz 1\nReyes 1\nLim 3\nCruz 5\nCruz 1\n5\nMEMBER Cruz\nDELETEELEM Cruz\nSHOW\nMEMBER Cruz\nDELETEELEM Cruz\n","expected":"member Cruz -> 1\nClaimed: Cruz(1)\nLost and found: Reyes(1), Lim(3), Cruz(5), Cruz(1)\nmember Cruz -> 1\nClaimed: Cruz(5)\n\n--- FINAL ---\nLost and found: Reyes(1), Lim(3), Cruz(1)"},{"name":"duplicates side by side","stdin":"6\nCruz 4\nLim 4\nCruz 6\nSantos 4\nLim 1\nCruz 4\n5\nMEMBER Cruz\nDELETEELEM Cruz\nSHOW\nMEMBER Cruz\nDELETEELEM Cruz\n","expected":"member Cruz -> 1\nClaimed: Cruz(4)\nLost and found: Lim(4), Cruz(6), Santos(4), Lim(1), Cruz(4)\nmember Cruz -> 1\nClaimed: Cruz(6)\n\n--- FINAL ---\nLost and found: Lim(4), Santos(4), Lim(1), Cruz(4)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nMEMBER Cruz\nDELETEELEM Cruz\nSHOW\n","expected":"Lost and found: (empty)\nmember Cruz -> 0\nLost and found: (empty)\n\n--- FINAL ---\nLost and found: (empty)"},{"name":"a longer mix","stdin":"8\nGarcia 6\nSantos 6\nTan 6\nLim 4\nTan 1\nCruz 3\nLim 1\nSantos 2\n8\nSHOW\nSHOW\nDELETEELEM Cruz\nDELETEELEM Cruz\nMEMBER Cruz\nMEMBER Cruz\nSHOW\nDELETEELEM Cruz\n","expected":"Lost and found: Garcia(6), Santos(6), Tan(6), Lim(4), Tan(1), Cruz(3), Lim(1), Santos(2)\nLost and found: Garcia(6), Santos(6), Tan(6), Lim(4), Tan(1), Cruz(3), Lim(1), Santos(2)\nClaimed: Cruz(3)\nmember Cruz -> 0\nmember Cruz -> 0\nLost and found: Garcia(6), Santos(6), Tan(6), Lim(4), Tan(1), Lim(1), Santos(2)\n\n--- FINAL ---\nLost and found: Garcia(6), Santos(6), Tan(6), Lim(4), Tan(1), Lim(1), Santos(2)"},{"name":"a single record","stdin":"1\nTan 1\n5\nSHOW\nMEMBER Cruz\nSHOW\nDELETEELEM Cruz\nSHOW\n","expected":"Lost and found: Tan(1)\nmember Cruz -> 0\nLost and found: Tan(1)\nLost and found: Tan(1)\n\n--- FINAL ---\nLost and found: Tan(1)"}],"fb-bp-member-deleteall":[{"name":"a typical run","stdin":"5\nMarco 4\nMarco 5\nIvan 4\nMarco 6\nPia 5\n5\nMEMBER Ivan\nDELETEALL 1\nSHOW\nMEMBER Ivan\nDELETEALL 1\n","expected":"member Ivan -> 1\nHotel: Marco(4), Marco(5), Ivan(4), Marco(6), Pia(5)\nmember Ivan -> 1\n\n--- FINAL ---\nHotel: Marco(4), Marco(5), Ivan(4), Marco(6), Pia(5)"},{"name":"duplicates side by side","stdin":"6\nOmar 4\nMarco 4\nOmar 6\nIvan 4\nMarco 1\nOmar 4\n4\nMEMBER Omar\nDELETEALL 4\nSHOW\nMEMBER Omar\n","expected":"member Omar -> 1\nChecked out: Omar(4)\nChecked out: Marco(4)\nChecked out: Ivan(4)\nChecked out: Omar(4)\nHotel: Omar(6), Marco(1)\nmember Omar -> 1\n\n--- FINAL ---\nHotel: Omar(6), Marco(1)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nMEMBER Ivan\nDELETEALL 1\nSHOW\n","expected":"Hotel: (empty)\nmember Ivan -> 0\nHotel: (empty)\n\n--- FINAL ---\nHotel: (empty)"},{"name":"a longer mix","stdin":"8\nNadia 1\nIvan 4\nNadia 1\nJade 2\nMarco 1\nMarco 5\nJade 1\nNadia 3\n8\nDELETEALL 1\nDELETEALL 1\nDELETEALL 1\nSHOW\nDELETEALL 1\nDELETEALL 1\nMEMBER Ivan\nMEMBER Ivan\n","expected":"Checked out: Nadia(1)\nChecked out: Nadia(1)\nChecked out: Marco(1)\nChecked out: Jade(1)\nHotel: Ivan(4), Jade(2), Marco(5), Nadia(3)\nmember Ivan -> 1\nmember Ivan -> 1\n\n--- FINAL ---\nHotel: Ivan(4), Jade(2), Marco(5), Nadia(3)"},{"name":"a single record","stdin":"1\nLea 5\n5\nSHOW\nMEMBER Ivan\nSHOW\nDELETEALL 1\nSHOW\n","expected":"Hotel: Lea(5)\nmember Ivan -> 0\nHotel: Lea(5)\nHotel: Lea(5)\n\n--- FINAL ---\nHotel: Lea(5)"}],"fb-bp-member-deletemultiples":[{"name":"a typical run","stdin":"5\nIan 8\nCora 16\nDrew 6\nIan 12\nAbby 16\n5\nMEMBER Abby\nDELETEMULTIPLES 2\nSHOW\nMEMBER Abby\nDELETEMULTIPLES 2\n","expected":"member Abby -> 1\nCleared: Ian(8)\nCleared: Cora(16)\nCleared: Drew(6)\nCleared: Ian(12)\nCleared: Abby(16)\nLockers: (empty)\nmember Abby -> 0\n\n--- FINAL ---\nLockers: (empty)"},{"name":"duplicates side by side","stdin":"6\nAbby 4\nErin 4\nAbby 30\nDrew 4\nErin 1\nAbby 4\n5\nMEMBER Abby\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\nMEMBER Abby\n","expected":"member Abby -> 1\nCleared: Abby(4)\nCleared: Erin(4)\nCleared: Abby(30)\nCleared: Drew(4)\nCleared: Abby(4)\nLockers: Erin(1)\nmember Abby -> 0\n\n--- FINAL ---\nLockers: Erin(1)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nMEMBER Abby\nDELETEMULTIPLES 2\nSHOW\n","expected":"Lockers: (empty)\nmember Abby -> 0\nLockers: (empty)\n\n--- FINAL ---\nLockers: (empty)"},{"name":"a longer mix","stdin":"8\nBryan 23\nIan 11\nIan 9\nCora 22\nHana 1\nDrew 25\nErin 16\nHana 29\n8\nMEMBER Abby\nSHOW\nSHOW\nSHOW\nMEMBER Abby\nDELETEMULTIPLES 2\nSHOW\nSHOW\n","expected":"member Abby -> 0\nLockers: Bryan(23), Ian(11), Ian(9), Cora(22), Hana(1), Drew(25), Erin(16), Hana(29)\nLockers: Bryan(23), Ian(11), Ian(9), Cora(22), Hana(1), Drew(25), Erin(16), Hana(29)\nLockers: Bryan(23), Ian(11), Ian(9), Cora(22), Hana(1), Drew(25), Erin(16), Hana(29)\nmember Abby -> 0\nCleared: Cora(22)\nCleared: Erin(16)\nLockers: Bryan(23), Ian(11), Ian(9), Hana(1), Drew(25), Hana(29)\nLockers: Bryan(23), Ian(11), Ian(9), Hana(1), Drew(25), Hana(29)\n\n--- FINAL ---\nLockers: Bryan(23), Ian(11), Ian(9), Hana(1), Drew(25), Hana(29)"},{"name":"a single record","stdin":"1\nGabe 8\n7\nSHOW\nMEMBER Abby\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\n","expected":"Lockers: Gabe(8)\nmember Abby -> 0\nLockers: Gabe(8)\nLockers: Gabe(8)\nCleared: Gabe(8)\nLockers: (empty)\n\n--- FINAL ---\nLockers: (empty)"}],"fb-bp-member-freelist":[{"name":"a typical run","stdin":"5\nTess 5\nNina 5\nNina 3\nTess 5\nSam 5\n5\nMEMBER Lara\nSHOW\nMEMBER Lara\nFREELIST\nSHOW\n","expected":"member Lara -> 0\nCar: Tess(5), Nina(5), Nina(3), Tess(5), Sam(5)\nmember Lara -> 0\nCar: (empty)\n\n--- FINAL ---\nCar: (empty)"},{"name":"duplicates side by side","stdin":"6\nRina 4\nPaolo 4\nRina 4\nOscar 4\nPaolo 1\nRina 4\n5\nMEMBER Rina\nMEMBER Rina\nFREELIST\nFREELIST\nSHOW\n","expected":"member Rina -> 1\nmember Rina -> 1\nCar: (empty)\n\n--- FINAL ---\nCar: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nMEMBER Lara\nFREELIST\nSHOW\n","expected":"Car: (empty)\nmember Lara -> 0\nCar: (empty)\n\n--- FINAL ---\nCar: (empty)"},{"name":"a longer mix","stdin":"8\nNina 2\nPaolo 3\nOscar 4\nTess 1\nPaolo 4\nMigo 4\nTess 1\nNina 1\n8\nFREELIST\nSHOW\nMEMBER Lara\nFREELIST\nMEMBER Lara\nFREELIST\nMEMBER Lara\nMEMBER Lara\n","expected":"Car: (empty)\nmember Lara -> 0\nmember Lara -> 0\nmember Lara -> 0\nmember Lara -> 0\n\n--- FINAL ---\nCar: (empty)"},{"name":"a single record","stdin":"1\nTess 2\n5\nSHOW\nMEMBER Lara\nSHOW\nFREELIST\nSHOW\n","expected":"Car: Tess(2)\nmember Lara -> 0\nCar: Tess(2)\nCar: (empty)\n\n--- FINAL ---\nCar: (empty)"}],"fb-bp-deletefirst-deletelast":[{"name":"a typical run","stdin":"5\nBen 5\nBen 2\nHugo 1\nBen 3\nElla 2\n5\nDELETEFIRST\nDELETELAST\nSHOW\nDELETEFIRST\nDELETELAST\n","expected":"Front door: Ben(5)\nBack door: Ella(2)\nCar: Ben(2), Hugo(1), Ben(3)\nFront door: Ben(2)\nBack door: Ben(3)\n\n--- FINAL ---\nCar: Hugo(1)"},{"name":"duplicates side by side","stdin":"6\nBen 4\nFred 4\nBen 8\nDino 4\nFred 1\nBen 4\n6\nDELETEFIRST\nDELETEFIRST\nSHOW\nDELETELAST\nDELETELAST\nSHOW\n","expected":"Front door: Ben(4)\nFront door: Fred(4)\nCar: Ben(8), Dino(4), Fred(1), Ben(4)\nBack door: Ben(4)\nBack door: Fred(1)\nCar: Ben(8), Dino(4)\n\n--- FINAL ---\nCar: Ben(8), Dino(4)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEFIRST\nDELETELAST\nSHOW\n","expected":"Car: (empty)\nCar: (empty)\n\n--- FINAL ---\nCar: (empty)"},{"name":"a longer mix","stdin":"8\nAna 7\nCarla 4\nCarla 3\nAna 4\nGina 2\nFred 2\nDino 3\nFred 4\n8\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\nSHOW\nDELETEFIRST\nDELETELAST\nSHOW\n","expected":"Back door: Fred(4)\nBack door: Dino(3)\nBack door: Fred(2)\nBack door: Gina(2)\nCar: Ana(7), Carla(4), Carla(3), Ana(4)\nFront door: Ana(7)\nBack door: Ana(4)\nCar: Carla(4), Carla(3)\n\n--- FINAL ---\nCar: Carla(4), Carla(3)"},{"name":"a single record","stdin":"1\nHugo 6\n5\nSHOW\nDELETEFIRST\nSHOW\nDELETELAST\nSHOW\n","expected":"Car: Hugo(6)\nFront door: Hugo(6)\nCar: (empty)\nCar: (empty)\n\n--- FINAL ---\nCar: (empty)"}],"fb-bp-deletefirst-deleteelem":[{"name":"a typical run","stdin":"5\nGarcia 3\nLim 1\nSantos 1\nGarcia 4\nLim 1\n5\nDELETEFIRST\nDELETEELEM Cruz\nSHOW\nDELETEFIRST\nDELETEELEM Cruz\n","expected":"Called: Garcia(3)\nClinic: Lim(1), Santos(1), Garcia(4), Lim(1)\nCalled: Lim(1)\n\n--- FINAL ---\nClinic: Santos(1), Garcia(4), Lim(1)"},{"name":"duplicates side by side","stdin":"6\nTan 4\nSantos 4\nTan 4\nLim 4\nSantos 1\nTan 4\n6\nDELETEELEM Tan\nSHOW\nDELETEFIRST\nDELETEFIRST\nSHOW\nDELETEELEM Tan\n","expected":"Left: Tan(4)\nClinic: Santos(4), Tan(4), Lim(4), Santos(1), Tan(4)\nCalled: Santos(4)\nCalled: Tan(4)\nClinic: Lim(4), Santos(1), Tan(4)\nLeft: Tan(4)\n\n--- FINAL ---\nClinic: Lim(4), Santos(1)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEFIRST\nDELETEELEM Cruz\nSHOW\n","expected":"Clinic: (empty)\nClinic: (empty)\n\n--- FINAL ---\nClinic: (empty)"},{"name":"a longer mix","stdin":"8\nLim 5\nLim 5\nTan 4\nTan 4\nCruz 1\nCruz 1\nGarcia 1\nReyes 1\n8\nSHOW\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nDELETEELEM Cruz\nDELETEFIRST\nDELETEFIRST\n","expected":"Clinic: Lim(5), Lim(5), Tan(4), Tan(4), Cruz(1), Cruz(1), Garcia(1), Reyes(1)\nCalled: Lim(5)\nCalled: Lim(5)\nCalled: Tan(4)\nCalled: Tan(4)\nLeft: Cruz(1)\nCalled: Cruz(1)\nCalled: Garcia(1)\n\n--- FINAL ---\nClinic: Reyes(1)"},{"name":"a single record","stdin":"1\nLim 2\n5\nSHOW\nDELETEELEM Cruz\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Clinic: Lim(2)\nClinic: Lim(2)\nCalled: Lim(2)\nClinic: (empty)\n\n--- FINAL ---\nClinic: (empty)"}],"fb-bp-deletefirst-deleteall":[{"name":"a typical run","stdin":"5\nIvan 2\nPia 6\nNadia 1\nIvan 5\nPia 6\n5\nDELETEFIRST\nDELETEALL 1\nSHOW\nDELETEFIRST\nDELETEALL 1\n","expected":"Passed: Ivan(2)\nCancelled: Nadia(1)\nLine: Pia(6), Ivan(5), Pia(6)\nPassed: Pia(6)\n\n--- FINAL ---\nLine: Ivan(5), Pia(6)"},{"name":"duplicates side by side","stdin":"6\nJade 4\nLea 4\nJade 6\nKurt 4\nLea 1\nJade 4\n5\nDELETEALL 4\nSHOW\nDELETEFIRST\nDELETEFIRST\nSHOW\n","expected":"Cancelled: Jade(4)\nCancelled: Lea(4)\nCancelled: Kurt(4)\nCancelled: Jade(4)\nLine: Jade(6), Lea(1)\nPassed: Jade(6)\nPassed: Lea(1)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEFIRST\nDELETEALL 1\nSHOW\n","expected":"Line: (empty)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"},{"name":"a longer mix","stdin":"8\nNadia 3\nIvan 3\nPia 5\nPia 4\nJade 4\nIvan 4\nMarco 2\nPia 3\n8\nDELETEALL 1\nDELETEALL 1\nDELETEALL 1\nDELETEALL 1\nSHOW\nDELETEFIRST\nSHOW\nSHOW\n","expected":"Line: Nadia(3), Ivan(3), Pia(5), Pia(4), Jade(4), Ivan(4), Marco(2), Pia(3)\nPassed: Nadia(3)\nLine: Ivan(3), Pia(5), Pia(4), Jade(4), Ivan(4), Marco(2), Pia(3)\nLine: Ivan(3), Pia(5), Pia(4), Jade(4), Ivan(4), Marco(2), Pia(3)\n\n--- FINAL ---\nLine: Ivan(3), Pia(5), Pia(4), Jade(4), Ivan(4), Marco(2), Pia(3)"},{"name":"a single record","stdin":"1\nMarco 6\n5\nSHOW\nDELETEALL 1\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Line: Marco(6)\nLine: Marco(6)\nPassed: Marco(6)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"}],"fb-bp-deletefirst-deletemultiples":[{"name":"a typical run","stdin":"5\nErin 7\nBryan 7\nCora 12\nErin 10\nIan 7\n5\nDELETEFIRST\nDELETEMULTIPLES 2\nSHOW\nDELETEFIRST\nDELETEMULTIPLES 2\n","expected":"Delivered: Erin(7)\nCancelled: Cora(12)\nCancelled: Erin(10)\nDeliveries: Bryan(7), Ian(7)\nDelivered: Bryan(7)\n\n--- FINAL ---\nDeliveries: Ian(7)"},{"name":"duplicates side by side","stdin":"6\nHana 4\nBryan 4\nHana 12\nAbby 4\nBryan 1\nHana 4\n6\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\nDELETEFIRST\nDELETEFIRST\nSHOW\n","expected":"Cancelled: Hana(4)\nCancelled: Bryan(4)\nCancelled: Hana(12)\nCancelled: Abby(4)\nCancelled: Hana(4)\nDeliveries: Bryan(1)\nDelivered: Bryan(1)\nDeliveries: (empty)\n\n--- FINAL ---\nDeliveries: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEFIRST\nDELETEMULTIPLES 2\nSHOW\n","expected":"Deliveries: (empty)\nDeliveries: (empty)\n\n--- FINAL ---\nDeliveries: (empty)"},{"name":"a longer mix","stdin":"8\nBryan 4\nAbby 2\nAbby 7\nCora 10\nIan 8\nErin 7\nErin 2\nDrew 4\n8\nDELETEMULTIPLES 2\nDELETEFIRST\nDELETEFIRST\nDELETEFIRST\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\n","expected":"Cancelled: Bryan(4)\nCancelled: Abby(2)\nCancelled: Cora(10)\nCancelled: Ian(8)\nCancelled: Erin(2)\nCancelled: Drew(4)\nDelivered: Abby(7)\nDelivered: Erin(7)\nDeliveries: (empty)\n\n--- FINAL ---\nDeliveries: (empty)"},{"name":"a single record","stdin":"1\nBryan 10\n7\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\nDELETEFIRST\nSHOW\n","expected":"Deliveries: Bryan(10)\nDeliveries: Bryan(10)\nCancelled: Bryan(10)\nDeliveries: (empty)\nDeliveries: (empty)\n\n--- FINAL ---\nDeliveries: (empty)"}],"fb-bp-deletelast-deleteelem":[{"name":"a typical run","stdin":"5\nDaylight 4\nDaylight 4\nFirework 4\nDaylight 5\nDaylight 4\n5\nDELETELAST\nDELETEELEM Yellow\nSHOW\nDELETELAST\nDELETEELEM Yellow\n","expected":"Popped: Daylight(4)\nPlaylist: Daylight(4), Daylight(4), Firework(4), Daylight(5)\nPopped: Daylight(5)\n\n--- FINAL ---\nPlaylist: Daylight(4), Daylight(4), Firework(4)"},{"name":"duplicates side by side","stdin":"6\nFirework 4\nHello 4\nFirework 6\nDaylight 4\nHello 3\nFirework 4\n6\nDELETEELEM Firework\nSHOW\nDELETELAST\nDELETELAST\nSHOW\nDELETEELEM Firework\n","expected":"Removed: Firework(4)\nPlaylist: Hello(4), Firework(6), Daylight(4), Hello(3), Firework(4)\nPopped: Firework(4)\nPopped: Hello(3)\nPlaylist: Hello(4), Firework(6), Daylight(4)\nRemoved: Firework(6)\n\n--- FINAL ---\nPlaylist: Hello(4), Daylight(4)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETELAST\nDELETEELEM Yellow\nSHOW\n","expected":"Playlist: (empty)\nPlaylist: (empty)\n\n--- FINAL ---\nPlaylist: (empty)"},{"name":"a longer mix","stdin":"8\nPayphone 4\nYellow 2\nHello 3\nHello 5\nFirework 5\nFirework 5\nFirework 6\nFirework 6\n8\nDELETEELEM Yellow\nDELETELAST\nDELETEELEM Yellow\nDELETELAST\nSHOW\nSHOW\nDELETELAST\nDELETEELEM Yellow\n","expected":"Removed: Yellow(2)\nPopped: Firework(6)\nPopped: Firework(6)\nPlaylist: Payphone(4), Hello(3), Hello(5), Firework(5), Firework(5)\nPlaylist: Payphone(4), Hello(3), Hello(5), Firework(5), Firework(5)\nPopped: Firework(5)\n\n--- FINAL ---\nPlaylist: Payphone(4), Hello(3), Hello(5), Firework(5)"},{"name":"a single record","stdin":"1\nDaylight 4\n5\nSHOW\nDELETEELEM Yellow\nSHOW\nDELETELAST\nSHOW\n","expected":"Playlist: Daylight(4)\nPlaylist: Daylight(4)\nPopped: Daylight(4)\nPlaylist: (empty)\n\n--- FINAL ---\nPlaylist: (empty)"}],"fb-bp-deletelast-deleteall":[{"name":"a typical run","stdin":"5\nsoap 5\neggs 1\nsoap 2\nsoap 4\nsugar 1\n5\nDELETELAST\nDELETEALL 1\nSHOW\nDELETELAST\nDELETEALL 1\n","expected":"Shipped: sugar(1)\nRecalled: eggs(1)\nShelf: soap(5), soap(2), soap(4)\nShipped: soap(4)\n\n--- FINAL ---\nShelf: soap(5), soap(2)"},{"name":"duplicates side by side","stdin":"6\nflour 4\noil 4\nflour 4\nsugar 4\noil 1\nflour 4\n5\nDELETEALL 4\nSHOW\nDELETELAST\nDELETELAST\nSHOW\n","expected":"Recalled: flour(4)\nRecalled: oil(4)\nRecalled: flour(4)\nRecalled: sugar(4)\nRecalled: flour(4)\nShelf: oil(1)\nShipped: oil(1)\nShelf: (empty)\n\n--- FINAL ---\nShelf: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETELAST\nDELETEALL 1\nSHOW\n","expected":"Shelf: (empty)\nShelf: (empty)\n\n--- FINAL ---\nShelf: (empty)"},{"name":"a longer mix","stdin":"8\noil 3\neggs 3\nflour 4\nsugar 5\nmilk 2\nsugar 5\nsoap 2\nmilk 2\n8\nDELETEALL 1\nSHOW\nDELETEALL 1\nDELETEALL 1\nDELETELAST\nDELETEALL 1\nDELETELAST\nDELETEALL 1\n","expected":"Shelf: oil(3), eggs(3), flour(4), sugar(5), milk(2), sugar(5), soap(2), milk(2)\nShipped: milk(2)\nShipped: soap(2)\n\n--- FINAL ---\nShelf: oil(3), eggs(3), flour(4), sugar(5), milk(2), sugar(5)"},{"name":"a single record","stdin":"1\nsalt 5\n5\nSHOW\nDELETEALL 1\nSHOW\nDELETELAST\nSHOW\n","expected":"Shelf: salt(5)\nShelf: salt(5)\nShipped: salt(5)\nShelf: (empty)\n\n--- FINAL ---\nShelf: (empty)"}],"fb-bp-deletelast-deletemultiples":[{"name":"a typical run","stdin":"5\nDiamonds 10\nSpades 11\nDiamonds 1\nDiamonds 1\nClubs 11\n5\nDELETELAST\nDELETEMULTIPLES 2\nSHOW\nDELETELAST\nDELETEMULTIPLES 2\n","expected":"Dealt: Clubs(11)\nDiscarded: Diamonds(10)\nDeck: Spades(11), Diamonds(1), Diamonds(1)\nDealt: Diamonds(1)\n\n--- FINAL ---\nDeck: Spades(11), Diamonds(1)"},{"name":"duplicates side by side","stdin":"6\nClubs 4\nSpades 4\nClubs 12\nHearts 4\nSpades 1\nClubs 4\n6\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\nDELETELAST\nDELETELAST\nSHOW\n","expected":"Discarded: Clubs(4)\nDiscarded: Spades(4)\nDiscarded: Clubs(12)\nDiscarded: Hearts(4)\nDiscarded: Clubs(4)\nDeck: Spades(1)\nDealt: Spades(1)\nDeck: (empty)\n\n--- FINAL ---\nDeck: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETELAST\nDELETEMULTIPLES 2\nSHOW\n","expected":"Deck: (empty)\nDeck: (empty)\n\n--- FINAL ---\nDeck: (empty)"},{"name":"a longer mix","stdin":"8\nHearts 4\nClubs 3\nClubs 4\nClubs 5\nSpades 5\nDiamonds 8\nHearts 2\nSpades 1\n8\nDELETELAST\nDELETELAST\nDELETEMULTIPLES 2\nDELETELAST\nDELETELAST\nDELETELAST\nSHOW\nDELETELAST\n","expected":"Dealt: Spades(1)\nDealt: Hearts(2)\nDiscarded: Hearts(4)\nDiscarded: Clubs(4)\nDiscarded: Diamonds(8)\nDealt: Spades(5)\nDealt: Clubs(5)\nDealt: Clubs(3)\nDeck: (empty)\n\n--- FINAL ---\nDeck: (empty)"},{"name":"a single record","stdin":"1\nHearts 1\n7\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\nDELETELAST\nSHOW\n","expected":"Deck: Hearts(1)\nDeck: Hearts(1)\nDiscarded: Hearts(1)\nDeck: (empty)\nDeck: (empty)\n\n--- FINAL ---\nDeck: (empty)"}],"fb-bp-deleteelem-deleteall":[{"name":"a typical run","stdin":"5\nTan 2\nLim 1\nReyes 4\nTan 1\nTan 1\n5\nDELETEELEM Cruz\nDELETEALL 1\nSHOW\nDELETEELEM Cruz\nDELETEALL 1\n","expected":"Moved: Lim(1)\nMoved: Tan(1)\nMoved: Tan(1)\nRoster: Tan(2), Reyes(4)\n\n--- FINAL ---\nRoster: Tan(2), Reyes(4)"},{"name":"duplicates side by side","stdin":"6\nSantos 4\nCruz 4\nSantos 4\nLim 4\nCruz 1\nSantos 4\n5\nDELETEELEM Santos\nSHOW\nDELETEALL 4\nSHOW\nDELETEELEM Santos\n","expected":"Dropped: Santos(4)\nRoster: Cruz(4), Santos(4), Lim(4), Cruz(1), Santos(4)\nMoved: Cruz(4)\nMoved: Santos(4)\nMoved: Lim(4)\nMoved: Santos(4)\nRoster: Cruz(1)\n\n--- FINAL ---\nRoster: Cruz(1)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEELEM Cruz\nDELETEALL 1\nSHOW\n","expected":"Roster: (empty)\nRoster: (empty)\n\n--- FINAL ---\nRoster: (empty)"},{"name":"a longer mix","stdin":"8\nLim 2\nCruz 1\nTan 3\nReyes 1\nLim 2\nLim 2\nGarcia 3\nGarcia 1\n8\nDELETEALL 1\nDELETEALL 1\nSHOW\nDELETEALL 1\nDELETEELEM Cruz\nDELETEELEM Cruz\nDELETEELEM Cruz\nDELETEELEM Cruz\n","expected":"Moved: Cruz(1)\nMoved: Reyes(1)\nMoved: Garcia(1)\nRoster: Lim(2), Tan(3), Lim(2), Lim(2), Garcia(3)\n\n--- FINAL ---\nRoster: Lim(2), Tan(3), Lim(2), Lim(2), Garcia(3)"},{"name":"a single record","stdin":"1\nTan 1\n5\nSHOW\nDELETEELEM Cruz\nSHOW\nDELETEALL 1\nSHOW\n","expected":"Roster: Tan(1)\nRoster: Tan(1)\nMoved: Tan(1)\nRoster: (empty)\n\n--- FINAL ---\nRoster: (empty)"}],"fb-bp-deleteelem-deletemultiples":[{"name":"a typical run","stdin":"5\nbag 52\nscarf 19\nsocks 49\nbag 36\ncap 19\n5\nDELETEELEM shirt\nDELETEMULTIPLES 2\nSHOW\nDELETEELEM shirt\nDELETEMULTIPLES 2\n","expected":"Bundled: bag(52)\nBundled: bag(36)\nRack: scarf(19), socks(49), cap(19)\n\n--- FINAL ---\nRack: scarf(19), socks(49), cap(19)"},{"name":"duplicates side by side","stdin":"6\nbag 8\nshirt 8\nbag 60\nmug 8\nshirt 5\nbag 8\n6\nDELETEELEM bag\nSHOW\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\nDELETEELEM bag\n","expected":"Sold: bag(8)\nRack: shirt(8), bag(60), mug(8), shirt(5), bag(8)\nBundled: shirt(8)\nBundled: bag(60)\nBundled: mug(8)\nBundled: bag(8)\nRack: shirt(5)\n\n--- FINAL ---\nRack: shirt(5)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEELEM shirt\nDELETEMULTIPLES 2\nSHOW\n","expected":"Rack: (empty)\nRack: (empty)\n\n--- FINAL ---\nRack: (empty)"},{"name":"a longer mix","stdin":"8\nscarf 19\nshirt 8\nshirt 17\nshirt 52\ncap 44\nmug 10\nbag 13\nsocks 20\n8\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nDELETEELEM shirt\nSHOW\nDELETEELEM shirt\nDELETEMULTIPLES 2\n","expected":"Bundled: shirt(8)\nBundled: shirt(52)\nBundled: cap(44)\nBundled: mug(10)\nBundled: socks(20)\nSold: shirt(17)\nRack: scarf(19), bag(13)\n\n--- FINAL ---\nRack: scarf(19), bag(13)"},{"name":"a single record","stdin":"1\ncap 54\n7\nSHOW\nDELETEELEM shirt\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\n","expected":"Rack: cap(54)\nRack: cap(54)\nRack: cap(54)\nBundled: cap(54)\nRack: (empty)\n\n--- FINAL ---\nRack: (empty)"}],"fb-bp-deleteall-deletemultiples":[{"name":"a typical run","stdin":"5\nAna 6\nBen 2\nHugo 7\nAna 7\nHugo 2\n5\nDELETEALL 1\nDELETEMULTIPLES 2\nSHOW\nDELETEALL 1\nDELETEMULTIPLES 2\n","expected":"Left early: Ana(6)\nLeft early: Ben(2)\nLeft early: Hugo(2)\nTrip: Hugo(7), Ana(7)\n\n--- FINAL ---\nTrip: Hugo(7), Ana(7)"},{"name":"duplicates side by side","stdin":"6\nAna 4\nBen 4\nAna 8\nDino 4\nBen 1\nAna 4\n5\nDELETEALL 4\nSHOW\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\n","expected":"Sent home: Ana(4)\nSent home: Ben(4)\nSent home: Dino(4)\nSent home: Ana(4)\nTrip: Ana(8), Ben(1)\nLeft early: Ana(8)\nTrip: Ben(1)\n\n--- FINAL ---\nTrip: Ben(1)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEALL 1\nDELETEMULTIPLES 2\nSHOW\n","expected":"Trip: (empty)\nTrip: (empty)\n\n--- FINAL ---\nTrip: (empty)"},{"name":"a longer mix","stdin":"8\nBen 8\nAna 3\nHugo 6\nCarla 6\nDino 1\nBen 3\nCarla 6\nHugo 6\n8\nDELETEALL 1\nSHOW\nDELETEMULTIPLES 2\nSHOW\nSHOW\nDELETEALL 1\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\n","expected":"Sent home: Dino(1)\nTrip: Ben(8), Ana(3), Hugo(6), Carla(6), Ben(3), Carla(6), Hugo(6)\nLeft early: Ben(8)\nLeft early: Hugo(6)\nLeft early: Carla(6)\nLeft early: Carla(6)\nLeft early: Hugo(6)\nTrip: Ana(3), Ben(3)\nTrip: Ana(3), Ben(3)\n\n--- FINAL ---\nTrip: Ana(3), Ben(3)"},{"name":"a single record","stdin":"1\nCarla 3\n7\nSHOW\nDELETEALL 1\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\n","expected":"Trip: Carla(3)\nTrip: Carla(3)\nTrip: Carla(3)\nLeft early: Carla(3)\nTrip: (empty)\n\n--- FINAL ---\nTrip: (empty)"}],"fb-bp-deletefirst-freelist":[{"name":"a typical run","stdin":"5\nNina 8\nOscar 9\nOscar 13\nNina 11\nTess 9\n5\nDELETEFIRST\nSHOW\nDELETEFIRST\nFREELIST\nSHOW\n","expected":"Playing: Nina(8)\nLine: Oscar(9), Oscar(13), Nina(11), Tess(9)\nPlaying: Oscar(9)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"},{"name":"duplicates side by side","stdin":"6\nLara 4\nPaolo 4\nLara 20\nTess 4\nPaolo 1\nLara 4\n6\nDELETEFIRST\nDELETEFIRST\nSHOW\nFREELIST\nFREELIST\nSHOW\n","expected":"Playing: Lara(4)\nPlaying: Paolo(4)\nLine: Lara(20), Tess(4), Paolo(1), Lara(4)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEFIRST\nFREELIST\nSHOW\n","expected":"Line: (empty)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"},{"name":"a longer mix","stdin":"8\nRina 1\nTess 14\nPaolo 19\nLara 17\nRina 7\nMigo 3\nTess 17\nSam 6\n8\nFREELIST\nDELETEFIRST\nSHOW\nDELETEFIRST\nDELETEFIRST\nSHOW\nFREELIST\nFREELIST\n","expected":"Line: (empty)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"},{"name":"a single record","stdin":"1\nPaolo 5\n5\nSHOW\nDELETEFIRST\nSHOW\nFREELIST\nSHOW\n","expected":"Line: Paolo(5)\nPlaying: Paolo(5)\nLine: (empty)\nLine: (empty)\n\n--- FINAL ---\nLine: (empty)"}],"fb-bp-deletelast-freelist":[{"name":"a typical run","stdin":"5\nyellow 2\nyellow 3\nblack 4\nyellow 5\ngreen 3\n5\nDELETELAST\nSHOW\nDELETELAST\nFREELIST\nSHOW\n","expected":"Folded: green(3)\nPile: yellow(2), yellow(3), black(4), yellow(5)\nFolded: yellow(5)\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"},{"name":"duplicates side by side","stdin":"6\nblack 4\nwhite 4\nblack 4\nblue 4\nwhite 1\nblack 4\n6\nDELETELAST\nDELETELAST\nSHOW\nFREELIST\nFREELIST\nSHOW\n","expected":"Folded: black(4)\nFolded: white(1)\nPile: black(4), white(4), black(4), blue(4)\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETELAST\nFREELIST\nSHOW\n","expected":"Pile: (empty)\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"},{"name":"a longer mix","stdin":"8\nyellow 4\ngreen 3\nwhite 5\nred 5\nblue 3\nblue 5\nblack 4\nblack 1\n8\nDELETELAST\nSHOW\nFREELIST\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\nDELETELAST\n","expected":"Folded: black(1)\nPile: yellow(4), green(3), white(5), red(5), blue(3), blue(5), black(4)\n\n--- FINAL ---\nPile: (empty)"},{"name":"a single record","stdin":"1\nblack 2\n5\nSHOW\nDELETELAST\nSHOW\nFREELIST\nSHOW\n","expected":"Pile: black(2)\nFolded: black(2)\nPile: (empty)\nPile: (empty)\n\n--- FINAL ---\nPile: (empty)"}],"fb-bp-deleteelem-freelist":[{"name":"a typical run","stdin":"5\nbook 508\nphone 204\nbook 254\nbook 210\nshoes 204\n5\nDELETEELEM book\nSHOW\nDELETEELEM book\nFREELIST\nSHOW\n","expected":"Bought: book(508)\nWishes: phone(204), book(254), book(210), shoes(204)\nBought: book(254)\nWishes: (empty)\n\n--- FINAL ---\nWishes: (empty)"},{"name":"duplicates side by side","stdin":"6\ngame 102\nphone 102\ngame 998\nshoes 102\nphone 101\ngame 102\n6\nDELETEELEM game\nSHOW\nDELETEELEM game\nFREELIST\nFREELIST\nSHOW\n","expected":"Bought: game(102)\nWishes: phone(102), game(998), shoes(102), phone(101), game(102)\nBought: game(998)\nWishes: (empty)\n\n--- FINAL ---\nWishes: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEELEM book\nFREELIST\nSHOW\n","expected":"Wishes: (empty)\nWishes: (empty)\n\n--- FINAL ---\nWishes: (empty)"},{"name":"a longer mix","stdin":"8\nwatch 966\ngame 691\nwatch 922\nbag 902\nbag 581\nbook 396\nwatch 955\nbag 679\n8\nFREELIST\nDELETEELEM book\nSHOW\nSHOW\nDELETEELEM book\nFREELIST\nFREELIST\nDELETEELEM book\n","expected":"Wishes: (empty)\nWishes: (empty)\n\n--- FINAL ---\nWishes: (empty)"},{"name":"a single record","stdin":"1\nshoes 342\n5\nSHOW\nDELETEELEM book\nSHOW\nFREELIST\nSHOW\n","expected":"Wishes: shoes(342)\nWishes: shoes(342)\nWishes: (empty)\n\n--- FINAL ---\nWishes: (empty)"}],"fb-bp-deleteall-freelist":[{"name":"a typical run","stdin":"5\nNadia 103\nMarco 103\nOmar 104\nNadia 105\nPia 103\n5\nDELETEALL 101\nSHOW\nDELETEALL 101\nFREELIST\nSHOW\n","expected":"Exam: Nadia(103), Marco(103), Omar(104), Nadia(105), Pia(103)\nExam: (empty)\n\n--- FINAL ---\nExam: (empty)"},{"name":"duplicates side by side","stdin":"6\nNadia 104\nMarco 104\nNadia 104\nJade 104\nMarco 101\nNadia 104\n5\nDELETEALL 104\nSHOW\nFREELIST\nFREELIST\nSHOW\n","expected":"Finished: Nadia(104)\nFinished: Marco(104)\nFinished: Nadia(104)\nFinished: Jade(104)\nFinished: Nadia(104)\nExam: Marco(101)\nExam: (empty)\n\n--- FINAL ---\nExam: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEALL 101\nFREELIST\nSHOW\n","expected":"Exam: (empty)\nExam: (empty)\n\n--- FINAL ---\nExam: (empty)"},{"name":"a longer mix","stdin":"8\nLea 104\nJade 102\nIvan 104\nKurt 102\nKurt 103\nOmar 103\nIvan 104\nMarco 102\n8\nFREELIST\nFREELIST\nFREELIST\nDELETEALL 101\nDELETEALL 101\nDELETEALL 101\nDELETEALL 101\nDELETEALL 101\n","expected":"\n--- FINAL ---\nExam: (empty)"},{"name":"a single record","stdin":"1\nLea 105\n5\nSHOW\nDELETEALL 101\nSHOW\nFREELIST\nSHOW\n","expected":"Exam: Lea(105)\nExam: Lea(105)\nExam: (empty)\n\n--- FINAL ---\nExam: (empty)"}],"fb-bp-deletemultiples-freelist":[{"name":"a typical run","stdin":"5\nCora 14\nAbby 28\nErin 18\nCora 23\nBryan 28\n5\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\nFREELIST\nSHOW\n","expected":"Moved: Cora(14)\nMoved: Abby(28)\nMoved: Erin(18)\nMoved: Bryan(28)\nCinema: Cora(23)\nCinema: (empty)\n\n--- FINAL ---\nCinema: (empty)"},{"name":"duplicates side by side","stdin":"6\nErin 4\nDrew 4\nErin 30\nCora 4\nDrew 1\nErin 4\n6\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\nFREELIST\nFREELIST\nSHOW\n","expected":"Moved: Erin(4)\nMoved: Drew(4)\nMoved: Erin(30)\nMoved: Cora(4)\nMoved: Erin(4)\nCinema: Drew(1)\nCinema: (empty)\n\n--- FINAL ---\nCinema: (empty)"},{"name":"starting empty","stdin":"0\n4\nSHOW\nDELETEMULTIPLES 2\nFREELIST\nSHOW\n","expected":"Cinema: (empty)\nCinema: (empty)\n\n--- FINAL ---\nCinema: (empty)"},{"name":"a longer mix","stdin":"8\nCora 7\nErin 20\nAbby 2\nGabe 27\nCora 5\nDrew 25\nBryan 25\nIan 30\n8\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\nDELETEMULTIPLES 2\nSHOW\nDELETEMULTIPLES 2\nFREELIST\nDELETEMULTIPLES 2\n","expected":"Moved: Erin(20)\nMoved: Abby(2)\nMoved: Ian(30)\nCinema: Cora(7), Gabe(27), Cora(5), Drew(25), Bryan(25)\nCinema: Cora(7), Gabe(27), Cora(5), Drew(25), Bryan(25)\n\n--- FINAL ---\nCinema: (empty)"},{"name":"a single record","stdin":"1\nBryan 5\n7\nSHOW\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\nFREELIST\nSHOW\n","expected":"Cinema: Bryan(5)\nCinema: Bryan(5)\nMoved: Bryan(5)\nCinema: (empty)\nCinema: (empty)\n\n--- FINAL ---\nCinema: (empty)"}],"fb-bp-all":[{"name":"a typical run","stdin":"22\nINSERTSORTED Ana 11\nINSERTFIRST Ana 11\nINSERTLAST Ben 9\nINSERTSORTED Ana 12\nINSERTFIRST Carla 11\nMEMBER Carla\nDELETEFIRST\nDELETELAST\nDELETEELEM Ana\nDELETEALL 9\nDELETEMULTIPLES 2\nSHOW\nMEMBER Ben\nDELETEFIRST\nDELETELAST\nDELETEELEM Ana\nDELETEALL 1\nDELETEMULTIPLES 2\nFREELIST\nSHOW\nINSERTLAST Dino 10\nINSERTSORTED Ana 5\n","expected":"Inserted sorted: Ana(11)\nInserted first: Ana(11)\nInserted last: Ben(9)\nInserted sorted: Ana(12)\nInserted first: Carla(11)\nmember Carla -> 1\nDeleted: Carla(11)\nDeleted: Ana(12)\nDeleted: Ana(11)\nDeleted: Ben(9)\nList: Ana(11)\nmember Ben -> 0\nDeleted: Ana(11)\nList: (empty)\nInserted last: Dino(10)\nInserted sorted: Ana(5)\n\n--- FINAL ---\nList: Ana(5), Dino(10)"},{"name":"duplicates side by side","stdin":"25\nINSERTSORTED Ella 4\nINSERTFIRST Ben 4\nINSERTLAST Ella 12\nINSERTSORTED Ana 4\nINSERTFIRST Ben 1\nINSERTLAST Ella 4\nMEMBER Ella\nDELETEELEM Ella\nSHOW\nDELETEALL 4\nSHOW\nDELETEMULTIPLES 0\nDELETEMULTIPLES 2\nSHOW\nDELETEFIRST\nDELETEFIRST\nSHOW\nDELETELAST\nDELETELAST\nSHOW\nMEMBER Ella\nDELETEELEM Ella\nFREELIST\nFREELIST\nSHOW\n","expected":"Inserted sorted: Ella(4)\nInserted first: Ben(4)\nInserted last: Ella(12)\nInserted sorted: Ana(4)\nInserted first: Ben(1)\nInserted last: Ella(4)\nmember Ella -> 1\nDeleted: Ella(4)\nList: Ben(1), Ben(4), Ana(4), Ella(12), Ella(4)\nDeleted: Ben(4)\nDeleted: Ana(4)\nDeleted: Ella(4)\nList: Ben(1), Ella(12)\nDeleted: Ella(12)\nList: Ben(1)\nDeleted: Ben(1)\nList: (empty)\nList: (empty)\nmember Ella -> 0\nList: (empty)\n\n--- FINAL ---\nList: (empty)"},{"name":"starting empty","stdin":"21\nSHOW\nMEMBER Ana\nDELETEFIRST\nDELETELAST\nDELETEELEM Ana\nDELETEALL 1\nDELETEMULTIPLES 2\nFREELIST\nSHOW\nINSERTSORTED Ella 9\nINSERTFIRST Fred 7\nINSERTLAST Dino 2\nMEMBER Ella\nDELETEFIRST\nDELETELAST\nDELETEELEM Ella\nDELETEALL 1\nDELETEMULTIPLES 2\nSHOW\nFREELIST\nSHOW\n","expected":"List: (empty)\nmember Ana -> 0\nList: (empty)\nInserted sorted: Ella(9)\nInserted first: Fred(7)\nInserted last: Dino(2)\nmember Ella -> 1\nDeleted: Fred(7)\nDeleted: Dino(2)\nDeleted: Ella(9)\nList: (empty)\nList: (empty)\n\n--- FINAL ---\nList: (empty)"},{"name":"a longer mix","stdin":"17\nINSERTSORTED Ana 5\nINSERTFIRST Ella 3\nINSERTLAST Ana 4\nINSERTFIRST Ana 3\nDELETEMULTIPLES 3\nINSERTFIRST Ana 5\nINSERTLAST Ana 5\nINSERTFIRST Carla 7\nDELETEALL 5\nDELETEELEM Ana\nINSERTFIRST Ben 9\nDELETEELEM Ben\nDELETEALL 7\nINSERTSORTED Dino 1\nINSERTLAST Carla 8\nSHOW\nINSERTFIRST Carla 8\n","expected":"Inserted sorted: Ana(5)\nInserted first: Ella(3)\nInserted last: Ana(4)\nInserted first: Ana(3)\nDeleted: Ana(3)\nDeleted: Ella(3)\nInserted first: Ana(5)\nInserted last: Ana(5)\nInserted first: Carla(7)\nDeleted: Ana(5)\nDeleted: Ana(5)\nDeleted: Ana(5)\nDeleted: Ana(4)\nInserted first: Ben(9)\nDeleted: Ben(9)\nDeleted: Carla(7)\nInserted sorted: Dino(1)\nInserted last: Carla(8)\nList: Dino(1), Carla(8)\nInserted first: Carla(8)\n\n--- FINAL ---\nList: Carla(8), Dino(1), Carla(8)"},{"name":"a single record","stdin":"25\nINSERTSORTED Ana 11\nSHOW\nMEMBER Ana\nSHOW\nDELETEELEM Ana\nSHOW\nINSERTFIRST Ben 8\nDELETEALL 8\nSHOW\nINSERTLAST Ben 6\nDELETEMULTIPLES 0\nSHOW\nDELETEMULTIPLES 1\nSHOW\nINSERTSORTED Fred 2\nDELETEFIRST\nSHOW\nINSERTFIRST Ella 10\nDELETELAST\nSHOW\nINSERTLAST Fred 7\nFREELIST\nSHOW\nINSERTSORTED Dino 10\nINSERTFIRST Ben 8\n","expected":"Inserted sorted: Ana(11)\nList: Ana(11)\nmember Ana -> 1\nList: Ana(11)\nDeleted: Ana(11)\nList: (empty)\nInserted first: Ben(8)\nDeleted: Ben(8)\nList: (empty)\nInserted last: Ben(6)\nList: Ben(6)\nDeleted: Ben(6)\nList: (empty)\nInserted sorted: Fred(2)\nDeleted: Fred(2)\nList: (empty)\nInserted first: Ella(10)\nDeleted: Ella(10)\nList: (empty)\nInserted last: Fred(7)\nList: (empty)\nInserted sorted: Dino(10)\nInserted first: Ben(8)\n\n--- FINAL ---\nList: Ben(8), Dino(10)"}]};
