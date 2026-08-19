/**
 * "Guess the Output" snippets per language.
 * Each entry: id, language, code, options, answer (index), explanation
 * Phase 2: replace with real /api/output-snippets response.
 */
export const outputSnippets = [
  // ---- JAVASCRIPT ----
  {
    id: "out-js-001",
    language: "JavaScript",
    code: `console.log(typeof null);`,
    options: ["null", "object", "undefined", "string"],
    answer: 1,
    explanation:
      "`typeof null` returns `\"object\"` — a famous JavaScript bug that was never fixed for backwards compatibility. `null` is its own type conceptually.",
  },
  {
    id: "out-js-002",
    language: "JavaScript",
    code: `console.log(0.1 + 0.2 === 0.3);`,
    options: ["true", "false", "undefined", "NaN"],
    answer: 1,
    explanation:
      "0.1 + 0.2 = 0.30000000000000004 in floating-point. So `=== 0.3` is false. Use `Math.abs(a - b) < Number.EPSILON` for float comparisons.",
  },
  {
    id: "out-js-003",
    language: "JavaScript",
    code: `let x = 5;
let y = x++;
console.log(y);`,
    options: ["5", "6", "undefined", "NaN"],
    answer: 0,
    explanation:
      "`x++` is post-increment: it returns the current value (5) and *then* increments x. So `y` gets 5, and `x` becomes 6.",
  },
  {
    id: "out-js-004",
    language: "JavaScript",
    code: `console.log([] + []);`,
    options: ["[][]", "0", '""', "undefined"],
    answer: 2,
    explanation:
      "When you `+` two arrays, they get converted to strings first. `[].toString()` is `\"\"`, so `\"\" + \"\"` = `\"\"`.",
  },
  // ---- PYTHON ----
  {
    id: "out-py-001",
    language: "Python",
    code: `x = [1, 2, 3]
y = x
y.append(4)
print(x)`,
    options: ["[1, 2, 3]", "[1, 2, 3, 4]", "[4]", "Error"],
    answer: 1,
    explanation:
      "Lists are mutable objects. `y = x` copies the *reference*, not the list. Both `x` and `y` point to the same object, so modifying `y` modifies `x` too.",
  },
  {
    id: "out-py-002",
    language: "Python",
    code: `print(type(1/2))`,
    options: ["<class 'int'>", "<class 'float'>", "<class 'fraction'>", "Error"],
    answer: 1,
    explanation:
      "In Python 3, `/` always returns a float, even when dividing two integers. `1/2` = `0.5` (float). Use `//` for integer (floor) division.",
  },
  {
    id: "out-py-003",
    language: "Python",
    code: `a = (1,)
b = (1)
print(type(a), type(b))`,
    options: [
      "<class 'tuple'> <class 'tuple'>",
      "<class 'tuple'> <class 'int'>",
      "<class 'list'> <class 'int'>",
      "Error",
    ],
    answer: 1,
    explanation:
      "`(1,)` with a trailing comma is a tuple. `(1)` is just parentheses around an integer — no trailing comma, so it's an `int`, not a tuple.",
  },
  // ---- C++ ----
  {
    id: "out-cpp-001",
    language: "C++",
    code: `#include <iostream>
using namespace std;
int main() {
    int a = 5;
    cout << a++ << " " << ++a;
    return 0;
}`,
    options: ["5 7", "6 7", "5 6", "Undefined"],
    answer: 3,
    explanation:
      "Modifying a variable (`a`) twice without a sequence point in the same expression is undefined behaviour in C++. The result depends on the compiler.",
  },
  {
    id: "out-cpp-002",
    language: "C++",
    code: `#include <iostream>
using namespace std;
int main() {
    cout << (10 / 3) << endl;
    return 0;
}`,
    options: ["3.33", "3", "4", "3.0"],
    answer: 1,
    explanation:
      "Integer division in C++ truncates towards zero. 10 / 3 = 3 (remainder 1 is discarded). For float result, cast to `double`: `(double)10 / 3`.",
  },
  // ---- JAVA ----
  {
    id: "out-java-001",
    language: "Java",
    code: `public class Main {
    public static void main(String[] args) {
        System.out.println(5 + 3 + "FunTech");
    }
}`,
    options: ["53FunTech", "8FunTech", "5+3FunTech", "Error"],
    answer: 1,
    explanation:
      "Java evaluates left to right. `5 + 3` = `8` (int + int), then `8 + \"FunTech\"` = `\"8FunTech\"` (int + String → String).",
  },
  {
    id: "out-java-002",
    language: "Java",
    code: `public class Main {
    public static void main(String[] args) {
        int x = 10;
        int y = 3;
        System.out.println(x % y);
    }
}`,
    options: ["3", "1", "0", "3.33"],
    answer: 1,
    explanation:
      "`%` is the modulo (remainder) operator. 10 ÷ 3 = 3 remainder **1**. So `10 % 3` = `1`.",
  },
];
