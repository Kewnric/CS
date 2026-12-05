/* ============================================================
   tools/progressive/themes.js — the data shapes the Progressive levels use
   ------------------------------------------------------------
   Each theme is a header's types and a small library of PROVIDED functions
   (read-only in the attempt), written the teacher's way: a LinkedList* trav
   that points at the pointer to a node, temp for the node being made or
   freed, SESE (no break, no early return).

   A level names its theme and the library functions it is given; the build
   (tools/build-progressive.js) writes the header -- the types plus a
   prototype for every function in main.c -- and puts the library code under
   main.c's PROVIDED FUNCTIONS banner.
   ============================================================ */
'use strict';

const NUMS = {
  hdr: 'linkedList',
  types: String.raw`typedef struct node {
    int data;
    struct node* next;
} node, *LinkedList;`,
  lib: {
    readList: String.raw`void readList(LinkedList* head) {
    /*Reads a count, then that many numbers, and puts them in the list in that order.*/
    LinkedList temp;
    LinkedList* trav;
    int count, i, value;

    *head = NULL;
    trav = head;
    if(scanf("%d", &count) == 1){
        for(i = 0; i < count; i++){
            if(scanf("%d", &value) == 1){
                temp = malloc(sizeof(node));
                if(temp != NULL){
                    temp->data = value;
                    temp->next = NULL;
                    *trav = temp;
                    trav = &temp->next;
                }
            }
        }
    }
}`,
    insertFirst: String.raw`void insertFirst(LinkedList* head, int data) {
    LinkedList temp;

    temp = malloc(sizeof(node));
    if(temp != NULL){
        temp->data = data;
        temp->next = *head;
        *head = temp;
    }
}`,
    displayList: String.raw`void displayList(LinkedList head) {
    /*SESE: an if-else for the empty list instead of an early return.*/
    printf("List: ");
    if(head == NULL){
        printf("(empty)\n");
    }else{
        for(; head != NULL; head = head->next){
            printf("%d%s", head->data, (head->next != NULL) ? ", " : "\n");
        }
    }
}`,
    freeList: String.raw`void freeList(LinkedList* head) {
    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/
    LinkedList temp;

    while(*head != NULL){
        temp = *head;
        *head = temp->next;
        free(temp);
    }
}`
  }
};

/* The exam's Student (waitlist.h), in a list of its own. */
const STUDENTS = {
  hdr: 'students',
  types: String.raw`typedef struct {
    char studID[9];
    char name[33];
    int hasPaid; /* 1 if paid, 0 if unpaid */
} Student;

typedef struct studNode {
    Student data;
    struct studNode* next;
} studNode, *StudentList;`,
  lib: {
    readStudents: String.raw`void readStudents(StudentList* head) {
    /*Reads a count, then one "studID name hasPaid" per line, in that order.*/
    StudentList temp;
    StudentList* trav;
    Student s;
    int count, i;

    *head = NULL;
    trav = head;
    if(scanf("%d", &count) == 1){
        for(i = 0; i < count; i++){
            if(scanf("%8s %32s %d", s.studID, s.name, &s.hasPaid) == 3){
                temp = malloc(sizeof(studNode));
                if(temp != NULL){
                    temp->data = s;
                    temp->next = NULL;
                    *trav = temp;
                    trav = &temp->next;
                }
            }
        }
    }
}`,
    displayStudents: String.raw`void displayStudents(StudentList head) {
    printf("Students: ");
    if(head == NULL){
        printf("(empty)\n");
    }else{
        for(; head != NULL; head = head->next){
            printf("%s %s%s", head->data.studID, head->data.name, (head->next != NULL) ? ", " : "\n");
        }
    }
}`,
    freeStudents: String.raw`void freeStudents(StudentList* head) {
    StudentList temp;

    while(*head != NULL){
        temp = *head;
        *head = temp->next;
        free(temp);
    }
}`
  }
};

/* A record sorted by an int field: a leaderboard, highest score first. */
const BOARD = {
  hdr: 'leaderboard',
  types: String.raw`typedef struct {
    char name[21];
    int score;
} Entry;

typedef struct entryNode {
    Entry data;
    struct entryNode* next;
} entryNode, *Board;`,
  lib: {
    displayBoard: String.raw`void displayBoard(Board head) {
    printf("Board: ");
    if(head == NULL){
        printf("(empty)\n");
    }else{
        for(; head != NULL; head = head->next){
            printf("%s %d%s", head->data.name, head->data.score, (head->next != NULL) ? ", " : "\n");
        }
    }
}`,
    readBoard: String.raw`void readBoard(Board* head) {
    /*Reads a count, then one "name score" per line, in that order.*/
    Board temp;
    Board* trav;
    Entry e;
    int count, i;

    *head = NULL;
    trav = head;
    if(scanf("%d", &count) == 1){
        for(i = 0; i < count; i++){
            if(scanf("%20s %d", e.name, &e.score) == 2){
                temp = malloc(sizeof(entryNode));
                if(temp != NULL){
                    temp->data = e;
                    temp->next = NULL;
                    *trav = temp;
                    trav = &temp->next;
                }
            }
        }
    }
}`,
    freeBoard: String.raw`void freeBoard(Board* head) {
    Board temp;

    while(*head != NULL){
        temp = *head;
        *head = temp->next;
        free(temp);
    }
}`
  }
};

/* A list that lives inside a struct, with a count kept by hand (World 6; the exam's Post is
   the same shape). */
const PLAYLIST = {
  hdr: 'playlist',
  types: String.raw`typedef struct {
    char title[21];
    int seconds;
} Song;

typedef struct songNode {
    Song data;
    struct songNode* next;
} songNode, *SongList;

typedef struct {
    char name[21];
    SongList songs;   /* the list lives inside the playlist */
    int songCount;    /* kept by hand */
} Playlist;`,
  lib: {
    displayPlaylist: String.raw`void displayPlaylist(Playlist pl) {
    SongList trav;

    printf("%s (%d songs): ", pl.name, pl.songCount);
    if(pl.songs == NULL){
        printf("(empty)\n");
    }else{
        for(trav = pl.songs; trav != NULL; trav = trav->next){
            printf("%s %d:%02d%s", trav->data.title, trav->data.seconds / 60, trav->data.seconds % 60,
                   (trav->next != NULL) ? ", " : "\n");
        }
    }
}`,
    addSong: String.raw`void addSong(Playlist* pl, Song s) {
    /*Adds s at the end of the playlist (level 70).*/
    SongList temp;
    SongList* trav;

    for(trav = &pl->songs; *trav != NULL; trav = &(*trav)->next){}
    temp = malloc(sizeof(songNode));
    if(temp != NULL){
        temp->data = s;
        temp->next = *trav;
        *trav = temp;
        pl->songCount++;
    }
}`,
    freeSongs: String.raw`void freeSongs(Playlist* pl) {
    SongList temp;

    while(pl->songs != NULL){
        temp = pl->songs;
        pl->songs = temp->next;
        free(temp);
    }
    pl->songCount = 0;
}`
  }
};

/* The Finals exam, item 1 (tools/finalboss/waitlist): waitlist.h's types, the exam's own
   displayWaitlist, and -- once the levels have built it -- the answer's enqueueStudent. */
const WAITLIST = {
  hdr: 'waitlist',
  types: String.raw`typedef struct {
    char studID[9];
    char name[33];
    int hasPaid; /* 1 if paid, 0 if unpaid */
} Student;

typedef struct waitlistNode {
    Student data;
    struct waitlistNode* next;
} waitlistNode, *Waitlist;`,
  lib: {
    displayWaitlist: String.raw`void displayWaitlist(Waitlist wl) {
    Waitlist trav;

    printf("\n--- FINAL WAITLIST ---\n");
    if (wl == NULL) {
        printf("The waitlist is empty.\n");
    } else {
        for (trav = wl; trav != NULL; trav = trav->next) {
            printf("[%s] %-15s - %s\n", trav->data.studID, trav->data.name,
                   (trav->data.hasPaid == 1) ? "Cleared" : "Unpaid");
        }
    }
}`,
    readWaitlist: String.raw`void readWaitlist(Waitlist* wl) {
    /*Reads a count, then one "studID name hasPaid" per line, in that order.*/
    Waitlist temp;
    Waitlist* trav;
    Student s;
    int count, i;

    *wl = NULL;
    trav = wl;
    if(scanf("%d", &count) == 1){
        for(i = 0; i < count; i++){
            if(scanf("%8s %32s %d", s.studID, s.name, &s.hasPaid) == 3){
                temp = malloc(sizeof(waitlistNode));
                if(temp != NULL){
                    temp->data = s;
                    temp->next = NULL;
                    *trav = temp;
                    trav = &temp->next;
                }
            }
        }
    }
}`,
    enqueueStudent: String.raw`void enqueueStudent(Waitlist* wl, Student newStud) {
    /*Step 1: Declare temp and trav.*/
    Waitlist temp;
    Waitlist* trav;

    /*Step 2: Assign trav to wl, and search the waitlist for the studID (like deleteElem's search).*/
    for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}

    /*Step 3: If the search stopped on a node, the student is already on the waitlist.*/
    if(*trav != NULL){
        printf("Error: Student %s is already on the waitlist.\n", newStud.studID);
    }else{

        /*Step 4: Assign trav to wl again, and traverse the list until you find the right place
                  for insertion (sorted by studID, like insertSorted()).*/
        for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}

        /*Step 5: Allocate memory for a node using temp. After which, check if the malloc succeeded.*/
        temp = malloc(sizeof(waitlistNode));
        if(temp != NULL){

            /*Step 6: Assign the data of temp to be the student which is to be inserted, then insert
                      the new node.*/
            temp->data = newStud;
            temp->next = *trav;
            *trav = temp;
            printf("Success: %s added to waitlist.\n", newStud.name);
        }
    }
}`,
    freeWaitlist: String.raw`void freeWaitlist(Waitlist* wl) {
    Waitlist temp;

    while(*wl != NULL){
        temp = *wl;
        *wl = temp->next;
        free(temp);
    }
}`
  }
};

/* The Finals exam, item 2 (tools/finalboss/moderation): post.h's types, the exam's displayPost,
   and the answer's addComment once the levels have built it. */
const POST = {
  hdr: 'post',
  types: String.raw`typedef struct {
    char commentID[9];
    char username[33];
    char text[100];
    int isOffensive; /* 1 if flagged, 0 if clean */
} CommentDetails;

typedef struct commentNode {
    CommentDetails comment;
    struct commentNode* next;
} commentNode, *CommentList;

typedef struct {
    char postID[9];
    char author[33];
    char content[100];
    CommentList comments;  /* The nested Linked List */
    int commentCount;      /* Must be updated manually! */
} Post;`,
  lib: {
    displayPost: String.raw`void displayPost(Post p) {
    CommentList trav;

    printf("\n--- POST DETAILS ---\n");
    printf("Author: %s\n", p.author);
    printf("Content: %s\n", p.content);
    printf("Total Comments: %d\n", p.commentCount);
    printf("--- COMMENT SECTION ---\n");
    if (p.comments == NULL) {
        printf("[No comments yet]\n");
    } else {
        for (trav = p.comments; trav != NULL; trav = trav->next) {
            printf("%s: %s\n", trav->comment.username, trav->comment.text);
        }
    }
}`,
    readComments: String.raw`void readComments(Post* p) {
    /*Reads a count, then one "commentID username isOffensive text" per line (the text uses _ for
      spaces), and adds each at the end of the post's list, counting it.*/
    CommentList temp;
    CommentList* trav;
    CommentDetails c;
    int count, i;

    for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}
    if(scanf("%d", &count) == 1){
        for(i = 0; i < count; i++){
            if(scanf("%8s %32s %d %99s", c.commentID, c.username, &c.isOffensive, c.text) == 4){
                temp = malloc(sizeof(commentNode));
                if(temp != NULL){
                    temp->comment = c;
                    temp->next = NULL;
                    *trav = temp;
                    trav = &temp->next;
                    p->commentCount++;
                }
            }
        }
    }
}`,
    addComment: String.raw`void addComment(Post* p, CommentDetails newComment) {
    /*Step 1: Declare temp and trav.*/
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
        p->commentCount++;
        printf("Success: Comment added by %s.\n", newComment.username);
    }
}`,
    freeComments: String.raw`void freeComments(Post* p) {
    CommentList temp;

    while(p->comments != NULL){
        temp = p->comments;
        p->comments = temp->next;
        free(temp);
    }
    p->commentCount = 0;
}`
  }
};

module.exports = { nums: NUMS, students: STUDENTS, board: BOARD, playlist: PLAYLIST, waitlist: WAITLIST, post: POST };
