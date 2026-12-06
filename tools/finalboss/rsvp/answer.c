bool removeAt(ArrayList *list, int index) {
    /*Step 1: The result starts as false; it only becomes true if the index is inside the list.
              SESE: one return at the end, no early return for a bad index.*/
    bool removed = false;

    if(index >= 0 && index < list->length){
        /*Step 2: Shorten the list first, then shift everything after index one place left
                  with memmove. After the decrement, list->length - index elements are left
                  to move (the ones that were after index).*/
        list->length--;
        memmove(list->items + index, list->items + index + 1, sizeof(Participant) * (list->length - index));
        removed = true;
    }
    return removed;
}

void cancel(ArrayList *regList, ArrayList *waitList, const char *name) {
    /*Step 1: Search the registered list first.*/
    int i = findParticipant(regList, name);

    if(i != -1){
        /*Step 2: Found in registered: remove the name, then promote the FIRST person on the
                  waitlist (index 0), if there is anyone. Append copies the name into
                  registered, so it is printed and removed from the waitlist after.*/
        removeAt(regList, i);
        printf("%s removed from registered list.\n", name);
        if(waitList->length > 0){
            appendItem(regList, waitList->items[0].name);
            printf("%s promoted from waitlist to registered.\n", waitList->items[0].name);
            removeAt(waitList, 0);
        }
    }else{
        /*Step 3: Not registered: search the waitlist instead.*/
        i = findParticipant(waitList, name);
        if(i != -1){
            removeAt(waitList, i);
            printf("%s removed from waitlist.\n", name);
        }else{
            /*Step 4: In neither list.*/
            printf("Error: %s is not registered or waitlisted.\n", name);
        }
    }
}
