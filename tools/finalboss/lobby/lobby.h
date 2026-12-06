#ifndef LOBBY_H
#define LOBBY_H

typedef struct {
    char username[17];
    int ping;   /* in ms */
} Player;

typedef struct playerNode {
    Player data;
    struct playerNode* next;
} playerNode, *PlayerList;

/* --- PROTOTYPES --- */
void displayLobby(const char title[], PlayerList lobby);
void joinLobby(PlayerList* lobby, Player newPlayer);
void kickHighPing(PlayerList* active, PlayerList* kicked, int maxPing);

#endif
