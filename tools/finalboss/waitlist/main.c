#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "waitlist.h"

int main(void) {
    Waitlist progClass = NULL;
    int numCommands;
    char command[10];
    Student tempStud;

    if (scanf("%d", &numCommands) == 1) {
        for (int i = 0; i < numCommands; i++) {
            scanf("%s", command);

            if (strcmp(command, "ADD") == 0) {
                scanf("%s %s %d", tempStud.studID, tempStud.name, &tempStud.hasPaid);
                enqueueStudent(&progClass, tempStud);
            }
            else if (strcmp(command, "PURGE") == 0) {
                purgeUnpaid(&progClass);
            }
        }
    }

    displayWaitlist(progClass);
    return 0;
}

/* ==========================================
   --- STUDENT IMPLEMENTATION AREA ---
   ========================================== */

void enqueueStudent(Waitlist* wl, Student newStud) {

}

void purgeUnpaid(Waitlist* wl) {

}

/* ==========================================
   --- PROVIDED FUNCTIONS ---
   ========================================== */

void displayWaitlist(Waitlist wl) {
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
}
