void joinLobby(PlayerList* lobby, Player newPlayer) {
    /*Step 1: Declare temp and trav.*/
    PlayerList temp;
    PlayerList* trav;

    /*Step 2: Traverse until trav points to the NULL at the end of the lobby (like insertLast()):
              the lobby shows players in the order they joined.*/
    for(trav = lobby; *trav != NULL; trav = &(*trav)->next){}

    /*Step 3: Allocate memory for a node using temp, and check if the malloc succeeded.*/
    temp = malloc(sizeof(playerNode));
    if(temp != NULL){

        /*Step 4: Insert the new node at the end (*trav is NULL here, so temp->next becomes NULL).*/
        temp->data = newPlayer;
        temp->next = *trav;
        *trav = temp;
    }
}

void kickHighPing(PlayerList* active, PlayerList* kicked, int maxPing) {
    /*Moves EVERY player whose ping is HIGHER than maxPing from the active lobby to the end of the
      kicked lobby (the deleteAll pattern, but the node is moved, not freed). A ping equal to
      maxPing is not higher, so that player stays.*/
    PlayerList temp;
    PlayerList* trav;
    PlayerList* last;

    /*Step 1: last points to the NULL at the end of the kicked lobby (like insertLast()).*/
    for(last = kicked; *last != NULL; last = &(*last)->next){}

    /*Step 2: Traverse the active lobby.*/
    for(trav = active; *trav != NULL;){

        if((*trav)->data.ping > maxPing){
            /*Step 3: Unlink the node from active. Do NOT move trav: *trav now holds the next
                      player, who has not been checked yet.*/
            temp = *trav;
            *trav = temp->next;

            /*Step 4: Link the SAME node at the end of kicked, then move last to its next,
                      so the kicked lobby keeps the order they were kicked in.*/
            temp->next = NULL;
            *last = temp;
            last = &temp->next;
        }else{
            trav = &(*trav)->next;
        }
    }
}
