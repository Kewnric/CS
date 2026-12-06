#ifndef SERVER_H
#define SERVER_H

typedef struct {
    char playerID[11];
    char username[33];
    int ping;
} PlayerDetails;

typedef struct playerNode {
    PlayerDetails player;
    struct playerNode* nextPlayer;
} playerNode, *PlayerList;

/* --- PROTOTYPES --- */
void addPlayer(PlayerList* server, PlayerDetails newPlayer);
void kickLaggers(PlayerList* server, int maxPing);

#endif
