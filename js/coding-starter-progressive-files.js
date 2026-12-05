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
 }
];
