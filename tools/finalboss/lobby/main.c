#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "server.h"

void displayServer(PlayerList server) {
    PlayerList trav;
    int count = 0;

    printf("\n--- ACTIVE LOBBY ---\n");
    for (trav = server; trav != NULL; trav = trav->nextPlayer) {
        printf("[%s] %-15s - %d ms\n", trav->player.playerID, trav->player.username, trav->player.ping);
        count++;
    }

    if (count == 0) {
        printf("The server is completely empty.\n");
    }
}

int main(void) {
    PlayerList lobby = NULL;
    int numPlayers, threshold;
    PlayerDetails temp;

    // 1. Read maxPing threshold
    if (scanf("%d", &threshold) != 1) return 0;

    // 2. Read number of players and populate the server
    if (scanf("%d", &numPlayers) == 1) {
        for (int i = 0; i < numPlayers; i++) {
            scanf("%s %s %d", temp.playerID, temp.username, &temp.ping);
            addPlayer(&lobby, temp); // Handled by hidden helper
        }
    }

    // 3. Process the cleanup
    printf("--- SERVER CLEANUP LOG ---\n");
    kickLaggers(&lobby, threshold);

    // 4. Output remaining players
    displayServer(lobby);

    return 0;
}

/* ==========================================
   --- STUDENT IMPLEMENTATION AREA ---
   ========================================== */

void kickLaggers(PlayerList* server, int maxPing) {

}
