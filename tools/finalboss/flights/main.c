#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "flight.h"

int main(void) {
    FlightList flights = NULL;
    int numCommands;
    char command[10];
    Flight tempFlight;
    int src, dst, budget;

    if (scanf("%d", &numCommands) == 1) {
        for (int i = 0; i < numCommands; i++) {
            scanf("%s", command);

            if (strcmp(command, "ADD") == 0) {
                // Read: Code, Source hub, Destination hub, Fare
                scanf("%s %d %d %d", tempFlight.flightCode, &tempFlight.srcHub, &tempFlight.dstHub, &tempFlight.fare);
                addFlight(&flights, tempFlight);
            }
            else if (strcmp(command, "FIND") == 0) {
                // Read: Source hub, Destination hub, Budget
                scanf("%d %d %d", &src, &dst, &budget);
                findFlights(flights, src, dst, budget);
            }
            else {
                // The default: any other command
                printf("Invalid command: %s\n", command);
            }
        }
    }

    displayFlights(flights);
    return 0;
}

/* ==========================================
   --- STUDENT IMPLEMENTATION AREA ---
   ========================================== */

void addFlight(FlightList* fl, Flight newFlight) {

}

void findFlights(FlightList fl, int src, int dst, int budget) {

}

/* ==========================================
   --- PROVIDED FUNCTIONS ---
   ========================================== */

void displayFlights(FlightList fl) {
    FlightList trav;

    printf("\n--- FLIGHT BOARD (cheapest first) ---\n");
    if (fl == NULL) {
        printf("No flights scheduled.\n");
    } else {
        for (trav = fl; trav != NULL; trav = trav->next) {
            printf("[%s] Hub %d -> Hub %d : PHP %d\n", trav->data.flightCode,
                   trav->data.srcHub, trav->data.dstHub, trav->data.fare);
        }
    }
}
