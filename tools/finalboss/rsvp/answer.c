void rsvpGuest(Restaurant* r, Guest newGuest) {
    /*Step 1: Declare temp and trav.*/
    GuestList temp;
    GuestList* trav;

    /*Step 2: Allocate memory for a node using temp, and check if the malloc succeeded.*/
    temp = malloc(sizeof(guestNode));
    if(temp != NULL){
        temp->data = newGuest;

        /*Step 3: A free seat? Insert the guest at the END of the registered list (like
                  insertLast(), started at &r->registered), then the count goes up, by hand.*/
        if(r->regCount < r->capacity){
            for(trav = &r->registered; *trav != NULL; trav = &(*trav)->next){}
            temp->next = *trav;
            *trav = temp;
            r->regCount++;
            printf("Confirmed: %s has a seat.\n", newGuest.name);
        }else{

            /*Step 4: No seat: insert the guest at the END of the waiting list instead.
                      The count does not change: regCount is seats taken.*/
            for(trav = &r->waiting; *trav != NULL; trav = &(*trav)->next){}
            temp->next = *trav;
            *trav = temp;
            printf("Waitlisted: %s is on the waiting list.\n", newGuest.name);
        }
    }
}

void cancelRSVP(Restaurant* r, char guestID[]) {
    /*Step 1: Declare temp and trav.*/
    GuestList temp;
    GuestList* trav;

    /*Step 2: Assign trav to &r->registered, and search it for the guestID (like deleteElem()).*/
    for(trav = &r->registered; *trav != NULL && strcmp((*trav)->data.guestID, guestID) != 0; trav = &(*trav)->next){}

    if(*trav != NULL){

        /*Step 3: The guest has a seat: delete the node. Print before free: temp is gone after.*/
        temp = *trav;
        *trav = temp->next;
        printf("Cancelled: %s gave up a seat.\n", temp->data.name);
        free(temp);

        /*Step 4: Promotion. If someone is waiting, the FIRST one on the waiting list takes the
                  seat: unlink that node from the front of waiting (like deleteFirst(), but no
                  free) and link the SAME node at the end of registered (like insertLast()).
                  A seat was given up and a seat was taken, so the count stays.
                  If no one is waiting, the seat stays empty: the count goes down.*/
        if(r->waiting != NULL){
            temp = r->waiting;
            r->waiting = temp->next;
            for(trav = &r->registered; *trav != NULL; trav = &(*trav)->next){}
            temp->next = *trav;
            *trav = temp;
            printf("Promoted: %s now has a seat.\n", temp->data.name);
        }else{
            r->regCount--;
        }
    }else{

        /*Step 5: Not registered: search the waiting list for the guestID instead.*/
        for(trav = &r->waiting; *trav != NULL && strcmp((*trav)->data.guestID, guestID) != 0; trav = &(*trav)->next){}

        /*Step 6: Found on the waiting list: delete the node (no seat changes hands). Not found
                  anywhere: an error, and nothing changes.*/
        if(*trav != NULL){
            temp = *trav;
            *trav = temp->next;
            printf("Cancelled: %s left the waiting list.\n", temp->data.name);
            free(temp);
        }else{
            printf("Error: Guest %s has no reservation.\n", guestID);
        }
    }
}
