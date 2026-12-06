#ifndef FLIGHT_H
#define FLIGHT_H

#define HUB_COUNT 5   /* The hubs are numbered 1 to HUB_COUNT */

typedef struct {
    char flightCode[9];
    int srcHub;   /* The hub the plane leaves from */
    int dstHub;   /* The hub the plane lands at */
    int fare;     /* The ticket's total price, in pesos */
} Flight;

typedef struct flightNode {
    Flight data;
    struct flightNode* next;
} flightNode, *FlightList;

/* --- PROTOTYPES --- */
void displayFlights(FlightList fl);
void addFlight(FlightList* fl, Flight newFlight);
void findFlights(FlightList fl, int src, int dst, int budget);

#endif
