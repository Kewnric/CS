void enqueueStudent(Waitlist* wl, Student newStud) {
    /*Step 1: Declare temp and trav.*/
    Waitlist temp;
    Waitlist* trav;

    /*Step 2: Assign trav to wl, and search the waitlist for the studID (like deleteElem's search).*/
    for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) != 0; trav = &(*trav)->next){}

    /*Step 3: If the search stopped on a node, the student is already on the waitlist.*/
    if(*trav != NULL){
        printf("Error: Student %s is already on the waitlist.\n", newStud.studID);
    }else{

        /*Step 4: Assign trav to wl again, and traverse the list until you find the right place
                  for insertion (sorted by studID, like insertSorted()).*/
        for(trav = wl; *trav != NULL && strcmp((*trav)->data.studID, newStud.studID) <= 0; trav = &(*trav)->next){}

        /*Step 5: Allocate memory for a node using temp. After which, check if the malloc succeeded.*/
        temp = malloc(sizeof(waitlistNode));
        if(temp != NULL){

            /*Step 6: Assign the data of temp to be the student which is to be inserted, then insert
                      the new node.*/
            temp->data = newStud;
            temp->next = *trav;
            *trav = temp;
            printf("Success: %s added to waitlist.\n", newStud.name);
        }
    }
}

void purgeUnpaid(Waitlist* wl) {
    /*Deletes EVERY student whose hasPaid is 0 (same pattern as deleteAll, with a different
      condition).*/
    Waitlist temp;
    Waitlist* trav;

    for(trav = wl; *trav != NULL;){

        if((*trav)->data.hasPaid == 0){
            /*Delete the node. Do NOT move trav: *trav now holds the next node,
              which has not been checked yet. Print before free: temp is gone after.*/
            temp = *trav;
            *trav = temp->next;
            printf("Purged: %s (Unpaid fees)\n", temp->data.name);
            free(temp);
        }else{
            trav = &(*trav)->next;
        }
    }
}
