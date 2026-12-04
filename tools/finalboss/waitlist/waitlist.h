#ifndef WAITLIST_H
#define WAITLIST_H

typedef struct {
    char studID[9];
    char name[33];
    int hasPaid; /* 1 if paid, 0 if unpaid */
} Student;

typedef struct waitlistNode {
    Student data;
    struct waitlistNode* next;
} waitlistNode, *Waitlist;

/* --- PROTOTYPES --- */
void displayWaitlist(Waitlist wl);
void enqueueStudent(Waitlist* wl, Student newStud);
void purgeUnpaid(Waitlist* wl);

#endif
