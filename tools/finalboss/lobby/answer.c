void kickLaggers(PlayerList* server, int maxPing) {
    /*Step 1: Declare temp and trav. trav points at the POINTER to the node being checked
              (the head first, then the previous player's nextPlayer), like deleteAll().*/
    PlayerList temp;
    PlayerList* trav;

    /*Step 2: Traverse the whole list. No trav = ... in the for's third part: trav only moves
              when the player stays.*/
    for(trav = server; *trav != NULL;){

        /*Step 3: A ping STRICTLY greater than maxPing is kicked (equal stays): unlink the node,
                  print, free it. Do NOT move trav: *trav now holds the next player, who has not
                  been checked yet, so two laggers side by side are both kicked.*/
        if((*trav)->player.ping > maxPing){
            temp = *trav;
            *trav = temp->nextPlayer;
            printf("Kicked: %s (Ping: %d)\n", temp->player.username, temp->player.ping);
            free(temp);
        }else{
            trav = &(*trav)->nextPlayer;
        }
    }
}
