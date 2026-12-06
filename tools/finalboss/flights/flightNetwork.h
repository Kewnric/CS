#ifndef FLIGHT_NETWORK_H
#define FLIGHT_NETWORK_H

#include <stdlib.h>

// --------------------------------------------------------------------
// Core data structure: a single flight route (source→destination)
// --------------------------------------------------------------------
typedef struct FlightNode {
    int sourceHubId;
    int destinationHubId;
    int flightCostUsd;
    struct FlightNode *next;
} FlightNode;

// --------------------------------------------------------------------
// Result structure for multiple matches
// --------------------------------------------------------------------
typedef struct {
    FlightNode **flights;  // dynamically allocated array of pointers
    int count;             // number of matches
} FlightSearchResult;

// --------------------------------------------------------------------
// Core search function – returns all routes within budget
// --------------------------------------------------------------------
FlightSearchResult findBudgetFlights(FlightNode **network,
                                     int totalHubs,
                                     int sourceHub,
                                     int destHub,
                                     int maxBudget);

// --------------------------------------------------------------------
// Utility function prototypes
// --------------------------------------------------------------------
void addFlight(FlightNode **network, int totalHubs,
               int sourceHub, int destHub, int cost);

void freeNetwork(FlightNode **network);

void printNetwork(FlightNode *network, int totalHubs);

#endif /* FLIGHT_NETWORK_H */
