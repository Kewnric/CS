void addFlight(FlightList* fl, Flight newFlight) {
    /*Step 1: Declare temp and trav.*/
    FlightList temp;
    FlightList* trav;

    /*Step 2: Assign trav to fl, and traverse the list until you find the right place for
              insertion (sorted by fare, cheapest first, like insertSorted()). Using <= places a
              flight AFTER the flights with the same fare that were added before it.*/
    for(trav = fl; *trav != NULL && (*trav)->data.fare <= newFlight.fare; trav = &(*trav)->next){}

    /*Step 3: Allocate memory for a node using temp. After which, check if the malloc succeeded.*/
    temp = malloc(sizeof(flightNode));
    if(temp != NULL){

        /*Step 4: Assign the data of temp to be the flight which is to be inserted, then insert
                  the new node.*/
        temp->data = newFlight;
        temp->next = *trav;
        *trav = temp;
        printf("Added: %s (Hub %d -> Hub %d) PHP %d\n", newFlight.flightCode,
               newFlight.srcHub, newFlight.dstHub, newFlight.fare);
    }
}

void findFlights(FlightList fl, int src, int dst, int budget) {
    /*Read-only, so a plain FlightList is enough (like member()). trav is a normal node pointer.*/
    FlightList trav;
    int total = 0;

    /*Step 1: Check both hubs first. SESE: the search goes inside the else instead of
              returning early.*/
    if(src < 1 || src > HUB_COUNT || dst < 1 || dst > HUB_COUNT){
        printf("Error: Invalid hub code.\n");
    }else{

        /*Step 2: Visit EVERY flight (no early stop: there can be more than one choice). A flight
                  fits if it leaves from src, lands at dst, and its fare is within the budget:
                  <= budget, so a fare equal to the budget fits. The list is sorted, so the
                  choices come out cheapest first.*/
        printf("Flights from Hub %d to Hub %d within PHP %d:\n", src, dst, budget);
        for(trav = fl; trav != NULL; trav = trav->next){
            if(trav->data.srcHub == src && trav->data.dstHub == dst && trav->data.fare <= budget){
                printf("  [%s] PHP %d\n", trav->data.flightCode, trav->data.fare);
                total++;
            }
        }

        /*Step 3: The total checking: none fit, or how many did.*/
        if(total == 0){
            printf("  No flights found.\n");
        }else{
            printf("  Total: %d flight(s)\n", total);
        }
    }
}
