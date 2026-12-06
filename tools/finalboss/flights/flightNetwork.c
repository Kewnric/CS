/* The utility functions the exam provides (it keeps this file hidden; here it
   is read-only). Written to print exactly what the exam's expected output shows:
   addFlight puts each new flight at the FRONT, so the network prints newest first.
   findBudgetFlights is yours, in flightSearch.c. */
#include <stdio.h>
#include <stdlib.h>
#include "flightNetwork.h"

void addFlight(FlightNode **network, int totalHubs,
               int sourceHub, int destHub, int cost) {
    FlightNode *temp;
    if(network != NULL && sourceHub >= 0 && sourceHub < totalHubs
       && destHub >= 0 && destHub < totalHubs && cost >= 0){
        temp = malloc(sizeof(FlightNode));
        if(temp != NULL){
            temp->sourceHubId = sourceHub;
            temp->destinationHubId = destHub;
            temp->flightCostUsd = cost;
            temp->next = *network;
            *network = temp;
        }
    }
}

void freeNetwork(FlightNode **network) {
    FlightNode *temp;
    if(network != NULL){
        while(*network != NULL){
            temp = *network;
            *network = temp->next;
            free(temp);
        }
    }
}

void printNetwork(FlightNode *network, int totalHubs) {
    FlightNode *trav;
    (void)totalHubs;
    printf("--- Flight Network ---\n");
    for(trav = network; trav != NULL; trav = trav->next){
        printf("Src %d -> Dst %d, cost %d\n", trav->sourceHubId, trav->destinationHubId, trav->flightCostUsd);
    }
    printf("------------------------------------\n");
}
