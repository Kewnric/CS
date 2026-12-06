#ifndef RSVP_H
#define RSVP_H

typedef struct {
    char guestID[9];
    char name[33];
} Guest;

typedef struct guestNode {
    Guest data;
    struct guestNode* next;
} guestNode, *GuestList;

typedef struct {
    char restoName[33];
    int capacity;          /* How many seats the restaurant has */
    GuestList registered;  /* The guests with a seat, in the order they got it */
    GuestList waiting;     /* The waiting list: first come, first served */
    int regCount;          /* Must be updated manually! */
} Restaurant;

/* --- PROTOTYPES --- */
void displayRestaurant(Restaurant r);
void rsvpGuest(Restaurant* r, Guest newGuest);
void cancelRSVP(Restaurant* r, char guestID[]);

#endif
