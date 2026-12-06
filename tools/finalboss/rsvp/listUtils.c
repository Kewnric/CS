/* The utility functions the exam provides (it keeps this file hidden; here it
   is read-only). Written to print exactly what the exam's expected output shows.
   removeAt and cancel are yours, in cancel.c. */
#include "listUtils.h"

void initList(ArrayList *list) {
    list->length = 0;
}

int findParticipant(const ArrayList *list, const char *name) {
    int i;
    for(i = 0; i < list->length && strcmp(list->items[i].name, name) != 0; i++){}
    return (i < list->length) ? i : -1;
}

bool appendItem(ArrayList *list, const char *name) {
    bool added = false;
    if(list->length < MAX){
        strncpy(list->items[list->length].name, name, MAX_NAME - 1);
        list->items[list->length].name[MAX_NAME - 1] = '\0';
        list->length++;
        added = true;
    }
    return added;
}

void displayList(const ArrayList *list, const char *listName) {
    int i;
    printf("%s (%d/%d):\n", listName, list->length, MAX);
    if(list->length == 0){
        printf("  (empty)\n");
    }
    for(i = 0; i < list->length; i++){
        printf("  %d. %s\n", i + 1, list->items[i].name);
    }
}

void signUp(ArrayList *regList, ArrayList *waitList, const char *name) {
    if(appendItem(regList, name)){
        printf("%s registered.\n", name);
    }else if(appendItem(waitList, name)){
        printf("%s added to waitlist.\n", name);
    }else{
        printf("Error: %s could not sign up, both lists are full.\n", name);
    }
}
