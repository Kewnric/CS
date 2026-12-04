void addComment(Post* p, CommentDetails newComment) {
    /*Step 1: Declare temp and trav.*/
    CommentList temp;
    CommentList* trav;

    /*Step 2: Traverse until trav points to the NULL at the end of the post's comment list
              (like insertLast(), starting from &p->comments instead of head).*/
    for(trav = &p->comments; *trav != NULL; trav = &(*trav)->next){}

    /*Step 3: Allocate memory for a node using temp, and check if the malloc succeeded.*/
    temp = malloc(sizeof(commentNode));
    if(temp != NULL){

        /*Step 4: Insert the new node at the end (*trav is NULL here, so temp->next becomes NULL).
                  Then the count goes up, by hand.*/
        temp->comment = newComment;
        temp->next = *trav;
        *trav = temp;
        p->commentCount++;
        printf("Success: Comment added by %s.\n", newComment.username);
    }
}

void deleteFlagged(Post* p) {
    /*Deletes EVERY comment whose isOffensive is 1 (same pattern as deleteAll, with a different
      condition).*/
    CommentList temp;
    CommentList* trav;

    for(trav = &p->comments; *trav != NULL;){

        if((*trav)->comment.isOffensive == 1){
            /*Delete the node. Do NOT move trav: *trav now holds the next node,
              which has not been checked yet. Print before free: temp is gone after.*/
            temp = *trav;
            *trav = temp->next;
            printf("Deleted flagged comment by: %s\n", temp->comment.username);
            free(temp);
            p->commentCount--;
        }else{
            trav = &(*trav)->next;
        }
    }
}
