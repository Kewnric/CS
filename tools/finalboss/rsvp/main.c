#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "rsvp.h"

int main(void) {
    // 1. Initialize the Parent Structure
    Restaurant resto = {
        .restoName = "Bistro_Lumiere",
        .capacity = 0,
        .registered = NULL,
        .waiting = NULL,
        .regCount = 0
    };

    int numCommands;
    char command[10];
    char guestID[9];
    Guest tempGuest;

    // Read: the number of seats, then the number of commands
    if (scanf("%d %d", &resto.capacity, &numCommands) == 2) {
        for (int i = 0; i < numCommands; i++) {
            scanf("%s", command);

            if (strcmp(command, "RSVP") == 0) {
                scanf("%s %s", tempGuest.guestID, tempGuest.name);
                rsvpGuest(&resto, tempGuest);
            }
            else if (strcmp(command, "CANCEL") == 0) {
                scanf("%s", guestID);
                cancelRSVP(&resto, guestID);
            }
        }
    }

    displayRestaurant(resto);
    return 0;
}

/* ==========================================
   --- STUDENT IMPLEMENTATION AREA ---
   ========================================== */

void rsvpGuest(Restaurant* r, Guest newGuest) {

}

void cancelRSVP(Restaurant* r, char guestID[]) {

}

/* ==========================================
   --- PROVIDED FUNCTIONS ---
   ========================================== */

void displayRestaurant(Restaurant r) {
    GuestList trav;

    printf("\n--- %s RESERVATIONS ---\n", r.restoName);
    printf("Seats taken: %d/%d\n", r.regCount, r.capacity);
    printf("--- REGISTERED ---\n");
    if (r.registered == NULL) {
        printf("[No reservations]\n");
    } else {
        for (trav = r.registered; trav != NULL; trav = trav->next) {
            printf("[%s] %s\n", trav->data.guestID, trav->data.name);
        }
    }
    printf("--- WAITING LIST ---\n");
    if (r.waiting == NULL) {
        printf("[No one waiting]\n");
    } else {
        for (trav = r.waiting; trav != NULL; trav = trav->next) {
            printf("[%s] %s\n", trav->data.guestID, trav->data.name);
        }
    }
}
