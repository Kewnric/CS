/* The helper the exam provides ("Handled by hidden helper" in main.c; the exam
   keeps this file hidden, here it is read-only). addPlayer puts each new player
   at the END, so the lobby shows players in the order they joined.
   kickLaggers is yours, in main.c. */
#include <stdlib.h>
#include "server.h"

void addPlayer(PlayerList* server, PlayerDetails newPlayer) {
    PlayerList temp;
    PlayerList* trav;

    for(trav = server; *trav != NULL; trav = &(*trav)->nextPlayer){}
    temp = malloc(sizeof(playerNode));
    if(temp != NULL){
        temp->player = newPlayer;
        temp->nextPlayer = *trav;
        *trav = temp;
    }
}
