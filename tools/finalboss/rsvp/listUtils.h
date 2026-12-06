#ifndef LISTUTILS_H
#define LISTUTILS_H

#include <stdio.h>
#include <string.h>
#include <stdbool.h>

#define MAX 5
#define MAX_NAME 50

typedef struct {
    char name[MAX_NAME];
} Participant;

typedef struct {
    Participant items[MAX];
    int length;
} ArrayList;

// Initialization: sets list->length to 0
void initList(ArrayList *list);

// Search: returns index of participant with given name, or -1 if not found
int findParticipant(const ArrayList *list, const char *name);

// Insert: appends name to end of list; returns true on success, false if list is full
bool appendItem(ArrayList *list, const char *name);

// Remove: deletes element at given index and shifts remaining left; returns true on success, false if index out of bounds
bool removeAt(ArrayList *list, int index);

// Display: prints the list contents with a header showing capacity
void displayList(const ArrayList *list, const char *listName);

// Coordinator functions
void signUp(ArrayList *regList, ArrayList *waitList, const char *name);
void cancel(ArrayList *regList, ArrayList *waitList, const char *name);

#endif
