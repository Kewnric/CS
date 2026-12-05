/* ============================================================
   CODING-STARTER-PROGRESSIVE-FILES.JS — GENERATED, do not edit by hand
   ------------------------------------------------------------
   Written by tools/build-progressive.js from tools/progressive/w*.js.
   Every level: its two files (starter and reference), its tests (each
   expected output is what gcc's build of the reference printed) and its
   guided tasks, checked step by step. Change the specs and run it again.
   ============================================================ */

const CSPG_LEVELS = [
 {
  "id": "pg-001",
  "n": 1,
  "title": "Lv 001 · A node is a struct",
  "name": "A node is a struct",
  "world": 1,
  "notes": "A linked list is made of NODES. A node is a struct with two parts: data (the\nnumber it holds) and next (where the next node is).\n\nThis level: reach into a node with the dot. n.data is the number, n.next the link.\nWhen: every time you have a whole node (not a pointer to one) in a variable.",
  "boss": false,
  "memcount": false,
  "write": [
   "showNode"
  ],
  "header": "linkedList.h",
  "reqs": [
   "function"
  ],
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 001 -- A node is a struct\n   A linked list is made of NODES. A node is a struct with two parts: data (the\n   number it holds) and next (where the next node is).\n\n   This level: reach into a node with the dot. n.data is the number, n.next the link.\n   When: every time you have a whole node (not a pointer to one) in a variable.\n*/\n\nint main(void) {\n    node first;\n    node second;\n\n    /*Two nodes linked by hand: first.next holds the address of second.*/\n    scanf(\"%d %d\", &first.data, &second.data);\n    first.next = &second;\n    second.next = NULL;\n\n    showNode(first);\n    showNode(second);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showNode(node n) {\n    /*Step 1: n is a whole node, a struct, so its parts are reached with a dot: n.data and\n              n.next. Print its data as \"data: 7\".*/\n\n    /*Step 2: next is the address of the node after this one, or NULL when there is none.\n              If n.next is NULL, print \"next: NULL\".*/\n\n    /*Step 3: Otherwise print \"next: another node\".*/\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 001 -- A node is a struct\n   A linked list is made of NODES. A node is a struct with two parts: data (the\n   number it holds) and next (where the next node is).\n\n   This level: reach into a node with the dot. n.data is the number, n.next the link.\n   When: every time you have a whole node (not a pointer to one) in a variable.\n*/\n\nint main(void) {\n    node first;\n    node second;\n\n    /*Two nodes linked by hand: first.next holds the address of second.*/\n    scanf(\"%d %d\", &first.data, &second.data);\n    first.next = &second;\n    second.next = NULL;\n\n    showNode(first);\n    showNode(second);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showNode(node n) {\n    /*Step 1: n is a whole node, a struct, so its parts are reached with a dot: n.data and\n              n.next. Print its data as \"data: 7\".*/\n    printf(\"data: %d\\n\", n.data);\n\n    /*Step 2: next is the address of the node after this one, or NULL when there is none.\n              If n.next is NULL, print \"next: NULL\".*/\n    if(n.next == NULL){\n        printf(\"next: NULL\\n\");\n\n    /*Step 3: Otherwise print \"next: another node\".*/\n    }else{\n        printf(\"next: another node\\n\");\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showNode(node n);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showNode(node n);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "7 9\n",
    "expected": "data: 7\nnext: another node\ndata: 9\nnext: NULL"
   },
   {
    "name": "Test 2",
    "stdin": "0 -4\n",
    "expected": "data: 0\nnext: another node\ndata: -4\nnext: NULL"
   },
   {
    "name": "Test 3",
    "stdin": "100 100\n",
    "expected": "data: 100\nnext: another node\ndata: 100\nnext: NULL"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Print the data",
    "instruction": "Under Step 1, print the node's data as <code>data: 7</code> (then a newline).",
    "why": "A struct keeps several values under one name. The dot picks one of them out: <code>n.data</code> is the int stored in this node.",
    "file": "main.c",
    "scope": "showNode",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"data: %d\\n\", n.data);"
     },
     {
      "kind": "mistake",
      "text": "n->data",
      "say": "<code>n</code> is a whole node, not a pointer, so it takes a dot: <code>n.data</code>. The arrow is for pointers (level 4)."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: <code>n.data</code> is the number inside the node. Still incomplete: a node has a second part, <code>next</code>.",
    "hints": [
     "The parts of a struct variable are reached with a dot.",
     "printf with <code>%d</code>, and <code>n.data</code> as the value.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Is next NULL?",
    "instruction": "Under Step 2, open an <code>if</code> that asks whether <code>n.next</code> is <code>NULL</code>, and print <code>next: NULL</code> inside it.",
    "why": "<code>next</code> is how a node finds the one after it. <code>NULL</code> is the address of nothing, so a <code>NULL</code> next marks the LAST node of a list.",
    "file": "main.c",
    "scope": "showNode",
    "checks": [
     {
      "kind": "has",
      "text": "if(n.next == NULL){ printf(\"next: NULL\\n\");"
     },
     {
      "kind": "mistake",
      "text": "if(n.next = NULL)",
      "say": "One <code>=</code> STORES NULL in n.next. To ask whether it IS NULL, compare with <code>==</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Right: a <code>NULL</code> next means this is the last node. Still incomplete: the other case.",
    "hints": [
     "Compare <code>n.next</code> with <code>NULL</code>.",
     "if(n.next == NULL){ ... }",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Otherwise",
    "instruction": "Under Step 3, close the <code>if</code> with an <code>else</code> that prints <code>next: another node</code>.",
    "why": "Every node is either the last one or has a node after it. <code>else</code> covers the second case, so exactly one line prints.",
    "file": "main.c",
    "scope": "showNode",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"next: another node\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Both cases covered. That is a whole node: data, and a link to the next one. Level cleared once the tests pass.",
    "hints": [
     "<code>}else{</code> follows the closing brace of the if.",
     "Print the text, then close the else with <code>}</code>.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-002",
  "n": 2,
  "title": "Lv 002 · A pointer to a node",
  "name": "A pointer to a node",
  "world": 1,
  "notes": "A pointer holds an ADDRESS: where something is, not the thing itself. A node*\nholds the address of a node. & gives a variable's address.\n\nLinked lists are made of pointers: head points at the first node, each next points\nat the one after. This level: declare one and fill it.",
  "boss": false,
  "memcount": false,
  "write": [
   "pointAt"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 002 -- A pointer to a node\n   A pointer holds an ADDRESS: where something is, not the thing itself. A node*\n   holds the address of a node. & gives a variable's address.\n\n   Linked lists are made of pointers: head points at the first node, each next points\n   at the one after. This level: declare one and fill it.\n*/\n\nint main(void) {\n    node n;\n\n    scanf(\"%d\", &n.data);\n    n.next = NULL;\n    pointAt(n);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid pointAt(node n) {\n    /*Step 1: Declare p, a pointer to a node. The star makes it a pointer: it will hold an\n              ADDRESS, not a second node.*/\n\n    /*Step 2: Store the address of n in p. & in front of a variable gives its address.*/\n\n    /*Step 3: p now holds n's address. Check it: if p == &n, print\n              \"p holds the address of n, which holds 5\".*/\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 002 -- A pointer to a node\n   A pointer holds an ADDRESS: where something is, not the thing itself. A node*\n   holds the address of a node. & gives a variable's address.\n\n   Linked lists are made of pointers: head points at the first node, each next points\n   at the one after. This level: declare one and fill it.\n*/\n\nint main(void) {\n    node n;\n\n    scanf(\"%d\", &n.data);\n    n.next = NULL;\n    pointAt(n);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid pointAt(node n) {\n    /*Step 1: Declare p, a pointer to a node. The star makes it a pointer: it will hold an\n              ADDRESS, not a second node.*/\n    node* p;\n\n    /*Step 2: Store the address of n in p. & in front of a variable gives its address.*/\n    p = &n;\n\n    /*Step 3: p now holds n's address. Check it: if p == &n, print\n              \"p holds the address of n, which holds 5\".*/\n    if(p == &n){\n        printf(\"p holds the address of n, which holds %d\\n\", n.data);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid pointAt(node n);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid pointAt(node n);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "5\n",
    "expected": "p holds the address of n, which holds 5"
   },
   {
    "name": "Test 2",
    "stdin": "-12\n",
    "expected": "p holds the address of n, which holds -12"
   },
   {
    "name": "Test 3",
    "stdin": "0\n",
    "expected": "p holds the address of n, which holds 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Declare p",
    "instruction": "Under Step 1, declare <code>p</code> as a pointer to a node.",
    "why": "A list is a chain of addresses. Before you can follow one, you need a variable that can hold one: a pointer.",
    "file": "main.c",
    "scope": "pointAt",
    "checks": [
     {
      "kind": "has",
      "text": "node* p;"
     },
     {
      "kind": "mistake",
      "text": "node p;",
      "say": "<code>node p;</code> is a second whole node, a copy. A pointer has a star: <code>node* p;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: <code>p</code> can hold the address of a node. Right now it holds nothing useful, so fill it next.",
    "hints": [
     "A pointer type is the type it points at, then a star.",
     "node* p;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Point it at n",
    "instruction": "Under Step 2, store the address of <code>n</code> in <code>p</code>.",
    "why": "<code>&amp;n</code> is where <code>n</code> lives in memory. A pointer is only useful once it holds a real address.",
    "file": "main.c",
    "scope": "pointAt",
    "checks": [
     {
      "kind": "has",
      "text": "p = &n;"
     },
     {
      "kind": "mistake",
      "text": "p = n;",
      "say": "<code>p</code> wants an ADDRESS and <code>n</code> is a whole node. <code>&amp;n</code> is its address."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Now <code>p</code> points at <code>n</code>. Still incomplete: check that it does.",
    "hints": [
     "&amp; gives an address.",
     "p = &amp;n;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Check the address",
    "instruction": "Under Step 3, if <code>p == &amp;n</code>, print <code>p holds the address of n, which holds 5</code> (with <code>n.data</code>).",
    "why": "Two pointers are equal when they hold the same address. That is how you will later ask \"is this the node I want?\"",
    "file": "main.c",
    "scope": "pointAt",
    "checks": [
     {
      "kind": "has",
      "text": "if(p == &n){ printf(\"p holds the address of n, which holds %d\\n\", n.data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "That is a pointer: an address you can store, compare and (next level) follow.",
    "hints": [
     "Compare <code>p</code> with <code>&amp;n</code> in an if.",
     "Print with <code>%d</code> and <code>n.data</code>.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-003",
  "n": 3,
  "title": "Lv 003 · Through the pointer: (*p).data",
  "name": "Through the pointer: (*p).data",
  "world": 1,
  "notes": "p holds an address. *p means \"the node AT that address\", so the node's data\nis (*p).data. The brackets matter: the dot is done before the star.\n\nWhy: a function that gets a pointer can read AND change the caller's node. That is how\ninsertFirst will change main's list later.",
  "boss": false,
  "memcount": false,
  "write": [
   "addOne"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 003 -- Through the pointer: (*p).data\n   p holds an address. *p means \"the node AT that address\", so the node's data\n   is (*p).data. The brackets matter: the dot is done before the star.\n\n   Why: a function that gets a pointer can read AND change the caller's node. That is how\n   insertFirst will change main's list later.\n*/\n\nint main(void) {\n    node n;\n\n    scanf(\"%d\", &n.data);\n    n.next = NULL;\n    addOne(&n);\n    printf(\"after: %d\\n\", n.data);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid addOne(node* p) {\n    /*Step 1: *p is the node p points at, so its data is (*p).data. Print it as \"before: 7\".*/\n\n    /*Step 2: Change the node through p: add 1 to (*p).data. The node lives in main, and main\n              will see the change -- that is what passing a pointer is for.*/\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 003 -- Through the pointer: (*p).data\n   p holds an address. *p means \"the node AT that address\", so the node's data\n   is (*p).data. The brackets matter: the dot is done before the star.\n\n   Why: a function that gets a pointer can read AND change the caller's node. That is how\n   insertFirst will change main's list later.\n*/\n\nint main(void) {\n    node n;\n\n    scanf(\"%d\", &n.data);\n    n.next = NULL;\n    addOne(&n);\n    printf(\"after: %d\\n\", n.data);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid addOne(node* p) {\n    /*Step 1: *p is the node p points at, so its data is (*p).data. Print it as \"before: 7\".*/\n    printf(\"before: %d\\n\", (*p).data);\n\n    /*Step 2: Change the node through p: add 1 to (*p).data. The node lives in main, and main\n              will see the change -- that is what passing a pointer is for.*/\n    (*p).data = (*p).data + 1;\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid addOne(node* p);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid addOne(node* p);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "7\n",
    "expected": "before: 7\nafter: 8"
   },
   {
    "name": "Test 2",
    "stdin": "-1\n",
    "expected": "before: -1\nafter: 0"
   },
   {
    "name": "Test 3",
    "stdin": "99\n",
    "expected": "before: 99\nafter: 100"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Read through p",
    "instruction": "Under Step 1, print <code>before: 7</code> using <code>(*p).data</code>.",
    "why": "<code>p</code> itself is only an address. The star goes to that address and gives you the node; the dot then picks its data.",
    "file": "main.c",
    "scope": "addOne",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"before: %d\\n\", (*p).data);"
     },
     {
      "kind": "mistake",
      "text": "*p.data",
      "say": "The dot is done before the star, so <code>*p.data</code> means <code>*(p.data)</code>, and a pointer has no <code>.data</code>. Bracket the star: <code>(*p).data</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: <code>(*p).data</code> reads main's node from inside the function. Still incomplete: change it.",
    "hints": [
     "Star first, in brackets, then the dot.",
     "(*p).data",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Change it through p",
    "instruction": "Under Step 2, add 1 to the node's data through <code>p</code>.",
    "why": "The node is main's, not a copy. Writing through the pointer changes main's node, and main prints the new value.",
    "file": "main.c",
    "scope": "addOne",
    "checks": [
     {
      "kind": "has",
      "text": "(*p).data = (*p).data + 1;",
      "alts": [
       "(*p).data += 1;",
       "(*p).data++;",
       "++(*p).data;"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "main sees the change: that is why lists pass pointers around.",
    "hints": [
     "Assign to <code>(*p).data</code>.",
     "(*p).data = (*p).data + 1;",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-004",
  "n": 4,
  "title": "Lv 004 · The arrow: p->data",
  "name": "The arrow: p->data",
  "world": 1,
  "notes": "p->data means exactly (*p).data. The arrow is the short way, and it is what every\nlist function uses: temp->data, trav->next, (*trav)->next.\n\nRule: a dot after a STRUCT, an arrow after a POINTER to one.",
  "boss": false,
  "memcount": false,
  "write": [
   "doubleIt"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 004 -- The arrow: p->data\n   p->data means exactly (*p).data. The arrow is the short way, and it is what every\n   list function uses: temp->data, trav->next, (*trav)->next.\n\n   Rule: a dot after a STRUCT, an arrow after a POINTER to one.\n*/\n\nint main(void) {\n    node a;\n    node b;\n\n    scanf(\"%d %d\", &a.data, &b.data);\n    a.next = &b;\n    b.next = NULL;\n    doubleIt(&a);\n    doubleIt(&b);\n    printf(\"now: %d %d\\n\", a.data, b.data);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid doubleIt(node* p) {\n    /*Step 1: Print \"data: 7\" with the arrow: p->data.*/\n\n    /*Step 2: Double the data, through the arrow.*/\n\n    /*Step 3: p->next is a pointer too. If it is not NULL print \"and a node follows\", else\n              print \"and nothing follows\".*/\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 004 -- The arrow: p->data\n   p->data means exactly (*p).data. The arrow is the short way, and it is what every\n   list function uses: temp->data, trav->next, (*trav)->next.\n\n   Rule: a dot after a STRUCT, an arrow after a POINTER to one.\n*/\n\nint main(void) {\n    node a;\n    node b;\n\n    scanf(\"%d %d\", &a.data, &b.data);\n    a.next = &b;\n    b.next = NULL;\n    doubleIt(&a);\n    doubleIt(&b);\n    printf(\"now: %d %d\\n\", a.data, b.data);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid doubleIt(node* p) {\n    /*Step 1: Print \"data: 7\" with the arrow: p->data.*/\n    printf(\"data: %d\\n\", p->data);\n\n    /*Step 2: Double the data, through the arrow.*/\n    p->data = p->data * 2;\n\n    /*Step 3: p->next is a pointer too. If it is not NULL print \"and a node follows\", else\n              print \"and nothing follows\".*/\n    if(p->next != NULL){\n        printf(\"and a node follows\\n\");\n    }else{\n        printf(\"and nothing follows\\n\");\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid doubleIt(node* p);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid doubleIt(node* p);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "7 9\n",
    "expected": "data: 7\nand a node follows\ndata: 9\nand nothing follows\nnow: 14 18"
   },
   {
    "name": "Test 2",
    "stdin": "0 -3\n",
    "expected": "data: 0\nand a node follows\ndata: -3\nand nothing follows\nnow: 0 -6"
   },
   {
    "name": "Test 3",
    "stdin": "21 21\n",
    "expected": "data: 21\nand a node follows\ndata: 21\nand nothing follows\nnow: 42 42"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Print with the arrow",
    "instruction": "Under Step 1, print <code>data: 7</code> using <code>p-&gt;data</code>.",
    "why": "<code>p-&gt;data</code> is <code>(*p).data</code> written shorter. You will write it hundreds of times, so it pays to be fluent.",
    "file": "main.c",
    "scope": "doubleIt",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"data: %d\\n\", p->data);"
     },
     {
      "kind": "mistake",
      "text": "p.data",
      "say": "<code>p</code> is a pointer, and the dot only works on a struct. After a pointer use the arrow: <code>p-&gt;data</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Same as <code>(*p).data</code>, fewer brackets. Still incomplete: Steps 2 and 3.",
    "hints": [
     "Pointer, then <code>-&gt;</code>, then the field.",
     "p-&gt;data",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Double it",
    "instruction": "Under Step 2, double the data through the arrow.",
    "why": "Writing through the arrow changes the caller's node, the same as with <code>(*p).data</code>.",
    "file": "main.c",
    "scope": "doubleIt",
    "checks": [
     {
      "kind": "has",
      "text": "p->data = p->data * 2;",
      "alts": [
       "p->data *= 2;",
       "p->data = 2 * p->data;",
       "p->data = p->data + p->data;"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "main's nodes changed. Still incomplete: look at <code>p-&gt;next</code>.",
    "hints": [
     "Assign to <code>p-&gt;data</code>.",
     "p-&gt;data = p-&gt;data * 2;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Does a node follow?",
    "instruction": "Under Step 3, print <code>and a node follows</code> when <code>p-&gt;next</code> is not <code>NULL</code>, else <code>and nothing follows</code>.",
    "why": "<code>p-&gt;next</code> is the pointer stored inside the node. Checking it against <code>NULL</code> is how every list loop knows where to stop.",
    "file": "main.c",
    "scope": "doubleIt",
    "checks": [
     {
      "kind": "has",
      "text": "if(p->next != NULL){ printf(\"and a node follows\\n\"); }else{ printf(\"and nothing follows\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "You can read a node's link now. Next level: the name the teacher gives to <code>node*</code>.",
    "hints": [
     "if(p-&gt;next != NULL){ ... }else{ ... }",
     "Two printf lines, one in each branch.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-005",
  "n": 5,
  "title": "Lv 005 · LinkedList is a node*",
  "name": "LinkedList is a node*",
  "world": 1,
  "notes": "Look at linkedList.h: typedef struct node {...} node, *LinkedList; That last part\nmakes LinkedList another name for node* -- a pointer to a node.\n\nSo a LinkedList variable is not a list of anything: it is ONE address, the first node's.\nAn empty list is a LinkedList that is NULL. Every list function starts from one.",
  "boss": false,
  "memcount": false,
  "write": [
   "showFirst"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 005 -- LinkedList is a node*\n   Look at linkedList.h: typedef struct node {...} node, *LinkedList; That last part\n   makes LinkedList another name for node* -- a pointer to a node.\n\n   So a LinkedList variable is not a list of anything: it is ONE address, the first node's.\n   An empty list is a LinkedList that is NULL. Every list function starts from one.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    showFirst(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showFirst(LinkedList head) {\n    /*Step 1: Declare first, a LinkedList (a node*).*/\n\n    /*Step 2: The list starts where head points. Make first point there too.*/\n\n    /*Step 3: An empty list is a NULL head. If first is NULL, print \"empty list\".*/\n\n    /*Step 4: Otherwise print \"first: 4\" with the arrow.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 005 -- LinkedList is a node*\n   Look at linkedList.h: typedef struct node {...} node, *LinkedList; That last part\n   makes LinkedList another name for node* -- a pointer to a node.\n\n   So a LinkedList variable is not a list of anything: it is ONE address, the first node's.\n   An empty list is a LinkedList that is NULL. Every list function starts from one.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    showFirst(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showFirst(LinkedList head) {\n    /*Step 1: Declare first, a LinkedList (a node*).*/\n    LinkedList first;\n\n    /*Step 2: The list starts where head points. Make first point there too.*/\n    first = head;\n\n    /*Step 3: An empty list is a NULL head. If first is NULL, print \"empty list\".*/\n    if(first == NULL){\n        printf(\"empty list\\n\");\n\n    /*Step 4: Otherwise print \"first: 4\" with the arrow.*/\n    }else{\n        printf(\"first: %d\\n\", first->data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showFirst(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showFirst(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nfirst: 4"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)\nempty list"
   },
   {
    "name": "Test 3",
    "stdin": "1\n42\n",
    "expected": "List: 42\nfirst: 42"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Declare first",
    "instruction": "Under Step 1, declare <code>first</code> as a <code>LinkedList</code>.",
    "why": "<code>LinkedList</code> already has the star in it (<code>node*</code>), so a <code>LinkedList</code> variable holds one node's address.",
    "file": "main.c",
    "scope": "showFirst",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList first;"
     },
     {
      "kind": "mistake",
      "text": "LinkedList* first;",
      "say": "<code>LinkedList</code> already means <code>node*</code>. <code>LinkedList*</code> is a pointer to a pointer, two levels deep. Here you need one: <code>LinkedList first;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: <code>first</code> can hold a node's address. Still incomplete: point it somewhere.",
    "hints": [
     "The type is LinkedList, no extra star.",
     "LinkedList first;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Start at head",
    "instruction": "Under Step 2, make <code>first</code> point where <code>head</code> points.",
    "why": "Copying a pointer copies the ADDRESS: both now lead to the same first node. No node is copied.",
    "file": "main.c",
    "scope": "showFirst",
    "checks": [
     {
      "kind": "has",
      "text": "first = head;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Both point at the first node now. Still incomplete: an empty list.",
    "hints": [
     "Assign one pointer to the other.",
     "first = head;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Empty list?",
    "instruction": "Under Step 3, if <code>first</code> is <code>NULL</code>, print <code>empty list</code>.",
    "why": "An empty list has no first node, so <code>first-&gt;data</code> would read through <code>NULL</code> and crash. Always check before the arrow.",
    "file": "main.c",
    "scope": "showFirst",
    "checks": [
     {
      "kind": "has",
      "text": "if(first == NULL){ printf(\"empty list\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Safe now: no arrow on a <code>NULL</code> pointer. Still incomplete: the non-empty case.",
    "hints": [
     "Compare with NULL.",
     "if(first == NULL){ ... }",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Print the first",
    "instruction": "Under Step 4, in an <code>else</code>, print <code>first: 4</code> with <code>first-&gt;data</code>.",
    "why": "Here <code>first</code> is not <code>NULL</code>, so the arrow is safe.",
    "file": "main.c",
    "scope": "showFirst",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"first: %d\\n\", first->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "A LinkedList is just an address. Next: follow <code>next</code> to the second node.",
    "hints": [
     "}else{ ... }",
     "first-&gt;data",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-006",
  "n": 6,
  "title": "Lv 006 · Following next",
  "name": "Following next",
  "world": 1,
  "notes": "head->next is the pointer stored in the first node: the second node's address. So\nhead->next->data is the second node's data. Each ->next is one step down the chain.\n\nBut every arrow needs a non-NULL pointer in front of it. Check before you step.",
  "boss": false,
  "memcount": false,
  "write": [
   "showSecond"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 006 -- Following next\n   head->next is the pointer stored in the first node: the second node's address. So\n   head->next->data is the second node's data. Each ->next is one step down the chain.\n\n   But every arrow needs a non-NULL pointer in front of it. Check before you step.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    showSecond(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showSecond(LinkedList head) {\n    /*Step 1: There is a second node only if the list is not empty AND the first node's next is\n              not NULL. Check both, in that order.*/\n\n    /*Step 2: The second node's data is head->next->data. Print \"second: 8\".*/\n\n    /*Step 3: Otherwise print \"no second node\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 006 -- Following next\n   head->next is the pointer stored in the first node: the second node's address. So\n   head->next->data is the second node's data. Each ->next is one step down the chain.\n\n   But every arrow needs a non-NULL pointer in front of it. Check before you step.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    showSecond(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showSecond(LinkedList head) {\n    /*Step 1: There is a second node only if the list is not empty AND the first node's next is\n              not NULL. Check both, in that order.*/\n    if(head != NULL && head->next != NULL){\n\n    /*Step 2: The second node's data is head->next->data. Print \"second: 8\".*/\n        printf(\"second: %d\\n\", head->next->data);\n\n    /*Step 3: Otherwise print \"no second node\".*/\n    }else{\n        printf(\"no second node\\n\");\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showSecond(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showSecond(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nsecond: 8"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "List: 42\nno second node"
   },
   {
    "name": "Test 3",
    "stdin": "0\n",
    "expected": "List: (empty)\nno second node"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Is there a second node?",
    "instruction": "Under Step 1, open an <code>if</code> that checks <code>head != NULL</code> and then <code>head-&gt;next != NULL</code>.",
    "why": "<code>&amp;&amp;</code> tests left to right and stops at the first false. So when <code>head</code> is <code>NULL</code>, <code>head-&gt;next</code> is never read.",
    "file": "main.c",
    "scope": "showSecond",
    "checks": [
     {
      "kind": "has",
      "text": "if(head != NULL && head->next != NULL){"
     },
     {
      "kind": "mistake",
      "text": "if(head->next != NULL)",
      "say": "On an empty list <code>head</code> is <code>NULL</code>, and <code>head-&gt;next</code> reads through <code>NULL</code>: a crash. Check <code>head != NULL</code> first."
     },
     {
      "kind": "mistake",
      "text": "if(head->next != NULL && head != NULL)",
      "say": "Right checks, wrong order: <code>&amp;&amp;</code> goes left to right, so <code>head-&gt;next</code> is read before you know <code>head</code> is not <code>NULL</code>. Swap them."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Both checks, in the safe order. Still incomplete: print the second node.",
    "hints": [
     "Two conditions joined by <code>&amp;&amp;</code>.",
     "head != NULL first, then head-&gt;next != NULL.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Print the second",
    "instruction": "Under Step 2, inside the <code>if</code>, print <code>second: 8</code> with <code>head-&gt;next-&gt;data</code>.",
    "why": "<code>head-&gt;next</code> is the second node's address; one more arrow gets its data.",
    "file": "main.c",
    "scope": "showSecond",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"second: %d\\n\", head->next->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Two arrows, two steps down the chain. Still incomplete: the else.",
    "hints": [
     "Chain the arrows.",
     "head-&gt;next-&gt;data",
     null
    ]
   },
   {
    "id": "t3",
    "title": "No second node",
    "instruction": "Under Step 3, in an <code>else</code>, print <code>no second node</code>.",
    "why": "Lists of length 0 and 1 have no second node; they must print something too.",
    "file": "main.c",
    "scope": "showSecond",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"no second node\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "That is walking a list by hand. World 3 does it with a loop.",
    "hints": [
     "}else{ ... }",
     "Close the else with }.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-007",
  "n": 7,
  "title": "Lv 007 · A struct inside a node",
  "name": "A struct inside a node",
  "world": 1,
  "notes": "In the exam, a node's data is not an int but a whole struct: a Student (open\nstudents.h). So head->data is a Student, and head->data.studID is one field of it.\n\nRead it left to right: head (a pointer) -> data (a struct, in the node) . studID (a field).\nArrow after the pointer, dot after the struct.",
  "boss": false,
  "memcount": false,
  "write": [
   "showFirstStudent"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 007 -- A struct inside a node\n   In the exam, a node's data is not an int but a whole struct: a Student (open\n   students.h). So head->data is a Student, and head->data.studID is one field of it.\n\n   Read it left to right: head (a pointer) -> data (a struct, in the node) . studID (a field).\n   Arrow after the pointer, dot after the struct.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    showFirstStudent(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showFirstStudent(StudentList head) {\n    /*Step 1: Only read the first node if there is one.*/\n\n    /*Step 2: head->data is the first Student; head->data.studID is its ID. Print \"ID: S2401\".*/\n\n    /*Step 3: Print \"Name: Ana\" the same way, with .name.*/\n\n    /*Step 4: An empty list prints \"(empty)\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 007 -- A struct inside a node\n   In the exam, a node's data is not an int but a whole struct: a Student (open\n   students.h). So head->data is a Student, and head->data.studID is one field of it.\n\n   Read it left to right: head (a pointer) -> data (a struct, in the node) . studID (a field).\n   Arrow after the pointer, dot after the struct.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    showFirstStudent(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showFirstStudent(StudentList head) {\n    /*Step 1: Only read the first node if there is one.*/\n    if(head != NULL){\n\n    /*Step 2: head->data is the first Student; head->data.studID is its ID. Print \"ID: S2401\".*/\n        printf(\"ID: %s\\n\", head->data.studID);\n\n    /*Step 3: Print \"Name: Ana\" the same way, with .name.*/\n        printf(\"Name: %s\\n\", head->data.name);\n\n    /*Step 4: An empty list prints \"(empty)\".*/\n    }else{\n        printf(\"(empty)\\n\");\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid showFirstStudent(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid showFirstStudent(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nID: S2401\nName: Ana"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "Students: (empty)\n(empty)"
   },
   {
    "name": "Test 3",
    "stdin": "1\nS1000 Dino 0\n",
    "expected": "Students: S1000 Dino\nID: S1000\nName: Dino"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Is there a first student?",
    "instruction": "Under Step 1, open <code>if(head != NULL){</code>.",
    "why": "Same rule as always: no arrow on a <code>NULL</code> pointer.",
    "file": "main.c",
    "scope": "showFirstStudent",
    "checks": [
     {
      "kind": "has",
      "text": "if(head != NULL){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Safe. Still incomplete: print the first student.",
    "hints": [
     "Compare head with NULL.",
     "if(head != NULL){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Print the ID",
    "instruction": "Under Step 2, print <code>ID: S2401</code> with <code>head-&gt;data.studID</code>.",
    "why": "The node holds a Student in <code>data</code>; the ID is a field of that Student. Arrow to get into the node, dot to get into the struct.",
    "file": "main.c",
    "scope": "showFirstStudent",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"ID: %s\\n\", head->data.studID);"
     },
     {
      "kind": "mistake",
      "text": "head->studID",
      "say": "The node has two parts, <code>data</code> and <code>next</code>. <code>studID</code> is inside <code>data</code>: <code>head-&gt;data.studID</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Arrow, then dot. Still incomplete: the name.",
    "hints": [
     "<code>%s</code> prints a string.",
     "head-&gt;data.studID",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Print the name",
    "instruction": "Under Step 3, print <code>Name: Ana</code> with <code>head-&gt;data.name</code>.",
    "why": "Same path, another field.",
    "file": "main.c",
    "scope": "showFirstStudent",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"Name: %s\\n\", head->data.name);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the empty list.",
    "hints": [
     "Same as the ID, with .name.",
     "head-&gt;data.name",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Empty list",
    "instruction": "Under Step 4, in an <code>else</code>, print <code>(empty)</code>.",
    "why": "Every case prints something, so the output always says what happened.",
    "file": "main.c",
    "scope": "showFirstStudent",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"(empty)\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "You can read the exam's records now: <code>-&gt;data.studID</code>.",
    "hints": [
     "}else{ ... }",
     "printf(\"(empty)\\n\");",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-008",
  "n": 8,
  "title": "Lv 008 · strcmp: =, <, >",
  "name": "strcmp: =, <, >",
  "world": 1,
  "notes": "Strings are char arrays, and == on two arrays compares their ADDRESSES, never their\nletters. To compare letters use strcmp(a, b) from string.h:\n  0 when they are the same, below 0 when a comes first, above 0 when b comes first.\n\nThe exam searches and sorts by studID, so every search loop there uses strcmp.",
  "boss": false,
  "memcount": false,
  "write": [
   "compareFirstTwo"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 008 -- strcmp: =, <, >\n   Strings are char arrays, and == on two arrays compares their ADDRESSES, never their\n   letters. To compare letters use strcmp(a, b) from string.h:\n     0 when they are the same, below 0 when a comes first, above 0 when b comes first.\n\n   The exam searches and sorts by studID, so every search loop there uses strcmp.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    if(head != NULL && head->next != NULL){\n        compareFirstTwo(head);\n    }\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid compareFirstTwo(StudentList head) {\n    /*Step 1: If the first two IDs are the same (strcmp gives 0), print \"same ID\".*/\n\n    /*Step 2: Else, if the first ID comes first (strcmp below 0), print \"S2399 comes first\"\n              with the first node's ID.*/\n\n    /*Step 3: Otherwise the second ID comes first: print it the same way.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 008 -- strcmp: =, <, >\n   Strings are char arrays, and == on two arrays compares their ADDRESSES, never their\n   letters. To compare letters use strcmp(a, b) from string.h:\n     0 when they are the same, below 0 when a comes first, above 0 when b comes first.\n\n   The exam searches and sorts by studID, so every search loop there uses strcmp.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    if(head != NULL && head->next != NULL){\n        compareFirstTwo(head);\n    }\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid compareFirstTwo(StudentList head) {\n    /*Step 1: If the first two IDs are the same (strcmp gives 0), print \"same ID\".*/\n    if(strcmp(head->data.studID, head->next->data.studID) == 0){\n        printf(\"same ID\\n\");\n\n    /*Step 2: Else, if the first ID comes first (strcmp below 0), print \"S2399 comes first\"\n              with the first node's ID.*/\n    }else if(strcmp(head->data.studID, head->next->data.studID) < 0){\n        printf(\"%s comes first\\n\", head->data.studID);\n\n    /*Step 3: Otherwise the second ID comes first: print it the same way.*/\n    }else{\n        printf(\"%s comes first\\n\", head->next->data.studID);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid compareFirstTwo(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid compareFirstTwo(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "2\nS2399 Ben 0\nS2401 Ana 1\n",
    "expected": "Students: S2399 Ben, S2401 Ana\nS2399 comes first"
   },
   {
    "name": "Test 2",
    "stdin": "2\nS2401 Ana 1\nS2399 Ben 0\n",
    "expected": "Students: S2401 Ana, S2399 Ben\nS2399 comes first"
   },
   {
    "name": "Test 3",
    "stdin": "3\nS2401 Ana 1\nS2401 Eli 0\nS1000 Gil 1\n",
    "expected": "Students: S2401 Ana, S2401 Eli, S1000 Gil\nsame ID"
   },
   {
    "name": "Test 4",
    "stdin": "1\nS1000 Dino 0\n",
    "expected": "Students: S1000 Dino"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Same ID?",
    "instruction": "Under Step 1, use <code>strcmp</code> on the first two IDs; when it gives <code>0</code>, print <code>same ID</code>.",
    "why": "<code>strcmp</code> walks both strings letter by letter. <code>0</code> means no difference was found.",
    "file": "main.c",
    "scope": "compareFirstTwo",
    "checks": [
     {
      "kind": "has",
      "text": "if(strcmp(head->data.studID, head->next->data.studID) == 0){ printf(\"same ID\\n\");"
     },
     {
      "kind": "mistake",
      "text": "head->data.studID == head->next->data.studID",
      "say": "<code>==</code> on two char arrays compares where they are in memory, and two different arrays never share an address. <code>strcmp(a, b) == 0</code> compares the letters."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: <code>== 0</code> means equal. Still incomplete: which comes first.",
    "hints": [
     "strcmp(first ID, second ID) == 0",
     "The second ID is head-&gt;next-&gt;data.studID.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The first comes first",
    "instruction": "Under Step 2, <code>else if</code> strcmp is below <code>0</code>, print <code>S2399 comes first</code> with the first ID.",
    "why": "Below 0 means the first string sorts before the second. A sorted insert asks exactly this.",
    "file": "main.c",
    "scope": "compareFirstTwo",
    "checks": [
     {
      "kind": "has",
      "text": "}else if(strcmp(head->data.studID, head->next->data.studID) < 0){ printf(\"%s comes first\\n\", head->data.studID);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the last case.",
    "hints": [
     "}else if(strcmp(...) &lt; 0){",
     "Print head-&gt;data.studID with %s.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "The second comes first",
    "instruction": "Under Step 3, <code>else</code> print the second node's ID the same way.",
    "why": "Not equal and not below 0 leaves one case: above 0.",
    "file": "main.c",
    "scope": "compareFirstTwo",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"%s comes first\\n\", head->next->data.studID);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Equal, before, after: everything a search or a sort needs to ask.",
    "hints": [
     "}else{ ... }",
     "head-&gt;next-&gt;data.studID",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-009",
  "n": 9,
  "title": "Lv 009 · A pointer to a pointer",
  "name": "A pointer to a pointer",
  "world": 1,
  "notes": "A LinkedList* holds the address of a POINTER: of head, or of some node's next field.\nSo *pp is that pointer itself, and (*pp)->data is the data of the node it points at.\n\nWhy it matters: to change a list -- put a node in, take one out -- you change one of its\npointers. A LinkedList* is how you reach that pointer. Worlds 4 and 5 run on this.",
  "boss": false,
  "memcount": false,
  "write": [
   "showAt"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 009 -- A pointer to a pointer\n   A LinkedList* holds the address of a POINTER: of head, or of some node's next field.\n   So *pp is that pointer itself, and (*pp)->data is the data of the node it points at.\n\n   Why it matters: to change a list -- put a node in, take one out -- you change one of its\n   pointers. A LinkedList* is how you reach that pointer. Worlds 4 and 5 run on this.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    /*&head is the address of head; &head->next is the address of the first node's next.*/\n    showAt(&head);\n    if(head != NULL){\n        showAt(&head->next);\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showAt(LinkedList* pp) {\n    /*Step 1: *pp is the pointer pp leads to. If it is NULL, print \"NULL\".*/\n\n    /*Step 2: Otherwise *pp points at a node: print \"-> 8\" with (*pp)->data.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 009 -- A pointer to a pointer\n   A LinkedList* holds the address of a POINTER: of head, or of some node's next field.\n   So *pp is that pointer itself, and (*pp)->data is the data of the node it points at.\n\n   Why it matters: to change a list -- put a node in, take one out -- you change one of its\n   pointers. A LinkedList* is how you reach that pointer. Worlds 4 and 5 run on this.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    /*&head is the address of head; &head->next is the address of the first node's next.*/\n    showAt(&head);\n    if(head != NULL){\n        showAt(&head->next);\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showAt(LinkedList* pp) {\n    /*Step 1: *pp is the pointer pp leads to. If it is NULL, print \"NULL\".*/\n    if(*pp == NULL){\n        printf(\"NULL\\n\");\n\n    /*Step 2: Otherwise *pp points at a node: print \"-> 8\" with (*pp)->data.*/\n    }else{\n        printf(\"-> %d\\n\", (*pp)->data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showAt(LinkedList* pp);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showAt(LinkedList* pp);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\n-> 4\n-> 8"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "List: 42\n-> 42\nNULL"
   },
   {
    "name": "Test 3",
    "stdin": "0\n",
    "expected": "List: (empty)\nNULL"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Where does *pp lead?",
    "instruction": "Under Step 1, if <code>*pp</code> is <code>NULL</code>, print <code>NULL</code>.",
    "why": "<code>pp</code> is never NULL here: it is the address of head or of a next field. The pointer it leads to, <code>*pp</code>, can be.",
    "file": "main.c",
    "scope": "showAt",
    "checks": [
     {
      "kind": "has",
      "text": "if(*pp == NULL){ printf(\"NULL\\n\");"
     },
     {
      "kind": "mistake",
      "text": "if(pp == NULL)",
      "say": "<code>pp</code> holds the address of a pointer, so it is not NULL here. Ask about the pointer it leads to: <code>*pp</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: <code>*pp</code> is the pointer, and you checked it. Still incomplete: the node it points at.",
    "hints": [
     "One star gets the pointer pp leads to.",
     "if(*pp == NULL){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Read the node",
    "instruction": "Under Step 2, in an <code>else</code>, print <code>-&gt; 8</code> with <code>(*pp)-&gt;data</code>.",
    "why": "<code>*pp</code> is a node pointer; the arrow then reads its node. The brackets make the star happen first.",
    "file": "main.c",
    "scope": "showAt",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"-> %d\\n\", (*pp)->data);"
     },
     {
      "kind": "mistake",
      "text": "*pp->data",
      "say": "<code>-&gt;</code> is done before <code>*</code>, so <code>*pp-&gt;data</code> means <code>*(pp-&gt;data)</code>. Bracket the star: <code>(*pp)-&gt;data</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "<code>(*pp)-&gt;data</code> is the exact shape of the exam's <code>(*trav)-&gt;data.studID</code>.",
    "hints": [
     "(*pp) first, then the arrow.",
     "(*pp)-&gt;data",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-010",
  "n": 10,
  "title": "Lv 010 · BOSS: Read the chain",
  "name": "BOSS: Read the chain",
  "world": 1,
  "notes": "Boss of World 1. Everything at once: arrows down a chain of three nodes, a pointer\nto a pointer, and a NULL check at the end.\n\nNo new ideas, only the ones you have. Read each line out loud: \"head, its next, its next,\nits data\".",
  "boss": true,
  "memcount": false,
  "write": [
   "readChain"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 010 -- BOSS: Read the chain\n   Boss of World 1. Everything at once: arrows down a chain of three nodes, a pointer\n   to a pointer, and a NULL check at the end.\n\n   No new ideas, only the ones you have. Read each line out loud: \"head, its next, its next,\n   its data\".\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    if(head != NULL && head->next != NULL && head->next->next != NULL){\n        readChain(head);\n    }else{\n        printf(\"need three nodes\\n\");\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid readChain(LinkedList head) {\n    /*Step 1: Declare pp, a LinkedList* (the address of a pointer).*/\n\n    /*Step 2: Print \"1st: 4\" and \"2nd: 8\" using only head and arrows.*/\n\n    /*Step 3: Print \"3rd: 15\".*/\n\n    /*Step 4: Make pp hold the address of the second node's next (the pointer to the third node),\n              and print \"(*pp)->data: 15\".*/\n\n    /*Step 5: If the third node is the last one print \"end of chain\", else\n              \"the chain goes on\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 010 -- BOSS: Read the chain\n   Boss of World 1. Everything at once: arrows down a chain of three nodes, a pointer\n   to a pointer, and a NULL check at the end.\n\n   No new ideas, only the ones you have. Read each line out loud: \"head, its next, its next,\n   its data\".\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    if(head != NULL && head->next != NULL && head->next->next != NULL){\n        readChain(head);\n    }else{\n        printf(\"need three nodes\\n\");\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid readChain(LinkedList head) {\n    /*Step 1: Declare pp, a LinkedList* (the address of a pointer).*/\n    LinkedList* pp;\n\n    /*Step 2: Print \"1st: 4\" and \"2nd: 8\" using only head and arrows.*/\n    printf(\"1st: %d\\n\", head->data);\n    printf(\"2nd: %d\\n\", head->next->data);\n\n    /*Step 3: Print \"3rd: 15\".*/\n    printf(\"3rd: %d\\n\", head->next->next->data);\n\n    /*Step 4: Make pp hold the address of the second node's next (the pointer to the third node),\n              and print \"(*pp)->data: 15\".*/\n    pp = &head->next->next;\n    printf(\"(*pp)->data: %d\\n\", (*pp)->data);\n\n    /*Step 5: If the third node is the last one print \"end of chain\", else\n              \"the chain goes on\".*/\n    if(head->next->next->next == NULL){\n        printf(\"end of chain\\n\");\n    }else{\n        printf(\"the chain goes on\\n\");\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid readChain(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid readChain(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\n1st: 4\n2nd: 8\n3rd: 15\n(*pp)->data: 15\nend of chain"
   },
   {
    "name": "Test 2",
    "stdin": "5\n1 2 3 4 5\n",
    "expected": "List: 1, 2, 3, 4, 5\n1st: 1\n2nd: 2\n3rd: 3\n(*pp)->data: 3\nthe chain goes on"
   },
   {
    "name": "Test 3",
    "stdin": "2\n1 2\n",
    "expected": "List: 1, 2\nneed three nodes"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Declare pp",
    "instruction": "Under Step 1, declare <code>pp</code> as a <code>LinkedList*</code>.",
    "why": "A <code>LinkedList*</code> can hold the address of any pointer in the list: head, or a next field.",
    "file": "main.c",
    "scope": "readChain",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList* pp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Declared. Now the chain.",
    "hints": [
     "LinkedList, then a star.",
     "LinkedList* pp;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "1st and 2nd",
    "instruction": "Under Step 2, print <code>1st: 4</code> and <code>2nd: 8</code>.",
    "why": "Each <code>-&gt;next</code> is one step down the chain.",
    "file": "main.c",
    "scope": "readChain",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"1st: %d\\n\", head->data); printf(\"2nd: %d\\n\", head->next->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Two down. Still incomplete: the third.",
    "hints": [
     "head-&gt;data, then head-&gt;next-&gt;data.",
     "Two printf lines.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "3rd",
    "instruction": "Under Step 3, print <code>3rd: 15</code>.",
    "why": "Two steps from the first node is the third node.",
    "file": "main.c",
    "scope": "readChain",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"3rd: %d\\n\", head->next->next->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: reach the same node through <code>pp</code>.",
    "hints": [
     "One more -&gt;next.",
     "head-&gt;next-&gt;next-&gt;data",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Through pp",
    "instruction": "Under Step 4, set <code>pp</code> to <code>&amp;head-&gt;next-&gt;next</code> and print <code>(*pp)-&gt;data: 15</code>.",
    "why": "<code>head-&gt;next-&gt;next</code> is the pointer that leads to the third node; <code>&amp;</code> gives that pointer's address. <code>(*pp)-&gt;data</code> follows it.",
    "file": "main.c",
    "scope": "readChain",
    "checks": [
     {
      "kind": "has",
      "text": "pp = &head->next->next; printf(\"(*pp)->data: %d\\n\", (*pp)->data);"
     },
     {
      "kind": "mistake",
      "text": "pp = head->next->next;",
      "say": "That is the third node's address (a LinkedList). <code>pp</code> wants the address of the POINTER: <code>&amp;head-&gt;next-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "<code>pp</code> holds the address of a link. That is exactly what trav will be in World 4.",
    "hints": [
     "&amp; in front of the pointer you want.",
     "pp = &amp;head-&gt;next-&gt;next;",
     null
    ]
   },
   {
    "id": "t5",
    "title": "The end of the chain",
    "instruction": "Under Step 5, print <code>end of chain</code> if the third node's next is <code>NULL</code>, else <code>the chain goes on</code>.",
    "why": "A <code>NULL</code> next is the end of a list. A loop asks this every step.",
    "file": "main.c",
    "scope": "readChain",
    "checks": [
     {
      "kind": "has",
      "text": "if(head->next->next->next == NULL){ printf(\"end of chain\\n\"); }else{ printf(\"the chain goes on\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "World 1 cleared: you can read any node of a chain. World 2 makes new nodes.",
    "hints": [
     "The third node's next: head-&gt;next-&gt;next-&gt;next",
     "if(... == NULL){ ... }else{ ... }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-011",
  "n": 11,
  "title": "Lv 011 · Why temp?",
  "name": "Why temp?",
  "world": 2,
  "notes": "Until now every node was a variable in main. A list grows while the program runs, so\nits nodes come from malloc: memory that has no variable name, only an address.\n\nSomething has to hold that address from the moment malloc gives it until the node is\nlinked in. In the teacher's code that pointer is always called temp. This level: make\none node from start to finish.",
  "boss": false,
  "memcount": false,
  "write": [
   "makeNode"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 011 -- Why temp?\n   Until now every node was a variable in main. A list grows while the program runs, so\n   its nodes come from malloc: memory that has no variable name, only an address.\n\n   Something has to hold that address from the moment malloc gives it until the node is\n   linked in. In the teacher's code that pointer is always called temp. This level: make\n   one node from start to finish.\n*/\n\nint main(void) {\n    LinkedList a;\n    LinkedList b;\n    int x, y;\n\n    scanf(\"%d %d\", &x, &y);\n    a = makeNode(x);\n    b = makeNode(y);\n    a->next = b;\n    printf(\"a holds %d, then %d\\n\", a->data, a->next->data);\n    printf(\"after b: %s\\n\", (b->next == NULL) ? \"NULL\" : \"something\");\n    free(a);\n    free(b);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nLinkedList makeNode(int data) {\n    /*Step 1: Declare temp, a LinkedList. It will hold the new node's address.*/\n\n    /*Step 2: malloc(n) finds n free bytes and gives back their address. Ask for room for one\n              node, sizeof(node) bytes, and keep the address in temp.*/\n\n    /*Step 3: Fill the node through temp: its data is the data parameter.*/\n\n    /*Step 4: Nothing comes after it yet: its next is NULL.*/\n\n    /*Step 5: Give the node back to the caller. SESE: one return, at the end.*/\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 011 -- Why temp?\n   Until now every node was a variable in main. A list grows while the program runs, so\n   its nodes come from malloc: memory that has no variable name, only an address.\n\n   Something has to hold that address from the moment malloc gives it until the node is\n   linked in. In the teacher's code that pointer is always called temp. This level: make\n   one node from start to finish.\n*/\n\nint main(void) {\n    LinkedList a;\n    LinkedList b;\n    int x, y;\n\n    scanf(\"%d %d\", &x, &y);\n    a = makeNode(x);\n    b = makeNode(y);\n    a->next = b;\n    printf(\"a holds %d, then %d\\n\", a->data, a->next->data);\n    printf(\"after b: %s\\n\", (b->next == NULL) ? \"NULL\" : \"something\");\n    free(a);\n    free(b);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nLinkedList makeNode(int data) {\n    /*Step 1: Declare temp, a LinkedList. It will hold the new node's address.*/\n    LinkedList temp;\n\n    /*Step 2: malloc(n) finds n free bytes and gives back their address. Ask for room for one\n              node, sizeof(node) bytes, and keep the address in temp.*/\n    temp = malloc(sizeof(node));\n\n    /*Step 3: Fill the node through temp: its data is the data parameter.*/\n    temp->data = data;\n\n    /*Step 4: Nothing comes after it yet: its next is NULL.*/\n    temp->next = NULL;\n\n    /*Step 5: Give the node back to the caller. SESE: one return, at the end.*/\n    return temp;\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nLinkedList makeNode(int data);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nLinkedList makeNode(int data);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "7 9\n",
    "expected": "a holds 7, then 9\nafter b: NULL"
   },
   {
    "name": "Test 2",
    "stdin": "-1 1\n",
    "expected": "a holds -1, then 1\nafter b: NULL"
   },
   {
    "name": "Test 3",
    "stdin": "30 4\n",
    "expected": "a holds 30, then 4\nafter b: NULL"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Declare temp",
    "instruction": "Under Step 1, declare <code>temp</code> as a <code>LinkedList</code>.",
    "why": "malloc gives an address, and an address needs a pointer to live in. <code>temp</code> holds the new node until it is handed over or linked in.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp;"
     },
     {
      "kind": "mistake",
      "text": "node temp;",
      "say": "<code>node temp;</code> is a node INSIDE this function, and it disappears when the function ends. The node must outlive the function, so it comes from malloc, and <code>temp</code> is a pointer to it: <code>LinkedList temp;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: <code>temp</code> is ready to hold a node's address. Still incomplete: there is no node yet.",
    "hints": [
     "A LinkedList holds one node's address.",
     "LinkedList temp;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Get room for a node",
    "instruction": "Under Step 2, <code>malloc</code> room for one node and store the address in <code>temp</code>.",
    "why": "<code>sizeof(node)</code> is the size of one node in bytes. malloc's memory stays until it is freed, so the node outlives this function.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(node));",
      "alts": [
       "temp = (LinkedList)malloc(sizeof(node));",
       "temp = (node*)malloc(sizeof(node));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "mistake",
      "text": "sizeof(LinkedList)",
      "say": "<code>LinkedList</code> is <code>node*</code>, a POINTER: 8 bytes, room for an address only. The node itself (an int and a pointer) is <code>sizeof(node)</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "A node exists now, but it is full of garbage. Still incomplete: fill it.",
    "hints": [
     "malloc(how many bytes), and the size of a node is sizeof(node).",
     "temp = malloc(sizeof(node));",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Store the data",
    "instruction": "Under Step 3, store <code>data</code> in the node through <code>temp</code>.",
    "why": "<code>temp</code> is a pointer, so the arrow reaches into the node it points at.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The number is in. Still incomplete: next is garbage.",
    "hints": [
     "temp, the arrow, the field.",
     "temp-&gt;data = data;",
     null
    ]
   },
   {
    "id": "t4",
    "title": "No next yet",
    "instruction": "Under Step 4, set the node's <code>next</code> to <code>NULL</code>.",
    "why": "malloc's memory is not cleared. A garbage next looks like an address, and following it crashes. <code>NULL</code> says \"nothing after me\".",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = NULL;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "A clean node. Still incomplete: the caller never gets it.",
    "hints": [
     "next gets NULL.",
     "temp-&gt;next = NULL;",
     null
    ]
   },
   {
    "id": "t5",
    "title": "Hand it back",
    "instruction": "Under Step 5, return <code>temp</code>.",
    "why": "<code>temp</code> is only this function's variable, but the node it points at lives on. Returning the address gives main the node.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "return temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "A whole node, made from nothing. That is the first half of every insert.",
    "hints": [
     "Return the pointer.",
     "return temp;",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-012",
  "n": 12,
  "title": "Lv 012 · malloc(sizeof(node))",
  "name": "malloc(sizeof(node))",
  "world": 2,
  "notes": "malloc(n) takes a number of BYTES. Ask for the wrong number and you get a box too\nsmall for the node, and writing into it tramples memory you do not own.\n\nsizeof(node) is the struct: an int and a pointer, 16 bytes on a 64-bit machine.\nsizeof(LinkedList) is only a pointer: 8 bytes. They look alike; only one fits a node.",
  "boss": false,
  "memcount": false,
  "write": [
   "makeNode"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 012 -- malloc(sizeof(node))\n   malloc(n) takes a number of BYTES. Ask for the wrong number and you get a box too\n   small for the node, and writing into it tramples memory you do not own.\n\n   sizeof(node) is the struct: an int and a pointer, 16 bytes on a 64-bit machine.\n   sizeof(LinkedList) is only a pointer: 8 bytes. They look alike; only one fits a node.\n*/\n\nint main(void) {\n    LinkedList first;\n    LinkedList second;\n    int x, y;\n\n    scanf(\"%d %d\", &x, &y);\n    first = makeNode(x);\n    second = makeNode(y);\n    first->next = second;\n    printf(\"%d -> %d -> %s\\n\", first->data, first->next->data, (second->next == NULL) ? \"NULL\" : \"?\");\n    free(second);\n    free(first);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nLinkedList makeNode(int data) {\n    LinkedList temp;\n\n    /*Step 1: Get room for ONE NODE (not one pointer) and keep its address in temp.*/\n\n    /*Step 2: Store data in the new node.*/\n\n    /*Step 3: Set its next to NULL.*/\n\n    return temp;\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 012 -- malloc(sizeof(node))\n   malloc(n) takes a number of BYTES. Ask for the wrong number and you get a box too\n   small for the node, and writing into it tramples memory you do not own.\n\n   sizeof(node) is the struct: an int and a pointer, 16 bytes on a 64-bit machine.\n   sizeof(LinkedList) is only a pointer: 8 bytes. They look alike; only one fits a node.\n*/\n\nint main(void) {\n    LinkedList first;\n    LinkedList second;\n    int x, y;\n\n    scanf(\"%d %d\", &x, &y);\n    first = makeNode(x);\n    second = makeNode(y);\n    first->next = second;\n    printf(\"%d -> %d -> %s\\n\", first->data, first->next->data, (second->next == NULL) ? \"NULL\" : \"?\");\n    free(second);\n    free(first);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nLinkedList makeNode(int data) {\n    LinkedList temp;\n\n    /*Step 1: Get room for ONE NODE (not one pointer) and keep its address in temp.*/\n    temp = malloc(sizeof(node));\n\n    /*Step 2: Store data in the new node.*/\n    temp->data = data;\n\n    /*Step 3: Set its next to NULL.*/\n    temp->next = NULL;\n\n    return temp;\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nLinkedList makeNode(int data);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nLinkedList makeNode(int data);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "7 9\n",
    "expected": "7 -> 9 -> NULL"
   },
   {
    "name": "Test 2",
    "stdin": "12 -12\n",
    "expected": "12 -> -12 -> NULL"
   },
   {
    "name": "Test 3",
    "stdin": "1 2\n",
    "expected": "1 -> 2 -> NULL"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Room for a node",
    "instruction": "Under Step 1, <code>malloc</code> room for one node into <code>temp</code>.",
    "why": "The size you ask for must be the size of what you store. A node is <code>sizeof(node)</code> bytes.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(node));",
      "alts": [
       "temp = (LinkedList)malloc(sizeof(node));",
       "temp = (node*)malloc(sizeof(node));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "mistake",
      "text": "sizeof(LinkedList)",
      "say": "<code>LinkedList</code> is <code>node*</code>, a POINTER: 8 bytes, room for an address only. The node itself (an int and a pointer) is <code>sizeof(node)</code>."
     },
     {
      "kind": "mistake",
      "text": "sizeof(temp)",
      "say": "<code>temp</code> is a pointer, so <code>sizeof(temp)</code> is the size of an address, not of a node. Ask for <code>sizeof(node)</code>."
     },
     {
      "kind": "mistake",
      "text": "sizeof(node*)",
      "say": "<code>node*</code> is a pointer type: 8 bytes. The node itself is <code>sizeof(node)</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Right size. Still incomplete: the node is empty.",
    "hints": [
     "The size of the struct, not of a pointer.",
     "temp = malloc(sizeof(node));",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Store the data",
    "instruction": "Under Step 2, store <code>data</code> in the node.",
    "why": "A fresh node holds whatever bytes were there before.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: next.",
    "hints": [
     "temp-&gt;data",
     "temp-&gt;data = data;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "next is NULL",
    "instruction": "Under Step 3, set <code>next</code> to <code>NULL</code>.",
    "why": "main checks <code>second-&gt;next</code> and expects <code>NULL</code> for the last node.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = NULL;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The right box, filled. Next level: what if malloc has no box to give?",
    "hints": [
     "temp-&gt;next",
     "temp-&gt;next = NULL;",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-013",
  "n": 13,
  "title": "Lv 013 · if(temp != NULL){",
  "name": "if(temp != NULL){",
  "world": 2,
  "notes": "malloc gives back NULL when there is no memory left. temp->data on a NULL temp\ncrashes the program.\n\nSo every insert in the exam wraps its work in if(temp != NULL){ ... }: nothing is\ntouched unless the node really exists. It almost never happens, and the check is\nalways there.",
  "boss": false,
  "memcount": false,
  "write": [
   "makeNode"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 013 -- if(temp != NULL){\n   malloc gives back NULL when there is no memory left. temp->data on a NULL temp\n   crashes the program.\n\n   So every insert in the exam wraps its work in if(temp != NULL){ ... }: nothing is\n   touched unless the node really exists. It almost never happens, and the check is\n   always there.\n*/\n\nint main(void) {\n    LinkedList a;\n    int x;\n\n    scanf(\"%d\", &x);\n    a = makeNode(x);\n    if(a != NULL){\n        printf(\"made a node holding %d, next %s\\n\", a->data, (a->next == NULL) ? \"NULL\" : \"not NULL\");\n        free(a);\n    }else{\n        printf(\"out of memory\\n\");\n    }\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nLinkedList makeNode(int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    /*Step 1: Open an if: only touch the node when temp is not NULL.*/\n\n        /*Step 2: Inside the if: store data in the node.*/\n\n        /*Step 3: Set next to NULL, then close the if.*/\n\n    return temp;\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 013 -- if(temp != NULL){\n   malloc gives back NULL when there is no memory left. temp->data on a NULL temp\n   crashes the program.\n\n   So every insert in the exam wraps its work in if(temp != NULL){ ... }: nothing is\n   touched unless the node really exists. It almost never happens, and the check is\n   always there.\n*/\n\nint main(void) {\n    LinkedList a;\n    int x;\n\n    scanf(\"%d\", &x);\n    a = makeNode(x);\n    if(a != NULL){\n        printf(\"made a node holding %d, next %s\\n\", a->data, (a->next == NULL) ? \"NULL\" : \"not NULL\");\n        free(a);\n    }else{\n        printf(\"out of memory\\n\");\n    }\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nLinkedList makeNode(int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    /*Step 1: Open an if: only touch the node when temp is not NULL.*/\n    if(temp != NULL){\n\n        /*Step 2: Inside the if: store data in the node.*/\n        temp->data = data;\n\n        /*Step 3: Set next to NULL, then close the if.*/\n        temp->next = NULL;\n    }\n\n    return temp;\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nLinkedList makeNode(int data);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nLinkedList makeNode(int data);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "5\n",
    "expected": "made a node holding 5, next NULL"
   },
   {
    "name": "Test 2",
    "stdin": "-8\n",
    "expected": "made a node holding -8, next NULL"
   },
   {
    "name": "Test 3",
    "stdin": "123\n",
    "expected": "made a node holding 123, next NULL"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Did malloc give a node?",
    "instruction": "Under Step 1, open <code>if(temp != NULL){</code>.",
    "why": "An arrow through <code>NULL</code> crashes. The if makes the filling happen only when there is something to fill.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     },
     {
      "kind": "mistake",
      "text": "if(temp == NULL)",
      "say": "That runs the filling only when there is NO node. Turn it around: <code>!=</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Guarded. Still incomplete: fill the node inside the if.",
    "hints": [
     "Compare temp with NULL.",
     "if(temp != NULL){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Store the data",
    "instruction": "Under Step 2, inside the <code>if</code>, store <code>data</code>.",
    "why": "Inside the if, <code>temp</code> is known to be a real node.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: next, and the closing brace.",
    "hints": [
     "temp-&gt;data",
     "temp-&gt;data = data;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "next, and close the if",
    "instruction": "Under Step 3, set <code>next</code> to <code>NULL</code> and close the <code>if</code> with <code>}</code>.",
    "why": "The return stays outside the if: when malloc fails, <code>temp</code> is <code>NULL</code> and the caller gets <code>NULL</code>, which main checks for.",
    "file": "main.c",
    "scope": "makeNode",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = NULL;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "That is the exam's malloc shape: malloc, if not NULL, fill.",
    "hints": [
     "temp-&gt;next = NULL; then }",
     "Close the if before the return.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-014",
  "n": 14,
  "title": "Lv 014 · insertFirst: fill the node",
  "name": "insertFirst: fill the node",
  "world": 2,
  "notes": "insertFirst puts a new node in FRONT of a list. It gets LinkedList* head: the address\nof main's head, so it can change where main's list starts.\n\nThis level the linking is given (the next two levels are about it). You fill the node.\nBecause each new node goes in front, the list comes out in reverse order.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertFirst"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 014 -- insertFirst: fill the node\n   insertFirst puts a new node in FRONT of a list. It gets LinkedList* head: the address\n   of main's head, so it can change where main's list starts.\n\n   This level the linking is given (the next two levels are about it). You fill the node.\n   Because each new node goes in front, the list comes out in reverse order.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        /*Step 1: The new node is empty. Put the number in it.*/\n\n        /*Given: link the node in front of the list.*/\n        temp->next = *head;\n        *head = temp;\n\n        /*Step 2: Report it: print \"Added: 4\" with the node's data.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 014 -- insertFirst: fill the node\n   insertFirst puts a new node in FRONT of a list. It gets LinkedList* head: the address\n   of main's head, so it can change where main's list starts.\n\n   This level the linking is given (the next two levels are about it). You fill the node.\n   Because each new node goes in front, the list comes out in reverse order.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        /*Step 1: The new node is empty. Put the number in it.*/\n        temp->data = data;\n\n        /*Given: link the node in front of the list.*/\n        temp->next = *head;\n        *head = temp;\n\n        /*Step 2: Report it: print \"Added: 4\" with the node's data.*/\n        printf(\"Added: %d\\n\", temp->data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "Added: 4\nAdded: 8\nAdded: 15\nList: 15, 8, 4"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "Added: 42\nList: 42"
   },
   {
    "name": "Test 3",
    "stdin": "4\n1 2 3 4\n",
    "expected": "Added: 1\nAdded: 2\nAdded: 3\nAdded: 4\nList: 4, 3, 2, 1"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Fill the node",
    "instruction": "Under Step 1, store <code>data</code> in the new node.",
    "why": "The two given lines link the node in, but a node without its data puts garbage in the list.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: the node carries its number. Still incomplete: the report.",
    "hints": [
     "Through temp, with the arrow.",
     "temp-&gt;data = data;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Report it",
    "instruction": "Under Step 2, print <code>Added: 4</code> with the node's data.",
    "why": "Printing through <code>temp</code> shows the node really holds the number.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"Added: %d\\n\", temp->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Every number goes in front. See how the list reads backwards?",
    "hints": [
     "printf with %d.",
     "printf(\"Added: %d\\n\", temp-&gt;data);",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-015",
  "n": 15,
  "title": "Lv 015 · temp->next = *head",
  "name": "temp->next = *head",
  "world": 2,
  "notes": "To go in front, the new node's next must lead to the node that is first right now.\nThat node's address is in main's head, and the function reaches main's head through its\nparameter: *head.\n\nhead is the address of main's pointer. *head is main's pointer: the first node.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertFirst"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 015 -- temp->next = *head\n   To go in front, the new node's next must lead to the node that is first right now.\n   That node's address is in main's head, and the function reaches main's head through its\n   parameter: *head.\n\n   head is the address of main's pointer. *head is main's pointer: the first node.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 1: Link the new node to the node that is first right now (the one *head points at).*/\n\n        *head = temp;\n        /*Step 2: If the new node has a node after it, print \"Added: 4 (before 8)\", else\n                  print \"Added: 4 (list was empty)\".*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 015 -- temp->next = *head\n   To go in front, the new node's next must lead to the node that is first right now.\n   That node's address is in main's head, and the function reaches main's head through its\n   parameter: *head.\n\n   head is the address of main's pointer. *head is main's pointer: the first node.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 1: Link the new node to the node that is first right now (the one *head points at).*/\n        temp->next = *head;\n\n        *head = temp;\n        /*Step 2: If the new node has a node after it, print \"Added: 4 (before 8)\", else\n                  print \"Added: 4 (list was empty)\".*/\n        if(temp->next != NULL){\n            printf(\"Added: %d (before %d)\\n\", temp->data, temp->next->data);\n        }else{\n            printf(\"Added: %d (list was empty)\\n\", temp->data);\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "Added: 4 (list was empty)\nAdded: 8 (before 4)\nAdded: 15 (before 8)\nList: 15, 8, 4"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "Added: 42 (list was empty)\nList: 42"
   },
   {
    "name": "Test 3",
    "stdin": "2\n5 5\n",
    "expected": "Added: 5 (list was empty)\nAdded: 5 (before 5)\nList: 5, 5"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Link to the old first",
    "instruction": "Under Step 1, make the new node's <code>next</code> point at the current first node, <code>*head</code>.",
    "why": "The new node goes in front, so everything that was the list comes after it. On an empty list <code>*head</code> is <code>NULL</code>, so next is <code>NULL</code>: still right.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = *head;"
     },
     {
      "kind": "mistake",
      "text": "temp->next = head;",
      "say": "<code>head</code> is the address of main's pointer, not a node. The first node is what it points at: <code>*head</code>."
     },
     {
      "kind": "mistake",
      "text": "temp->next = NULL;",
      "say": "<code>NULL</code> would cut the new node off from the rest, and the old nodes would be lost. Link to the current first node: <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Linked: the new node leads to the rest of the list. Still incomplete: the report.",
    "hints": [
     "The current first node is *head.",
     "temp-&gt;next = *head;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Report it",
    "instruction": "Under Step 2, print <code>Added: 4 (before 8)</code> when the new node has a node after it, else <code>Added: 4 (list was empty)</code>.",
    "why": "<code>temp-&gt;next</code> is now the old first node (or <code>NULL</code>), so this shows what the link did.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "if(temp->next != NULL){ printf(\"Added: %d (before %d)\\n\", temp->data, temp->next->data); }else{ printf(\"Added: %d (list was empty)\\n\", temp->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "You can see each node land in front of the last one. Next: why the two linking lines must come in that order.",
    "hints": [
     "if(temp-&gt;next != NULL){ ... }else{ ... }",
     "The old first node's data is temp-&gt;next-&gt;data.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-016",
  "n": 16,
  "title": "Lv 016 · *head = temp: order matters",
  "name": "*head = temp: order matters",
  "world": 2,
  "notes": "Two lines link a node in front: temp->next = *head; then *head = temp;\nThe order is the whole trick. *head is the only place the old list's address is kept.\nChange it first and that address is gone before temp can take it.\n\n*head = temp changes main's head, through the pointer to it. That is why insertFirst\ntakes LinkedList*.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertFirst"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 016 -- *head = temp: order matters\n   Two lines link a node in front: temp->next = *head; then *head = temp;\n   The order is the whole trick. *head is the only place the old list's address is kept.\n   Change it first and that address is gone before temp can take it.\n\n   *head = temp changes main's head, through the pointer to it. That is why insertFirst\n   takes LinkedList*.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 1: Link the new node to the current first node.*/\n\n        /*Step 2: Make the list start at the new node: change the pointer that head points at.*/\n\n        /*Step 3: Print \"First is now 4\" through head.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 016 -- *head = temp: order matters\n   Two lines link a node in front: temp->next = *head; then *head = temp;\n   The order is the whole trick. *head is the only place the old list's address is kept.\n   Change it first and that address is gone before temp can take it.\n\n   *head = temp changes main's head, through the pointer to it. That is why insertFirst\n   takes LinkedList*.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 1: Link the new node to the current first node.*/\n        temp->next = *head;\n\n        /*Step 2: Make the list start at the new node: change the pointer that head points at.*/\n        *head = temp;\n\n        /*Step 3: Print \"First is now 4\" through head.*/\n        printf(\"First is now %d\\n\", (*head)->data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "First is now 4\nFirst is now 8\nFirst is now 15\nList: 15, 8, 4"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "First is now 42\nList: 42"
   },
   {
    "name": "Test 3",
    "stdin": "4\n9 7 5 3\n",
    "expected": "First is now 9\nFirst is now 7\nFirst is now 5\nFirst is now 3\nList: 3, 5, 7, 9"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Link first",
    "instruction": "Under Step 1, link the new node to the current first node.",
    "why": "This must happen while <code>*head</code> still holds the old first node.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = *head;"
     },
     {
      "kind": "mistake",
      "text": "*head = temp; temp->next = *head;",
      "say": "Wrong order, and the list is lost: after <code>*head = temp;</code>, <code>*head</code> IS temp, so <code>temp-&gt;next = *head;</code> points the node at itself. Link first (<code>temp-&gt;next = *head;</code>), then move head."
     },
     {
      "kind": "mistake",
      "text": "temp->next = head;",
      "say": "<code>head</code> is the address of main's pointer. The first node is <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The new node holds the rest of the list. Still incomplete: main's head still points at the old first node.",
    "hints": [
     "temp-&gt;next gets the current first node.",
     "temp-&gt;next = *head;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Then move head",
    "instruction": "Under Step 2, make main's head point at the new node.",
    "why": "<code>*head</code> is main's own pointer. Assigning to it moves the start of main's list.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "*head = temp;"
     },
     {
      "kind": "mistake",
      "text": "; head = temp;",
      "say": "<code>head</code> is only this function's copy of an ADDRESS; changing it changes nothing in main. Change what it points at: <code>*head = temp;</code>"
     },
     {
      "kind": "mistake",
      "text": "{ head = temp;",
      "say": "<code>head</code> is only this function's copy of an ADDRESS; changing it changes nothing in main. Change what it points at: <code>*head = temp;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "main's list starts at the new node. Still incomplete: prove it.",
    "hints": [
     "Assign to *head, not head.",
     "*head = temp;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Read it back",
    "instruction": "Under Step 3, print <code>First is now 4</code> with <code>(*head)-&gt;data</code>.",
    "why": "<code>*head</code> is main's pointer; it now leads to the new node.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"First is now %d\\n\", (*head)->data);"
     },
     {
      "kind": "mistake",
      "text": "*head->data",
      "say": "<code>-&gt;</code> is done before <code>*</code>. Bracket the star: <code>(*head)-&gt;data</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Link, then move head. That pair is in every insert you will ever write.",
    "hints": [
     "(*head) first, then the arrow.",
     "(*head)-&gt;data",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-017",
  "n": 17,
  "title": "Lv 017 · The whole insertFirst",
  "name": "The whole insertFirst",
  "world": 2,
  "notes": "All of it, nothing given: declare temp, malloc, the NULL check, fill, link, move head.\nSix lines that every insert in the exam starts from.\n\nSay each one's job before you write it.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertFirst"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 017 -- The whole insertFirst\n   All of it, nothing given: declare temp, malloc, the NULL check, fill, link, move head.\n   Six lines that every insert in the exam starts from.\n\n   Say each one's job before you write it.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    /*Step 1: Declare temp.*/\n\n    /*Step 2: Get room for one node.*/\n\n    /*Step 3: Only go on if malloc found the room.*/\n\n        /*Step 4: Fill the node, link it in front of the list, make it the first, and close the if.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 017 -- The whole insertFirst\n   All of it, nothing given: declare temp, malloc, the NULL check, fill, link, move head.\n   Six lines that every insert in the exam starts from.\n\n   Say each one's job before you write it.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    /*Step 1: Declare temp.*/\n    LinkedList temp;\n\n    /*Step 2: Get room for one node.*/\n    temp = malloc(sizeof(node));\n\n    /*Step 3: Only go on if malloc found the room.*/\n    if(temp != NULL){\n\n        /*Step 4: Fill the node, link it in front of the list, make it the first, and close the if.*/\n        temp->data = data;\n        temp->next = *head;\n        *head = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 15, 8, 4"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)"
   },
   {
    "name": "Test 3",
    "stdin": "5\n1 2 3 4 5\n",
    "expected": "List: 5, 4, 3, 2, 1"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp",
    "instruction": "Under Step 1, declare <code>temp</code>.",
    "why": "Something must hold the new node's address.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp;"
     },
     {
      "kind": "mistake",
      "text": "node temp;",
      "say": "The node must outlive the function, so it comes from malloc; <code>temp</code> is a pointer to it: <code>LinkedList temp;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the node.",
    "hints": [
     "A LinkedList.",
     "LinkedList temp;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "malloc",
    "instruction": "Under Step 2, <code>malloc</code> one node into <code>temp</code>.",
    "why": "Room for one whole node.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(node));",
      "alts": [
       "temp = (LinkedList)malloc(sizeof(node));",
       "temp = (node*)malloc(sizeof(node));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "mistake",
      "text": "sizeof(LinkedList)",
      "say": "<code>LinkedList</code> is <code>node*</code>, a POINTER: 8 bytes, room for an address only. The node itself (an int and a pointer) is <code>sizeof(node)</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: check it.",
    "hints": [
     "sizeof(node)",
     "temp = malloc(sizeof(node));",
     null
    ]
   },
   {
    "id": "t3",
    "title": "The NULL check",
    "instruction": "Under Step 3, open <code>if(temp != NULL){</code>.",
    "why": "No arrow on <code>NULL</code>.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: fill and link.",
    "hints": [
     "temp != NULL",
     "if(temp != NULL){",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Fill it",
    "instruction": "Under Step 4, store <code>data</code>.",
    "why": "The number goes in before the node joins the list.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: link it in.",
    "hints": [
     "temp-&gt;data",
     "temp-&gt;data = data;",
     null
    ]
   },
   {
    "id": "t5",
    "title": "Link it",
    "instruction": "Next, link the new node to the current first node.",
    "why": "<code>*head</code> is the only place the rest of the list is kept. Take it before it changes.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = *head;"
     },
     {
      "kind": "mistake",
      "text": "*head = temp; temp->next = *head;",
      "say": "Wrong order, and the list is lost: after <code>*head = temp;</code>, <code>*head</code> IS temp, so <code>temp-&gt;next = *head;</code> points the node at itself. Link first (<code>temp-&gt;next = *head;</code>), then move head."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: main's head.",
    "hints": [
     "temp-&gt;next gets *head.",
     "temp-&gt;next = *head;",
     null
    ]
   },
   {
    "id": "t6",
    "title": "Move head",
    "instruction": "Last, make the list start at <code>temp</code>, and close the <code>if</code>.",
    "why": "Through the pointer, so main's head changes.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "*head = temp;"
     },
     {
      "kind": "mistake",
      "text": "; head = temp;",
      "say": "That changes only this function's copy of the address. Write through it: <code>*head = temp;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "insertFirst from nothing. The second half of World 2 takes nodes back out.",
    "hints": [
     "*head gets temp.",
     "*head = temp; then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-018",
  "n": 18,
  "title": "Lv 018 · insertFirst with a record",
  "name": "insertFirst with a record",
  "world": 2,
  "notes": "The same six lines, with the exam's data: the node holds a whole Student. Two things\nchange. The node type is studNode, so malloc asks for sizeof(studNode). And the data\nis a struct, which C copies whole with one =.\n\ntemp->data = s; copies the ID, the name and hasPaid in one go.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertFirst"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 018 -- insertFirst with a record\n   The same six lines, with the exam's data: the node holds a whole Student. Two things\n   change. The node type is studNode, so malloc asks for sizeof(studNode). And the data\n   is a struct, which C copies whole with one =.\n\n   temp->data = s; copies the ID, the name and hasPaid in one go.\n*/\n\nint main(void) {\n    StudentList head;\n    Student s;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid);\n        insertFirst(&head, s);\n    }\n    displayStudents(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(StudentList* head, Student s) {\n    /*Step 1: Declare temp, a StudentList.*/\n\n    /*Step 2: Get room for one studNode.*/\n\n    /*Step 3: Only go on if malloc found the room.*/\n\n        /*Step 4: Copy the whole record in, link the node in front, make it the first, and\n                  close the if.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 018 -- insertFirst with a record\n   The same six lines, with the exam's data: the node holds a whole Student. Two things\n   change. The node type is studNode, so malloc asks for sizeof(studNode). And the data\n   is a struct, which C copies whole with one =.\n\n   temp->data = s; copies the ID, the name and hasPaid in one go.\n*/\n\nint main(void) {\n    StudentList head;\n    Student s;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid);\n        insertFirst(&head, s);\n    }\n    displayStudents(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(StudentList* head, Student s) {\n    /*Step 1: Declare temp, a StudentList.*/\n    StudentList temp;\n\n    /*Step 2: Get room for one studNode.*/\n    temp = malloc(sizeof(studNode));\n\n    /*Step 3: Only go on if malloc found the room.*/\n    if(temp != NULL){\n\n        /*Step 4: Copy the whole record in, link the node in front, make it the first, and\n                  close the if.*/\n        temp->data = s;\n        temp->next = *head;\n        *head = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(StudentList* head, Student s);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(StudentList* head, Student s);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n",
    "expected": "Students: S2410 Carla, S2399 Ben, S2401 Ana"
   },
   {
    "name": "Test 2",
    "stdin": "1\nS1000 Dino 0\n",
    "expected": "Students: S1000 Dino"
   },
   {
    "name": "Test 3",
    "stdin": "2\nS2222 Eli 1\nS1111 Fay 1\n",
    "expected": "Students: S1111 Fay, S2222 Eli"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp",
    "instruction": "Under Step 1, declare <code>temp</code> as a <code>StudentList</code>.",
    "why": "Same job as before; the pointer type follows the node type.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "StudentList temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the node.",
    "hints": [
     "The list type here is StudentList.",
     "StudentList temp;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "malloc a studNode",
    "instruction": "Under Step 2, <code>malloc</code> one <code>studNode</code> into <code>temp</code>.",
    "why": "A node is the record AND the next pointer: <code>sizeof(studNode)</code>.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(studNode));",
      "alts": [
       "temp = (StudentList)malloc(sizeof(studNode));",
       "temp = (studNode*)malloc(sizeof(studNode));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "mistake",
      "text": "sizeof(Student)",
      "say": "<code>Student</code> is only the record. The node also holds <code>next</code>, so ask for <code>sizeof(studNode)</code>."
     },
     {
      "kind": "mistake",
      "text": "sizeof(StudentList)",
      "say": "<code>StudentList</code> is a pointer: room for an address only. Ask for <code>sizeof(studNode)</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: check it.",
    "hints": [
     "The node type is studNode.",
     "temp = malloc(sizeof(studNode));",
     null
    ]
   },
   {
    "id": "t3",
    "title": "The NULL check",
    "instruction": "Under Step 3, open <code>if(temp != NULL){</code>.",
    "why": "No arrow on <code>NULL</code>.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: fill and link.",
    "hints": [
     "temp != NULL",
     "if(temp != NULL){",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Copy the record",
    "instruction": "Under Step 4, copy the whole Student <code>s</code> into the node.",
    "why": "Structs copy with <code>=</code>: every field at once, the char arrays included.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = s;"
     },
     {
      "kind": "mistake",
      "text": "strcpy(temp->data.studID, s.studID);",
      "say": "Copying field by field works only if you remember every field. A struct copies whole: <code>temp-&gt;data = s;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The whole record is in. Still incomplete: link it.",
    "hints": [
     "One = copies a whole struct.",
     "temp-&gt;data = s;",
     null
    ]
   },
   {
    "id": "t5",
    "title": "Link it",
    "instruction": "Next, link the node to the current first node.",
    "why": "Before head changes, or the list is lost.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = *head;"
     },
     {
      "kind": "mistake",
      "text": "*head = temp; temp->next = *head;",
      "say": "Wrong order, and the list is lost: after <code>*head = temp;</code>, <code>*head</code> IS temp, so <code>temp-&gt;next = *head;</code> points the node at itself. Link first (<code>temp-&gt;next = *head;</code>), then move head."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: main's head.",
    "hints": [
     "temp-&gt;next gets *head.",
     "temp-&gt;next = *head;",
     null
    ]
   },
   {
    "id": "t6",
    "title": "Move head",
    "instruction": "Last, make the list start at <code>temp</code>, and close the <code>if</code>.",
    "why": "Through the pointer, so main's head changes.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "*head = temp;"
     },
     {
      "kind": "mistake",
      "text": "; head = temp;",
      "say": "That changes only this function's copy of the address. Write through it: <code>*head = temp;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The exam's node type, inserted. Same six lines, any data.",
    "hints": [
     "*head gets temp.",
     "*head = temp; then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-019",
  "n": 19,
  "title": "Lv 019 · Freeing needs temp",
  "name": "Freeing needs temp",
  "world": 2,
  "notes": "free(p) gives a node's memory back. After it, the node is gone: reading p->next is\nreading memory you no longer own.\n\nSo deleting the first node takes three moves: keep its address in temp, move head past it\n(that reads temp->next while the node still exists), THEN free temp. A memory counter is\non: main prints how many nodes are still in memory.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteFirst"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 019 -- Freeing needs temp\n   free(p) gives a node's memory back. After it, the node is gone: reading p->next is\n   reading memory you no longer own.\n\n   So deleting the first node takes three moves: keep its address in temp, move head past it\n   (that reads temp->next while the node still exists), THEN free temp. A memory counter is\n   on: main prints how many nodes are still in memory.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int count, i, value, times;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteFirst(&head);\n        displayList(head);\n        printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    }\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteFirst(LinkedList* head) {\n    /*Step 1: Declare temp: it holds the node being deleted while head moves past it.*/\n\n    /*Step 2: An empty list has nothing to delete. Only go on if *head is not NULL.*/\n\n        /*Step 3: Keep the first node's address in temp.*/\n\n        /*Step 4: Make the list start at the second node.*/\n\n        /*Step 5: Now free the old first node, and close the if.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        temp->next = *head;\n        *head = temp;\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 019 -- Freeing needs temp\n   free(p) gives a node's memory back. After it, the node is gone: reading p->next is\n   reading memory you no longer own.\n\n   So deleting the first node takes three moves: keep its address in temp, move head past it\n   (that reads temp->next while the node still exists), THEN free temp. A memory counter is\n   on: main prints how many nodes are still in memory.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int count, i, value, times;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteFirst(&head);\n        displayList(head);\n        printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    }\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteFirst(LinkedList* head) {\n    /*Step 1: Declare temp: it holds the node being deleted while head moves past it.*/\n    LinkedList temp;\n\n    /*Step 2: An empty list has nothing to delete. Only go on if *head is not NULL.*/\n    if(*head != NULL){\n\n        /*Step 3: Keep the first node's address in temp.*/\n        temp = *head;\n\n        /*Step 4: Make the list start at the second node.*/\n        *head = temp->next;\n\n        /*Step 5: Now free the old first node, and close the if.*/\n        free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    LinkedList temp;\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        temp->next = *head;\n        *head = temp;\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteFirst(LinkedList* head);\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteFirst(LinkedList* head);\nvoid insertFirst(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n2\n",
    "expected": "List: 15, 8, 4\nNodes in memory: 3\nList: 8, 4\nNodes in memory: 2\nList: 4\nNodes in memory: 1\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "1\n7\n3\n",
    "expected": "List: 7\nNodes in memory: 1\nList: (empty)\nNodes in memory: 0\nList: (empty)\nNodes in memory: 0\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "0\n1\n",
    "expected": "List: (empty)\nNodes in memory: 0\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp",
    "instruction": "Under Step 1, declare <code>temp</code>.",
    "why": "Once head moves on, <code>temp</code> is the only thing that still knows where the old first node is, so it can be freed.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the empty list.",
    "hints": [
     "A LinkedList.",
     "LinkedList temp;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Anything to delete?",
    "instruction": "Under Step 2, open <code>if(*head != NULL){</code>.",
    "why": "An empty list has no first node, and <code>temp-&gt;next</code> on <code>NULL</code> crashes.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "if(*head != NULL){"
     },
     {
      "kind": "mistake",
      "text": "if(head != NULL)",
      "say": "<code>head</code> is the address of main's pointer, never NULL here. Ask about the pointer itself: <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Safe on an empty list. Still incomplete: the deleting.",
    "hints": [
     "*head is the first node.",
     "if(*head != NULL){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Hold the first node",
    "instruction": "Under Step 3, keep the first node's address in <code>temp</code>.",
    "why": "The next line moves head, and then only <code>temp</code> remembers this node.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *head;"
     },
     {
      "kind": "mistake",
      "text": "temp = head;",
      "say": "<code>head</code> is the address of main's pointer. The first node is <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: move head past it.",
    "hints": [
     "temp gets *head.",
     "temp = *head;",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Move head past it",
    "instruction": "Under Step 4, make the list start at the second node.",
    "why": "<code>temp-&gt;next</code> is the second node. Read it now, while the node still exists.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "*head = temp->next;"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *head = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Move head first, free last."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The list no longer includes the old first node. Still incomplete: it still takes memory.",
    "hints": [
     "The second node is temp-&gt;next.",
     "*head = temp-&gt;next;",
     null
    ]
   },
   {
    "id": "t5",
    "title": "Free it",
    "instruction": "Under Step 5, free <code>temp</code> and close the <code>if</code>.",
    "why": "Every malloc needs exactly one free. The counter shows each delete taking one node away.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(*head);",
      "say": "By now <code>*head</code> is the SECOND node: freeing it breaks the list. The node to free is in <code>temp</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Hold, move, free: the shape of every delete in World 5.",
    "hints": [
     "free the node temp holds.",
     "free(temp); then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-020",
  "n": 20,
  "title": "Lv 020 · BOSS: In and out, 0 left",
  "name": "BOSS: In and out, 0 left",
  "world": 2,
  "notes": "Boss of World 2: build a list and give every node back. insertFirst from nothing,\nand freeList, which deletes the first node again and again until the list is empty.\n\nThe counter must end at 0: a node you never free is a leak.",
  "boss": true,
  "memcount": true,
  "write": [
   "insertFirst",
   "freeList"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 020 -- BOSS: In and out, 0 left\n   Boss of World 2: build a list and give every node back. insertFirst from nothing,\n   and freeList, which deletes the first node again and again until the list is empty.\n\n   The counter must end at 0: a node you never free is a leak.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    displayList(head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    /*Step 1: Declare temp.*/\n\n    /*Step 2: Get a node, and check that you got one.*/\n\n        /*Step 3: Fill it, link it in front, make it the first, and close the if.*/\n}\n\nvoid freeList(LinkedList* head) {\n    /*Step 1: Declare temp: the node about to be freed.*/\n\n    /*Step 2: Repeat while the list still has a first node.*/\n\n        /*Step 3: Hold the first node in temp, move head past it, free temp, and close the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 020 -- BOSS: In and out, 0 left\n   Boss of World 2: build a list and give every node back. insertFirst from nothing,\n   and freeList, which deletes the first node again and again until the list is empty.\n\n   The counter must end at 0: a node you never free is a leak.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertFirst(&head, value);\n    }\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    displayList(head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertFirst(LinkedList* head, int data) {\n    /*Step 1: Declare temp.*/\n    LinkedList temp;\n\n    /*Step 2: Get a node, and check that you got one.*/\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n\n        /*Step 3: Fill it, link it in front, make it the first, and close the if.*/\n        temp->data = data;\n        temp->next = *head;\n        *head = temp;\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Step 1: Declare temp: the node about to be freed.*/\n    LinkedList temp;\n\n    /*Step 2: Repeat while the list still has a first node.*/\n    while(*head != NULL){\n\n        /*Step 3: Hold the first node in temp, move head past it, free temp, and close the loop.*/\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid freeList(LinkedList* head);\nvoid displayList(LinkedList head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertFirst(LinkedList* head, int data);\nvoid freeList(LinkedList* head);\nvoid displayList(LinkedList head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 15, 8, 4\nNodes in memory: 3\nList: (empty)\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n1 1 1\n",
    "expected": "List: 1, 1, 1\nNodes in memory: 3\nList: (empty)\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n-5 0 5\n",
    "expected": "List: 5, 0, -5\nNodes in memory: 3\nList: (empty)\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "insertFirst: temp",
    "instruction": "In <code>insertFirst</code>, under Step 1, declare <code>temp</code>.",
    "why": "It holds the new node.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the node.",
    "hints": [
     "LinkedList temp;",
     "A LinkedList named temp.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "insertFirst: malloc and check",
    "instruction": "Under Step 2, <code>malloc</code> one node into <code>temp</code>, then open <code>if(temp != NULL){</code>.",
    "why": "Room for one node, and no arrow on <code>NULL</code>.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(node));",
      "alts": [
       "temp = (LinkedList)malloc(sizeof(node));",
       "temp = (node*)malloc(sizeof(node));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     },
     {
      "kind": "mistake",
      "text": "sizeof(LinkedList)",
      "say": "<code>LinkedList</code> is <code>node*</code>, a POINTER: 8 bytes, room for an address only. The node itself (an int and a pointer) is <code>sizeof(node)</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: fill and link.",
    "hints": [
     "sizeof(node), then the NULL check.",
     "temp = malloc(sizeof(node)); if(temp != NULL){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "insertFirst: fill, link, move",
    "instruction": "Under Step 3: store <code>data</code>, link to <code>*head</code>, make <code>*head</code> the new node, close the <code>if</code>.",
    "why": "Link first, then move head: in that order the old list is never lost.",
    "file": "main.c",
    "scope": "insertFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data; temp->next = *head; *head = temp;"
     },
     {
      "kind": "mistake",
      "text": "*head = temp; temp->next = *head;",
      "say": "Wrong order, and the list is lost: after <code>*head = temp;</code>, <code>*head</code> IS temp, so <code>temp-&gt;next = *head;</code> points the node at itself. Link first (<code>temp-&gt;next = *head;</code>), then move head."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "insertFirst is whole. Still incomplete: every node is still in memory at the end.",
    "hints": [
     "data, then next, then head.",
     "temp-&gt;data = data; temp-&gt;next = *head; *head = temp; }",
     null
    ]
   },
   {
    "id": "t4",
    "title": "freeList: temp",
    "instruction": "In <code>freeList</code>, under Step 1, declare <code>temp</code>.",
    "why": "Each node is held in temp while head moves past it.",
    "file": "main.c",
    "scope": "freeList",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the loop.",
    "hints": [
     "LinkedList temp;",
     "A LinkedList named temp.",
     null
    ]
   },
   {
    "id": "t5",
    "title": "freeList: the loop",
    "instruction": "Under Step 2, open <code>while(*head != NULL){</code>.",
    "why": "Each pass deletes the first node, so the list gets shorter until <code>*head</code> is <code>NULL</code>.",
    "file": "main.c",
    "scope": "freeList",
    "checks": [
     {
      "kind": "has",
      "text": "while(*head != NULL){"
     },
     {
      "kind": "mistake",
      "text": "while(head != NULL)",
      "say": "<code>head</code> is the address of main's pointer and never becomes NULL: the loop would never end. Ask about <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the loop body.",
    "hints": [
     "Loop while there is a first node.",
     "while(*head != NULL){",
     null
    ]
   },
   {
    "id": "t6",
    "title": "freeList: hold, move, free",
    "instruction": "Under Step 3: hold the first node in <code>temp</code>, move <code>*head</code> past it, <code>free(temp)</code>, close the loop.",
    "why": "deleteFirst's three moves, repeated until nothing is left. The counter ends at 0.",
    "file": "main.c",
    "scope": "freeList",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *head; *head = temp->next; free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *head = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone; read <code>temp-&gt;next</code> first. Hold, move, then free."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "World 2 cleared: you can make nodes and give every one back. World 3: walking a list with trav.",
    "hints": [
     "temp = *head; then head moves, then free.",
     "temp = *head; *head = temp-&gt;next; free(temp); }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-021",
  "n": 21,
  "title": "Lv 021 · trav: start at head",
  "name": "trav: start at head",
  "world": 3,
  "notes": "To visit every node you need a pointer that MOVES: from the first node to the next,\nand on until there are none. Moving head itself would lose the start of the list, so the\nteacher's code walks with a second pointer, trav (traverse).\n\nThe walk is a for with three parts: the start, the stop, the step. This level: the start.\ntrav begins where head points.",
  "boss": false,
  "memcount": false,
  "write": [
   "printAll"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 021 -- trav: start at head\n   To visit every node you need a pointer that MOVES: from the first node to the next,\n   and on until there are none. Moving head itself would lose the start of the list, so the\n   teacher's code walks with a second pointer, trav (traverse).\n\n   The walk is a for with three parts: the start, the stop, the step. This level: the start.\n   trav begins where head points.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printAll(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid printAll(LinkedList head) {\n    /*Step 1: Declare trav, a LinkedList: the walker.*/\n\n    /*Step 2: Walk the list with a for. Its START (the first part) puts trav where head points.*/\n\n    /*Step 3: head never moved. If the list is not empty, print \"head still holds 4\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 021 -- trav: start at head\n   To visit every node you need a pointer that MOVES: from the first node to the next,\n   and on until there are none. Moving head itself would lose the start of the list, so the\n   teacher's code walks with a second pointer, trav (traverse).\n\n   The walk is a for with three parts: the start, the stop, the step. This level: the start.\n   trav begins where head points.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printAll(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid printAll(LinkedList head) {\n    /*Step 1: Declare trav, a LinkedList: the walker.*/\n    LinkedList trav;\n\n    /*Step 2: Walk the list with a for. Its START (the first part) puts trav where head points.*/\n    for(trav = head; trav != NULL; trav = trav->next){\n        printf(\"node: %d\\n\", trav->data);\n    }\n\n    /*Step 3: head never moved. If the list is not empty, print \"head still holds 4\".*/\n    if(head != NULL){\n        printf(\"head still holds %d\\n\", head->data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid printAll(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid printAll(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nnode: 4\nnode: 8\nnode: 15\nhead still holds 4"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "List: 42\nnode: 42\nhead still holds 42"
   },
   {
    "name": "Test 3",
    "stdin": "0\n",
    "expected": "List: (empty)"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The walker",
    "instruction": "Under Step 1, declare <code>trav</code> as a <code>LinkedList</code>.",
    "why": "trav moves from node to node. head stays on the first node, so the list is never lost.",
    "file": "main.c",
    "scope": "printAll",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: a second pointer, free to move. Still incomplete: where does it start?",
    "hints": [
     "Same type as head.",
     "LinkedList trav;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The start",
    "instruction": "Under Step 2, open the for with its start only: <code>for(trav = head;</code>",
    "why": "The first node is where head points, so that is where the walk begins.",
    "file": "main.c",
    "scope": "printAll",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head;"
     },
     {
      "kind": "mistake",
      "text": "trav = head->next",
      "say": "<code>head-&gt;next</code> is the SECOND node: the walk would skip the first. Start at <code>head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "trav starts on the first node. Still incomplete: the line needs its stop and its step.",
    "hints": [
     "trav gets head.",
     "for(trav = head;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Finish the walk",
    "instruction": "Finish the line: the stop <code>trav != NULL</code> and the step <code>trav = trav-&gt;next</code> (levels 22 and 23 take them apart). In the body print <code>node: 4</code> with <code>trav-&gt;data</code>, then close the loop.",
    "why": "Each pass of the body has trav ON one node, so <code>trav-&gt;data</code> is that node's number.",
    "file": "main.c",
    "scope": "printAll",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL; trav = trav->next){ printf(\"node: %d\\n\", trav->data);"
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Every node printed. Still incomplete: show that head stayed put.",
    "hints": [
     "for(trav = head; trav != NULL; trav = trav-&gt;next){",
     "printf(\"node: %d\\n\", trav-&gt;data); then }",
     null
    ]
   },
   {
    "id": "t4",
    "title": "head stayed put",
    "instruction": "Under Step 3, if the list is not empty, print <code>head still holds 4</code>.",
    "why": "trav did the moving, so head still points at the first node, ready for the next job.",
    "file": "main.c",
    "scope": "printAll",
    "checks": [
     {
      "kind": "has",
      "text": "if(head != NULL){ printf(\"head still holds %d\\n\", head->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "That is why trav exists. Next: the stop condition.",
    "hints": [
     "if(head != NULL){ ... }",
     "head-&gt;data",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-022",
  "n": 22,
  "title": "Lv 022 · The stop: trav != NULL",
  "name": "The stop: trav != NULL",
  "world": 3,
  "notes": "The middle part of the for is the STOP condition, checked before every pass: the loop\nruns WHILE it is true. After the last node, trav = trav->next makes trav NULL, and\ntrav != NULL turns false: the walk ends.\n\nSo trav != NULL means \"trav is on a node\". Every pass of the body can use trav->data.",
  "boss": false,
  "memcount": false,
  "write": [
   "printArrows"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 022 -- The stop: trav != NULL\n   The middle part of the for is the STOP condition, checked before every pass: the loop\n   runs WHILE it is true. After the last node, trav = trav->next makes trav NULL, and\n   trav != NULL turns false: the walk ends.\n\n   So trav != NULL means \"trav is on a node\". Every pass of the body can use trav->data.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    printArrows(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid printArrows(LinkedList head) {\n    LinkedList trav;\n\n    /*Step 1: Print every node as \"4 -> \". The start you know. The STOP must keep the loop going\n              while trav is on a node, and end it once trav has walked off the last one.*/\n\n    /*Step 2: After the loop print \"NULL\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 022 -- The stop: trav != NULL\n   The middle part of the for is the STOP condition, checked before every pass: the loop\n   runs WHILE it is true. After the last node, trav = trav->next makes trav NULL, and\n   trav != NULL turns false: the walk ends.\n\n   So trav != NULL means \"trav is on a node\". Every pass of the body can use trav->data.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    printArrows(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid printArrows(LinkedList head) {\n    LinkedList trav;\n\n    /*Step 1: Print every node as \"4 -> \". The start you know. The STOP must keep the loop going\n              while trav is on a node, and end it once trav has walked off the last one.*/\n    for(trav = head; trav != NULL; trav = trav->next){\n        printf(\"%d -> \", trav->data);\n    }\n\n    /*Step 2: After the loop print \"NULL\".*/\n    printf(\"NULL\\n\");\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid printArrows(LinkedList head);\nvoid readList(LinkedList* head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid printArrows(LinkedList head);\nvoid readList(LinkedList* head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "4 -> 8 -> 15 -> NULL"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "NULL"
   },
   {
    "name": "Test 3",
    "stdin": "1\n42\n",
    "expected": "42 -> NULL"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The start",
    "instruction": "Under Step 1, open the for with its start: <code>for(trav = head;</code>",
    "why": "The walk begins on the first node.",
    "file": "main.c",
    "scope": "printArrows",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the stop.",
    "hints": [
     "for(trav = head;",
     "Start where head points.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The stop",
    "instruction": "Add the stop to the same line: <code>trav != NULL;</code>",
    "why": "The loop runs while the stop is true. trav is NULL only after it has passed the last node.",
    "file": "main.c",
    "scope": "printArrows",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL;"
     },
     {
      "kind": "mistake",
      "text": "trav->next != NULL",
      "say": "That stops while trav is ON the last node, before printing it (15 never prints), and on an empty list it reads through NULL. Stop when trav itself is NULL: <code>trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "trav == NULL",
      "say": "The loop runs WHILE the condition is true, and on a list with nodes <code>trav == NULL</code> is false at once: nothing prints. Keep going while <code>trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "The walk stops right after the last node. Still incomplete: the step.",
    "hints": [
     "Keep going while trav is on a node.",
     "for(trav = head; trav != NULL;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Step and body",
    "instruction": "Finish the line with the step <code>trav = trav-&gt;next</code> (level 23), print <code>4 -&gt; </code> in the body, and close the loop.",
    "why": "The body runs once for each node the stop lets through.",
    "file": "main.c",
    "scope": "printArrows",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL; trav = trav->next){ printf(\"%d -> \", trav->data);"
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Still incomplete: the end of the line.",
    "hints": [
     "trav = trav-&gt;next){",
     "printf(\"%d -&gt; \", trav-&gt;data); then }",
     null
    ]
   },
   {
    "id": "t4",
    "title": "The end",
    "instruction": "Under Step 2, after the loop, print <code>NULL</code>.",
    "why": "The loop ended because trav reached NULL: the end of every list.",
    "file": "main.c",
    "scope": "printArrows",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"NULL\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "4 -&gt; 8 -&gt; 15 -&gt; NULL: the list as it is in memory. Next: the step.",
    "hints": [
     "After the closing brace.",
     "printf(\"NULL\\n\");",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-023",
  "n": 23,
  "title": "Lv 023 · The step: trav = trav->next",
  "name": "The step: trav = trav->next",
  "world": 3,
  "notes": "The last part of the for runs after every pass: the STEP. trav->next is where the node\nafter trav is, so trav = trav->next moves trav one node on.\n\nA list is not an array: its nodes are wherever malloc put them, not side by side. trav++\nwould step to the next address in memory, which is not a node. Only next knows.",
  "boss": false,
  "memcount": false,
  "write": [
   "sumList"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 023 -- The step: trav = trav->next\n   The last part of the for runs after every pass: the STEP. trav->next is where the node\n   after trav is, so trav = trav->next moves trav one node on.\n\n   A list is not an array: its nodes are wherever malloc put them, not side by side. trav++\n   would step to the next address in memory, which is not a node. Only next knows.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Sum: %d\\n\", sumList(head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint sumList(LinkedList head) {\n    LinkedList trav;\n    int sum;\n\n    sum = 0;\n    /*Step 1: Walk the list (start and stop as before). The STEP moves trav to the node after it.*/\n\n        /*Step 2: Add the node's data to sum, and close the loop.*/\n\n    return sum;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 023 -- The step: trav = trav->next\n   The last part of the for runs after every pass: the STEP. trav->next is where the node\n   after trav is, so trav = trav->next moves trav one node on.\n\n   A list is not an array: its nodes are wherever malloc put them, not side by side. trav++\n   would step to the next address in memory, which is not a node. Only next knows.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Sum: %d\\n\", sumList(head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint sumList(LinkedList head) {\n    LinkedList trav;\n    int sum;\n\n    sum = 0;\n    /*Step 1: Walk the list (start and stop as before). The STEP moves trav to the node after it.*/\n    for(trav = head; trav != NULL; trav = trav->next){\n\n        /*Step 2: Add the node's data to sum, and close the loop.*/\n        sum = sum + trav->data;\n    }\n\n    return sum;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint sumList(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint sumList(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nSum: 27"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)\nSum: 0"
   },
   {
    "name": "Test 3",
    "stdin": "4\n-1 -2 10 3\n",
    "expected": "List: -1, -2, 10, 3\nSum: 10"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start and stop",
    "instruction": "Under Step 1, write the start and the stop: <code>for(trav = head; trav != NULL;</code>",
    "why": "Both as in level 22.",
    "file": "main.c",
    "scope": "sumList",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the step.",
    "hints": [
     "for(trav = head; trav != NULL;",
     "Start at head; stop past the last node.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The step",
    "instruction": "Add the step to the same line, <code>trav = trav-&gt;next</code>, and open the body with <code>){</code>.",
    "why": "<code>trav-&gt;next</code> is the address of the node after trav. Assigning it to trav moves trav there.",
    "file": "main.c",
    "scope": "sumList",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL; trav = trav->next){"
     },
     {
      "kind": "mistake",
      "text": "trav++",
      "say": "A list is not an array: the next node is not the next address in memory. It is wherever <code>trav-&gt;next</code> says."
     },
     {
      "kind": "mistake",
      "text": "trav = head->next",
      "say": "<code>head-&gt;next</code> is always the SECOND node: trav would go there and stay, and the loop never ends."
     },
     {
      "kind": "mistake",
      "text": "; trav->next)",
      "say": "That reads <code>trav-&gt;next</code> and throws it away: trav never moves and the loop never ends. Assign it: <code>trav = trav-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "A full walk. Still incomplete: the body.",
    "hints": [
     "trav takes the address in its own next field.",
     "trav = trav-&gt;next){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Add it up",
    "instruction": "Under Step 2, add the node's data to <code>sum</code>, then close the loop.",
    "why": "One pass per node, so every number is added once.",
    "file": "main.c",
    "scope": "sumList",
    "checks": [
     {
      "kind": "has",
      "text": "sum = sum + trav->data;",
      "alts": [
       "sum += trav->data;",
       "sum = trav->data + sum;"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Start, stop, step: the whole walk is yours now.",
    "hints": [
     "sum gets sum plus trav-&gt;data.",
     "sum = sum + trav-&gt;data; then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-024",
  "n": 24,
  "title": "Lv 024 · The body: one node at a time",
  "name": "The body: one node at a time",
  "world": 3,
  "notes": "The body of the walk runs once per node, with trav ON that node. Anything you want to do\nto \"each node\" goes there: print it, test it, count it, add it.\n\nThis level: test each node and print only the ones at least min.",
  "boss": false,
  "memcount": false,
  "write": [
   "printAtLeast"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 024 -- The body: one node at a time\n   The body of the walk runs once per node, with trav ON that node. Anything you want to do\n   to \"each node\" goes there: print it, test it, count it, add it.\n\n   This level: test each node and print only the ones at least min.\n*/\n\nint main(void) {\n    LinkedList head;\n    int min;\n\n    readList(&head);\n    scanf(\"%d\", &min);\n    displayList(head);\n    printf(\"At least %d:\\n\", min);\n    printAtLeast(head, min);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid printAtLeast(LinkedList head, int min) {\n    LinkedList trav;\n\n    /*Step 1: Walk the whole list: start, stop and step are all yours now.*/\n\n        /*Step 2: Print the node's data on its own line, but only when it is at least min. Close the\n                  loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 024 -- The body: one node at a time\n   The body of the walk runs once per node, with trav ON that node. Anything you want to do\n   to \"each node\" goes there: print it, test it, count it, add it.\n\n   This level: test each node and print only the ones at least min.\n*/\n\nint main(void) {\n    LinkedList head;\n    int min;\n\n    readList(&head);\n    scanf(\"%d\", &min);\n    displayList(head);\n    printf(\"At least %d:\\n\", min);\n    printAtLeast(head, min);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid printAtLeast(LinkedList head, int min) {\n    LinkedList trav;\n\n    /*Step 1: Walk the whole list: start, stop and step are all yours now.*/\n    for(trav = head; trav != NULL; trav = trav->next){\n\n        /*Step 2: Print the node's data on its own line, but only when it is at least min. Close the\n                  loop.*/\n        if(trav->data >= min){\n            printf(\"%d\\n\", trav->data);\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid printAtLeast(LinkedList head, int min);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid printAtLeast(LinkedList head, int min);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "4\n4 8 15 16\n10\n",
    "expected": "List: 4, 8, 15, 16\nAt least 10:\n15\n16"
   },
   {
    "name": "Test 2",
    "stdin": "3\n1 2 3\n5\n",
    "expected": "List: 1, 2, 3\nAt least 5:"
   },
   {
    "name": "Test 3",
    "stdin": "2\n7 7\n7\n",
    "expected": "List: 7, 7\nAt least 7:\n7\n7"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The walk",
    "instruction": "Under Step 1, write the whole for line: start, stop, step, and <code>{</code>.",
    "why": "The same three parts every walk uses.",
    "file": "main.c",
    "scope": "printAtLeast",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL; trav = trav->next){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the body.",
    "hints": [
     "Start at head, stop at NULL, step to next.",
     "for(trav = head; trav != NULL; trav = trav-&gt;next){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Test each node",
    "instruction": "Under Step 2, print <code>trav-&gt;data</code> only when it is at least <code>min</code>, then close the loop.",
    "why": "In the body trav is on one node, so <code>trav-&gt;data</code> is that node's number, a different one each pass.",
    "file": "main.c",
    "scope": "printAtLeast",
    "checks": [
     {
      "kind": "has",
      "text": "if(trav->data >= min){ printf(\"%d\\n\", trav->data);"
     },
     {
      "kind": "mistake",
      "text": "head->data >= min",
      "say": "head stays on the first node; the node this pass is on is trav: <code>trav-&gt;data</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "A walk with work in it. Next: counting.",
    "hints": [
     "if(trav-&gt;data &gt;= min){ ... }",
     "Close the if, then the loop.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-025",
  "n": 25,
  "title": "Lv 025 · Counting the nodes",
  "name": "Counting the nodes",
  "world": 3,
  "notes": "A list does not know its own length. To find it, walk it and count: a counter that\nstarts at 0 and goes up by one in the body.\n\nA local variable starts with whatever was in that memory before. A counter that is not\nset to 0 first counts up from garbage.",
  "boss": false,
  "memcount": false,
  "write": [
   "countNodes"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 025 -- Counting the nodes\n   A list does not know its own length. To find it, walk it and count: a counter that\n   starts at 0 and goes up by one in the body.\n\n   A local variable starts with whatever was in that memory before. A counter that is not\n   set to 0 first counts up from garbage.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Count: %d\\n\", countNodes(head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint countNodes(LinkedList head) {\n    LinkedList trav;\n    int count;\n\n    /*Step 1: Set count to 0 before the loop.*/\n\n    /*Step 2: Walk the list.*/\n\n        /*Step 3: One more node: add 1 to count, and close the loop.*/\n\n    /*Step 4: Return count (SESE: the one return, at the end).*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 025 -- Counting the nodes\n   A list does not know its own length. To find it, walk it and count: a counter that\n   starts at 0 and goes up by one in the body.\n\n   A local variable starts with whatever was in that memory before. A counter that is not\n   set to 0 first counts up from garbage.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Count: %d\\n\", countNodes(head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint countNodes(LinkedList head) {\n    LinkedList trav;\n    int count;\n\n    /*Step 1: Set count to 0 before the loop.*/\n    count = 0;\n\n    /*Step 2: Walk the list.*/\n    for(trav = head; trav != NULL; trav = trav->next){\n\n        /*Step 3: One more node: add 1 to count, and close the loop.*/\n        count++;\n    }\n\n    /*Step 4: Return count (SESE: the one return, at the end).*/\n    return count;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint countNodes(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint countNodes(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nCount: 3"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)\nCount: 0"
   },
   {
    "name": "Test 3",
    "stdin": "6\n1 1 2 3 5 8\n",
    "expected": "List: 1, 1, 2, 3, 5, 8\nCount: 6"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start at 0",
    "instruction": "Under Step 1, set <code>count</code> to <code>0</code>.",
    "why": "Without it, count starts from whatever bytes were there: a different wrong answer each run.",
    "file": "main.c",
    "scope": "countNodes",
    "checks": [
     {
      "kind": "has",
      "text": "count = 0;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the walk.",
    "hints": [
     "An assignment before the loop.",
     "count = 0;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The walk",
    "instruction": "Under Step 2, write the for line.",
    "why": "One pass per node.",
    "file": "main.c",
    "scope": "countNodes",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL; trav = trav->next){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: count each pass.",
    "hints": [
     "Start, stop, step.",
     "for(trav = head; trav != NULL; trav = trav-&gt;next){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Count",
    "instruction": "Under Step 3, add 1 to <code>count</code>, then close the loop.",
    "why": "The body runs once per node, so count ends as the number of nodes.",
    "file": "main.c",
    "scope": "countNodes",
    "checks": [
     {
      "kind": "has",
      "text": "count++;",
      "alts": [
       "count = count + 1;",
       "count += 1;",
       "++count;"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: hand the count back.",
    "hints": [
     "count++;",
     "Then } to close the loop.",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Return it",
    "instruction": "Under Step 4, return <code>count</code>.",
    "why": "One return, at the very end: the exam's SESE rule.",
    "file": "main.c",
    "scope": "countNodes",
    "checks": [
     {
      "kind": "has",
      "text": "return count;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "A list's length, counted. Next: a walk that stops early.",
    "hints": [
     "return count;",
     "After the loop, at the end.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-026",
  "n": 26,
  "title": "Lv 026 · Stop early: && trav->data != data",
  "name": "Stop early: && trav->data != data",
  "world": 3,
  "notes": "A search does not need the whole list: it can stop at the first node that matches. So\nthe stop condition gets a second part: keep going while trav is on a node AND that node is\nnot the one you want.\n\nWhen the loop ends, trav is the node found, or NULL if the walk fell off the end.",
  "boss": false,
  "memcount": false,
  "write": [
   "walkTo"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 026 -- Stop early: && trav->data != data\n   A search does not need the whole list: it can stop at the first node that matches. So\n   the stop condition gets a second part: keep going while trav is on a node AND that node is\n   not the one you want.\n\n   When the loop ends, trav is the node found, or NULL if the walk fell off the end.\n*/\n\nint main(void) {\n    LinkedList head;\n    int data;\n\n    readList(&head);\n    scanf(\"%d\", &data);\n    displayList(head);\n    walkTo(head, data);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid walkTo(LinkedList head, int data) {\n    LinkedList trav;\n\n    /*Step 1: Walk from head, printing \"passing 4\" for each node, but stop AT the first node that\n              holds data: keep going while trav is not NULL and its data is not data.*/\n\n    /*Given: after the loop, trav is the node found, or NULL.*/\n    if(trav != NULL){\n        printf(\"stopped at %d\\n\", trav->data);\n    }else{\n        printf(\"%d is not in the list\\n\", data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 026 -- Stop early: && trav->data != data\n   A search does not need the whole list: it can stop at the first node that matches. So\n   the stop condition gets a second part: keep going while trav is on a node AND that node is\n   not the one you want.\n\n   When the loop ends, trav is the node found, or NULL if the walk fell off the end.\n*/\n\nint main(void) {\n    LinkedList head;\n    int data;\n\n    readList(&head);\n    scanf(\"%d\", &data);\n    displayList(head);\n    walkTo(head, data);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid walkTo(LinkedList head, int data) {\n    LinkedList trav;\n\n    /*Step 1: Walk from head, printing \"passing 4\" for each node, but stop AT the first node that\n              holds data: keep going while trav is not NULL and its data is not data.*/\n    for(trav = head; trav != NULL && trav->data != data; trav = trav->next){\n        printf(\"passing %d\\n\", trav->data);\n    }\n\n    /*Given: after the loop, trav is the node found, or NULL.*/\n    if(trav != NULL){\n        printf(\"stopped at %d\\n\", trav->data);\n    }else{\n        printf(\"%d is not in the list\\n\", data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid walkTo(LinkedList head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid walkTo(LinkedList head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n8\n",
    "expected": "List: 4, 8, 15\npassing 4\nstopped at 8"
   },
   {
    "name": "Test 2",
    "stdin": "3\n4 8 15\n99\n",
    "expected": "List: 4, 8, 15\npassing 4\npassing 8\npassing 15\n99 is not in the list"
   },
   {
    "name": "Test 3",
    "stdin": "0\n5\n",
    "expected": "List: (empty)\n5 is not in the list"
   },
   {
    "name": "Test 4",
    "stdin": "3\n4 8 15\n4\n",
    "expected": "List: 4, 8, 15\nstopped at 4"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "A stop with two parts",
    "instruction": "Under Step 1, write the start and a stop with two parts: <code>trav != NULL &amp;&amp; trav-&gt;data != data;</code>",
    "why": "Both must hold to go on. The NULL check comes first, so <code>trav-&gt;data</code> is only read when trav is on a node.",
    "file": "main.c",
    "scope": "walkTo",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL && trav->data != data;"
     },
     {
      "kind": "mistake",
      "text": "trav->data != data && trav != NULL",
      "say": "<code>&amp;&amp;</code> tests left to right, so this reads through trav before checking it: past the last node trav is <code>NULL</code>, and that read crashes. NULL check first: <code>trav != NULL &amp;&amp; ...</code>"
     },
     {
      "kind": "mistake",
      "text": "trav != NULL || trav->data != data",
      "say": "<code>||</code> keeps going while EITHER is true: past the end trav is NULL, and <code>trav-&gt;data</code> crashes. Both must hold: <code>&amp;&amp;</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The walk stops at a match or at the end. Still incomplete: the step and the body.",
    "hints": [
     "trav != NULL &amp;&amp; trav-&gt;data != data",
     "NULL check first.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Step and body",
    "instruction": "Finish the line with the step, print <code>passing 4</code> in the body, and close the loop.",
    "why": "The body only runs for nodes that are NOT the match: the match ends the loop before its pass.",
    "file": "main.c",
    "scope": "walkTo",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL && trav->data != data; trav = trav->next){ printf(\"passing %d\\n\", trav->data);"
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "A search that stops where it finds. Next: the same loop with nothing in the body.",
    "hints": [
     "trav = trav-&gt;next){",
     "printf(\"passing %d\\n\", trav-&gt;data); then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-027",
  "n": 27,
  "title": "Lv 027 · The empty body {}",
  "name": "The empty body {}",
  "world": 3,
  "notes": "In level 26 the body only printed. Take that away and the loop still works: the stop\ncondition does the searching, and the body is EMPTY. The teacher writes it {} at the end\nof the line.\n\nAfter the loop, look at trav: not NULL means found. That is member() and deleteElem's\nsearch in one line.",
  "boss": false,
  "memcount": false,
  "write": [
   "find"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 027 -- The empty body {}\n   In level 26 the body only printed. Take that away and the loop still works: the stop\n   condition does the searching, and the body is EMPTY. The teacher writes it {} at the end\n   of the line.\n\n   After the loop, look at trav: not NULL means found. That is member() and deleteElem's\n   search in one line.\n*/\n\nint main(void) {\n    LinkedList head;\n    int q, i, x;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%d\", &x);\n        find(head, x);\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid find(LinkedList head, int data) {\n    LinkedList trav;\n\n    /*Step 1: Search for data. All the work is in the stop condition, so the body is empty: {}.*/\n\n    /*Step 2: If trav is not NULL print \"found 8\", else print \"8 is not in the list\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 027 -- The empty body {}\n   In level 26 the body only printed. Take that away and the loop still works: the stop\n   condition does the searching, and the body is EMPTY. The teacher writes it {} at the end\n   of the line.\n\n   After the loop, look at trav: not NULL means found. That is member() and deleteElem's\n   search in one line.\n*/\n\nint main(void) {\n    LinkedList head;\n    int q, i, x;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%d\", &x);\n        find(head, x);\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid find(LinkedList head, int data) {\n    LinkedList trav;\n\n    /*Step 1: Search for data. All the work is in the stop condition, so the body is empty: {}.*/\n    for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}\n\n    /*Step 2: If trav is not NULL print \"found 8\", else print \"8 is not in the list\".*/\n    if(trav != NULL){\n        printf(\"found %d\\n\", trav->data);\n    }else{\n        printf(\"%d is not in the list\\n\", data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid find(LinkedList head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid find(LinkedList head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n3\n8 5 15\n",
    "expected": "List: 4, 8, 15\nfound 8\n5 is not in the list\nfound 15"
   },
   {
    "name": "Test 2",
    "stdin": "0\n1\n3\n",
    "expected": "List: (empty)\n3 is not in the list"
   },
   {
    "name": "Test 3",
    "stdin": "2\n1 2\n2\n2 1\n",
    "expected": "List: 1, 2\nfound 2\nfound 1"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The search line",
    "instruction": "Under Step 1, write the whole search: the start, the two-part stop, the step, and an empty body <code>{}</code>.",
    "why": "Nothing needs doing at the nodes that do not match; the loop only has to get past them.",
    "file": "main.c",
    "scope": "find",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}",
      "alts": [
       "for(trav = head; trav != NULL && trav->data != data; trav = trav->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav->data != data && trav != NULL",
      "say": "<code>&amp;&amp;</code> tests left to right, so this reads through trav before checking it: past the last node trav is <code>NULL</code>, and that read crashes. NULL check first: <code>trav != NULL &amp;&amp; ...</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "One line that searches. Still incomplete: say what it found.",
    "hints": [
     "Level 26's loop, with {} as the body.",
     "for(trav = head; trav != NULL &amp;&amp; trav-&gt;data != data; trav = trav-&gt;next){}",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Found or not",
    "instruction": "Under Step 2, print <code>found 8</code> if trav is not <code>NULL</code>, else <code>8 is not in the list</code>.",
    "why": "The loop left trav on the match, or NULL when there was none. Asking about trav is asking \"found?\".",
    "file": "main.c",
    "scope": "find",
    "checks": [
     {
      "kind": "has",
      "text": "if(trav != NULL){ printf(\"found %d\\n\", trav->data); }else{ printf(\"%d is not in the list\\n\", data);"
     },
     {
      "kind": "mistake",
      "text": "if(trav->data == data)",
      "say": "When the search fell off the end trav is NULL, and <code>trav-&gt;data</code> crashes. Ask about trav itself: found means <code>trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Search, then decide. Next: the same answer as 1 or 0.",
    "hints": [
     "if(trav != NULL){ ... }else{ ... }",
     "The match is trav-&gt;data.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-028",
  "n": 28,
  "title": "Lv 028 · member: trav == NULL ? 0 : 1",
  "name": "member: trav == NULL ? 0 : 1",
  "world": 3,
  "notes": "member() answers yes or no: 1 or 0. After the search loop the answer is already in\ntrav: NULL means no.\n\nc ? a : b is an if/else that gives a value: a when c is true, b when it is false. With it\nthe function needs only one return, at the end, as SESE asks.",
  "boss": false,
  "memcount": false,
  "write": [
   "member"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 028 -- member: trav == NULL ? 0 : 1\n   member() answers yes or no: 1 or 0. After the search loop the answer is already in\n   trav: NULL means no.\n\n   c ? a : b is an if/else that gives a value: a when c is true, b when it is false. With it\n   the function needs only one return, at the end, as SESE asks.\n*/\n\nint main(void) {\n    LinkedList head;\n    int q, i, x;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%d\", &x);\n        printf(\"%d: %s\\n\", x, member(head, x) ? \"yes\" : \"no\");\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint member(LinkedList head, int data) {\n    LinkedList trav;\n\n    /*Step 1: The search line from level 27.*/\n\n    /*Step 2: One return, at the end: 0 when trav fell off the end (NULL), else 1.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 028 -- member: trav == NULL ? 0 : 1\n   member() answers yes or no: 1 or 0. After the search loop the answer is already in\n   trav: NULL means no.\n\n   c ? a : b is an if/else that gives a value: a when c is true, b when it is false. With it\n   the function needs only one return, at the end, as SESE asks.\n*/\n\nint main(void) {\n    LinkedList head;\n    int q, i, x;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%d\", &x);\n        printf(\"%d: %s\\n\", x, member(head, x) ? \"yes\" : \"no\");\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint member(LinkedList head, int data) {\n    LinkedList trav;\n\n    /*Step 1: The search line from level 27.*/\n    for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}\n\n    /*Step 2: One return, at the end: 0 when trav fell off the end (NULL), else 1.*/\n    return (trav == NULL) ? 0 : 1;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint member(LinkedList head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint member(LinkedList head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n3\n8 5 15\n",
    "expected": "List: 4, 8, 15\n8: yes\n5: no\n15: yes"
   },
   {
    "name": "Test 2",
    "stdin": "0\n1\n3\n",
    "expected": "List: (empty)\n3: no"
   },
   {
    "name": "Test 3",
    "stdin": "2\n1 2\n2\n2 1\n",
    "expected": "List: 1, 2\n2: yes\n1: yes"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The search line",
    "instruction": "Under Step 1, write the search line with its empty body.",
    "why": "It leaves trav on the match or NULL.",
    "file": "main.c",
    "scope": "member",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL && trav->data != data; trav = trav->next){}",
      "alts": [
       "for(trav = head; trav != NULL && trav->data != data; trav = trav->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav->data != data && trav != NULL",
      "say": "<code>&amp;&amp;</code> tests left to right, so this reads through trav before checking it: past the last node trav is <code>NULL</code>, and that read crashes. NULL check first: <code>trav != NULL &amp;&amp; ...</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the answer.",
    "hints": [
     "Start, the two-part stop, step, {}.",
     "for(trav = head; trav != NULL &amp;&amp; trav-&gt;data != data; trav = trav-&gt;next){}",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The answer",
    "instruction": "Under Step 2, return <code>0</code> when trav is <code>NULL</code>, else <code>1</code>, with <code>?:</code>.",
    "why": "One expression, one return at the end: no <code>return 1;</code> in the middle of a loop.",
    "file": "main.c",
    "scope": "member",
    "checks": [
     {
      "kind": "has",
      "text": "return (trav == NULL) ? 0 : 1;",
      "alts": [
       "return trav == NULL ? 0 : 1;",
       "return (trav != NULL) ? 1 : 0;",
       "return trav != NULL ? 1 : 0;"
      ]
     },
     {
      "kind": "mistake",
      "text": "(trav == NULL) ? 1 : 0",
      "say": "Backwards: trav is NULL when the search found NOTHING. NULL gives 0."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "That is the exam's member(). Next: searching by a string.",
    "hints": [
     "(trav == NULL) ? 0 : 1",
     "return (trav == NULL) ? 0 : 1;",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-029",
  "n": 29,
  "title": "Lv 029 · Searching a string: strcmp != 0",
  "name": "Searching a string: strcmp != 0",
  "world": 3,
  "notes": "Searching by ID is the same loop with a different test. An ID is a char array, and != on\ntwo arrays compares where they are in memory, never their letters: it is always true.\n\nstrcmp(a, b) != 0 means \"the letters differ\". So: keep walking while trav is on a node\nAND its studID differs from the one you want.",
  "boss": false,
  "memcount": false,
  "write": [
   "findID"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 029 -- Searching a string: strcmp != 0\n   Searching by ID is the same loop with a different test. An ID is a char array, and != on\n   two arrays compares where they are in memory, never their letters: it is always true.\n\n   strcmp(a, b) != 0 means \"the letters differ\". So: keep walking while trav is on a node\n   AND its studID differs from the one you want.\n*/\n\nint main(void) {\n    StudentList head;\n    char id[9];\n    int q, i;\n\n    readStudents(&head);\n    displayStudents(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%8s\", id);\n        findID(head, id);\n    }\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid findID(StudentList head, char id[]) {\n    StudentList trav;\n\n    /*Step 1: Walk while trav is not NULL and its studID is not id (compare with strcmp). Empty\n              body.*/\n\n    /*Step 2: If found print \"S2399: Ben\", else print \"S9999: not found\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 029 -- Searching a string: strcmp != 0\n   Searching by ID is the same loop with a different test. An ID is a char array, and != on\n   two arrays compares where they are in memory, never their letters: it is always true.\n\n   strcmp(a, b) != 0 means \"the letters differ\". So: keep walking while trav is on a node\n   AND its studID differs from the one you want.\n*/\n\nint main(void) {\n    StudentList head;\n    char id[9];\n    int q, i;\n\n    readStudents(&head);\n    displayStudents(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%8s\", id);\n        findID(head, id);\n    }\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid findID(StudentList head, char id[]) {\n    StudentList trav;\n\n    /*Step 1: Walk while trav is not NULL and its studID is not id (compare with strcmp). Empty\n              body.*/\n    for(trav = head; trav != NULL && strcmp(trav->data.studID, id) != 0; trav = trav->next){}\n\n    /*Step 2: If found print \"S2399: Ben\", else print \"S9999: not found\".*/\n    if(trav != NULL){\n        printf(\"%s: %s\\n\", trav->data.studID, trav->data.name);\n    }else{\n        printf(\"%s: not found\\n\", id);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid findID(StudentList head, char id[]);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid findID(StudentList head, char id[]);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n2\nS2399\nS9999\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nS2399: Ben\nS9999: not found"
   },
   {
    "name": "Test 2",
    "stdin": "0\n1\nS1000\n",
    "expected": "Students: (empty)\nS1000: not found"
   },
   {
    "name": "Test 3",
    "stdin": "4\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\n3\nS2405\nS2401\nS2410\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla, S2405 Dan\nS2405: Dan\nS2401: Ana\nS2410: Carla"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Search by ID",
    "instruction": "Under Step 1, write the search line: stop at the node whose <code>studID</code> matches <code>id</code> (with <code>strcmp</code>), empty body.",
    "why": "<code>strcmp</code> gives 0 for the same letters, so <code>!= 0</code> keeps walking past every ID that differs.",
    "file": "main.c",
    "scope": "findID",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL && strcmp(trav->data.studID, id) != 0; trav = trav->next){}",
      "alts": [
       "for(trav = head; trav != NULL && strcmp(trav->data.studID, id) != 0; trav = trav->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav->data.studID != id",
      "say": "<code>!=</code> on two char arrays compares their ADDRESSES, which always differ: the loop would never stop early. Compare the letters: <code>strcmp(trav-&gt;data.studID, id) != 0</code>."
     },
     {
      "kind": "mistake",
      "text": "strcmp(trav->data.studID, id) != 0 && trav != NULL",
      "say": "<code>&amp;&amp;</code> tests left to right, so this reads through trav before checking it: past the last node trav is <code>NULL</code>, and that read crashes. NULL check first: <code>trav != NULL &amp;&amp; ...</code>"
     },
     {
      "kind": "mistake",
      "text": "strcmp(trav->data.studID, id) == 0;",
      "say": "That keeps walking while the IDs are the SAME: it stops at the first node that is NOT a match. Keep going while they differ: <code>!= 0</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: a string search, the exam's kind. Still incomplete: report it.",
    "hints": [
     "strcmp(trav-&gt;data.studID, id) != 0",
     "for(trav = head; trav != NULL &amp;&amp; strcmp(trav-&gt;data.studID, id) != 0; trav = trav-&gt;next){}",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Report",
    "instruction": "Under Step 2, print <code>S2399: Ben</code> if found, else <code>S9999: not found</code>.",
    "why": "As before, trav itself says found (not NULL) or not.",
    "file": "main.c",
    "scope": "findID",
    "checks": [
     {
      "kind": "has",
      "text": "if(trav != NULL){ printf(\"%s: %s\\n\", trav->data.studID, trav->data.name); }else{ printf(\"%s: not found\\n\", id);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The exam's enqueueStudent starts with exactly this search.",
    "hints": [
     "if(trav != NULL){ ... }else{ ... }",
     "trav-&gt;data.studID and trav-&gt;data.name",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-030",
  "n": 30,
  "title": "Lv 030 · Counting by a flag",
  "name": "Counting by a flag",
  "world": 3,
  "notes": "A flag is an int field that is 1 or 0: hasPaid says whether a student paid. A walk with\nan if in its body can count only the nodes whose flag says something: here, who has not\npaid.",
  "boss": false,
  "memcount": false,
  "write": [
   "countUnpaid"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 030 -- Counting by a flag\n   A flag is an int field that is 1 or 0: hasPaid says whether a student paid. A walk with\n   an if in its body can count only the nodes whose flag says something: here, who has not\n   paid.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    printf(\"Unpaid: %d\\n\", countUnpaid(head));\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint countUnpaid(StudentList head) {\n    StudentList trav;\n    int count;\n\n    count = 0;\n    /*Step 1: Walk the whole list.*/\n\n        /*Step 2: If this student has not paid (hasPaid is 0), add 1 to count. Close the loop.*/\n\n    return count;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 030 -- Counting by a flag\n   A flag is an int field that is 1 or 0: hasPaid says whether a student paid. A walk with\n   an if in its body can count only the nodes whose flag says something: here, who has not\n   paid.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    printf(\"Unpaid: %d\\n\", countUnpaid(head));\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint countUnpaid(StudentList head) {\n    StudentList trav;\n    int count;\n\n    count = 0;\n    /*Step 1: Walk the whole list.*/\n    for(trav = head; trav != NULL; trav = trav->next){\n\n        /*Step 2: If this student has not paid (hasPaid is 0), add 1 to count. Close the loop.*/\n        if(trav->data.hasPaid == 0){\n            count++;\n        }\n    }\n\n    return count;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nint countUnpaid(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nint countUnpaid(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nUnpaid: 1"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "Students: (empty)\nUnpaid: 0"
   },
   {
    "name": "Test 3",
    "stdin": "4\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla, S2405 Dan\nUnpaid: 2"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The walk",
    "instruction": "Under Step 1, write the for line.",
    "why": "Every student has to be looked at once.",
    "file": "main.c",
    "scope": "countUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL; trav = trav->next){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the test in the body.",
    "hints": [
     "Same walk, StudentList this time.",
     "for(trav = head; trav != NULL; trav = trav-&gt;next){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Count the unpaid",
    "instruction": "Under Step 2, add 1 to <code>count</code> when <code>hasPaid</code> is <code>0</code>, then close the loop.",
    "why": "The flag is a field of the record: <code>trav-&gt;data.hasPaid</code>.",
    "file": "main.c",
    "scope": "countUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "if(trav->data.hasPaid == 0){",
      "alts": [
       "if(!trav->data.hasPaid){",
       "if(trav->data.hasPaid != 1){"
      ]
     },
     {
      "kind": "has",
      "text": "count++;",
      "alts": [
       "count = count + 1;",
       "count += 1;",
       "++count;"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav->hasPaid",
      "say": "<code>hasPaid</code> is inside the record: <code>trav-&gt;data.hasPaid</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Counted by a flag. Next: find the first one instead.",
    "hints": [
     "if(trav-&gt;data.hasPaid == 0){ count++; }",
     "Close the if, then the loop.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-031",
  "n": 31,
  "title": "Lv 031 · Finding by a flag",
  "name": "Finding by a flag",
  "world": 3,
  "notes": "The search loop works with any test in its stop condition. Here: walk past every student\nwho HAS paid; the loop stops on the first who has not, or falls off the end.",
  "boss": false,
  "memcount": false,
  "write": [
   "firstUnpaid"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 031 -- Finding by a flag\n   The search loop works with any test in its stop condition. Here: walk past every student\n   who HAS paid; the loop stops on the first who has not, or falls off the end.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    firstUnpaid(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid firstUnpaid(StudentList head) {\n    StudentList trav;\n\n    /*Step 1: Walk while trav is not NULL and this student has paid (hasPaid is not 0). Empty body.*/\n\n    /*Step 2: If found print \"First unpaid: S2399 Ben\", else print \"Everyone has paid\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 031 -- Finding by a flag\n   The search loop works with any test in its stop condition. Here: walk past every student\n   who HAS paid; the loop stops on the first who has not, or falls off the end.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    firstUnpaid(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid firstUnpaid(StudentList head) {\n    StudentList trav;\n\n    /*Step 1: Walk while trav is not NULL and this student has paid (hasPaid is not 0). Empty body.*/\n    for(trav = head; trav != NULL && trav->data.hasPaid != 0; trav = trav->next){}\n\n    /*Step 2: If found print \"First unpaid: S2399 Ben\", else print \"Everyone has paid\".*/\n    if(trav != NULL){\n        printf(\"First unpaid: %s %s\\n\", trav->data.studID, trav->data.name);\n    }else{\n        printf(\"Everyone has paid\\n\");\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid firstUnpaid(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid firstUnpaid(StudentList head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nFirst unpaid: S2399 Ben"
   },
   {
    "name": "Test 2",
    "stdin": "2\nS1 Al 1\nS2 Bo 1\n",
    "expected": "Students: S1 Al, S2 Bo\nEveryone has paid"
   },
   {
    "name": "Test 3",
    "stdin": "4\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla, S2405 Dan\nFirst unpaid: S2399 Ben"
   },
   {
    "name": "Test 4",
    "stdin": "0\n",
    "expected": "Students: (empty)\nEveryone has paid"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Search by the flag",
    "instruction": "Under Step 1, write the search line: walk past every student who has paid.",
    "why": "The stop condition says what to walk PAST. The loop ends on the first node it does not hold for.",
    "file": "main.c",
    "scope": "firstUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL && trav->data.hasPaid != 0; trav = trav->next){}",
      "alts": [
       "for(trav = head; trav != NULL && trav->data.hasPaid != 0; trav = trav->next);",
       "for(trav = head; trav != NULL && trav->data.hasPaid == 1; trav = trav->next){}",
       "for(trav = head; trav != NULL && trav->data.hasPaid; trav = trav->next){}"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav->data.hasPaid != 0 && trav != NULL",
      "say": "<code>&amp;&amp;</code> tests left to right, so this reads through trav before checking it: past the last node trav is <code>NULL</code>, and that read crashes. NULL check first: <code>trav != NULL &amp;&amp; ...</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: report it.",
    "hints": [
     "trav-&gt;data.hasPaid != 0",
     "for(trav = head; trav != NULL &amp;&amp; trav-&gt;data.hasPaid != 0; trav = trav-&gt;next){}",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Report",
    "instruction": "Under Step 2, print <code>First unpaid: S2399 Ben</code> if found, else <code>Everyone has paid</code>.",
    "why": "trav is the unpaid student, or NULL if there was none.",
    "file": "main.c",
    "scope": "firstUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "if(trav != NULL){ printf(\"First unpaid: %s %s\\n\", trav->data.studID, trav->data.name); }else{ printf(\"Everyone has paid\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Any test fits the search loop. Boss next.",
    "hints": [
     "if(trav != NULL){ ... }else{ ... }",
     "trav-&gt;data.studID, trav-&gt;data.name",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-032",
  "n": 32,
  "title": "Lv 032 · BOSS: Find and show a record",
  "name": "BOSS: Find and show a record",
  "world": 3,
  "notes": "Boss of World 3: a lookup desk. For each ID asked, find the student and show the whole\nrecord, or say there is no such student.\n\nEverything from this world: the walker, a string search with an empty body, and the\nfound-or-not check.",
  "boss": true,
  "memcount": false,
  "write": [
   "showStudent"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 032 -- BOSS: Find and show a record\n   Boss of World 3: a lookup desk. For each ID asked, find the student and show the whole\n   record, or say there is no such student.\n\n   Everything from this world: the walker, a string search with an empty body, and the\n   found-or-not check.\n*/\n\nint main(void) {\n    StudentList head;\n    char id[9];\n    int q, i;\n\n    readStudents(&head);\n    displayStudents(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%8s\", id);\n        showStudent(head, id);\n    }\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showStudent(StudentList head, char id[]) {\n    /*Step 1: Declare trav.*/\n\n    /*Step 2: Search for id.*/\n\n    /*Step 3: If found, print three lines: \"ID: S2399\", \"Name: Ben\", \"Paid: no\" (yes when\n              hasPaid is 1).*/\n\n    /*Step 4: Otherwise print \"No student S9999\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 032 -- BOSS: Find and show a record\n   Boss of World 3: a lookup desk. For each ID asked, find the student and show the whole\n   record, or say there is no such student.\n\n   Everything from this world: the walker, a string search with an empty body, and the\n   found-or-not check.\n*/\n\nint main(void) {\n    StudentList head;\n    char id[9];\n    int q, i;\n\n    readStudents(&head);\n    displayStudents(head);\n    scanf(\"%d\", &q);\n    for(i = 0; i < q; i++){\n        scanf(\"%8s\", id);\n        showStudent(head, id);\n    }\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showStudent(StudentList head, char id[]) {\n    /*Step 1: Declare trav.*/\n    StudentList trav;\n\n    /*Step 2: Search for id.*/\n    for(trav = head; trav != NULL && strcmp(trav->data.studID, id) != 0; trav = trav->next){}\n\n    /*Step 3: If found, print three lines: \"ID: S2399\", \"Name: Ben\", \"Paid: no\" (yes when\n              hasPaid is 1).*/\n    if(trav != NULL){\n        printf(\"ID: %s\\n\", trav->data.studID);\n        printf(\"Name: %s\\n\", trav->data.name);\n        printf(\"Paid: %s\\n\", (trav->data.hasPaid == 1) ? \"yes\" : \"no\");\n\n    /*Step 4: Otherwise print \"No student S9999\".*/\n    }else{\n        printf(\"No student %s\\n\", id);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid showStudent(StudentList head, char id[]);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid showStudent(StudentList head, char id[]);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n3\nS2399\nS2401\nS9999\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nID: S2399\nName: Ben\nPaid: no\nID: S2401\nName: Ana\nPaid: yes\nNo student S9999"
   },
   {
    "name": "Test 2",
    "stdin": "4\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\n2\nS2410\nS2405\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla, S2405 Dan\nID: S2410\nName: Carla\nPaid: no\nID: S2405\nName: Dan\nPaid: yes"
   },
   {
    "name": "Test 3",
    "stdin": "0\n1\nS1000\n",
    "expected": "Students: (empty)\nNo student S1000"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "trav",
    "instruction": "Under Step 1, declare <code>trav</code>.",
    "why": "The walker.",
    "file": "main.c",
    "scope": "showStudent",
    "checks": [
     {
      "kind": "has",
      "text": "StudentList trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the search.",
    "hints": [
     "The list's pointer type.",
     "StudentList trav;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The search",
    "instruction": "Under Step 2, search for <code>id</code>.",
    "why": "strcmp, NULL check first, empty body.",
    "file": "main.c",
    "scope": "showStudent",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL && strcmp(trav->data.studID, id) != 0; trav = trav->next){}",
      "alts": [
       "for(trav = head; trav != NULL && strcmp(trav->data.studID, id) != 0; trav = trav->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav->data.studID != id",
      "say": "<code>!=</code> compares addresses. <code>strcmp(...) != 0</code> compares letters."
     },
     {
      "kind": "mistake",
      "text": "strcmp(trav->data.studID, id) != 0 && trav != NULL",
      "say": "<code>&amp;&amp;</code> tests left to right, so this reads through trav before checking it: past the last node trav is <code>NULL</code>, and that read crashes. NULL check first: <code>trav != NULL &amp;&amp; ...</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: show what it found.",
    "hints": [
     "for(trav = head; trav != NULL &amp;&amp; strcmp(...) != 0; trav = trav-&gt;next){}",
     "strcmp(trav-&gt;data.studID, id) != 0",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Show the record",
    "instruction": "Under Step 3, if found, print the three lines <code>ID: S2399</code>, <code>Name: Ben</code>, <code>Paid: no</code>.",
    "why": "Every field is <code>trav-&gt;data.&lt;field&gt;</code>. <code>?:</code> picks \"yes\" or \"no\" from the flag.",
    "file": "main.c",
    "scope": "showStudent",
    "checks": [
     {
      "kind": "has",
      "text": "if(trav != NULL){"
     },
     {
      "kind": "has",
      "text": "printf(\"ID: %s\\n\", trav->data.studID);"
     },
     {
      "kind": "has",
      "text": "printf(\"Name: %s\\n\", trav->data.name);"
     },
     {
      "kind": "has",
      "text": "printf(\"Paid: %s\\n\", (trav->data.hasPaid == 1) ? \"yes\" : \"no\");",
      "alts": [
       "printf(\"Paid: %s\\n\", trav->data.hasPaid == 1 ? \"yes\" : \"no\");",
       "printf(\"Paid: %s\\n\", (trav->data.hasPaid != 0) ? \"yes\" : \"no\");",
       "printf(\"Paid: %s\\n\", trav->data.hasPaid ? \"yes\" : \"no\");"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the student who is not there.",
    "hints": [
     "if(trav != NULL){ and three printf lines.",
     "(trav-&gt;data.hasPaid == 1) ? \"yes\" : \"no\"",
     null
    ]
   },
   {
    "id": "t4",
    "title": "No such student",
    "instruction": "Under Step 4, <code>else</code> print <code>No student S9999</code>.",
    "why": "Every ID asked gets an answer.",
    "file": "main.c",
    "scope": "showStudent",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"No student %s\\n\", id);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "World 3 cleared: you can walk and search any list. World 4: trav becomes a pointer to the link.",
    "hints": [
     "}else{ ... }",
     "printf(\"No student %s\\n\", id);",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-033",
  "n": 33,
  "title": "Lv 033 · LinkedList* trav: why the star",
  "name": "LinkedList* trav: why the star",
  "world": 4,
  "notes": "World 3's trav held a NODE's address. World 4's holds the address of a POINTER: of head,\nor of some node's next field. That is LinkedList*, one star more.\n\nWhy: to put a node in or take one out you must CHANGE a pointer (head, or a next). To\nchange a pointer from where you stand, you need its address. trav² carries it.",
  "boss": false,
  "memcount": false,
  "write": [
   "peek"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 033 -- LinkedList* trav: why the star\n   World 3's trav held a NODE's address. World 4's holds the address of a POINTER: of head,\n   or of some node's next field. That is LinkedList*, one star more.\n\n   Why: to put a node in or take one out you must CHANGE a pointer (head, or a next). To\n   change a pointer from where you stand, you need its address. trav² carries it.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    peek(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid peek(LinkedList head) {\n    /*Step 1: Declare trav as a LinkedList*: it holds the ADDRESS OF A POINTER, not of a node.*/\n\n    /*Step 2: head is a pointer. Store ITS address in trav.*/\n\n    /*Step 3: *trav is now head itself. If it is NULL print \"*trav is NULL: empty list\", else\n              print \"*trav leads to 4\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 033 -- LinkedList* trav: why the star\n   World 3's trav held a NODE's address. World 4's holds the address of a POINTER: of head,\n   or of some node's next field. That is LinkedList*, one star more.\n\n   Why: to put a node in or take one out you must CHANGE a pointer (head, or a next). To\n   change a pointer from where you stand, you need its address. trav² carries it.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    peek(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid peek(LinkedList head) {\n    /*Step 1: Declare trav as a LinkedList*: it holds the ADDRESS OF A POINTER, not of a node.*/\n    LinkedList* trav;\n\n    /*Step 2: head is a pointer. Store ITS address in trav.*/\n    trav = &head;\n\n    /*Step 3: *trav is now head itself. If it is NULL print \"*trav is NULL: empty list\", else\n              print \"*trav leads to 4\".*/\n    if(*trav == NULL){\n        printf(\"*trav is NULL: empty list\\n\");\n    }else{\n        printf(\"*trav leads to %d\\n\", (*trav)->data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid peek(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid peek(LinkedList head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\n*trav leads to 4"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)\n*trav is NULL: empty list"
   },
   {
    "name": "Test 3",
    "stdin": "1\n42\n",
    "expected": "List: 42\n*trav leads to 42"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "One star more",
    "instruction": "Under Step 1, declare <code>trav</code> as a <code>LinkedList*</code>.",
    "why": "A <code>LinkedList</code> holds a node's address. A <code>LinkedList*</code> holds the address of a LinkedList: of a pointer.",
    "file": "main.c",
    "scope": "peek",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList* trav;"
     },
     {
      "kind": "mistake",
      "text": "LinkedList trav;",
      "say": "<code>LinkedList trav</code> holds a NODE's address. This trav holds the address of a POINTER: <code>LinkedList* trav;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Good: trav can hold the address of a pointer. Still incomplete: which pointer?",
    "hints": [
     "LinkedList, then a star.",
     "LinkedList* trav;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The address of head",
    "instruction": "Under Step 2, store the address of <code>head</code> in <code>trav</code>.",
    "why": "<code>&amp;head</code> is where the pointer head lives. Through it, code could change head itself.",
    "file": "main.c",
    "scope": "peek",
    "checks": [
     {
      "kind": "has",
      "text": "trav = &head;"
     },
     {
      "kind": "mistake",
      "text": "trav = head;",
      "say": "Here head is a LinkedList, a node's address. trav wants the address of the POINTER head: <code>&amp;head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "trav leads to head. Still incomplete: follow it.",
    "hints": [
     "&amp; gives an address.",
     "trav = &amp;head;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Follow it",
    "instruction": "Under Step 3, print <code>*trav is NULL: empty list</code> when <code>*trav</code> is <code>NULL</code>, else <code>*trav leads to 4</code>.",
    "why": "One star takes you from trav to the pointer it holds the address of: <code>*trav</code> is head. Then the arrow reads the node.",
    "file": "main.c",
    "scope": "peek",
    "checks": [
     {
      "kind": "has",
      "text": "if(*trav == NULL){ printf(\"*trav is NULL: empty list\\n\"); }else{ printf(\"*trav leads to %d\\n\", (*trav)->data);"
     },
     {
      "kind": "mistake",
      "text": "*trav->data",
      "say": "<code>-&gt;</code> is done before <code>*</code>. Bracket the star: <code>(*trav)-&gt;data</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "<code>*trav</code> is a pointer, <code>(*trav)-&gt;data</code> is its node's data. Next: trav = head.",
    "hints": [
     "if(*trav == NULL){ ... }else{ ... }",
     "(*trav)-&gt;data",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-034",
  "n": 34,
  "title": "Lv 034 · trav = head (no &)",
  "name": "trav = head (no &)",
  "world": 4,
  "notes": "List functions that change the list take LinkedList* head: the address of main's head.\nThat is already what trav² holds, so the walk starts with trav = head, with no &.\n\n&head here would be the address of this function's own parameter: one star too many.",
  "boss": false,
  "memcount": false,
  "write": [
   "walkVia"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 034 -- trav = head (no &)\n   List functions that change the list take LinkedList* head: the address of main's head.\n   That is already what trav² holds, so the walk starts with trav = head, with no &.\n\n   &head here would be the address of this function's own parameter: one star too many.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    walkVia(&head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid walkVia(LinkedList* head) {\n    LinkedList* trav;\n\n    /*Step 1: head is ALREADY the address of main's head pointer. Start trav there.*/\n\n    /*Given: walk the list through trav (levels 35-38 take this loop apart).*/\n    while(*trav != NULL){\n        printf(\"%d \", (*trav)->data);\n        trav = &(*trav)->next;\n    }\n    printf(\"\\n\");\n\n    /*Step 2: The walk is over: trav holds the address of the LAST next field (or of main's head\n              when the list is empty), and that pointer is NULL. Check it: if *trav is NULL,\n              print \"trav ends on a NULL link\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 034 -- trav = head (no &)\n   List functions that change the list take LinkedList* head: the address of main's head.\n   That is already what trav² holds, so the walk starts with trav = head, with no &.\n\n   &head here would be the address of this function's own parameter: one star too many.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    walkVia(&head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid walkVia(LinkedList* head) {\n    LinkedList* trav;\n\n    /*Step 1: head is ALREADY the address of main's head pointer. Start trav there.*/\n    trav = head;\n\n    /*Given: walk the list through trav (levels 35-38 take this loop apart).*/\n    while(*trav != NULL){\n        printf(\"%d \", (*trav)->data);\n        trav = &(*trav)->next;\n    }\n    printf(\"\\n\");\n\n    /*Step 2: The walk is over: trav holds the address of the LAST next field (or of main's head\n              when the list is empty), and that pointer is NULL. Check it: if *trav is NULL,\n              print \"trav ends on a NULL link\".*/\n    if(*trav == NULL){\n        printf(\"trav ends on a NULL link\\n\");\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid walkVia(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid walkVia(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "4 8 15\ntrav ends on a NULL link"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "\ntrav ends on a NULL link"
   },
   {
    "name": "Test 3",
    "stdin": "1\n42\n",
    "expected": "42\ntrav ends on a NULL link"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start at head",
    "instruction": "Under Step 1, start <code>trav</code> at <code>head</code>.",
    "why": "head is a LinkedList*, the same type as trav: it already holds the address of main's pointer.",
    "file": "main.c",
    "scope": "walkVia",
    "checks": [
     {
      "kind": "has",
      "text": "trav = head;"
     },
     {
      "kind": "mistake",
      "text": "trav = &head;",
      "say": "head is already a LinkedList*. <code>&amp;head</code> is the address of this function's own parameter (a LinkedList**): one star too many."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "trav starts on main's head pointer. Still incomplete: see where the walk ends.",
    "hints": [
     "No &amp; this time.",
     "trav = head;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "A NULL link",
    "instruction": "Under Step 2, print <code>trav ends on a NULL link</code> when <code>*trav</code> is <code>NULL</code>.",
    "why": "The walk ends with trav on the link that is NULL: the end of the list. A new last node goes exactly there (level 40).",
    "file": "main.c",
    "scope": "walkVia",
    "checks": [
     {
      "kind": "has",
      "text": "if(*trav == NULL){ printf(\"trav ends on a NULL link\\n\");"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "trav stops ON the NULL link, not on a node. That is the whole idea of insertLast.",
    "hints": [
     "if(*trav == NULL){ ... }",
     "printf(\"trav ends on a NULL link\\n\");",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-035",
  "n": 35,
  "title": "Lv 035 · The stop: *trav != NULL",
  "name": "The stop: *trav != NULL",
  "world": 4,
  "notes": "trav² is never NULL: it always holds the address of some pointer. What becomes NULL is\nthe pointer it leads to, at the end of the list. So the stop is *trav != NULL.\n\nRead it as \"the link trav is on leads to a node\".",
  "boss": false,
  "memcount": false,
  "write": [
   "countVia"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 035 -- The stop: *trav != NULL\n   trav² is never NULL: it always holds the address of some pointer. What becomes NULL is\n   the pointer it leads to, at the end of the list. So the stop is *trav != NULL.\n\n   Read it as \"the link trav is on leads to a node\".\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Count: %d\\n\", countVia(&head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint countVia(LinkedList* head) {\n    LinkedList* trav;\n    int count;\n\n    count = 0;\n    /*Step 1: Count the nodes, walking with trav². Start at head; stop when the link trav is on\n              is NULL.*/\n\n    return count;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 035 -- The stop: *trav != NULL\n   trav² is never NULL: it always holds the address of some pointer. What becomes NULL is\n   the pointer it leads to, at the end of the list. So the stop is *trav != NULL.\n\n   Read it as \"the link trav is on leads to a node\".\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Count: %d\\n\", countVia(&head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint countVia(LinkedList* head) {\n    LinkedList* trav;\n    int count;\n\n    count = 0;\n    /*Step 1: Count the nodes, walking with trav². Start at head; stop when the link trav is on\n              is NULL.*/\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){\n        count++;\n    }\n\n    return count;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint countVia(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint countVia(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nCount: 3"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)\nCount: 0"
   },
   {
    "name": "Test 3",
    "stdin": "5\n1 2 3 4 5\n",
    "expected": "List: 1, 2, 3, 4, 5\nCount: 5"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The start",
    "instruction": "Under Step 1, open the for with its start: <code>for(trav = head;</code>",
    "why": "As in level 34: head is already a LinkedList*.",
    "file": "main.c",
    "scope": "countVia",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head;"
     },
     {
      "kind": "mistake",
      "text": "trav = &head",
      "say": "head is already a LinkedList*: <code>trav = head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the stop.",
    "hints": [
     "No &amp;.",
     "for(trav = head;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The stop",
    "instruction": "Add the stop: <code>*trav != NULL;</code>",
    "why": "The pointer trav leads to is NULL only at the end of the list.",
    "file": "main.c",
    "scope": "countVia",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Still incomplete: the step and the counting.",
    "hints": [
     "Ask about the pointer trav leads to.",
     "for(trav = head; *trav != NULL;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Step and count",
    "instruction": "Finish the line with the step <code>trav = &amp;(*trav)-&gt;next</code> (levels 36-38 take it apart), add 1 to <code>count</code> in the body, and close the loop.",
    "why": "One pass per node, as before; only the walker changed.",
    "file": "main.c",
    "scope": "countVia",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL; trav = &(*trav)->next){"
     },
     {
      "kind": "has",
      "text": "count++;",
      "alts": [
       "count = count + 1;",
       "count += 1;",
       "++count;"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "A trav² walk. Next: what <code>(*trav)</code> is.",
    "hints": [
     "trav = &amp;(*trav)-&gt;next){",
     "count++; then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-036",
  "n": 36,
  "title": "Lv 036 · (*trav)->data.studID",
  "name": "(*trav)->data.studID",
  "world": 4,
  "notes": "*trav is the pointer trav leads to: a node pointer. So (*trav)->data is that node's\nrecord, and (*trav)->data.studID one of its fields. The brackets matter: -> is done before *.\n\nThis is the exact shape of the exam's search: strcmp((*trav)->data.studID, id).\nThe loop is given; this level builds one line of its body, piece by piece.",
  "boss": false,
  "memcount": false,
  "write": [
   "listIDs"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 036 -- (*trav)->data.studID\n   *trav is the pointer trav leads to: a node pointer. So (*trav)->data is that node's\n   record, and (*trav)->data.studID one of its fields. The brackets matter: -> is done before *.\n\n   This is the exact shape of the exam's search: strcmp((*trav)->data.studID, id).\n   The loop is given; this level builds one line of its body, piece by piece.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    listIDs(&head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid listIDs(StudentList* head) {\n    StudentList* trav;\n\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){\n        /*Step 1: Print each student as \"S2401 Ana\" with printf(\"%s %s\\n\", ...). The node\n                  pointer is (*trav); its record is (*trav)->data.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 036 -- (*trav)->data.studID\n   *trav is the pointer trav leads to: a node pointer. So (*trav)->data is that node's\n   record, and (*trav)->data.studID one of its fields. The brackets matter: -> is done before *.\n\n   This is the exact shape of the exam's search: strcmp((*trav)->data.studID, id).\n   The loop is given; this level builds one line of its body, piece by piece.\n*/\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    listIDs(&head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid listIDs(StudentList* head) {\n    StudentList* trav;\n\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){\n        /*Step 1: Print each student as \"S2401 Ana\" with printf(\"%s %s\\n\", ...). The node\n                  pointer is (*trav); its record is (*trav)->data.*/\n        printf(\"%s %s\\n\", (*trav)->data.studID, (*trav)->data.name);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid listIDs(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid listIDs(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n",
    "expected": "S2401 Ana\nS2399 Ben\nS2410 Carla"
   },
   {
    "name": "Test 2",
    "stdin": "1\nS1000 Dino 0\n",
    "expected": "S1000 Dino"
   },
   {
    "name": "Test 3",
    "stdin": "0\n",
    "expected": ""
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The node pointer",
    "instruction": "Under Step 1, start the line: <code>printf(\"%s %s\n\", (*trav)</code> -- just the node pointer so far.",
    "why": "<code>*trav</code> is the pointer trav leads to, a StudentList. The brackets keep the star with trav.",
    "file": "main.c",
    "scope": "listIDs",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"%s %s\\n\", (*trav)"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "That is the node pointer. Still incomplete: get to its record.",
    "hints": [
     "One star, in brackets.",
     "printf(\"%s %s\\n\", (*trav)",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Its record's ID",
    "instruction": "Grow the first argument: <code>(*trav)-&gt;data.studID</code>",
    "why": "Arrow after the pointer (into the node), dot after the struct (into the record).",
    "file": "main.c",
    "scope": "listIDs",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"%s %s\\n\", (*trav)->data.studID"
     },
     {
      "kind": "mistake",
      "text": "*trav->data",
      "say": "<code>-&gt;</code> is done before <code>*</code>, so <code>*trav-&gt;data</code> means <code>*(trav-&gt;data)</code>, and trav has no data: it is the address of a pointer. Bracket the star: <code>(*trav)-&gt;data</code>."
     },
     {
      "kind": "mistake",
      "text": "trav->data",
      "say": "trav holds the address of a POINTER, not of a node. One star first: <code>(*trav)-&gt;data</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "The ID. Still incomplete: the name.",
    "hints": [
     "-&gt;data, then .studID",
     "printf(\"%s %s\\n\", (*trav)-&gt;data.studID",
     null
    ]
   },
   {
    "id": "t3",
    "title": "And the name",
    "instruction": "Finish the line: a second argument <code>(*trav)-&gt;data.name</code>, then <code>);</code>",
    "why": "Same path, another field.",
    "file": "main.c",
    "scope": "listIDs",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"%s %s\\n\", (*trav)->data.studID, (*trav)->data.name);"
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "<code>(*trav)-&gt;data.&lt;field&gt;</code>: you will write it in every exam function.",
    "hints": [
     "(*trav)-&gt;data.name",
     "printf(\"%s %s\\n\", (*trav)-&gt;data.studID, (*trav)-&gt;data.name);",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-037",
  "n": 37,
  "title": "Lv 037 · (*trav)->next",
  "name": "(*trav)->next",
  "world": 4,
  "notes": "(*trav)->next is the next field of the node *trav leads to: the pointer to the FOLLOWING\nnode. It is NULL on the last node.\n\nLevel 38 takes its address to make the step. Here, read it: which node comes after\nwhich.",
  "boss": false,
  "memcount": false,
  "write": [
   "showPairs"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 037 -- (*trav)->next\n   (*trav)->next is the next field of the node *trav leads to: the pointer to the FOLLOWING\n   node. It is NULL on the last node.\n\n   Level 38 takes its address to make the step. Here, read it: which node comes after\n   which.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    showPairs(&head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showPairs(LinkedList* head) {\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){\n        /*Step 1: If this node has a node after it, print \"4 comes before 8\", else print\n                  \"15 is the last\".*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 037 -- (*trav)->next\n   (*trav)->next is the next field of the node *trav leads to: the pointer to the FOLLOWING\n   node. It is NULL on the last node.\n\n   Level 38 takes its address to make the step. Here, read it: which node comes after\n   which.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    showPairs(&head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid showPairs(LinkedList* head) {\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){\n        /*Step 1: If this node has a node after it, print \"4 comes before 8\", else print\n                  \"15 is the last\".*/\n        if((*trav)->next != NULL){\n            printf(\"%d comes before %d\\n\", (*trav)->data, (*trav)->next->data);\n        }else{\n            printf(\"%d is the last\\n\", (*trav)->data);\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showPairs(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid showPairs(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\n4 comes before 8\n8 comes before 15\n15 is the last"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "List: 42\n42 is the last"
   },
   {
    "name": "Test 3",
    "stdin": "0\n",
    "expected": "List: (empty)"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The node pointer",
    "instruction": "Under Step 1, start the if with the node pointer: <code>if((*trav)</code>",
    "why": "<code>(*trav)</code> is the node trav's link leads to.",
    "file": "main.c",
    "scope": "showPairs",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: its next field.",
    "hints": [
     "if((*trav)",
     "One star, in brackets.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Its next",
    "instruction": "Grow it: <code>if((*trav)-&gt;next != NULL){</code>",
    "why": "<code>(*trav)-&gt;next</code> points at the node after this one, or is NULL on the last node.",
    "file": "main.c",
    "scope": "showPairs",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)->next != NULL){"
     },
     {
      "kind": "mistake",
      "text": "*trav->next",
      "say": "<code>-&gt;</code> is done before <code>*</code>. Bracket the star: <code>(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Still incomplete: what to print.",
    "hints": [
     "-&gt;next, then != NULL",
     "if((*trav)-&gt;next != NULL){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Print the pair",
    "instruction": "Print <code>4 comes before 8</code> (the second number is <code>(*trav)-&gt;next-&gt;data</code>), else <code>15 is the last</code>.",
    "why": "<code>(*trav)-&gt;next-&gt;data</code> is the data one node ahead, safe because the if checked that next is not NULL.",
    "file": "main.c",
    "scope": "showPairs",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"%d comes before %d\\n\", (*trav)->data, (*trav)->next->data); }else{ printf(\"%d is the last\\n\", (*trav)->data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "You can read the next field through trav². Next: take its address.",
    "hints": [
     "(*trav)-&gt;next-&gt;data",
     "}else{ printf(\"%d is the last\\n\", (*trav)-&gt;data); }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-038",
  "n": 38,
  "title": "Lv 038 · The step: &(*trav)->next",
  "name": "The step: &(*trav)->next",
  "world": 4,
  "notes": "trav must move to the NEXT LINK: the next field inside the node it leads to. That field\nis (*trav)->next, and its address is &(*trav)->next. The -> is done before the &, so &\ntakes the address of the whole (*trav)->next.\n\nWithout the &, you get the next NODE's address: a LinkedList, the wrong kind for trav.",
  "boss": false,
  "memcount": false,
  "write": [
   "sumVia"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 038 -- The step: &(*trav)->next\n   trav must move to the NEXT LINK: the next field inside the node it leads to. That field\n   is (*trav)->next, and its address is &(*trav)->next. The -> is done before the &, so &\n   takes the address of the whole (*trav)->next.\n\n   Without the &, you get the next NODE's address: a LinkedList, the wrong kind for trav.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Sum: %d\\n\", sumVia(&head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint sumVia(LinkedList* head) {\n    LinkedList* trav;\n    int sum;\n\n    sum = 0;\n    /*Step 1: Add up the nodes, walking with trav². Build the step a piece at a time.*/\n\n    return sum;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 038 -- The step: &(*trav)->next\n   trav must move to the NEXT LINK: the next field inside the node it leads to. That field\n   is (*trav)->next, and its address is &(*trav)->next. The -> is done before the &, so &\n   takes the address of the whole (*trav)->next.\n\n   Without the &, you get the next NODE's address: a LinkedList, the wrong kind for trav.\n*/\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Sum: %d\\n\", sumVia(&head));\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nint sumVia(LinkedList* head) {\n    LinkedList* trav;\n    int sum;\n\n    sum = 0;\n    /*Step 1: Add up the nodes, walking with trav². Build the step a piece at a time.*/\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){\n        sum = sum + (*trav)->data;\n    }\n\n    return sum;\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint sumVia(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nint sumVia(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nSum: 27"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)\nSum: 0"
   },
   {
    "name": "Test 3",
    "stdin": "4\n-1 -2 10 3\n",
    "expected": "List: -1, -2, 10, 3\nSum: 10"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start and stop",
    "instruction": "Under Step 1, write the start and the stop: <code>for(trav = head; *trav != NULL;</code>",
    "why": "As in level 35.",
    "file": "main.c",
    "scope": "sumVia",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the step.",
    "hints": [
     "for(trav = head; *trav != NULL;",
     "The stop asks about *trav.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The & of a link",
    "instruction": "Start the step: <code>trav = &amp;(*trav)</code> -- on its own that is just trav again, since &amp; undoes *.",
    "why": "trav must always hold the address of a pointer. &amp; makes an address; next you choose WHICH pointer.",
    "file": "main.c",
    "scope": "sumVia",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL; trav = &(*trav)"
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Still incomplete: point it one link on.",
    "hints": [
     "trav = &amp;(*trav)",
     "The &amp; comes first.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "The next link",
    "instruction": "Add <code>-&gt;next</code> inside the step: <code>trav = &amp;(*trav)-&gt;next){</code>. In the body add <code>(*trav)-&gt;data</code> to <code>sum</code>, and close the loop.",
    "why": "<code>&amp;(*trav)-&gt;next</code> is the address of the next field of the node trav leads to: the next link.",
    "file": "main.c",
    "scope": "sumVia",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL; trav = &(*trav)->next){"
     },
     {
      "kind": "has",
      "text": "sum = sum + (*trav)->data;",
      "alts": [
       "sum += (*trav)->data;"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "The step that every exam loop uses. Next: insertLast.",
    "hints": [
     "&amp;(*trav)-&gt;next",
     "sum = sum + (*trav)-&gt;data; then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-039",
  "n": 39,
  "title": "Lv 039 · insertLast: walk to the end",
  "name": "insertLast: walk to the end",
  "world": 4,
  "notes": "To add at the end, walk trav² until the link it is on is NULL: that NULL is the end of\nthe list, and the new node goes exactly there. The loop has nothing to do on the way, so\nits body is empty.\n\nThen *trav = temp hangs the node on that link (given here; level 40 is about it).",
  "boss": false,
  "memcount": false,
  "write": [
   "insertLast"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 039 -- insertLast: walk to the end\n   To add at the end, walk trav² until the link it is on is NULL: that NULL is the end of\n   the list, and the new node goes exactly there. The loop has nothing to do on the way, so\n   its body is empty.\n\n   Then *trav = temp hangs the node on that link (given here; level 40 is about it).\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertLast(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertLast(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: Walk trav to the NULL link at the end of the list. Empty body.*/\n\n    /*Given: make the node and hang it on that link.*/\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        temp->next = NULL;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 039 -- insertLast: walk to the end\n   To add at the end, walk trav² until the link it is on is NULL: that NULL is the end of\n   the list, and the new node goes exactly there. The loop has nothing to do on the way, so\n   its body is empty.\n\n   Then *trav = temp hangs the node on that link (given here; level 40 is about it).\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertLast(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertLast(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: Walk trav to the NULL link at the end of the list. Empty body.*/\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){}\n\n    /*Given: make the node and hang it on that link.*/\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        temp->next = NULL;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertLast(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertLast(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)"
   },
   {
    "name": "Test 3",
    "stdin": "1\n42\n",
    "expected": "List: 42"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start and stop",
    "instruction": "Under Step 1, write the start and the stop.",
    "why": "Stop when the link trav is on is NULL: the end.",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->next != NULL",
      "say": "That stops ON the last node, and on an empty list <code>(*trav)-&gt;next</code> reads through NULL. For insertLast, walk all the way to the NULL link: <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the step and the empty body.",
    "hints": [
     "for(trav = head; *trav != NULL;",
     "No &amp; before head.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Step, empty body",
    "instruction": "Finish with the step and an empty body: <code>trav = &amp;(*trav)-&gt;next){}</code>",
    "why": "Nothing to do at each node: the loop only has to get trav to the end.",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "trav ends on the NULL link and the given lines hang the node there. Next: that line.",
    "hints": [
     "trav = &amp;(*trav)-&gt;next){}",
     "The body is {}.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-040",
  "n": 40,
  "title": "Lv 040 · Linking at *trav",
  "name": "Linking at *trav",
  "world": 4,
  "notes": "After the walk, *trav is the NULL pointer at the end: the last node's next, or main's\nhead on an empty list. Assigning to it hangs the new node there: *trav = temp.\n\nThere is no node at the end to call ->next on. The link itself is what changes.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertLast"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 040 -- Linking at *trav\n   After the walk, *trav is the NULL pointer at the end: the last node's next, or main's\n   head on an empty list. Assigning to it hangs the new node there: *trav = temp.\n\n   There is no node at the end to call ->next on. The link itself is what changes.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertLast(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertLast(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){}\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 1: The new node will be the last: nothing after it.*/\n\n        /*Step 2: Hang it on the NULL link trav is on.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 040 -- Linking at *trav\n   After the walk, *trav is the NULL pointer at the end: the last node's next, or main's\n   head on an empty list. Assigning to it hangs the new node there: *trav = temp.\n\n   There is no node at the end to call ->next on. The link itself is what changes.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertLast(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertLast(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){}\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 1: The new node will be the last: nothing after it.*/\n            temp->next = NULL;\n\n        /*Step 2: Hang it on the NULL link trav is on.*/\n            *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertLast(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertLast(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)"
   },
   {
    "name": "Test 3",
    "stdin": "2\n9 1\n",
    "expected": "List: 9, 1"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Nothing after it",
    "instruction": "Under Step 1, set the new node's <code>next</code> to <code>NULL</code>.",
    "why": "It goes at the end. (<code>*trav</code> is NULL here too, so <code>temp-&gt;next = *trav;</code> is the same thing.)",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = NULL;",
      "alts": [
       "temp->next = *trav;"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: hang it on.",
    "hints": [
     "temp-&gt;next = NULL;",
     "The last node's next is NULL.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Hang it on the link",
    "instruction": "Under Step 2, make the link trav is on point at <code>temp</code>.",
    "why": "<code>*trav</code> is the NULL pointer at the end of the list. Giving it temp's address joins temp to the list.",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "*trav = temp;"
     },
     {
      "kind": "mistake",
      "text": "(*trav)->next = temp;",
      "say": "<code>*trav</code> is NULL at the end of the walk: there is no node there to have a next. The NULL link itself takes temp: <code>*trav = temp;</code>"
     },
     {
      "kind": "mistake",
      "text": "; trav = temp;",
      "say": "trav is the walker (a LinkedList*); changing it changes nothing in the list. Write through it: <code>*trav = temp;</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "insertLast is whole. Try it on an empty list (test 2): no special case needed. Level 41 says why.",
    "hints": [
     "Assign through trav.",
     "*trav = temp;",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-041",
  "n": 41,
  "title": "Lv 041 · Why it works on an empty list",
  "name": "Why it works on an empty list",
  "world": 4,
  "notes": "On an empty list, trav = head makes trav the address of main's head, and *head is NULL.\nThe loop runs zero times, and *trav = temp sets main's head to the new node.\n\nSo one function covers both cases: the first node and every node after it. That is what\ntrav² buys you, and why the exam code has no \"if the list is empty\" branch.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertLast"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 041 -- Why it works on an empty list\n   On an empty list, trav = head makes trav the address of main's head, and *head is NULL.\n   The loop runs zero times, and *trav = temp sets main's head to the new node.\n\n   So one function covers both cases: the first node and every node after it. That is what\n   trav² buys you, and why the exam code has no \"if the list is empty\" branch.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    displayList(head);\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertLast(&head, value);\n        displayList(head);\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertLast(LinkedList* head, int data) {\n    /*Step 1: Declare temp and trav.*/\n\n    /*Step 2: Walk trav to the NULL link.*/\n\n    /*Step 3: Make a node and check it.*/\n\n        /*Step 4: Fill it, hang it on the link, and close the if.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 041 -- Why it works on an empty list\n   On an empty list, trav = head makes trav the address of main's head, and *head is NULL.\n   The loop runs zero times, and *trav = temp sets main's head to the new node.\n\n   So one function covers both cases: the first node and every node after it. That is what\n   trav² buys you, and why the exam code has no \"if the list is empty\" branch.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    displayList(head);\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertLast(&head, value);\n        displayList(head);\n    }\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertLast(LinkedList* head, int data) {\n    /*Step 1: Declare temp and trav.*/\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 2: Walk trav to the NULL link.*/\n    for(trav = head; *trav != NULL; trav = &(*trav)->next){}\n\n    /*Step 3: Make a node and check it.*/\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n\n        /*Step 4: Fill it, hang it on the link, and close the if.*/\n        temp->data = data;\n        temp->next = NULL;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertLast(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertLast(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: (empty)\nList: 4\nList: 4, 8\nList: 4, 8, 15"
   },
   {
    "name": "Test 2",
    "stdin": "1\n42\n",
    "expected": "List: (empty)\nList: 42"
   },
   {
    "name": "Test 3",
    "stdin": "0\n",
    "expected": "List: (empty)"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp and trav",
    "instruction": "Under Step 1, declare <code>temp</code> (the new node) and then <code>trav</code> (the walker, a pointer to a link).",
    "why": "Two pointers, two jobs: temp holds the node, trav finds where it goes.",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp; LinkedList* trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the walk.",
    "hints": [
     "LinkedList temp; then LinkedList* trav;",
     "One star on trav only.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Walk to the end",
    "instruction": "Under Step 2, walk trav to the NULL link, empty body.",
    "why": "On an empty list this loop runs zero times, and trav stays on main's head.",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the node.",
    "hints": [
     "for(trav = head; *trav != NULL; trav = &amp;(*trav)-&gt;next){}",
     "Empty body.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "A node",
    "instruction": "Under Step 3, malloc a node into <code>temp</code> and open <code>if(temp != NULL){</code>.",
    "why": "As in World 2.",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(node));",
      "alts": [
       "temp = (LinkedList)malloc(sizeof(node));",
       "temp = (node*)malloc(sizeof(node));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: fill it and hang it on.",
    "hints": [
     "temp = malloc(sizeof(node));",
     "if(temp != NULL){",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Fill and hang",
    "instruction": "Under Step 4: store <code>data</code>, set <code>next</code> to <code>NULL</code>, hang it with <code>*trav = temp;</code>, and close the <code>if</code>.",
    "why": "On the first call <code>*trav</code> IS main's head: the first node lands in the same line as every other.",
    "file": "main.c",
    "scope": "insertLast",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data;"
     },
     {
      "kind": "has",
      "text": "temp->next = NULL;",
      "alts": [
       "temp->next = *trav;"
      ]
     },
     {
      "kind": "has",
      "text": "*trav = temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "One function, no special case. Next: inserting in the middle, in order.",
    "hints": [
     "data, next, then *trav = temp;",
     "Close the if with }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-042",
  "n": 42,
  "title": "Lv 042 · insertSorted: <=, not <",
  "name": "insertSorted: <=, not <",
  "world": 4,
  "notes": "A sorted insert walks past every node that should stay IN FRONT of the new one, and\nputs the new node on the link where it stops: before the first bigger node, or at the end.\n\nWalk past the nodes whose data is <= data, not just <: equal values then keep the order\nthey came in, first come first served. With plain numbers you cannot see the difference;\nwith records (level 43) you can.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertSorted"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 042 -- insertSorted: <=, not <\n   A sorted insert walks past every node that should stay IN FRONT of the new one, and\n   puts the new node on the link where it stops: before the first bigger node, or at the end.\n\n   Walk past the nodes whose data is <= data, not just <: equal values then keep the order\n   they came in, first come first served. With plain numbers you cannot see the difference;\n   with records (level 43) you can.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertSorted(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: Walk past every node whose data is <= data. The walk stops at the first bigger node\n              (or at the end).*/\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 2: Link it in at *trav: its next takes the rest of the list (*trav), then *trav\n                  takes temp.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 042 -- insertSorted: <=, not <\n   A sorted insert walks past every node that should stay IN FRONT of the new one, and\n   puts the new node on the link where it stops: before the first bigger node, or at the end.\n\n   Walk past the nodes whose data is <= data, not just <: equal values then keep the order\n   they came in, first come first served. With plain numbers you cannot see the difference;\n   with records (level 43) you can.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertSorted(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: Walk past every node whose data is <= data. The walk stops at the first bigger node\n              (or at the end).*/\n    for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}\n\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n        temp->data = data;\n        /*Step 2: Link it in at *trav: its next takes the rest of the list (*trav), then *trav\n                  takes temp.*/\n        temp->next = *trav;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "5\n8 3 15 4 8\n",
    "expected": "List: 3, 4, 8, 8, 15"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)"
   },
   {
    "name": "Test 3",
    "stdin": "4\n4 3 2 1\n",
    "expected": "List: 1, 2, 3, 4"
   },
   {
    "name": "Test 4",
    "stdin": "3\n1 2 3\n",
    "expected": "List: 1, 2, 3"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start and the NULL check",
    "instruction": "Under Step 1, start the line: <code>for(trav = head; *trav != NULL</code>",
    "why": "The first part of the stop: there is a node to look at.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the comparison.",
    "hints": [
     "for(trav = head; *trav != NULL",
     "No semicolon yet: the stop has a second part.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Walk past the smaller and the equal",
    "instruction": "Add the second part: <code>&amp;&amp; (*trav)-&gt;data &lt;= data;</code>",
    "why": "Every node that is smaller or equal stays in front of the new one, so the walk goes past it.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && (*trav)->data <= data;"
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data < data",
      "say": "With <code>&lt;</code>, a new 8 goes IN FRONT of the 8s already there. With <code>&lt;=</code> it goes after them: first come, first served, the order a waitlist keeps."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data <= data && *trav != NULL",
      "say": "<code>&amp;&amp;</code> goes left to right: at the end of the list <code>(*trav)-&gt;data</code> reads through NULL before the check. NULL check first."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data >= data",
      "say": "That walks past the BIGGER nodes: the list comes out largest first. Smallest first walks past <code>&lt;= data</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Still incomplete: the step.",
    "hints": [
     "&amp;&amp; (*trav)-&gt;data &lt;= data;",
     "The NULL check stays first.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Step, empty body",
    "instruction": "Finish with the step and an empty body.",
    "why": "trav ends on the link where the new node belongs.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Still incomplete: link it in.",
    "hints": [
     "trav = &amp;(*trav)-&gt;next){}",
     "Empty body.",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Link it in",
    "instruction": "Under Step 2: <code>temp-&gt;next = *trav;</code> then <code>*trav = temp;</code>",
    "why": "<code>*trav</code> is the rest of the list from here on (or NULL at the end). temp takes it, then the link takes temp: the insertFirst pair, at any link.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = *trav; *trav = temp;"
     },
     {
      "kind": "mistake",
      "text": "*trav = temp; temp->next = *trav;",
      "say": "Wrong order: after <code>*trav = temp;</code>, <code>*trav</code> IS temp, so <code>temp-&gt;next = *trav;</code> points the node at itself and the rest of the list is lost. Take the rest first: <code>temp-&gt;next = *trav;</code>, then <code>*trav = temp;</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "A sorted insert. With trav² the front, the middle and the end are the same two lines.",
    "hints": [
     "The rest first, then the link.",
     "temp-&gt;next = *trav; *trav = temp;",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-043",
  "n": 43,
  "title": "Lv 043 · Sorted by ID: strcmp(...) <= 0",
  "name": "Sorted by ID: strcmp(...) <= 0",
  "world": 4,
  "notes": "Sorting by a string is the same walk with strcmp: walk past every node whose ID comes\nbefore the new one or is the same: strcmp(theirs, new) <= 0.\n\nTest 1 has two students with the ID S2401. With <= 0, Ana (who came first) stays in front\nof Abe. With < 0 they would swap.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertSorted"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 043 -- Sorted by ID: strcmp(...) <= 0\n   Sorting by a string is the same walk with strcmp: walk past every node whose ID comes\n   before the new one or is the same: strcmp(theirs, new) <= 0.\n\n   Test 1 has two students with the ID S2401. With <= 0, Ana (who came first) stays in front\n   of Abe. With < 0 they would swap.\n*/\n\nint main(void) {\n    StudentList head;\n    Student s;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid);\n        insertSorted(&head, s);\n    }\n    displayStudents(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(StudentList* head, Student s) {\n    StudentList temp;\n    StudentList* trav;\n\n    /*Step 1: Walk past every student whose studID comes before s.studID or is the same.*/\n\n    temp = malloc(sizeof(studNode));\n    if(temp != NULL){\n        temp->data = s;\n        temp->next = *trav;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 043 -- Sorted by ID: strcmp(...) <= 0\n   Sorting by a string is the same walk with strcmp: walk past every node whose ID comes\n   before the new one or is the same: strcmp(theirs, new) <= 0.\n\n   Test 1 has two students with the ID S2401. With <= 0, Ana (who came first) stays in front\n   of Abe. With < 0 they would swap.\n*/\n\nint main(void) {\n    StudentList head;\n    Student s;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid);\n        insertSorted(&head, s);\n    }\n    displayStudents(head);\n    freeStudents(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(StudentList* head, Student s) {\n    StudentList temp;\n    StudentList* trav;\n\n    /*Step 1: Walk past every student whose studID comes before s.studID or is the same.*/\n    for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}\n\n    temp = malloc(sizeof(studNode));\n    if(temp != NULL){\n        temp->data = s;\n        temp->next = *trav;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(StudentList* head, Student s);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(StudentList* head, Student s);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "5\nS2410 Carla 1\nS2401 Ana 1\nS2399 Ben 0\nS2401 Abe 0\nS2405 Dan 1\n",
    "expected": "Students: S2399 Ben, S2401 Ana, S2401 Abe, S2405 Dan, S2410 Carla"
   },
   {
    "name": "Test 2",
    "stdin": "1\nS1000 Dino 0\n",
    "expected": "Students: S1000 Dino"
   },
   {
    "name": "Test 3",
    "stdin": "3\nS3 Cy 1\nS2 Bo 1\nS1 Al 0\n",
    "expected": "Students: S1 Al, S2 Bo, S3 Cy"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start and the NULL check",
    "instruction": "Under Step 1, start the line: <code>for(trav = head; *trav != NULL</code>",
    "why": "A node to compare first.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the comparison.",
    "hints": [
     "for(trav = head; *trav != NULL",
     "The stop has a second part.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Compare the IDs",
    "instruction": "Add <code>&amp;&amp; strcmp((*trav)-&gt;data.studID, s.studID) &lt;= 0;</code>",
    "why": "strcmp is below 0 when theirs comes first, 0 when equal. <code>&lt;= 0</code> walks past both.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0;"
     },
     {
      "kind": "mistake",
      "text": "strcmp((*trav)->data.studID, s.studID) < 0",
      "say": "With <code>&lt; 0</code>, the second S2401 goes in FRONT of the first: run test 1 and Ana and Abe swap. <code>&lt;= 0</code> keeps them in the order they came."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data.studID <= s.studID",
      "say": "<code>&lt;=</code> on two char arrays compares their addresses. Compare the letters: <code>strcmp(...) &lt;= 0</code>."
     },
     {
      "kind": "mistake",
      "text": "strcmp(s.studID, (*trav)->data.studID) <= 0",
      "say": "The arguments are swapped, which turns the order around. Theirs first, the new one second: <code>strcmp((*trav)-&gt;data.studID, s.studID)</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "Still incomplete: the step.",
    "hints": [
     "strcmp((*trav)-&gt;data.studID, s.studID) &lt;= 0",
     "Theirs first, the new one second.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Step, empty body",
    "instruction": "Finish with the step and an empty body.",
    "why": "trav ends on the link where s belongs; the given lines link it there.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "The exam sorts the waitlist exactly like this.",
    "hints": [
     "trav = &amp;(*trav)-&gt;next){}",
     "Empty body.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-044",
  "n": 44,
  "title": "Lv 044 · Sorted by an int field",
  "name": "Sorted by an int field",
  "world": 4,
  "notes": "A leaderboard keeps the highest score first. The walk goes past every entry that should\nstay in front: those with a score >= the new one. Ties keep their order of arrival.\n\nSame loop, a struct's int field, and the comparison turned around for \"highest first\".",
  "boss": false,
  "memcount": false,
  "write": [
   "insertSorted"
  ],
  "header": "leaderboard.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"leaderboard.h\"\n\n/* LEVEL NOTES -- Lv 044 -- Sorted by an int field\n   A leaderboard keeps the highest score first. The walk goes past every entry that should\n   stay in front: those with a score >= the new one. Ties keep their order of arrival.\n\n   Same loop, a struct's int field, and the comparison turned around for \"highest first\".\n*/\n\nint main(void) {\n    Board head;\n    Entry e;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%20s %d\", e.name, &e.score);\n        insertSorted(&head, e);\n    }\n    displayBoard(head);\n    freeBoard(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(Board* head, Entry e) {\n    Board temp;\n    Board* trav;\n\n    /*Step 1: Walk past every entry whose score is >= e.score. Empty body.*/\n\n    temp = malloc(sizeof(entryNode));\n    if(temp != NULL){\n        temp->data = e;\n        /*Step 2: Link it in at *trav.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayBoard(Board head) {\n    printf(\"Board: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %d%s\", head->data.name, head->data.score, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeBoard(Board* head) {\n    Board temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"leaderboard.h\"\n\n/* LEVEL NOTES -- Lv 044 -- Sorted by an int field\n   A leaderboard keeps the highest score first. The walk goes past every entry that should\n   stay in front: those with a score >= the new one. Ties keep their order of arrival.\n\n   Same loop, a struct's int field, and the comparison turned around for \"highest first\".\n*/\n\nint main(void) {\n    Board head;\n    Entry e;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%20s %d\", e.name, &e.score);\n        insertSorted(&head, e);\n    }\n    displayBoard(head);\n    freeBoard(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(Board* head, Entry e) {\n    Board temp;\n    Board* trav;\n\n    /*Step 1: Walk past every entry whose score is >= e.score. Empty body.*/\n    for(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next){}\n\n    temp = malloc(sizeof(entryNode));\n    if(temp != NULL){\n        temp->data = e;\n        /*Step 2: Link it in at *trav.*/\n        temp->next = *trav;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayBoard(Board head) {\n    printf(\"Board: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %d%s\", head->data.name, head->data.score, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeBoard(Board* head) {\n    Board temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "leaderboard",
    "ext": ".h",
    "starterCode": "#ifndef LEADERBOARD_H\n#define LEADERBOARD_H\n\ntypedef struct {\n    char name[21];\n    int score;\n} Entry;\n\ntypedef struct entryNode {\n    Entry data;\n    struct entryNode* next;\n} entryNode, *Board;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(Board* head, Entry e);\nvoid displayBoard(Board head);\nvoid freeBoard(Board* head);\n\n#endif\n",
    "code": "#ifndef LEADERBOARD_H\n#define LEADERBOARD_H\n\ntypedef struct {\n    char name[21];\n    int score;\n} Entry;\n\ntypedef struct entryNode {\n    Entry data;\n    struct entryNode* next;\n} entryNode, *Board;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(Board* head, Entry e);\nvoid displayBoard(Board head);\nvoid freeBoard(Board* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "4\nAna 90\nBen 75\nCy 90\nDee 100\n",
    "expected": "Board: Dee 100, Ana 90, Cy 90, Ben 75"
   },
   {
    "name": "Test 2",
    "stdin": "1\nSolo 5\n",
    "expected": "Board: Solo 5"
   },
   {
    "name": "Test 3",
    "stdin": "3\nA 1\nB 2\nC 3\n",
    "expected": "Board: C 3, B 2, A 1"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Highest first",
    "instruction": "Under Step 1, write the whole walk: past every entry whose <code>score</code> is <code>&gt;= e.score</code>, empty body.",
    "why": "Higher and equal scores stay in front of the new entry.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL && (*trav)->data.score >= e.score; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data.score > e.score",
      "say": "With <code>&gt;</code>, a new 90 goes in FRONT of the 90s already on the board. <code>&gt;=</code> keeps ties in the order they came."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data.score <= e.score",
      "say": "That sorts LOWEST first. A leaderboard walks past the higher and equal scores: <code>&gt;= e.score</code>."
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: link it in.",
    "hints": [
     "(*trav)-&gt;data.score &gt;= e.score",
     "for(trav = head; *trav != NULL &amp;&amp; ...; trav = &amp;(*trav)-&gt;next){}",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Link it in",
    "instruction": "Under Step 2, link the new entry in at <code>*trav</code>.",
    "why": "The same two lines as every insert: the rest first, then the link.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "temp->next = *trav; *trav = temp;"
     },
     {
      "kind": "mistake",
      "text": "*trav = temp; temp->next = *trav;",
      "say": "Wrong order: after <code>*trav = temp;</code>, <code>*trav</code> IS temp, so <code>temp-&gt;next = *trav;</code> points the node at itself and the rest of the list is lost. Take the rest first: <code>temp-&gt;next = *trav;</code>, then <code>*trav = temp;</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Any field, any direction: the walk decides where, the two lines link.",
    "hints": [
     "temp-&gt;next = *trav;",
     "*trav = temp;",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-045",
  "n": 45,
  "title": "Lv 045 · insertSorted from scratch",
  "name": "insertSorted from scratch",
  "world": 4,
  "notes": "Nothing given: the whole sorted insert. Declarations, the walk with its two-part stop,\nthe node, the two linking lines.\n\nSay what each line is for before you write it.",
  "boss": false,
  "memcount": false,
  "write": [
   "insertSorted"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 045 -- insertSorted from scratch\n   Nothing given: the whole sorted insert. Declarations, the walk with its two-part stop,\n   the node, the two linking lines.\n\n   Say what each line is for before you write it.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertSorted(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(LinkedList* head, int data) {\n    /*Step 1: Declare temp and trav.*/\n\n    /*Step 2: Walk past every node whose data is <= data.*/\n\n    /*Step 3: Make a node and check it.*/\n\n        /*Step 4: Fill it, link it in at *trav, and close the if.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 045 -- insertSorted from scratch\n   Nothing given: the whole sorted insert. Declarations, the walk with its two-part stop,\n   the node, the two linking lines.\n\n   Say what each line is for before you write it.\n*/\n\nint main(void) {\n    LinkedList head;\n    int count, i, value;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%d\", &value);\n        insertSorted(&head, value);\n    }\n    displayList(head);\n    freeList(&head);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(LinkedList* head, int data) {\n    /*Step 1: Declare temp and trav.*/\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 2: Walk past every node whose data is <= data.*/\n    for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}\n\n    /*Step 3: Make a node and check it.*/\n    temp = malloc(sizeof(node));\n    if(temp != NULL){\n\n        /*Step 4: Fill it, link it in at *trav, and close the if.*/\n        temp->data = data;\n        temp->next = *trav;\n        *trav = temp;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(LinkedList* head, int data);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "5\n8 3 15 4 8\n",
    "expected": "List: 3, 4, 8, 8, 15"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)"
   },
   {
    "name": "Test 3",
    "stdin": "6\n6 5 4 3 2 1\n",
    "expected": "List: 1, 2, 3, 4, 5, 6"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp and trav",
    "instruction": "Under Step 1, declare <code>temp</code>, then <code>trav</code>.",
    "why": "The node, and the pointer to the link it will hang on.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp; LinkedList* trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the walk.",
    "hints": [
     "LinkedList temp;",
     "LinkedList* trav;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The walk",
    "instruction": "Under Step 2, the sorted walk, empty body.",
    "why": "It stops on the link where data belongs.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL && (*trav)->data <= data; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data < data",
      "say": "<code>&lt;=</code> keeps equal values in the order they came."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the node.",
    "hints": [
     "*trav != NULL &amp;&amp; (*trav)-&gt;data &lt;= data",
     "Step: trav = &amp;(*trav)-&gt;next",
     null
    ]
   },
   {
    "id": "t3",
    "title": "A node",
    "instruction": "Under Step 3, malloc a node and open <code>if(temp != NULL){</code>.",
    "why": "No arrow on NULL.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(node));",
      "alts": [
       "temp = (LinkedList)malloc(sizeof(node));",
       "temp = (node*)malloc(sizeof(node));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: fill and link.",
    "hints": [
     "temp = malloc(sizeof(node));",
     "if(temp != NULL){",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Fill and link",
    "instruction": "Under Step 4: store <code>data</code>, then the two linking lines, then close the <code>if</code>.",
    "why": "The rest first, then the link.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = data; temp->next = *trav; *trav = temp;"
     },
     {
      "kind": "mistake",
      "text": "*trav = temp; temp->next = *trav;",
      "say": "Wrong order: after <code>*trav = temp;</code>, <code>*trav</code> IS temp, so <code>temp-&gt;next = *trav;</code> points the node at itself and the rest of the list is lost. Take the rest first: <code>temp-&gt;next = *trav;</code>, then <code>*trav = temp;</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Sorted insert from nothing. Boss next.",
    "hints": [
     "temp-&gt;data = data;",
     "temp-&gt;next = *trav; *trav = temp; }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-046",
  "n": 46,
  "title": "Lv 046 · BOSS: The sorted roster",
  "name": "BOSS: The sorted roster",
  "world": 4,
  "notes": "Boss of World 4: keep a class roster sorted by ID as students arrive, and print it. Two\nfunctions, nothing given: insertSorted with trav² and strcmp, and a printing walk.\n\nThe memory counter is on: every student you add must be freed by the end (main does it).",
  "boss": true,
  "memcount": true,
  "write": [
   "insertSorted",
   "printRoster"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 046 -- BOSS: The sorted roster\n   Boss of World 4: keep a class roster sorted by ID as students arrive, and print it. Two\n   functions, nothing given: insertSorted with trav² and strcmp, and a printing walk.\n\n   The memory counter is on: every student you add must be freed by the end (main does it).\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n    Student s;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid);\n        insertSorted(&head, s);\n    }\n    printRoster(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(StudentList* head, Student s) {\n    /*Step 1: Declare temp and trav.*/\n\n    /*Step 2: Walk past every student whose ID comes before s's or is the same.*/\n\n    /*Step 3: Make a node and check it.*/\n\n        /*Step 4: Copy the record in, link it at *trav, and close the if.*/\n}\n\nvoid printRoster(StudentList head) {\n    /*Step 1: Declare trav (a plain walker: nothing changes here).*/\n\n    /*Step 2: Print every student as \"S2401 Ana (paid)\" or \"S2399 Ben (unpaid)\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 046 -- BOSS: The sorted roster\n   Boss of World 4: keep a class roster sorted by ID as students arrive, and print it. Two\n   functions, nothing given: insertSorted with trav² and strcmp, and a printing walk.\n\n   The memory counter is on: every student you add must be freed by the end (main does it).\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n    Student s;\n    int count, i;\n\n    head = NULL;\n    scanf(\"%d\", &count);\n    for(i = 0; i < count; i++){\n        scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid);\n        insertSorted(&head, s);\n    }\n    printRoster(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid insertSorted(StudentList* head, Student s) {\n    /*Step 1: Declare temp and trav.*/\n    StudentList temp;\n    StudentList* trav;\n\n    /*Step 2: Walk past every student whose ID comes before s's or is the same.*/\n    for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}\n\n    /*Step 3: Make a node and check it.*/\n    temp = malloc(sizeof(studNode));\n    if(temp != NULL){\n\n        /*Step 4: Copy the record in, link it at *trav, and close the if.*/\n        temp->data = s;\n        temp->next = *trav;\n        *trav = temp;\n    }\n}\n\nvoid printRoster(StudentList head) {\n    /*Step 1: Declare trav (a plain walker: nothing changes here).*/\n    StudentList trav;\n\n    /*Step 2: Print every student as \"S2401 Ana (paid)\" or \"S2399 Ben (unpaid)\".*/\n    for(trav = head; trav != NULL; trav = trav->next){\n        printf(\"%s %s (%s)\\n\", trav->data.studID, trav->data.name, (trav->data.hasPaid == 1) ? \"paid\" : \"unpaid\");\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(StudentList* head, Student s);\nvoid printRoster(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid insertSorted(StudentList* head, Student s);\nvoid printRoster(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "5\nS2410 Carla 1\nS2401 Ana 1\nS2399 Ben 0\nS2401 Abe 0\nS2405 Dan 1\n",
    "expected": "S2399 Ben (unpaid)\nS2401 Ana (paid)\nS2401 Abe (unpaid)\nS2405 Dan (paid)\nS2410 Carla (paid)\nNodes in memory: 5\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "Nodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\nS3 Cy 1\nS2 Bo 1\nS1 Al 0\n",
    "expected": "S1 Al (unpaid)\nS2 Bo (paid)\nS3 Cy (paid)\nNodes in memory: 3\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp and trav",
    "instruction": "In <code>insertSorted</code>, under Step 1, declare <code>temp</code> and <code>trav</code>.",
    "why": "The node, and the pointer to its link.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "StudentList temp; StudentList* trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the walk.",
    "hints": [
     "StudentList temp;",
     "StudentList* trav;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The sorted walk",
    "instruction": "Under Step 2, walk past every ID that comes before <code>s.studID</code> or equals it.",
    "why": "<code>strcmp(...) &lt;= 0</code>, NULL check first, step to the next link.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, s.studID) <= 0; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it always holds the address of SOME pointer (head, or a next field). The question is whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a NODE pointer (a LinkedList), but trav holds the ADDRESS of a pointer (a LinkedList*). Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "strcmp((*trav)->data.studID, s.studID) < 0",
      "say": "<code>&lt; 0</code> puts a repeated ID in front of the first. <code>&lt;= 0</code> keeps arrival order."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the node.",
    "hints": [
     "strcmp((*trav)-&gt;data.studID, s.studID) &lt;= 0",
     "for(trav = head; *trav != NULL &amp;&amp; ...; trav = &amp;(*trav)-&gt;next){}",
     null
    ]
   },
   {
    "id": "t3",
    "title": "A node",
    "instruction": "Under Step 3, malloc a <code>studNode</code> and open <code>if(temp != NULL){</code>.",
    "why": "A node holds the record and next.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "temp = malloc(sizeof(studNode));",
      "alts": [
       "temp = (StudentList)malloc(sizeof(studNode));",
       "temp = (studNode*)malloc(sizeof(studNode));",
       "temp = malloc(sizeof(*temp));"
      ]
     },
     {
      "kind": "has",
      "text": "if(temp != NULL){"
     },
     {
      "kind": "mistake",
      "text": "sizeof(Student)",
      "say": "Room for the record only; a node also holds next: <code>sizeof(studNode)</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: fill and link.",
    "hints": [
     "temp = malloc(sizeof(studNode));",
     "if(temp != NULL){",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Copy and link",
    "instruction": "Under Step 4: <code>temp-&gt;data = s;</code>, the two linking lines, close the <code>if</code>.",
    "why": "The whole record in one <code>=</code>, then the rest first, then the link.",
    "file": "main.c",
    "scope": "insertSorted",
    "checks": [
     {
      "kind": "has",
      "text": "temp->data = s; temp->next = *trav; *trav = temp;"
     },
     {
      "kind": "mistake",
      "text": "*trav = temp; temp->next = *trav;",
      "say": "Wrong order: after <code>*trav = temp;</code>, <code>*trav</code> IS temp, so <code>temp-&gt;next = *trav;</code> points the node at itself and the rest of the list is lost. Take the rest first: <code>temp-&gt;next = *trav;</code>, then <code>*trav = temp;</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "insertSorted done. Still incomplete: the roster.",
    "hints": [
     "temp-&gt;data = s;",
     "temp-&gt;next = *trav; *trav = temp; }",
     null
    ]
   },
   {
    "id": "t5",
    "title": "printRoster: trav",
    "instruction": "In <code>printRoster</code>, under Step 1, declare a plain <code>trav</code>.",
    "why": "Printing changes no pointer, so World 3's walker is enough.",
    "file": "main.c",
    "scope": "printRoster",
    "checks": [
     {
      "kind": "has",
      "text": "StudentList trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the walk.",
    "hints": [
     "No star this time.",
     "StudentList trav;",
     null
    ]
   },
   {
    "id": "t6",
    "title": "printRoster: the walk",
    "instruction": "Under Step 2, print every student as <code>S2401 Ana (paid)</code> or <code>(unpaid)</code>, and close the loop.",
    "why": "<code>?:</code> picks the word from the flag.",
    "file": "main.c",
    "scope": "printRoster",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; trav != NULL; trav = trav->next){"
     },
     {
      "kind": "has",
      "text": "printf(\"%s %s (%s)\\n\", trav->data.studID, trav->data.name, (trav->data.hasPaid == 1) ? \"paid\" : \"unpaid\");",
      "alts": [
       "printf(\"%s %s (%s)\\n\", trav->data.studID, trav->data.name, trav->data.hasPaid == 1 ? \"paid\" : \"unpaid\");",
       "printf(\"%s %s (%s)\\n\", trav->data.studID, trav->data.name, trav->data.hasPaid ? \"paid\" : \"unpaid\");"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "World 4 cleared: you can put a node anywhere. World 5: taking them out.",
    "hints": [
     "for(trav = head; trav != NULL; trav = trav-&gt;next){",
     "(trav-&gt;data.hasPaid == 1) ? \"paid\" : \"unpaid\"",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-047",
  "n": 47,
  "title": "Lv 047 · deleteFirst: the guard and 3 lines",
  "name": "deleteFirst: the guard and 3 lines",
  "world": 5,
  "notes": "Back to deleteFirst (level 19), with records. Every delete in this world is the same three\nmoves: hold the node in temp, unlink it, free temp. Only WHERE the link is changes.\n\nHere the link is main's head: *head. The memory counter is on: main prints how many nodes are still in memory.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteFirst"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 047 -- deleteFirst: the guard and 3 lines\n   Back to deleteFirst (level 19), with records. Every delete in this world is the same three\n   moves: hold the node in temp, unlink it, free temp. Only WHERE the link is changes.\n\n   Here the link is main's head: *head. The memory counter is on: main prints how many nodes are still in memory.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n    int times, i;\n\n    readStudents(&head);\n    displayStudents(head);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteFirst(&head);\n        displayStudents(head);\n    }\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteFirst(StudentList* head) {\n    /*Step 1: Declare temp.*/\n\n    /*Step 2: Only delete when the list is not empty.*/\n\n        /*Step 3: Hold the first node in temp, move head past it, free temp. Close the if.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 047 -- deleteFirst: the guard and 3 lines\n   Back to deleteFirst (level 19), with records. Every delete in this world is the same three\n   moves: hold the node in temp, unlink it, free temp. Only WHERE the link is changes.\n\n   Here the link is main's head: *head. The memory counter is on: main prints how many nodes are still in memory.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n    int times, i;\n\n    readStudents(&head);\n    displayStudents(head);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteFirst(&head);\n        displayStudents(head);\n    }\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteFirst(StudentList* head) {\n    /*Step 1: Declare temp.*/\n    StudentList temp;\n\n    /*Step 2: Only delete when the list is not empty.*/\n    if(*head != NULL){\n\n        /*Step 3: Hold the first node in temp, move head past it, free temp. Close the if.*/\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid deleteFirst(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid deleteFirst(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nStudents: S2399 Ben, S2410 Carla\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n3\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nStudents: S2399 Ben, S2410 Carla\nStudents: S2410 Carla\nStudents: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "0\n1\n",
    "expected": "Students: (empty)\nStudents: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp",
    "instruction": "Under Step 1, declare <code>temp</code>.",
    "why": "Once head moves on, temp is the only thing that still knows where the old first node is.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "StudentList temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the guard.",
    "hints": [
     "StudentList temp;",
     "The list's pointer type.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The guard",
    "instruction": "Under Step 2, open <code>if(*head != NULL){</code>.",
    "why": "An empty list has no first node, and <code>temp-&gt;next</code> on NULL crashes.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "if(*head != NULL){"
     },
     {
      "kind": "mistake",
      "text": "(head != NULL",
      "say": "<code>head</code> is the address of main's pointer, never NULL here. Ask about the pointer: <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the three moves.",
    "hints": [
     "*head is the first node.",
     "if(*head != NULL){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Hold, unlink, free",
    "instruction": "Under Step 3: <code>temp = *head;</code>, then <code>*head = temp-&gt;next;</code>, then <code>free(temp);</code>, and close the <code>if</code>.",
    "why": "Hold it so it can be freed, unlink it while it still exists, free it last.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *head;"
     },
     {
      "kind": "has",
      "text": "*head = temp->next;",
      "alts": [
       "*head = (*head)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *head = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(*head);",
      "say": "By now <code>*head</code> leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in <code>temp</code>."
     },
     {
      "kind": "mistake",
      "text": "*head = (*head)->next; temp = *head;",
      "say": "Moving head first means temp then holds the SECOND node: the first is never freed (the counter shows it), and the second is. Hold it first: <code>temp = *head;</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The three moves. Every delete in this world is these, at a different link.",
    "hints": [
     "temp = *head; *head = temp-&gt;next; free(temp);",
     "Then } to close the if.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-048",
  "n": 48,
  "title": "Lv 048 · deleteLast: a different stop",
  "name": "deleteLast: a different stop",
  "world": 5,
  "notes": "To delete the last node, trav must stop ON the link that leads to it, not on the NULL\nafter it. So the stop asks about the node ahead: keep going while (*trav)->next is not\nNULL.\n\nNo *trav != NULL check is needed: the guard makes sure the list has a node, and each step\nlands on a link that leads to one. The memory counter is on: main prints how many nodes are still in memory.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteLast"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 048 -- deleteLast: a different stop\n   To delete the last node, trav must stop ON the link that leads to it, not on the NULL\n   after it. So the stop asks about the node ahead: keep going while (*trav)->next is not\n   NULL.\n\n   No *trav != NULL check is needed: the guard makes sure the list has a node, and each step\n   lands on a link that leads to one. The memory counter is on: main prints how many nodes are still in memory.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int times, i;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteLast(&head);\n        displayList(head);\n    }\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteLast(LinkedList* head) {\n    LinkedList* trav;\n\n    if(*head != NULL){\n        /*Step 1: Walk trav to the LAST node's link: keep going while the node *trav leads to has a\n                  next. Empty body.*/\n\n        /*Given: free the last node and cut the link that led to it (level 49).*/\n        free(*trav);\n        *trav = NULL;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 048 -- deleteLast: a different stop\n   To delete the last node, trav must stop ON the link that leads to it, not on the NULL\n   after it. So the stop asks about the node ahead: keep going while (*trav)->next is not\n   NULL.\n\n   No *trav != NULL check is needed: the guard makes sure the list has a node, and each step\n   lands on a link that leads to one. The memory counter is on: main prints how many nodes are still in memory.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int times, i;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteLast(&head);\n        displayList(head);\n    }\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteLast(LinkedList* head) {\n    LinkedList* trav;\n\n    if(*head != NULL){\n        /*Step 1: Walk trav to the LAST node's link: keep going while the node *trav leads to has a\n                  next. Empty body.*/\n        for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}\n\n        /*Given: free the last node and cut the link that led to it (level 49).*/\n        free(*trav);\n        *trav = NULL;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteLast(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteLast(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n1\n",
    "expected": "List: 4, 8, 15\nList: 4, 8\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n4 8 15\n3\n",
    "expected": "List: 4, 8, 15\nList: 4, 8\nList: 4\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "1\n42\n1\n",
    "expected": "List: 42\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n2\n",
    "expected": "List: (empty)\nList: (empty)\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Start and the stop",
    "instruction": "Under Step 1, write the start and the stop: <code>for(trav = head; (*trav)-&gt;next != NULL;</code>",
    "why": "The last node is the one whose next is NULL. Stopping while its next is NULL leaves trav on the link to it.",
    "file": "main.c",
    "scope": "deleteLast",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; (*trav)->next != NULL;"
     },
     {
      "kind": "mistake",
      "text": "; *trav != NULL;",
      "say": "That walks past the last node to the NULL link: there would be nothing left to free. Stop one earlier: while <code>(*trav)-&gt;next != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the step.",
    "hints": [
     "Ask about the node ahead: (*trav)-&gt;next",
     "for(trav = head; (*trav)-&gt;next != NULL;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Step, empty body",
    "instruction": "Finish with the step and an empty body.",
    "why": "trav ends on the link to the last node; the given lines free it and cut that link.",
    "file": "main.c",
    "scope": "deleteLast",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a node pointer, but trav holds the address of a POINTER. Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "deleteLast walks one link shorter than insertLast. Next: the cut itself.",
    "hints": [
     "trav = &amp;(*trav)-&gt;next){}",
     "Empty body.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-049",
  "n": 49,
  "title": "Lv 049 · Cut the last link",
  "name": "Cut the last link",
  "world": 5,
  "notes": "trav is on the link to the last node. free(*trav) gives that node back. Then the link\nstill holds its old address, so it must become NULL: *trav = NULL. That is the new end.\n\nOrder: free first is fine here, because nothing after the free reads the node.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteLast"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 049 -- Cut the last link\n   trav is on the link to the last node. free(*trav) gives that node back. Then the link\n   still holds its old address, so it must become NULL: *trav = NULL. That is the new end.\n\n   Order: free first is fine here, because nothing after the free reads the node.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int times, i;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteLast(&head);\n        displayList(head);\n    }\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteLast(LinkedList* head) {\n    LinkedList* trav;\n\n    if(*head != NULL){\n        for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}\n        /*Step 1: Free the last node: the one *trav leads to.*/\n\n        /*Step 2: Cut the link: it must not keep pointing at freed memory.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 049 -- Cut the last link\n   trav is on the link to the last node. free(*trav) gives that node back. Then the link\n   still holds its old address, so it must become NULL: *trav = NULL. That is the new end.\n\n   Order: free first is fine here, because nothing after the free reads the node.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int times, i;\n\n    readList(&head);\n    displayList(head);\n    scanf(\"%d\", &times);\n    for(i = 0; i < times; i++){\n        deleteLast(&head);\n        displayList(head);\n    }\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteLast(LinkedList* head) {\n    LinkedList* trav;\n\n    if(*head != NULL){\n        for(trav = head; (*trav)->next != NULL; trav = &(*trav)->next){}\n        /*Step 1: Free the last node: the one *trav leads to.*/\n            free(*trav);\n\n        /*Step 2: Cut the link: it must not keep pointing at freed memory.*/\n            *trav = NULL;\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteLast(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteLast(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n1\n",
    "expected": "List: 4, 8, 15\nList: 4, 8\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n4 8 15\n3\n",
    "expected": "List: 4, 8, 15\nList: 4, 8\nList: 4\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "2\n1 2\n1\n",
    "expected": "List: 1, 2\nList: 1\nNodes in memory: 1\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Free the last node",
    "instruction": "Under Step 1, free the node <code>*trav</code> leads to.",
    "why": "<code>*trav</code> is the last node's address; free takes exactly what malloc gave.",
    "file": "main.c",
    "scope": "deleteLast",
    "checks": [
     {
      "kind": "has",
      "text": "free(*trav);"
     },
     {
      "kind": "mistake",
      "text": "*trav = NULL; free(*trav);",
      "say": "Cutting the link first loses the node: <code>free(*trav)</code> then frees NULL (nothing) and the node leaks. The counter shows it. Free first, then cut."
     },
     {
      "kind": "mistake",
      "text": "free(trav);",
      "say": "trav is the address of a next FIELD (or of head), not something malloc gave. Free the node: <code>free(*trav);</code>"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The memory is back. Still incomplete: the link still points at it.",
    "hints": [
     "free(*trav);",
     "The node is *trav.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Cut the link",
    "instruction": "Under Step 2, set the link to <code>NULL</code>.",
    "why": "The link that led to the freed node is now the end of the list. On a one-node list it is main's head: the list is empty.",
    "file": "main.c",
    "scope": "deleteLast",
    "checks": [
     {
      "kind": "has",
      "text": "*trav = NULL;"
     },
     {
      "kind": "mistake",
      "text": "(*trav)->next = NULL;",
      "say": "The node is freed: nothing of it may be touched. The LINK that led to it, <code>*trav</code>, is what becomes NULL."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "deleteLast is whole: walk, free, cut.",
    "hints": [
     "*trav = NULL;",
     "The link itself.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-050",
  "n": 50,
  "title": "Lv 050 · deleteElem: the search",
  "name": "deleteElem: the search",
  "world": 5,
  "notes": "deleteElem removes the first node holding data. Step one is the search, with trav²:\nstop on the LINK that leads to the match, because that link is what the delete changes.\n\nWorld 3's search stopped on the node itself; that is too late to unlink it. trav² never\nhas that problem.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteElem"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 050 -- deleteElem: the search\n   deleteElem removes the first node holding data. Step one is the search, with trav²:\n   stop on the LINK that leads to the match, because that link is what the delete changes.\n\n   World 3's search stopped on the node itself; that is too late to unlink it. trav² never\n   has that problem.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete %d\\n\", x);\n    deleteElem(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteElem(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: Walk trav to the link that leads to the node holding data (or to the NULL at the end).*/\n\n    /*Given: if found, unlink and free it (levels 51 and 52).*/\n    if(*trav != NULL){\n        temp = *trav;\n        *trav = temp->next;\n        free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 050 -- deleteElem: the search\n   deleteElem removes the first node holding data. Step one is the search, with trav²:\n   stop on the LINK that leads to the match, because that link is what the delete changes.\n\n   World 3's search stopped on the node itself; that is too late to unlink it. trav² never\n   has that problem.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete %d\\n\", x);\n    deleteElem(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteElem(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: Walk trav to the link that leads to the node holding data (or to the NULL at the end).*/\n    for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}\n\n    /*Given: if found, unlink and free it (levels 51 and 52).*/\n    if(*trav != NULL){\n        temp = *trav;\n        *trav = temp->next;\n        free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteElem(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteElem(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "4\n4 8 15 16\n15\n",
    "expected": "List: 4, 8, 15, 16\nDelete 15\nList: 4, 8, 16\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n4 8 15\n99\n",
    "expected": "List: 4, 8, 15\nDelete 99\nList: 4, 8, 15\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n4 8 15\n4\n",
    "expected": "List: 4, 8, 15\nDelete 4\nList: 8, 15\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n1\n",
    "expected": "List: (empty)\nDelete 1\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The search stop",
    "instruction": "Under Step 1, write the start and the stop: <code>*trav != NULL &amp;&amp; (*trav)-&gt;data != data;</code>",
    "why": "Walk while the link leads to a node that is not the one; stop on the link to the match.",
    "file": "main.c",
    "scope": "deleteElem",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && (*trav)->data != data;"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data != data && *trav != NULL",
      "say": "<code>&amp;&amp;</code> goes left to right: at the end <code>(*trav)-&gt;data</code> reads through NULL first. NULL check first."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->next->data != data",
      "say": "No need to look one node ahead: trav² stops ON the link to the match, and that link is exactly what the delete changes."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the step.",
    "hints": [
     "*trav != NULL &amp;&amp; (*trav)-&gt;data != data",
     "for(trav = head; ...;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Step, empty body",
    "instruction": "Finish with the step and an empty body.",
    "why": "The search is all in the stop.",
    "file": "main.c",
    "scope": "deleteElem",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a node pointer, but trav holds the address of a POINTER. Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "same": true,
    "run": null,
    "pass": "trav is on the link to the match, or on the NULL at the end. Next: telling which.",
    "hints": [
     "trav = &amp;(*trav)-&gt;next){}",
     "Empty body.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-051",
  "n": 51,
  "title": "Lv 051 · Found? if(*trav != NULL){",
  "name": "Found? if(*trav != NULL){",
  "world": 5,
  "notes": "After the search, *trav is the matching node, or NULL when there was none. Deleting a\nNULL crashes on temp->next, so the delete goes inside if(*trav != NULL){.\n\nThe loop already did the comparing. Do not compare again.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteElem"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 051 -- Found? if(*trav != NULL){\n   After the search, *trav is the matching node, or NULL when there was none. Deleting a\n   NULL crashes on temp->next, so the delete goes inside if(*trav != NULL){.\n\n   The loop already did the comparing. Do not compare again.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete %d\\n\", x);\n    deleteElem(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteElem(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}\n    /*Step 1: Only delete if the search found something.*/\n\n        /*Given: unlink and free it (level 52).*/\n        temp = *trav;\n        *trav = temp->next;\n        free(temp);\n    /*Step 2: Close the if with an else that prints \"99 is not in the list\".*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 051 -- Found? if(*trav != NULL){\n   After the search, *trav is the matching node, or NULL when there was none. Deleting a\n   NULL crashes on temp->next, so the delete goes inside if(*trav != NULL){.\n\n   The loop already did the comparing. Do not compare again.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete %d\\n\", x);\n    deleteElem(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteElem(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}\n    /*Step 1: Only delete if the search found something.*/\n    if(*trav != NULL){\n\n        /*Given: unlink and free it (level 52).*/\n        temp = *trav;\n        *trav = temp->next;\n        free(temp);\n    /*Step 2: Close the if with an else that prints \"99 is not in the list\".*/\n    }else{\n        printf(\"%d is not in the list\\n\", data);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteElem(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteElem(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "4\n4 8 15 16\n15\n",
    "expected": "List: 4, 8, 15, 16\nDelete 15\nList: 4, 8, 16\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n4 8 15\n99\n",
    "expected": "List: 4, 8, 15\nDelete 99\n99 is not in the list\nList: 4, 8, 15\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "0\n1\n",
    "expected": "List: (empty)\nDelete 1\n1 is not in the list\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Found?",
    "instruction": "Under Step 1, open <code>if(*trav != NULL){</code>.",
    "why": "<code>*trav</code> is NULL exactly when the search fell off the end.",
    "file": "main.c",
    "scope": "deleteElem",
    "checks": [
     {
      "kind": "has",
      "text": "if(*trav != NULL){"
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "if((*trav)->data == data)",
      "say": "If the search fell off the end, <code>*trav</code> is NULL and <code>(*trav)-&gt;data</code> crashes. The loop already compared: found means <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: close it, and say when nothing was found.",
    "hints": [
     "Ask about the link trav is on.",
     "if(*trav != NULL){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Not found",
    "instruction": "Under Step 2, close the <code>if</code> with an <code>else</code> that prints <code>99 is not in the list</code>.",
    "why": "Test 2 asks for a number that is not there: without the if, the delete would run on NULL.",
    "file": "main.c",
    "scope": "deleteElem",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ printf(\"%d is not in the list\\n\", data);"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Search, check, delete. Next: the three delete lines themselves.",
    "hints": [
     "}else{ ... }",
     "printf(\"%d is not in the list\\n\", data);",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-052",
  "n": 52,
  "title": "Lv 052 · Unlink and free",
  "name": "Unlink and free",
  "world": 5,
  "notes": "The three moves at the link trav found: hold the node in temp, make the link skip it\n(*trav = temp->next), free temp. The link may be main's head or any node's next: the\nsame three lines either way.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteElem"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 052 -- Unlink and free\n   The three moves at the link trav found: hold the node in temp, make the link skip it\n   (*trav = temp->next), free temp. The link may be main's head or any node's next: the\n   same three lines either way.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete %d\\n\", x);\n    deleteElem(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteElem(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}\n    if(*trav != NULL){\n        /*Step 1: Hold the node in temp.*/\n\n        /*Step 2: Make the link skip it: *trav takes the node after it.*/\n\n        /*Step 3: Free it.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 052 -- Unlink and free\n   The three moves at the link trav found: hold the node in temp, make the link skip it\n   (*trav = temp->next), free temp. The link may be main's head or any node's next: the\n   same three lines either way.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete %d\\n\", x);\n    deleteElem(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteElem(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    for(trav = head; *trav != NULL && (*trav)->data != data; trav = &(*trav)->next){}\n    if(*trav != NULL){\n        /*Step 1: Hold the node in temp.*/\n            temp = *trav;\n\n        /*Step 2: Make the link skip it: *trav takes the node after it.*/\n            *trav = temp->next;\n\n        /*Step 3: Free it.*/\n            free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteElem(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteElem(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "4\n4 8 15 16\n15\n",
    "expected": "List: 4, 8, 15, 16\nDelete 15\nList: 4, 8, 16\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n4 8 15\n4\n",
    "expected": "List: 4, 8, 15\nDelete 4\nList: 8, 15\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n4 8 15\n99\n",
    "expected": "List: 4, 8, 15\nDelete 99\nList: 4, 8, 15\nNodes in memory: 3\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Hold it",
    "instruction": "Under Step 1, hold the node in <code>temp</code>.",
    "why": "The next line changes the link; after that only temp knows where the node is.",
    "file": "main.c",
    "scope": "deleteElem",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "mistake",
      "text": "temp = trav;",
      "say": "trav is the address of a link, not a node. The node is <code>*trav</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: unlink it.",
    "hints": [
     "temp = *trav;",
     "The node is *trav.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Unlink it",
    "instruction": "Under Step 2, make the link skip the node: <code>*trav = temp-&gt;next;</code>",
    "why": "The link now leads to the node after the deleted one: the list closes over the gap.",
    "file": "main.c",
    "scope": "deleteElem",
    "checks": [
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The node is out of the list. Still incomplete: it still takes memory.",
    "hints": [
     "*trav = temp-&gt;next;",
     "The node after it is temp-&gt;next.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Free it",
    "instruction": "Under Step 3, free <code>temp</code>.",
    "why": "Every malloc gets one free: the counter drops by one.",
    "file": "main.c",
    "scope": "deleteElem",
    "checks": [
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(*trav);",
      "say": "By now <code>*trav</code> leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in <code>temp</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "deleteElem is whole. Next: the same with a string ID.",
    "hints": [
     "free(temp);",
     "temp holds the deleted node.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-053",
  "n": 53,
  "title": "Lv 053 · deleteElem by ID",
  "name": "deleteElem by ID",
  "world": 5,
  "notes": "The whole deleteElem, on records, by studID: the trav² search with strcmp, the found\ncheck, the three moves. This is the exam's delete, start to finish.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteStudent"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 053 -- deleteElem by ID\n   The whole deleteElem, on records, by studID: the trav² search with strcmp, the found\n   check, the three moves. This is the exam's delete, start to finish.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n    char id[9];\n\n    readStudents(&head);\n    scanf(\"%8s\", id);\n    displayStudents(head);\n    printf(\"Delete %s\\n\", id);\n    deleteStudent(&head, id);\n    displayStudents(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteStudent(StudentList* head, char id[]) {\n    /*Step 1: Declare temp and trav.*/\n\n    /*Step 2: Walk trav to the link that leads to the student with this id.*/\n\n    /*Step 3: Only delete if found.*/\n\n        /*Step 4: Hold, unlink, free. Close the if.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 053 -- deleteElem by ID\n   The whole deleteElem, on records, by studID: the trav² search with strcmp, the found\n   check, the three moves. This is the exam's delete, start to finish.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n    char id[9];\n\n    readStudents(&head);\n    scanf(\"%8s\", id);\n    displayStudents(head);\n    printf(\"Delete %s\\n\", id);\n    deleteStudent(&head, id);\n    displayStudents(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteStudent(StudentList* head, char id[]) {\n    /*Step 1: Declare temp and trav.*/\n    StudentList temp;\n    StudentList* trav;\n\n    /*Step 2: Walk trav to the link that leads to the student with this id.*/\n    for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, id) != 0; trav = &(*trav)->next){}\n\n    /*Step 3: Only delete if found.*/\n    if(*trav != NULL){\n\n        /*Step 4: Hold, unlink, free. Close the if.*/\n        temp = *trav;\n        *trav = temp->next;\n        free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid deleteStudent(StudentList* head, char id[]);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid deleteStudent(StudentList* head, char id[]);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\nS2399\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nDelete S2399\nStudents: S2401 Ana, S2410 Carla\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\nS9999\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nDelete S9999\nStudents: S2401 Ana, S2399 Ben, S2410 Carla\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\nS2401\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nDelete S2401\nStudents: S2399 Ben, S2410 Carla\nNodes in memory: 2\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp and trav",
    "instruction": "Under Step 1, declare <code>temp</code>, then <code>trav</code>.",
    "why": "The node to free, and the pointer to the link to change.",
    "file": "main.c",
    "scope": "deleteStudent",
    "checks": [
     {
      "kind": "has",
      "text": "StudentList temp; StudentList* trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the search.",
    "hints": [
     "StudentList temp;",
     "StudentList* trav;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Search by ID",
    "instruction": "Under Step 2, walk past every student whose <code>studID</code> is not <code>id</code>.",
    "why": "strcmp compares letters; <code>!= 0</code> walks past the ones that differ.",
    "file": "main.c",
    "scope": "deleteStudent",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, id) != 0; trav = &(*trav)->next){}",
      "alts": [
       "for(trav = head; *trav != NULL && strcmp((*trav)->data.studID, id) != 0; trav = &(*trav)->next);"
      ]
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a node pointer, but trav holds the address of a POINTER. Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data.studID != id",
      "say": "<code>!=</code> on char arrays compares addresses. <code>strcmp((*trav)-&gt;data.studID, id) != 0</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the found check.",
    "hints": [
     "strcmp((*trav)-&gt;data.studID, id) != 0",
     "for(trav = head; *trav != NULL &amp;&amp; ...; trav = &amp;(*trav)-&gt;next){}",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Found?",
    "instruction": "Under Step 3, open <code>if(*trav != NULL){</code>.",
    "why": "Only delete what the search found.",
    "file": "main.c",
    "scope": "deleteStudent",
    "checks": [
     {
      "kind": "has",
      "text": "if(*trav != NULL){"
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the delete.",
    "hints": [
     "if(*trav != NULL){",
     "Ask about *trav.",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Hold, unlink, free",
    "instruction": "Under Step 4: hold, unlink, free, and close the <code>if</code>.",
    "why": "The three moves at the link the search found.",
    "file": "main.c",
    "scope": "deleteStudent",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(*trav);",
      "say": "By now <code>*trav</code> leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in <code>temp</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The exam's delete, whole. Next: deleting EVERY match.",
    "hints": [
     "temp = *trav; *trav = temp-&gt;next; free(temp);",
     "Then } to close the if.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-054",
  "n": 54,
  "title": "Lv 054 · deleteAll: a loop with no step",
  "name": "deleteAll: a loop with no step",
  "world": 5,
  "notes": "deleteAll removes EVERY node holding data. After a delete, *trav already leads to the\nnode that came after the deleted one: trav must NOT move, or that node is skipped. Only\nwhen the node stays does trav step past it.\n\nSo the step leaves the for line and goes into the body: for(trav = head; *trav != NULL;){",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteAll"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 054 -- deleteAll: a loop with no step\n   deleteAll removes EVERY node holding data. After a delete, *trav already leads to the\n   node that came after the deleted one: trav must NOT move, or that node is skipped. Only\n   when the node stays does trav step past it.\n\n   So the step leaves the for line and goes into the body: for(trav = head; *trav != NULL;){\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete all %d\\n\", x);\n    deleteAll(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteAll(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The loop line: a start, a stop, and NO step.*/\n\n        /*Step 2: The body (levels 55 and 56 take it apart): if the node holds data, hold it in temp,\n                  unlink it, free it; else step past it. Close the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 054 -- deleteAll: a loop with no step\n   deleteAll removes EVERY node holding data. After a delete, *trav already leads to the\n   node that came after the deleted one: trav must NOT move, or that node is skipped. Only\n   when the node stays does trav step past it.\n\n   So the step leaves the for line and goes into the body: for(trav = head; *trav != NULL;){\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete all %d\\n\", x);\n    deleteAll(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteAll(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The loop line: a start, a stop, and NO step.*/\n    for(trav = head; *trav != NULL;){\n\n        /*Step 2: The body (levels 55 and 56 take it apart): if the node holds data, hold it in temp,\n                  unlink it, free it; else step past it. Close the loop.*/\n        if((*trav)->data == data){\n            temp = *trav;\n            *trav = temp->next;\n            free(temp);\n        }else{\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "6\n7 3 7 7 4 7\n7\n",
    "expected": "List: 7, 3, 7, 7, 4, 7\nDelete all 7\nList: 3, 4\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n1 2 3\n9\n",
    "expected": "List: 1, 2, 3\nDelete all 9\nList: 1, 2, 3\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n5 5 5\n5\n",
    "expected": "List: 5, 5, 5\nDelete all 5\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n1\n",
    "expected": "List: (empty)\nDelete all 1\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "A loop with no step",
    "instruction": "Under Step 1, write <code>for(trav = head; *trav != NULL;){</code> -- the step part stays empty.",
    "why": "Whether trav moves depends on what happens to the node, so the body decides, not the header.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the body.",
    "hints": [
     "Two semicolons, nothing after the second.",
     "for(trav = head; *trav != NULL;){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Delete or step",
    "instruction": "Under Step 2: <code>if((*trav)-&gt;data == data){</code> hold, unlink, free; <code>}else{</code> <code>trav = &amp;(*trav)-&gt;next;</code> <code>}</code>, then close the loop.",
    "why": "Each pass does exactly one of the two: take the node out, or walk past it.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)->data == data){"
     },
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Test 1 has 7s in a row: they all go. The next two levels take the body apart.",
    "hints": [
     "if((*trav)-&gt;data == data){ ... }else{ trav = &amp;(*trav)-&gt;next; }",
     "Then } to close the loop.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-055",
  "n": 55,
  "title": "Lv 055 · deleteAll: the delete branch",
  "name": "deleteAll: the delete branch",
  "world": 5,
  "notes": "The body's first half: when the node trav's link leads to holds data, the same three\nmoves as deleteElem. Afterwards *trav leads to the next node, which still has to be\nlooked at: the loop goes round again without stepping.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteAll"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 055 -- deleteAll: the delete branch\n   The body's first half: when the node trav's link leads to holds data, the same three\n   moves as deleteElem. Afterwards *trav leads to the next node, which still has to be\n   looked at: the loop goes round again without stepping.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete all %d\\n\", x);\n    deleteAll(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteAll(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The loop line, no step.*/\n\n        /*Step 2: Does the node hold data?*/\n\n            /*Step 3: Hold, unlink, free.*/\n\n        /*Step 4: Else step past it (given in the instruction), and close the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 055 -- deleteAll: the delete branch\n   The body's first half: when the node trav's link leads to holds data, the same three\n   moves as deleteElem. Afterwards *trav leads to the next node, which still has to be\n   looked at: the loop goes round again without stepping.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete all %d\\n\", x);\n    deleteAll(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteAll(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The loop line, no step.*/\n    for(trav = head; *trav != NULL;){\n\n        /*Step 2: Does the node hold data?*/\n        if((*trav)->data == data){\n\n            /*Step 3: Hold, unlink, free.*/\n            temp = *trav;\n            *trav = temp->next;\n            free(temp);\n\n        /*Step 4: Else step past it (given in the instruction), and close the loop.*/\n        }else{\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "6\n7 3 7 7 4 7\n7\n",
    "expected": "List: 7, 3, 7, 7, 4, 7\nDelete all 7\nList: 3, 4\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n1 2 3\n9\n",
    "expected": "List: 1, 2, 3\nDelete all 9\nList: 1, 2, 3\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n5 5 5\n5\n",
    "expected": "List: 5, 5, 5\nDelete all 5\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n1\n",
    "expected": "List: (empty)\nDelete all 1\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The loop",
    "instruction": "Under Step 1, write the loop line with no step.",
    "why": "The body decides when trav moves.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the test.",
    "hints": [
     "for(trav = head; *trav != NULL;){",
     "Nothing after the second semicolon.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "A match?",
    "instruction": "Under Step 2, open <code>if((*trav)-&gt;data == data){</code>.",
    "why": "The stop made sure <code>*trav</code> is a node, so reading its data is safe.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)->data == data){"
     },
     {
      "kind": "mistake",
      "text": "*trav->data",
      "say": "<code>-&gt;</code> is done before <code>*</code>. Bracket the star: <code>(*trav)-&gt;data</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the delete.",
    "hints": [
     "(*trav)-&gt;data == data",
     "if((*trav)-&gt;data == data){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Delete it",
    "instruction": "Under Step 3: hold it in <code>temp</code>, unlink it, free it.",
    "why": "Unlinked, <code>*trav</code> now leads to the node after it, which the next pass will test.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(*trav);",
      "say": "By now <code>*trav</code> leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in <code>temp</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the node that stays.",
    "hints": [
     "temp = *trav; *trav = temp-&gt;next; free(temp);",
     "The same three lines as deleteElem.",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Else step",
    "instruction": "Under Step 4: <code>}else{</code> <code>trav = &amp;(*trav)-&gt;next;</code> <code>}</code>, then close the loop with <code>}</code>.",
    "why": "Only a node that stays is stepped past (level 56 is about why).",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "deleteAll works on 7s in a row. Next: why the step lives in the else.",
    "hints": [
     "}else{ trav = &amp;(*trav)-&gt;next; }",
     "Then } for the loop.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-056",
  "n": 56,
  "title": "Lv 056 · Why trav stays after a delete",
  "name": "Why trav stays after a delete",
  "world": 5,
  "notes": "Picture 7 -> 7 -> 4, deleting 7s. trav is on head. Delete the first 7: head now leads to\nthe second 7. If trav stepped now, it would move to the second 7's next, and the second 7\nwould never be tested: it survives.\n\nSo: after a delete, stay. Step only past a node you keep. That is the else.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteAll"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 056 -- Why trav stays after a delete\n   Picture 7 -> 7 -> 4, deleting 7s. trav is on head. Delete the first 7: head now leads to\n   the second 7. If trav stepped now, it would move to the second 7's next, and the second 7\n   would never be tested: it survives.\n\n   So: after a delete, stay. Step only past a node you keep. That is the else.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete all %d\\n\", x);\n    deleteAll(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteAll(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The loop line, the test, and the delete.*/\n\n    /*Step 2: The delete branch ends here. Do NOT step after it: open the else.*/\n\n        /*Step 3: In the else, step past the node that stays. Close the else and the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 056 -- Why trav stays after a delete\n   Picture 7 -> 7 -> 4, deleting 7s. trav is on head. Delete the first 7: head now leads to\n   the second 7. If trav stepped now, it would move to the second 7's next, and the second 7\n   would never be tested: it survives.\n\n   So: after a delete, stay. Step only past a node you keep. That is the else.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete all %d\\n\", x);\n    deleteAll(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteAll(LinkedList* head, int data) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The loop line, the test, and the delete.*/\n    for(trav = head; *trav != NULL;){\n        if((*trav)->data == data){\n            temp = *trav;\n            *trav = temp->next;\n            free(temp);\n\n    /*Step 2: The delete branch ends here. Do NOT step after it: open the else.*/\n        }else{\n\n        /*Step 3: In the else, step past the node that stays. Close the else and the loop.*/\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "6\n7 3 7 7 4 7\n7\n",
    "expected": "List: 7, 3, 7, 7, 4, 7\nDelete all 7\nList: 3, 4\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n1 2 3\n9\n",
    "expected": "List: 1, 2, 3\nDelete all 9\nList: 1, 2, 3\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n5 5 5\n5\n",
    "expected": "List: 5, 5, 5\nDelete all 5\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n1\n",
    "expected": "List: (empty)\nDelete all 1\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Loop, test, delete",
    "instruction": "Under Step 1: the loop line with no step, <code>if((*trav)-&gt;data == data){</code>, and the three delete lines.",
    "why": "All from levels 54 and 55.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "has",
      "text": "if((*trav)->data == data){"
     },
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: what happens after the delete.",
    "hints": [
     "for(trav = head; *trav != NULL;){",
     "if(...){ temp = *trav; *trav = temp-&gt;next; free(temp);",
     null
    ]
   },
   {
    "id": "t2",
    "title": "No step after a delete",
    "instruction": "Under Step 2, end the delete branch and open the <code>else</code>: <code>}else{</code>",
    "why": "After a delete, <code>*trav</code> already leads to the next node to test. Stepping would skip it.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "}else{"
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Right: the delete branch ends without moving trav. Still incomplete: the else.",
    "hints": [
     "}else{",
     "No step in the delete branch.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Step past a node that stays",
    "instruction": "Under Step 3: <code>trav = &amp;(*trav)-&gt;next;</code>, then close the else and the loop.",
    "why": "A node that stays is done with; move to its next link.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "trav = &(*trav)->next;"
     },
     {
      "kind": "mistake",
      "text": "trav = (*trav)->next",
      "say": "<code>(*trav)-&gt;next</code> is a node pointer, but trav holds the address of a POINTER. Take the address of that next field: <code>&amp;(*trav)-&gt;next</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "The rule of deleteAll: delete and stay, or keep and step. Never both.",
    "hints": [
     "trav = &amp;(*trav)-&gt;next;",
     "} } to close the else and the loop.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-057",
  "n": 57,
  "title": "Lv 057 · deleteAll by a flag",
  "name": "deleteAll by a flag",
  "world": 5,
  "notes": "The exam's purgeUnpaid is deleteAll with a flag: remove every student who has not paid.\nSame loop with no step, same delete-or-step body, a different test.",
  "boss": false,
  "memcount": true,
  "write": [
   "removeUnpaid"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 057 -- deleteAll by a flag\n   The exam's purgeUnpaid is deleteAll with a flag: remove every student who has not paid.\n   Same loop with no step, same delete-or-step body, a different test.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    removeUnpaid(&head);\n    displayStudents(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid removeUnpaid(StudentList* head) {\n    /*Step 1: Declare temp and trav.*/\n\n    /*Step 2: The loop line, no step.*/\n\n        /*Step 3: If this student has not paid: hold, unlink, free.*/\n\n        /*Step 4: Else step past. Close the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 057 -- deleteAll by a flag\n   The exam's purgeUnpaid is deleteAll with a flag: remove every student who has not paid.\n   Same loop with no step, same delete-or-step body, a different test.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    removeUnpaid(&head);\n    displayStudents(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid removeUnpaid(StudentList* head) {\n    /*Step 1: Declare temp and trav.*/\n    StudentList temp;\n    StudentList* trav;\n\n    /*Step 2: The loop line, no step.*/\n    for(trav = head; *trav != NULL;){\n\n        /*Step 3: If this student has not paid: hold, unlink, free.*/\n        if((*trav)->data.hasPaid == 0){\n            temp = *trav;\n            *trav = temp->next;\n            free(temp);\n\n        /*Step 4: Else step past. Close the loop.*/\n        }else{\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid removeUnpaid(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid removeUnpaid(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nStudents: S2401 Ana, S2410 Carla\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "5\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\nS2412 Eve 0\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla, S2405 Dan, S2412 Eve\nStudents: S2401 Ana, S2405 Dan\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "2\nS1 Al 0\nS2 Bo 0\n",
    "expected": "Students: S1 Al, S2 Bo\nStudents: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n",
    "expected": "Students: (empty)\nStudents: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp and trav",
    "instruction": "Under Step 1, declare <code>temp</code>, then <code>trav</code>.",
    "why": "As in every delete.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "StudentList temp; StudentList* trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the loop.",
    "hints": [
     "StudentList temp;",
     "StudentList* trav;",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The loop",
    "instruction": "Under Step 2, the loop line with no step.",
    "why": "The body decides when trav moves.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the body.",
    "hints": [
     "for(trav = head; *trav != NULL;){",
     "No step.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Remove the unpaid",
    "instruction": "Under Step 3: <code>if((*trav)-&gt;data.hasPaid == 0){</code>, then hold, unlink, free.",
    "why": "The flag is in the record: <code>(*trav)-&gt;data.hasPaid</code>.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)->data.hasPaid == 0){",
      "alts": [
       "if(!(*trav)->data.hasPaid){",
       "if((*trav)->data.hasPaid != 1){"
      ]
     },
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->hasPaid",
      "say": "hasPaid is inside the record: <code>(*trav)-&gt;data.hasPaid</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the students who stay.",
    "hints": [
     "if((*trav)-&gt;data.hasPaid == 0){",
     "temp = *trav; *trav = temp-&gt;next; free(temp);",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Else step",
    "instruction": "Under Step 4, <code>}else{</code> step past, <code>}</code>, and close the loop.",
    "why": "Step only past a student who stays.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "purgeUnpaid's loop, done. Next: saying who was removed.",
    "hints": [
     "}else{ trav = &amp;(*trav)-&gt;next; }",
     "Then }.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-058",
  "n": 58,
  "title": "Lv 058 · Print before free",
  "name": "Print before free",
  "world": 5,
  "notes": "The exam prints each removed student. The record lives in the node, and free gives the\nnode back: after free(temp), temp->data is memory you no longer own. It might still show\nthe right name by luck, and then one day not.\n\nSo print while the node exists: after unlinking, before free.",
  "boss": false,
  "memcount": true,
  "write": [
   "removeUnpaid"
  ],
  "header": "students.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 058 -- Print before free\n   The exam prints each removed student. The record lives in the node, and free gives the\n   node back: after free(temp), temp->data is memory you no longer own. It might still show\n   the right name by luck, and then one day not.\n\n   So print while the node exists: after unlinking, before free.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    removeUnpaid(&head);\n    displayStudents(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid removeUnpaid(StudentList* head) {\n    StudentList temp;\n    StudentList* trav;\n\n    /*Step 1: The loop line, and the test for an unpaid student.*/\n\n            /*Step 2: Hold the node and unlink it.*/\n\n            /*Step 3: Print \"Removed S2399 Ben\" while the node still exists.*/\n\n            /*Step 4: Free it; else step past. Close the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"students.h\"\n\n/* LEVEL NOTES -- Lv 058 -- Print before free\n   The exam prints each removed student. The record lives in the node, and free gives the\n   node back: after free(temp), temp->data is memory you no longer own. It might still show\n   the right name by luck, and then one day not.\n\n   So print while the node exists: after unlinking, before free.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    StudentList head;\n\n    readStudents(&head);\n    displayStudents(head);\n    removeUnpaid(&head);\n    displayStudents(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeStudents(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid removeUnpaid(StudentList* head) {\n    StudentList temp;\n    StudentList* trav;\n\n    /*Step 1: The loop line, and the test for an unpaid student.*/\n    for(trav = head; *trav != NULL;){\n        if((*trav)->data.hasPaid == 0){\n\n            /*Step 2: Hold the node and unlink it.*/\n            temp = *trav;\n            *trav = temp->next;\n\n            /*Step 3: Print \"Removed S2399 Ben\" while the node still exists.*/\n            printf(\"Removed %s %s\\n\", temp->data.studID, temp->data.name);\n\n            /*Step 4: Free it; else step past. Close the loop.*/\n            free(temp);\n        }else{\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readStudents(StudentList* head) {\n    /*Reads a count, then one \"studID name hasPaid\" per line, in that order.*/\n    StudentList temp;\n    StudentList* trav;\n    Student s;\n    int count, i;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%8s %32s %d\", s.studID, s.name, &s.hasPaid) == 3){\n                temp = malloc(sizeof(studNode));\n                if(temp != NULL){\n                    temp->data = s;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayStudents(StudentList head) {\n    printf(\"Students: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%s %s%s\", head->data.studID, head->data.name, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeStudents(StudentList* head) {\n    StudentList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "students",
    "ext": ".h",
    "starterCode": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid removeUnpaid(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n",
    "code": "#ifndef STUDENTS_H\n#define STUDENTS_H\n\ntypedef struct {\n    char studID[9];\n    char name[33];\n    int hasPaid; /* 1 if paid, 0 if unpaid */\n} Student;\n\ntypedef struct studNode {\n    Student data;\n    struct studNode* next;\n} studNode, *StudentList;\n\n/* --- PROTOTYPES --- */\nvoid removeUnpaid(StudentList* head);\nvoid readStudents(StudentList* head);\nvoid displayStudents(StudentList head);\nvoid freeStudents(StudentList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 1\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla\nRemoved S2399 Ben\nStudents: S2401 Ana, S2410 Carla\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "5\nS2401 Ana 1\nS2399 Ben 0\nS2410 Carla 0\nS2405 Dan 1\nS2412 Eve 0\n",
    "expected": "Students: S2401 Ana, S2399 Ben, S2410 Carla, S2405 Dan, S2412 Eve\nRemoved S2399 Ben\nRemoved S2410 Carla\nRemoved S2412 Eve\nStudents: S2401 Ana, S2405 Dan\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "2\nS1 Al 1\nS2 Bo 1\n",
    "expected": "Students: S1 Al, S2 Bo\nStudents: S1 Al, S2 Bo\nNodes in memory: 2\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "Loop and test",
    "instruction": "Under Step 1: the loop line with no step, then <code>if((*trav)-&gt;data.hasPaid == 0){</code>.",
    "why": "As in level 57.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "has",
      "text": "if((*trav)->data.hasPaid == 0){",
      "alts": [
       "if(!(*trav)->data.hasPaid){",
       "if((*trav)->data.hasPaid != 1){"
      ]
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the delete.",
    "hints": [
     "for(trav = head; *trav != NULL;){",
     "if((*trav)-&gt;data.hasPaid == 0){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "Hold and unlink",
    "instruction": "Under Step 2: <code>temp = *trav;</code> and <code>*trav = temp-&gt;next;</code>",
    "why": "The node is out of the list, but still in memory, held by temp.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: say who it was.",
    "hints": [
     "temp = *trav;",
     "*trav = temp-&gt;next;",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Print first",
    "instruction": "Under Step 3, print <code>Removed S2399 Ben</code> through <code>temp</code>.",
    "why": "The record is still there: the node has not been freed yet.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"Removed %s %s\\n\", temp->data.studID, temp->data.name);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); printf(\"Removed %s %s\\n\"",
      "say": "After <code>free(temp)</code> the record is gone: printing it reads freed memory. It may print the right thing by luck, and then not. Print first, then free."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: free it, and the else.",
    "hints": [
     "temp-&gt;data.studID and temp-&gt;data.name",
     "printf(\"Removed %s %s\\n\", temp-&gt;data.studID, temp-&gt;data.name);",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Free; else step",
    "instruction": "Under Step 4: <code>free(temp);</code>, then <code>}else{</code> step past <code>}</code>, and close the loop.",
    "why": "Free last; step only past a student who stays.",
    "file": "main.c",
    "scope": "removeUnpaid",
    "checks": [
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Unlink, report, free: the order the exam's purgeUnpaid needs.",
    "hints": [
     "free(temp);",
     "}else{ trav = &amp;(*trav)-&gt;next; } }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-059",
  "n": 59,
  "title": "Lv 059 · deleteMultiples: the SESE guard",
  "name": "deleteMultiples: the SESE guard",
  "world": 5,
  "notes": "deleteMultiples removes every node whose data is a multiple of n, using data % n. But\n% 0 divides by zero, and the program crashes. The usual fix is an early return when n is\n0 -- which the exam's SESE rule forbids.\n\nSo the whole job goes INSIDE a guard: if(n != 0){ ... }. When n is 0, nothing happens and\nthe function still has one exit, at the end.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteMultiples"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 059 -- deleteMultiples: the SESE guard\n   deleteMultiples removes every node whose data is a multiple of n, using data % n. But\n   % 0 divides by zero, and the program crashes. The usual fix is an early return when n is\n   0 -- which the exam's SESE rule forbids.\n\n   So the whole job goes INSIDE a guard: if(n != 0){ ... }. When n is 0, nothing happens and\n   the function still has one exit, at the end.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete multiples of %d\\n\", x);\n    deleteMultiples(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteMultiples(LinkedList* head, int n) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The guard: open if(n != 0){ -- everything else goes inside it.*/\n\n        /*Step 2: The deleteAll loop line, no step.*/\n\n            /*Step 3: If (*trav)->data % n is 0: hold, unlink, free; else step past. Close the loop\n                      and the guard.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 059 -- deleteMultiples: the SESE guard\n   deleteMultiples removes every node whose data is a multiple of n, using data % n. But\n   % 0 divides by zero, and the program crashes. The usual fix is an early return when n is\n   0 -- which the exam's SESE rule forbids.\n\n   So the whole job goes INSIDE a guard: if(n != 0){ ... }. When n is 0, nothing happens and\n   the function still has one exit, at the end.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete multiples of %d\\n\", x);\n    deleteMultiples(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteMultiples(LinkedList* head, int n) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 1: The guard: open if(n != 0){ -- everything else goes inside it.*/\n    if(n != 0){\n\n        /*Step 2: The deleteAll loop line, no step.*/\n        for(trav = head; *trav != NULL;){\n\n            /*Step 3: If (*trav)->data % n is 0: hold, unlink, free; else step past. Close the loop\n                      and the guard.*/\n            if((*trav)->data % n == 0){\n                temp = *trav;\n                *trav = temp->next;\n                free(temp);\n            }else{\n                trav = &(*trav)->next;\n            }\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteMultiples(LinkedList* head, int n);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteMultiples(LinkedList* head, int n);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "6\n3 4 6 7 9 10\n3\n",
    "expected": "List: 3, 4, 6, 7, 9, 10\nDelete multiples of 3\nList: 4, 7, 10\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "3\n1 2 3\n0\n",
    "expected": "List: 1, 2, 3\nDelete multiples of 0\nList: 1, 2, 3\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "4\n2 4 6 8\n2\n",
    "expected": "List: 2, 4, 6, 8\nDelete multiples of 2\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n5\n",
    "expected": "List: (empty)\nDelete multiples of 5\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The guard",
    "instruction": "Under Step 1, open <code>if(n != 0){</code>.",
    "why": "n is 0 means \"% 0\", a crash. With the work inside the guard, n = 0 does nothing, and there is still one exit.",
    "file": "main.c",
    "scope": "deleteMultiples",
    "checks": [
     {
      "kind": "has",
      "text": "if(n != 0){"
     },
     {
      "kind": "mistake",
      "text": "if(n == 0)",
      "say": "SESE: no <code>if(n == 0) return;</code>. Turn it around and put the work INSIDE: <code>if(n != 0){ ... }</code>."
     },
     {
      "kind": "not",
      "text": "return;",
      "say": "SESE: a function has one exit, at its end. Wrap the work in <code>if(n != 0){ ... }</code> instead of returning early."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Guarded the SESE way. Still incomplete: the loop.",
    "hints": [
     "if(n != 0){",
     "Everything else goes inside.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The loop",
    "instruction": "Under Step 2, inside the guard, the loop line with no step.",
    "why": "The deleteAll loop.",
    "file": "main.c",
    "scope": "deleteMultiples",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the body.",
    "hints": [
     "for(trav = head; *trav != NULL;){",
     "Inside the guard.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Delete the multiples",
    "instruction": "Under Step 3: <code>if((*trav)-&gt;data % n == 0){</code> delete; <code>}else{</code> step; then close the else, the loop and the guard.",
    "why": "A multiple of n leaves remainder 0. Level 60 is about that test.",
    "file": "main.c",
    "scope": "deleteMultiples",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)->data % n == 0){"
     },
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "deleteMultiples with its guard. Test 2 has n = 0: nothing breaks.",
    "hints": [
     "if((*trav)-&gt;data % n == 0){ ... }else{ ... }",
     "Three closing braces at the end: else, loop, guard.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-060",
  "n": 60,
  "title": "Lv 060 · The test: % n == 0",
  "name": "The test: % n == 0",
  "world": 5,
  "notes": "a % n is the remainder of a divided by n. A multiple of n divides with nothing left\nover: a % n == 0. 9 % 3 is 0; 10 % 3 is 1.\n\nThe guard stays: inside it, n is never 0.",
  "boss": false,
  "memcount": true,
  "write": [
   "deleteMultiples"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 060 -- The test: % n == 0\n   a % n is the remainder of a divided by n. A multiple of n divides with nothing left\n   over: a % n == 0. 9 % 3 is 0; 10 % 3 is 1.\n\n   The guard stays: inside it, n is never 0.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete multiples of %d\\n\", x);\n    deleteMultiples(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteMultiples(LinkedList* head, int n) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    if(n != 0){\n        /*Step 1: The deleteAll loop line.*/\n\n            /*Step 2: The test: is this node's data a multiple of n?*/\n\n                /*Step 3: Hold, unlink, free; else step past. Close the loop.*/\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 060 -- The test: % n == 0\n   a % n is the remainder of a divided by n. A multiple of n divides with nothing left\n   over: a % n == 0. 9 % 3 is 0; 10 % 3 is 1.\n\n   The guard stays: inside it, n is never 0.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    printf(\"Delete multiples of %d\\n\", x);\n    deleteMultiples(&head, x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteMultiples(LinkedList* head, int n) {\n    LinkedList temp;\n    LinkedList* trav;\n\n    if(n != 0){\n        /*Step 1: The deleteAll loop line.*/\n        for(trav = head; *trav != NULL;){\n\n            /*Step 2: The test: is this node's data a multiple of n?*/\n            if((*trav)->data % n == 0){\n\n                /*Step 3: Hold, unlink, free; else step past. Close the loop.*/\n                temp = *trav;\n                *trav = temp->next;\n                free(temp);\n            }else{\n                trav = &(*trav)->next;\n            }\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteMultiples(LinkedList* head, int n);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteMultiples(LinkedList* head, int n);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "6\n3 4 6 7 9 10\n3\n",
    "expected": "List: 3, 4, 6, 7, 9, 10\nDelete multiples of 3\nList: 4, 7, 10\nNodes in memory: 3\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "5\n-6 5 0 12 7\n6\n",
    "expected": "List: -6, 5, 0, 12, 7\nDelete multiples of 6\nList: 5, 7\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n1 2 3\n0\n",
    "expected": "List: 1, 2, 3\nDelete multiples of 0\nList: 1, 2, 3\nNodes in memory: 3\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "The loop",
    "instruction": "Under Step 1, the loop line with no step.",
    "why": "Inside the guard, as in level 59.",
    "file": "main.c",
    "scope": "deleteMultiples",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the test.",
    "hints": [
     "for(trav = head; *trav != NULL;){",
     "No step.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "A multiple?",
    "instruction": "Under Step 2, open <code>if((*trav)-&gt;data % n == 0){</code>.",
    "why": "Remainder 0 means n divides it exactly.",
    "file": "main.c",
    "scope": "deleteMultiples",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)->data % n == 0){"
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data / n == 0",
      "say": "<code>/</code> divides: 3 / 5 is 0 too, and 3 is no multiple of 5. <code>%</code> gives the remainder: <code>% n == 0</code>."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data % n){",
      "say": "<code>% n</code> alone is TRUE when the remainder is NOT 0: that deletes every node that is not a multiple. Compare: <code>% n == 0</code>."
     },
     {
      "kind": "mistake",
      "text": "(*trav)->data % n != 0",
      "say": "<code>!= 0</code> picks the nodes that are NOT multiples. Multiples leave remainder 0: <code>== 0</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the delete and the else.",
    "hints": [
     "(*trav)-&gt;data % n == 0",
     "if((*trav)-&gt;data % n == 0){",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Delete or step",
    "instruction": "Under Step 3: hold, unlink, free; <code>}else{</code> step past <code>}</code>; close the loop.",
    "why": "deleteAll's body, unchanged.",
    "file": "main.c",
    "scope": "deleteMultiples",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "deleteMultiples, whole. Next: freeList.",
    "hints": [
     "temp = *trav; *trav = temp-&gt;next; free(temp);",
     "}else{ trav = &amp;(*trav)-&gt;next; } }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-061",
  "n": 61,
  "title": "Lv 061 · freeList: the while",
  "name": "freeList: the while",
  "world": 5,
  "notes": "freeList is deleteFirst again and again until nothing is left: while the list has a first\nnode, hold it, move head past it, free it. No trav: the link that changes is always main's\nhead.\n\nThis one also says which node it frees: print before free.",
  "boss": false,
  "memcount": true,
  "write": [
   "freeList"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 061 -- freeList: the while\n   freeList is deleteFirst again and again until nothing is left: while the list has a first\n   node, hold it, move head past it, free it. No trav: the link that changes is always main's\n   head.\n\n   This one also says which node it frees: print before free.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    displayList(head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid freeList(LinkedList* head) {\n    /*Step 1: Declare temp.*/\n\n    /*Step 2: Repeat while the list has a first node.*/\n\n        /*Step 3: Hold the first node and move head past it.*/\n\n        /*Step 4: Print \"freeing 4\", then free it. Close the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 061 -- freeList: the while\n   freeList is deleteFirst again and again until nothing is left: while the list has a first\n   node, hold it, move head past it, free it. No trav: the link that changes is always main's\n   head.\n\n   This one also says which node it frees: print before free.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n\n    readList(&head);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    displayList(head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid freeList(LinkedList* head) {\n    /*Step 1: Declare temp.*/\n    LinkedList temp;\n\n    /*Step 2: Repeat while the list has a first node.*/\n    while(*head != NULL){\n\n        /*Step 3: Hold the first node and move head past it.*/\n        temp = *head;\n        *head = temp->next;\n\n        /*Step 4: Print \"freeing 4\", then free it. Close the loop.*/\n        printf(\"freeing %d\\n\", temp->data);\n        free(temp);\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid freeList(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid freeList(LinkedList* head);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "3\n4 8 15\n",
    "expected": "List: 4, 8, 15\nNodes in memory: 3\nfreeing 4\nfreeing 8\nfreeing 15\nList: (empty)\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "0\n",
    "expected": "List: (empty)\nNodes in memory: 0\nList: (empty)\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "1\n42\n",
    "expected": "List: 42\nNodes in memory: 1\nfreeing 42\nList: (empty)\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "temp",
    "instruction": "Under Step 1, declare <code>temp</code>.",
    "why": "Each node is held in temp while head moves past it.",
    "file": "main.c",
    "scope": "freeList",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the loop.",
    "hints": [
     "LinkedList temp;",
     "A LinkedList.",
     null
    ]
   },
   {
    "id": "t2",
    "title": "The while",
    "instruction": "Under Step 2, open <code>while(*head != NULL){</code>.",
    "why": "Each pass takes the first node off, so the list shrinks until *head is NULL.",
    "file": "main.c",
    "scope": "freeList",
    "checks": [
     {
      "kind": "has",
      "text": "while(*head != NULL){"
     },
     {
      "kind": "mistake",
      "text": "(head != NULL",
      "say": "<code>head</code> is the address of main's pointer and never becomes NULL: the loop would never end. Ask about <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the body.",
    "hints": [
     "while(*head != NULL){",
     "Ask about the first node.",
     null
    ]
   },
   {
    "id": "t3",
    "title": "Hold and move",
    "instruction": "Under Step 3: <code>temp = *head;</code> and <code>*head = temp-&gt;next;</code>",
    "why": "The list now starts at the second node; temp holds the first.",
    "file": "main.c",
    "scope": "freeList",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *head;"
     },
     {
      "kind": "has",
      "text": "*head = temp->next;",
      "alts": [
       "*head = (*head)->next;"
      ]
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: report and free.",
    "hints": [
     "temp = *head;",
     "*head = temp-&gt;next;",
     null
    ]
   },
   {
    "id": "t4",
    "title": "Report, then free",
    "instruction": "Under Step 4: print <code>freeing 4</code>, then <code>free(temp);</code>, and close the loop.",
    "why": "Print while the node exists. The counter reaches 0.",
    "file": "main.c",
    "scope": "freeList",
    "checks": [
     {
      "kind": "has",
      "text": "printf(\"freeing %d\\n\", temp->data); free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); printf(\"freeing %d\\n\"",
      "say": "After <code>free(temp)</code> its data is gone. Print first, then free."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "freeList, the last thing every program calls. Boss next.",
    "hints": [
     "printf(\"freeing %d\\n\", temp-&gt;data);",
     "free(temp); then }",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 },
 {
  "id": "pg-062",
  "n": 62,
  "title": "Lv 062 · BOSS: Cut, cut, 0 left",
  "name": "BOSS: Cut, cut, 0 left",
  "world": 5,
  "notes": "Boss of World 5: two deletes, nothing given. deleteFirst takes the first node off;\ndeleteAll removes every node holding a number, 7s in a row included.\n\nThe counter must show every deleted node gone, and 0 at the end.",
  "boss": true,
  "memcount": true,
  "write": [
   "deleteFirst",
   "deleteAll"
  ],
  "header": "linkedList.h",
  "reqs": null,
  "files": [
   {
    "name": "main",
    "ext": ".c",
    "starterCode": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 062 -- BOSS: Cut, cut, 0 left\n   Boss of World 5: two deletes, nothing given. deleteFirst takes the first node off;\n   deleteAll removes every node holding a number, 7s in a row included.\n\n   The counter must show every deleted node gone, and 0 at the end.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    deleteFirst(&head);\n    printf(\"After deleteFirst:\\n\");\n    displayList(head);\n    deleteAll(&head, x);\n    printf(\"After deleteAll %d:\\n\", x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteFirst(LinkedList* head) {\n    /*Step 1: Declare temp, and only go on if the list is not empty.*/\n\n        /*Step 2: Hold, unlink, free. Close the if.*/\n}\n\nvoid deleteAll(LinkedList* head, int data) {\n    /*Step 1: Declare temp and trav.*/\n\n    /*Step 2: The loop line, no step.*/\n\n        /*Step 3: If the node holds data: hold, unlink, free.*/\n\n        /*Step 4: Else step past. Close the loop.*/\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include \"linkedList.h\"\n\n/* LEVEL NOTES -- Lv 062 -- BOSS: Cut, cut, 0 left\n   Boss of World 5: two deletes, nothing given. deleteFirst takes the first node off;\n   deleteAll removes every node holding a number, 7s in a row included.\n\n   The counter must show every deleted node gone, and 0 at the end.\n*/\n\n/* The memory counter (read LEVEL NOTES): every malloc adds one node, every free takes one\n   away, and main prints what is left at the end. A node you forget to free shows up there. */\nstatic int nodesInMemory = 0;\nstatic void* countedMalloc(size_t n){ void* p = malloc(n); if(p != NULL){ nodesInMemory++; } return p; }\nstatic void countedFree(void* p){ if(p != NULL){ nodesInMemory--; } free(p); }\n#define malloc(n) countedMalloc(n)\n#define free(p) countedFree(p)\n\nint main(void) {\n    LinkedList head;\n    int x;\n\n    readList(&head);\n    scanf(\"%d\", &x);\n    displayList(head);\n    deleteFirst(&head);\n    printf(\"After deleteFirst:\\n\");\n    displayList(head);\n    deleteAll(&head, x);\n    printf(\"After deleteAll %d:\\n\", x);\n    displayList(head);\n    printf(\"Nodes in memory: %d\\n\", nodesInMemory);\n    freeList(&head);\n    printf(\"Nodes still in memory: %d\\n\", nodesInMemory);\n    return 0;\n}\n\n/* ==========================================\n   --- STUDENT IMPLEMENTATION AREA ---\n   ========================================== */\n\nvoid deleteFirst(LinkedList* head) {\n    /*Step 1: Declare temp, and only go on if the list is not empty.*/\n    LinkedList temp;\n    if(*head != NULL){\n\n        /*Step 2: Hold, unlink, free. Close the if.*/\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n\nvoid deleteAll(LinkedList* head, int data) {\n    /*Step 1: Declare temp and trav.*/\n    LinkedList temp;\n    LinkedList* trav;\n\n    /*Step 2: The loop line, no step.*/\n    for(trav = head; *trav != NULL;){\n\n        /*Step 3: If the node holds data: hold, unlink, free.*/\n        if((*trav)->data == data){\n            temp = *trav;\n            *trav = temp->next;\n            free(temp);\n\n        /*Step 4: Else step past. Close the loop.*/\n        }else{\n            trav = &(*trav)->next;\n        }\n    }\n}\n\n/* ==========================================\n   --- PROVIDED FUNCTIONS ---\n   ========================================== */\n\nvoid readList(LinkedList* head) {\n    /*Reads a count, then that many numbers, and puts them in the list in that order.*/\n    LinkedList temp;\n    LinkedList* trav;\n    int count, i, value;\n\n    *head = NULL;\n    trav = head;\n    if(scanf(\"%d\", &count) == 1){\n        for(i = 0; i < count; i++){\n            if(scanf(\"%d\", &value) == 1){\n                temp = malloc(sizeof(node));\n                if(temp != NULL){\n                    temp->data = value;\n                    temp->next = NULL;\n                    *trav = temp;\n                    trav = &temp->next;\n                }\n            }\n        }\n    }\n}\n\nvoid displayList(LinkedList head) {\n    /*SESE: an if-else for the empty list instead of an early return.*/\n    printf(\"List: \");\n    if(head == NULL){\n        printf(\"(empty)\\n\");\n    }else{\n        for(; head != NULL; head = head->next){\n            printf(\"%d%s\", head->data, (head->next != NULL) ? \", \" : \"\\n\");\n        }\n    }\n}\n\nvoid freeList(LinkedList* head) {\n    /*Deletes every node, one at a time from the front. When done, *head is NULL.*/\n    LinkedList temp;\n\n    while(*head != NULL){\n        temp = *head;\n        *head = temp->next;\n        free(temp);\n    }\n}\n"
   },
   {
    "name": "linkedList",
    "ext": ".h",
    "starterCode": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteFirst(LinkedList* head);\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n",
    "code": "#ifndef LINKEDLIST_H\n#define LINKEDLIST_H\n\ntypedef struct node {\n    int data;\n    struct node* next;\n} node, *LinkedList;\n\n/* --- PROTOTYPES --- */\nvoid deleteFirst(LinkedList* head);\nvoid deleteAll(LinkedList* head, int data);\nvoid readList(LinkedList* head);\nvoid displayList(LinkedList head);\nvoid freeList(LinkedList* head);\n\n#endif\n"
   }
  ],
  "tests": [
   {
    "name": "Test 1",
    "stdin": "6\n1 7 3 7 7 4\n7\n",
    "expected": "List: 1, 7, 3, 7, 7, 4\nAfter deleteFirst:\nList: 7, 3, 7, 7, 4\nAfter deleteAll 7:\nList: 3, 4\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 2",
    "stdin": "4\n7 7 7 7\n7\n",
    "expected": "List: 7, 7, 7, 7\nAfter deleteFirst:\nList: 7, 7, 7\nAfter deleteAll 7:\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   },
   {
    "name": "Test 3",
    "stdin": "3\n1 2 3\n9\n",
    "expected": "List: 1, 2, 3\nAfter deleteFirst:\nList: 2, 3\nAfter deleteAll 9:\nList: 2, 3\nNodes in memory: 2\nNodes still in memory: 0"
   },
   {
    "name": "Test 4",
    "stdin": "0\n7\n",
    "expected": "List: (empty)\nAfter deleteFirst:\nList: (empty)\nAfter deleteAll 7:\nList: (empty)\nNodes in memory: 0\nNodes still in memory: 0"
   }
  ],
  "tasks": [
   {
    "id": "t1",
    "title": "deleteFirst: temp and the guard",
    "instruction": "In <code>deleteFirst</code>, under Step 1: declare <code>temp</code>, then open <code>if(*head != NULL){</code>.",
    "why": "Nothing to delete in an empty list.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp;"
     },
     {
      "kind": "has",
      "text": "if(*head != NULL){"
     },
     {
      "kind": "mistake",
      "text": "(head != NULL",
      "say": "Ask about the first node: <code>*head</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the three moves.",
    "hints": [
     "LinkedList temp;",
     "if(*head != NULL){",
     null
    ]
   },
   {
    "id": "t2",
    "title": "deleteFirst: hold, unlink, free",
    "instruction": "Under Step 2: hold, unlink, free, and close the <code>if</code>.",
    "why": "The three moves at main's head.",
    "file": "main.c",
    "scope": "deleteFirst",
    "checks": [
     {
      "kind": "has",
      "text": "temp = *head;"
     },
     {
      "kind": "has",
      "text": "*head = temp->next;",
      "alts": [
       "*head = (*head)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *head = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(*head);",
      "say": "By now <code>*head</code> leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in <code>temp</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "deleteFirst done. Still incomplete: deleteAll.",
    "hints": [
     "temp = *head; *head = temp-&gt;next; free(temp);",
     "Then }",
     null
    ]
   },
   {
    "id": "t3",
    "title": "deleteAll: temp and trav",
    "instruction": "In <code>deleteAll</code>, under Step 1, declare <code>temp</code>, then <code>trav</code>.",
    "why": "The node to free, the pointer to the link.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "LinkedList temp; LinkedList* trav;"
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the loop.",
    "hints": [
     "LinkedList temp;",
     "LinkedList* trav;",
     null
    ]
   },
   {
    "id": "t4",
    "title": "deleteAll: the loop",
    "instruction": "Under Step 2, the loop line with no step.",
    "why": "The body decides when trav moves.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "for(trav = head; *trav != NULL;){"
     },
     {
      "kind": "mistake",
      "text": "; trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "(trav != NULL",
      "say": "trav is never NULL: it holds the address of some pointer. Ask whether that pointer is NULL: <code>*trav != NULL</code>."
     },
     {
      "kind": "mistake",
      "text": "*trav != NULL; trav = &(*trav)->next)",
      "say": "No step in the header: it would move trav after a delete too, skipping the node that just slid into place. This loop moves trav itself, only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the body.",
    "hints": [
     "for(trav = head; *trav != NULL;){",
     "No step.",
     null
    ]
   },
   {
    "id": "t5",
    "title": "deleteAll: delete a match",
    "instruction": "Under Step 3: <code>if((*trav)-&gt;data == data){</code>, hold, unlink, free.",
    "why": "The three moves at the link trav is on.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "if((*trav)->data == data){"
     },
     {
      "kind": "has",
      "text": "temp = *trav;"
     },
     {
      "kind": "has",
      "text": "*trav = temp->next;",
      "alts": [
       "*trav = (*trav)->next;"
      ]
     },
     {
      "kind": "has",
      "text": "free(temp);"
     },
     {
      "kind": "mistake",
      "text": "free(temp); *trav = temp->next;",
      "say": "After <code>free(temp)</code> the node is gone, and <code>temp-&gt;next</code> reads freed memory. Unlink first, free last."
     },
     {
      "kind": "mistake",
      "text": "free(*trav);",
      "say": "By now <code>*trav</code> leads to the node AFTER the deleted one: freeing it breaks the list. The node to free is in <code>temp</code>."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "Still incomplete: the else.",
    "hints": [
     "if((*trav)-&gt;data == data){",
     "temp = *trav; *trav = temp-&gt;next; free(temp);",
     null
    ]
   },
   {
    "id": "t6",
    "title": "deleteAll: else step",
    "instruction": "Under Step 4: <code>}else{</code> step past <code>}</code>, and close the loop.",
    "why": "Stay after a delete; step past a node you keep.",
    "file": "main.c",
    "scope": "deleteAll",
    "checks": [
     {
      "kind": "has",
      "text": "}else{ trav = &(*trav)->next;"
     },
     {
      "kind": "not",
      "text": "free(temp); trav = &(*trav)->next;",
      "say": "After a delete, <code>*trav</code> ALREADY leads to the node after the deleted one. Stepping now skips that node: two 7s in a row and the second survives. Step only in the <code>else</code>."
     },
     {
      "kind": "not",
      "text": "free(temp); } trav = &(*trav)->next;",
      "say": "A step after the if runs after a delete too, and skips the node that slid into place. Put it in an <code>else</code>: trav moves only past a node it keeps."
     }
    ],
    "order": "after-previous",
    "run": null,
    "pass": "World 5 cleared: you can take any node out, and give every one back. World 6: deciding for yourself.",
    "hints": [
     "}else{ trav = &amp;(*trav)-&gt;next; }",
     "Then } for the loop.",
     null
    ]
   }
  ],
  "taskSettings": {
   "intro": "",
   "runChecks": true,
   "recheck": true,
   "showAnswerAfter": 3
  }
 }
];
