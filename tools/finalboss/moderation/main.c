#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "post.h"

int main(void) {
    // 1. Initialize the Parent Structure
    Post myPost = {
        .postID = "P001",
        .author = "CrisMilitante",
        .content = "Just_finished_coding_my_Linked_List_project!",
        .comments = NULL,
        .commentCount = 0
    };

    int numCommands;
    char command[15];
    CommentDetails tempComm;

    if (scanf("%d", &numCommands) == 1) {
        for (int i = 0; i < numCommands; i++) {
            scanf("%s", command);

            if (strcmp(command, "ADD") == 0) {
                // Read: ID, Username, OffenseFlag, Text (use underscores for spaces)
                scanf("%s %s %d %s", tempComm.commentID, tempComm.username, &tempComm.isOffensive, tempComm.text);
                addComment(&myPost, tempComm);
            }
            else if (strcmp(command, "MODERATE") == 0) {
                deleteFlagged(&myPost);
            }
        }
    }

    displayPost(myPost);
    return 0;
}

/* ==========================================
   --- ANSWER KEY IMPLEMENTATION ---
   ========================================== */

void addComment(Post* p, CommentDetails newComment) {

}

void deleteFlagged(Post* p) {

}

/* ==========================================
   --- PROVIDED FUNCTIONS ---
   ========================================== */

void displayPost(Post p) {
    CommentList trav;

    printf("\n--- POST DETAILS ---\n");
    printf("Author: %s\n", p.author);
    printf("Content: %s\n", p.content);
    printf("Total Comments: %d\n", p.commentCount);
    printf("--- COMMENT SECTION ---\n");
    if (p.comments == NULL) {
        printf("[No comments yet]\n");
    } else {
        for (trav = p.comments; trav != NULL; trav = trav->next) {
            printf("%s: %s\n", trav->comment.username, trav->comment.text);
        }
    }
}
