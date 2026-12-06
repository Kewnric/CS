#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "lobby.h"

int main(void) {
    PlayerList active = NULL;
    PlayerList kicked = NULL;
    int maxPing, numPlayers;
    Player tempPlayer;

    // Read: the max ping, then how many players are on screen, then each player
    if (scanf("%d %d", &maxPing, &numPlayers) == 2) {
        for (int i = 0; i < numPlayers; i++) {
            scanf("%s %d", tempPlayer.username, &tempPlayer.ping);
            joinLobby(&active, tempPlayer);
        }
    }

    displayLobby("ACTIVE LOBBY", active);
    kickHighPing(&active, &kicked, maxPing);
    displayLobby("KICKED LOBBY", kicked);
    displayLobby("ACTIVE LOBBY", active);
    return 0;
}

/* ==========================================
   --- STUDENT IMPLEMENTATION AREA ---
   ========================================== */

void joinLobby(PlayerList* lobby, Player newPlayer) {

}

void kickHighPing(PlayerList* active, PlayerList* kicked, int maxPing) {

}

/* ==========================================
   --- PROVIDED FUNCTIONS ---
   ========================================== */

void displayLobby(const char title[], PlayerList lobby) {
    PlayerList trav;
    int num = 1;

    printf("\n--- %s ---\n", title);
    if (lobby == NULL) {
        printf("[Lobby is empty]\n");
    } else {
        for (trav = lobby; trav != NULL; trav = trav->next) {
            printf("P%d %s -- %d ms\n", num, trav->data.username, trav->data.ping);
            num++;
        }
    }
}
