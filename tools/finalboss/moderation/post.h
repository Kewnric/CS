#ifndef POST_H
#define POST_H

typedef struct {
    char commentID[9];
    char username[33];
    char text[100];
    int isOffensive; /* 1 if flagged, 0 if clean */
} CommentDetails;

typedef struct commentNode {
    CommentDetails comment;
    struct commentNode* next;
} commentNode, *CommentList;

typedef struct {
    char postID[9];
    char author[33];
    char content[100];
    CommentList comments;  /* The nested Linked List */
    int commentCount;      /* Must be updated manually! */
} Post;

/* --- PROTOTYPES --- */
void displayPost(Post p);
void addComment(Post* p, CommentDetails newComment);
void deleteFlagged(Post* p);

#endif
