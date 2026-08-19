/**
 * Mock debug snippets — mirrors the seed data shape including expectedOutput.
 * Language field uses Title Case to match the frontend filter UI ("JavaScript" etc.)
 * The backend stores lowercase (judge0 language id key), but the API returns
 * the same shape with lowercase language. The frontend normalises on fetch.
 */
export const debugSnippets = [
  // ---- JAVASCRIPT ----
  {
    id: "dbg-js-001",
    language: "JavaScript",
    title: "Off-by-one in loop",
    buggyCode: `function sumArray(arr) {
  let total = 0;
  for (let i = 0; i <= arr.length; i++) {
    total += arr[i];
  }
  return total;
}
console.log(sumArray([1, 2, 3, 4])); // Expected: 10`,
    fixedCode: `function sumArray(arr) {
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    total += arr[i];
  }
  return total;
}
console.log(sumArray([1, 2, 3, 4]));`,
    explanation: "The loop condition used `<=` instead of `<`. When `i === arr.length`, `arr[i]` is `undefined`, which makes `total` become `NaN`. Fix: use `i < arr.length`.",
    expectedOutput: "10",
  },
  {
    id: "dbg-js-002",
    language: "JavaScript",
    title: "Wrong equality operator",
    buggyCode: `function isAdult(age) {
  if (age = 18) {
    return "Adult";
  }
  return "Minor";
}
console.log(isAdult(5)); // Expected: "Minor"`,
    fixedCode: `function isAdult(age) {
  if (age >= 18) {
    return "Adult";
  }
  return "Minor";
}
console.log(isAdult(5));`,
    explanation: "`age = 18` is an assignment (always truthy), not a comparison. Use `===` for strict equality or `>=` for the intended 'at least 18' check.",
    expectedOutput: "Minor",
  },
  {
    id: "dbg-js-003",
    language: "JavaScript",
    title: "Missing await on async call",
    buggyCode: `async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log("start");
  delay(100);
  console.log("end");
}

main();`,
    fixedCode: `async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log("start");
  await delay(100);
  console.log("end");
}

main();`,
    explanation: "`delay(100)` returns a Promise. Without `await`, execution doesn't pause. Add `await` before `delay(100)` to make it sequential.",
    expectedOutput: "start\nend",
  },
  // ---- PYTHON ----
  {
    id: "dbg-py-001",
    language: "Python",
    title: "Mutable default argument",
    buggyCode: `def add_item(item, my_list=[]):
    my_list.append(item)
    return my_list

print(add_item("apple"))
print(add_item("banana"))`,
    fixedCode: `def add_item(item, my_list=None):
    if my_list is None:
        my_list = []
    my_list.append(item)
    return my_list

print(add_item("apple"))
print(add_item("banana"))`,
    explanation: "Default arguments in Python are evaluated ONCE when the function is defined. A mutable default (like `[]`) is shared across all calls. Use `None` as the default and create a new list inside.",
    expectedOutput: "['apple']\n['banana']",
  },
  {
    id: "dbg-py-002",
    language: "Python",
    title: "Wrong divisor in average",
    buggyCode: `def average(nums):
    return sum(nums) / 2

print(average([10, 20, 30]))`,
    fixedCode: `def average(nums):
    return sum(nums) / len(nums)

print(average([10, 20, 30]))`,
    explanation: "The function divides by the literal `2` instead of the length of the list. Replace `/ 2` with `/ len(nums)`.",
    expectedOutput: "20.0",
  },
  {
    id: "dbg-py-003",
    language: "Python",
    title: "Indentation error in if-else",
    buggyCode: `x = 10
if x > 5:
print("Greater")
else:
    print("Not greater")`,
    fixedCode: `x = 10
if x > 5:
    print("Greater")
else:
    print("Not greater")`,
    explanation: "Python uses indentation to define blocks. The `print` inside the `if` block must be indented by 4 spaces.",
    expectedOutput: "Greater",
  },
  // ---- C++ ----
  {
    id: "dbg-cpp-001",
    language: "C++",
    title: "Missing return in non-void function",
    buggyCode: `#include <iostream>
using namespace std;

int myMax(int a, int b) {
    if (a > b) {
        return a;
    }
    // Missing else!
}

int main() {
    cout << myMax(3, 7) << endl;
    return 0;
}`,
    fixedCode: `#include <iostream>
using namespace std;

int myMax(int a, int b) {
    if (a > b) {
        return a;
    }
    return b;
}

int main() {
    cout << myMax(3, 7) << endl;
    return 0;
}`,
    explanation: "If `a <= b`, the function falls off the end without returning a value — undefined behaviour in C++. Always ensure every code path returns a value.",
    expectedOutput: "7",
  },
  {
    id: "dbg-cpp-002",
    language: "C++",
    title: "Array out of bounds",
    buggyCode: `#include <iostream>
using namespace std;

int main() {
    int arr[5] = {1, 2, 3, 4, 5};
    for (int i = 0; i <= 5; i++) {
        cout << arr[i] << " ";
    }
    return 0;
}`,
    fixedCode: `#include <iostream>
using namespace std;

int main() {
    int arr[5] = {1, 2, 3, 4, 5};
    for (int i = 0; i < 5; i++) {
        cout << arr[i] << " ";
    }
    return 0;
}`,
    explanation: "Valid indices for `arr[5]` are 0–4. `i <= 5` reads `arr[5]` — one past the end, causing undefined behaviour. Fix: use `i < 5`.",
    expectedOutput: "1 2 3 4 5 ",
  },
  {
    id: "dbg-cpp-003",
    language: "C++",
    title: "Uninitialized variable",
    buggyCode: `#include <iostream>
using namespace std;

int main() {
    int x;
    x = 42;
    cout << x << endl;
    return 0;
}`,
    fixedCode: `#include <iostream>
using namespace std;

int main() {
    int x = 42;
    cout << x << endl;
    return 0;
}`,
    explanation: "Reading an uninitialized variable is undefined behaviour in C++. Always initialise variables before reading them — merge the declaration and first assignment.",
    expectedOutput: "42",
  },
  // ---- JAVA ----
  {
    id: "dbg-java-001",
    language: "Java",
    title: "NullPointerException",
    buggyCode: `public class Main {
    public static void main(String[] args) {
        String name = null;
        if (name != null) {
            System.out.println(name.length());
        } else {
            System.out.println("Name is null!");
        }
    }
}`,
    fixedCode: `public class Main {
    public static void main(String[] args) {
        String name = "FunTech";
        if (name != null) {
            System.out.println(name.length());
        } else {
            System.out.println("Name is null!");
        }
    }
}`,
    explanation: "When `name` is `null`, calling `.length()` throws NullPointerException. Fix: initialize `name` to a real string so the length call succeeds.",
    expectedOutput: "7",
  },
  {
    id: "dbg-java-002",
    language: "Java",
    title: "String comparison with ==",
    buggyCode: `public class Main {
    public static void main(String[] args) {
        String a = new String("hello");
        String b = new String("hello");
        if (a == b) {
            System.out.println("Equal");
        } else {
            System.out.println("Not equal");
        }
    }
}`,
    fixedCode: `public class Main {
    public static void main(String[] args) {
        String a = new String("hello");
        String b = new String("hello");
        if (a.equals(b)) {
            System.out.println("Equal");
        } else {
            System.out.println("Not equal");
        }
    }
}`,
    explanation: "`==` compares object references, not content. Two `new String(...)` calls produce distinct objects. Use `.equals()` to compare string content.",
    expectedOutput: "Equal",
  },
  {
    id: "dbg-java-003",
    language: "Java",
    title: "Integer overflow",
    buggyCode: `public class Main {
    public static void main(String[] args) {
        int big = 2147483647;
        System.out.println(big + 1);
    }
}`,
    fixedCode: `public class Main {
    public static void main(String[] args) {
        long big = 2147483647L;
        System.out.println(big + 1);
    }
}`,
    explanation: "`int` in Java holds values up to 2,147,483,647. Adding 1 wraps around to -2,147,483,648. Use `long` for larger values.",
    expectedOutput: "2147483648",
  },
];
