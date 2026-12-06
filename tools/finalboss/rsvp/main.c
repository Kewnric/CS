#include "listUtils.h"

// ---------- Test Runner Function ----------

void runTestCase(int testCase) {
    ArrayList reg, wait;

    switch (testCase) {
        case 1: { // Cancel registered person with waitlist promotion
            printf("=== Test 1: Cancel Registered Person with Waitlist Promotion ===\n");
            initList(&reg);
            initList(&wait);
            // Fill registered, add two to waitlist
            for (int i = 1; i <= 5; i++) {
                char name[MAX_NAME];
                sprintf(name, "P%d", i);
                appendItem(&reg, name);
            }
            appendItem(&wait, "W1");
            appendItem(&wait, "W2");
            printf("Before:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            cancel(&reg, &wait, "P3");
            printf("\nAfter cancelling P3:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            printf("(Expected: P3 removed, W1 promoted, W2 now first on waitlist)\n\n");
            break;
        }
        case 2: { // Cancel registered person with empty waitlist
            printf("=== Test 2: Cancel Registered Person with Empty Waitlist ===\n");
            initList(&reg);
            initList(&wait);
            for (int i = 1; i <= 5; i++) {
                char name[MAX_NAME];
                sprintf(name, "P%d", i);
                appendItem(&reg, name);
            }
            printf("Before:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            cancel(&reg, &wait, "P2");
            printf("\nAfter cancelling P2:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            printf("(Expected: P2 removed, list now 4, waitlist empty)\n\n");
            break;
        }
        case 3: { // Cancel waitlisted person
            printf("=== Test 3: Cancel Waitlisted Person ===\n");
            initList(&reg);
            initList(&wait);
            for (int i = 1; i <= 5; i++) {
                char name[MAX_NAME];
                sprintf(name, "P%d", i);
                appendItem(&reg, name);
            }
            appendItem(&wait, "W1");
            appendItem(&wait, "W2");
            appendItem(&wait, "W3");
            printf("Before:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            cancel(&reg, &wait, "W2");
            printf("\nAfter cancelling W2:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            printf("(Expected: W2 removed, W1 stays first, W3 moves to second, reg unchanged)\n\n");
            break;
        }
        case 4: { // Cancel person not in any list
            printf("=== Test 4: Cancel Non-Existent Person ===\n");
            initList(&reg);
            initList(&wait);
            appendItem(&reg, "Alice");
            appendItem(&wait, "Bob");
            printf("Before:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            printf("Attempting to cancel 'Charlie':\n");
            cancel(&reg, &wait, "Charlie");
            printf("\nAfter attempt:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            printf("(Expected: Error message, lists unchanged)\n\n");
            break;
        }
        case 5: { // Cancel from waitlist when only one person in waitlist
            printf("=== Test 5: Cancel Last Person in Waitlist ===\n");
            initList(&reg);
            initList(&wait);
            for (int i = 1; i <= 5; i++) {
                char name[MAX_NAME];
                sprintf(name, "P%d", i);
                appendItem(&reg, name);
            }
            appendItem(&wait, "Only");
            printf("Before:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            cancel(&reg, &wait, "Only");
            printf("\nAfter cancelling Only:\n");
            displayList(&reg, "Registered List");
            displayList(&wait, "Waitlist");
            printf("(Expected: Waitlist empty, reg unchanged)\n\n");
            break;
        }
        default:
            printf("Invalid test case number.\n");
    }
}

// ---------- Main ----------

int main() {
    int testCase;
    printf("Enter test case number (1-5):\n");
    printf("  1 - Cancel registered with waitlist promotion\n");
    printf("  2 - Cancel registered with empty waitlist\n");
    printf("  3 - Cancel waitlisted person\n");
    printf("  4 - Cancel non-existent person\n");
    printf("  5 - Cancel last person in waitlist\n");
    printf("Choice: ");
    scanf("%d", &testCase);
    getchar(); // consume newline

    runTestCase(testCase);

    return 0;
}
