/**
 * Quiz questions shared by both Teach-quiz and Funny-quiz.
 * type: "teach" | "funny"
 * Phase 2: replace with real /api/quiz response.
 */
export const quizQuestions = [
  // --- TEACH ---
  {
    id: "q-001",
    type: "teach",
    question: "What does HTML stand for?",
    options: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "HyperText and links Markup Language",
      "Hyperlinks and Text Markup Language",
    ],
    answer: 0,
    explanation:
      "HTML stands for HyperText Markup Language — the standard language for creating web pages. 'HyperText' refers to links that connect pages.",
  },
  {
    id: "q-002",
    type: "teach",
    question: "Which data structure uses LIFO (Last In, First Out)?",
    options: ["Queue", "Stack", "Linked List", "Tree"],
    answer: 1,
    explanation:
      "A Stack uses LIFO — the last item pushed in is the first one popped out. Think of a stack of plates: you take from the top.",
  },
  {
    id: "q-003",
    type: "teach",
    question: "What is the time complexity of binary search on a sorted array?",
    options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
    answer: 2,
    explanation:
      "Binary search halves the search space with each comparison, giving O(log n). It's why searching 1 billion sorted items only takes ~30 comparisons!",
  },
  {
    id: "q-004",
    type: "teach",
    question: "Which keyword is used to prevent a variable from being reassigned in JavaScript?",
    options: ["var", "let", "const", "static"],
    answer: 2,
    explanation:
      "'const' declares a variable that cannot be reassigned. Note: the object/array it points to can still be mutated; only the binding is constant.",
  },
  {
    id: "q-005",
    type: "teach",
    question: "What does CSS stand for?",
    options: [
      "Computer Style Sheets",
      "Cascading Style Sheets",
      "Creative Style Syntax",
      "Colorful Style Sheets",
    ],
    answer: 1,
    explanation:
      "CSS = Cascading Style Sheets. 'Cascading' refers to the priority scheme that determines which rule applies when multiple rules could match.",
  },
  {
    id: "q-006",
    type: "teach",
    question: "In Python, what does the 'len()' function return for a list?",
    options: [
      "The last element",
      "The largest element",
      "The number of elements",
      "The sum of elements",
    ],
    answer: 2,
    explanation:
      "len() returns the number of items in a sequence (list, string, tuple, etc.). It runs in O(1) because Python stores the length internally.",
  },
  {
    id: "q-007",
    type: "teach",
    question: "What is a 'null pointer dereference'?",
    options: [
      "Printing a null value",
      "Accessing memory through a pointer that holds null",
      "Setting a variable to zero",
      "Deleting a file",
    ],
    answer: 1,
    explanation:
      "Dereferencing a null pointer means trying to read/write memory at address 0, which is invalid. It causes a segfault in C/C++ and a NullPointerException in Java.",
  },
  {
    id: "q-008",
    type: "teach",
    question: "Which protocol does HTTPS add on top of HTTP?",
    options: ["FTP", "SSH", "TLS/SSL", "UDP"],
    answer: 2,
    explanation:
      "HTTPS = HTTP + TLS (Transport Layer Security). TLS encrypts the connection so third parties can't read or tamper with data in transit.",
  },
  // --- FUNNY ---
  {
    id: "q-009",
    type: "funny",
    question: "Why do programmers prefer dark mode?",
    options: [
      "It saves battery",
      "Because light attracts bugs",
      "It's easier on the eyes",
      "It's the default",
    ],
    answer: 1,
    explanation: "😂 Classic dev humour — light attracts bugs (insects) just like bugs (software defects) attract programmers. Dark mode = fewer bugs!",
  },
  {
    id: "q-010",
    type: "funny",
    question: "How many programmers does it take to change a light bulb?",
    options: ["One", "Two", "None — it's a hardware problem", "It depends on the framework"],
    answer: 2,
    explanation: "\"That's a hardware problem\" — the age-old excuse when something goes wrong and no one wants to own it. 💡",
  },
  {
    id: "q-011",
    type: "funny",
    question: "What do you call a programmer from Finland?",
    options: ["A Finn-debugger", "A Nordic ninja", "A Nerd", "Linus"],
    answer: 3,
    explanation: "Linus Torvalds — creator of Linux — is Finnish. Possibly the most famous programmer from Finland! 🇫🇮",
  },
  {
    id: "q-012",
    type: "funny",
    question: "What is a programmer's favourite place to hang out?",
    options: ["The mall", "Foo Bar", "The cloud", "Stack Overflow"],
    answer: 1,
    explanation: "Foo Bar — a play on 'foobar', the legendary placeholder variable, and an actual place to drink. Developers love both. 🍺",
  },
  {
    id: "q-013",
    type: "funny",
    question: "Why did the developer go broke?",
    options: [
      "Bad investments",
      "They used up all their cache",
      "They forgot to save",
      "Git blame",
    ],
    answer: 1,
    explanation: "'Cache' sounds like 'cash'. They used up all their cash (cache). It's a pun, not financial advice. 💸",
  },
  {
    id: "q-014",
    type: "funny",
    question: "What is the most used password in the world?",
    options: ["12345678", "password", "admin", "qwerty"],
    answer: 0,
    explanation: "Studies year after year show '123456' or '12345678' tops the list. Please don't use these — and don't @ us when you get hacked. 😬",
  },
];
