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

module.exports = { nums: NUMS, students: STUDENTS, board: BOARD };
