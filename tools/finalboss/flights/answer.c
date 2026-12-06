FlightSearchResult findBudgetFlights(FlightNode **network,
                                     int totalHubs,
                                     int sourceHub,
                                     int destHub,
                                     int maxBudget) {
    /*Step 1: Declare the result as "nothing found" (count 0, flights NULL), and trav.
              Read-only, so a plain FlightNode* is enough (like member()).*/
    FlightSearchResult result = { NULL, 0 };
    FlightNode *trav;
    int i;

    /*Step 2: Validate every input. SESE: the search goes inside the if instead of returning
              early, so a bad input falls through to the one return with count 0.*/
    if(network != NULL && totalHubs > 0 && sourceHub >= 0 && sourceHub < totalHubs
       && destHub >= 0 && destHub < totalHubs && maxBudget >= 0){

        /*Step 3: Visit EVERY flight and count the ones that fit: from sourceHub, to destHub,
                  and a cost at or below the budget (<=, so a cost equal to it fits).*/
        for(trav = *network; trav != NULL; trav = trav->next){
            if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub
               && trav->flightCostUsd <= maxBudget){
                result.count++;
            }
        }

        /*Step 4: If any fit, allocate an array of that many POINTERS, check the malloc, then
                  walk the list again and store a pointer to each matching node, in list order.
                  The nodes themselves are not copied or changed.*/
        if(result.count > 0){
            result.flights = malloc(sizeof(FlightNode *) * result.count);
            if(result.flights != NULL){
                i = 0;
                for(trav = *network; trav != NULL; trav = trav->next){
                    if(trav->sourceHubId == sourceHub && trav->destinationHubId == destHub
                       && trav->flightCostUsd <= maxBudget){
                        result.flights[i] = trav;
                        i++;
                    }
                }
            }else{
                result.count = 0;
            }
        }
    }
    return result;
}
