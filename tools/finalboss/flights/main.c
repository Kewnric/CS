#include <stdio.h>
#include <stdlib.h>
#include "flightNetwork.h"

// --------------------------------------------------------------------
// Run a single test case by number (1–5)
// --------------------------------------------------------------------
void runTestCase(FlightNode **network, int totalHubs, int testNum) {
    FlightSearchResult res;
    printf("\n--- Test %d ---\n", testNum);

    switch (testNum) {
        case 1:
            printf("Src=0, Dest=1, Budget=200 => ");
            res = findBudgetFlights(network, totalHubs, 0, 1, 200);
            break;
        case 2:
            printf("Src=0, Dest=2, Budget=300 => ");
            res = findBudgetFlights(network, totalHubs, 0, 2, 300);
            break;
        case 3:
            printf("Src=0, Dest=3, Budget=200 => ");
            res = findBudgetFlights(network, totalHubs, 0, 3, 200);
            break;
        case 4:
            printf("Src=0, Dest=4, Budget=500 => ");
            res = findBudgetFlights(network, totalHubs, 0, 4, 500);
            break;
        case 5:
            printf("Src=99, Dest=2, Budget=300 => ");
            res = findBudgetFlights(network, totalHubs, 99, 2, 300);
            break;
        default:
            printf("Invalid test number.\n");
            return;
    }

    // Print results
    if (res.count == 0) {
        if (testNum == 5)
            printf("NULL (graceful return)\n");
        else
            printf("NULL\n");
    } else {
        for (int i = 0; i < res.count; i++) {
            printf("  Route %d: cost $%d\n", i+1, res.flights[i]->flightCostUsd);
        }
    }

    // Free the result array
    if (res.flights != NULL) {
        free(res.flights);
        res.flights = NULL;
    }
}

// --------------------------------------------------------------------
// Main: build network, show menu once, run one test, then exit
// --------------------------------------------------------------------
int main() {
    const int NUM_HUBS = 7;
    FlightNode *airportNetwork = NULL;

    // Build an expanded mock network
    addFlight(&airportNetwork, NUM_HUBS, 0, 1, 150);
    addFlight(&airportNetwork, NUM_HUBS, 0, 2, 300);
    addFlight(&airportNetwork, NUM_HUBS, 0, 3, 200);
    addFlight(&airportNetwork, NUM_HUBS, 0, 3, 180);
    addFlight(&airportNetwork, NUM_HUBS, 1, 3, 250);
    addFlight(&airportNetwork, NUM_HUBS, 1, 4, 400);
    addFlight(&airportNetwork, NUM_HUBS, 2, 3, 100);
    addFlight(&airportNetwork, NUM_HUBS, 2, 4, 350);
    addFlight(&airportNetwork, NUM_HUBS, 3, 5, 150);
    addFlight(&airportNetwork, NUM_HUBS, 4, 5, 250);
    addFlight(&airportNetwork, NUM_HUBS, 5, 6, 100);
    addFlight(&airportNetwork, NUM_HUBS, 6, 0, 500);

    // Print the network once for reference
    printNetwork(airportNetwork, NUM_HUBS);

    printf("\nFlight Budget Search Menu\n");
    printf("  1 – Test 1 (under budget, single match)\n");
    printf("  2 – Test 2 (exact match)\n");
    printf("  3 – Test 3 (multiple matches)\n");
    printf("  4 – Test 4 (non‑existent route)\n");
    printf("  5 – Test 5 (out‑of‑bounds source)\n");
    printf("  0 – Exit\n");
    printf("Enter your choice: ");

    int choice;
    scanf("%d", &choice);

    if (choice >= 1 && choice <= 6) {
        runTestCase(&airportNetwork, NUM_HUBS, choice);
    } else if (choice != 0) {
        printf("Invalid choice. Exiting.\n");
    }

    // Clean up the network
    freeNetwork(&airportNetwork);
    printf("Goodbye.\n");
    return 0;
}
