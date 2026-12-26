import type { ChapterLesson } from '../../types/notes';

export const LESSONS_11_12: Record<string, ChapterLesson> = {
  'ch-11-methods-varargs': {
    chapterId: 'ch-11-methods-varargs',
    summary:
      'Break programs into clean reusable building blocks: method anatomy & signatures, call-stack frames, Java’s strict ALWAYS pass-by-value rule (for both primitives and array/object references!), compile-time overloading resolution order, varargs rules, and recursion basics.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'method-anatomy', text: 'Method anatomy, signatures & return rules' },
      {
        type: 'paragraph',
        text: 'A **method** packages a cohesive piece of logic with a name, typed inputs (**parameters**), and an output (**return type**, or `void` when returning nothing). Notice a subtle terminology rule: a method’s **signature** consists **only of its name and parameter types** — **NOT** its return type, modifiers, or parameter names.',
      },
      {
        type: 'code',
        title: 'Anatomy of a Java method & clean early returns',
        language: 'java',
        code: `public class MathUtils {
    // Signature: clamp(int, int, int)
    // modifiers | return | name  | parameters
    public static  int    clamp (int value, int min, int max) {
        if (value < min) return min;  // early return guard
        if (value > max) return max;
        return value;
    }

    // Calling clamp with arguments (120, 0, 100):
    public static void main(String[] args) {
        int safe = clamp(120, 0, 100); // returns 100
        System.out.println(safe);
    }
}`,
      },
      {
        type: 'list',
        items: [
          '**Parameters vs arguments**: parameters are the variable names in the declaration (`int value`); arguments are the actual values supplied by the caller (`120`).',
          '**`void` methods**: may use bare `return;` to exit early, never `return expr;`.',
          '**Non-`void` methods**: every reachable execution path must end with `return <compatible-value>;` or throw an exception.',
        ],
      },

      { type: 'heading', id: 'stack-frames', text: 'How method calls execute: the JVM call stack' },
      {
        type: 'paragraph',
        text: 'Every thread owns a private **Call Stack**. Calling a method **pushes a new Stack Frame** containing its parameters, local variables, and the return address where execution should resume. When the method finishes, its frame is **popped and destroyed immediately** (LIFO — Last In, First Out).',
      },
      {
        type: 'diagram',
        variant: 'call-stack-frames',
        title: 'Call stack snapshot when main() calls calculateTotal() which calls applyTax()',
        caption: 'Each method call pushes a fresh Stack Frame on top; returning pops and destroys it immediately (Last In, First Out).',
      },

      { type: 'heading', id: 'pass-by-value', text: 'Java is ALWAYS pass-by-value (zero exceptions!)' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Java **always copies the argument** when calling a method — never the original variable itself. Think of handing someone a **photocopy of your house address**:',
      },
      {
        type: 'list',
        items: [
          '**Primitives (`int`, `boolean`)**: they get a copy of the number (`10`). Changing it does **nothing** to your variable.',
          '**Objects & arrays**: they get a copy of the **address** pointing to the same object. They *can* redecorate inside the house (`arr[0] = 99`), but they *cannot* move your variable to a brand-new house (`arr = new int[]{...}`).',
        ],
      },
      {
        type: 'code',
        title: 'Proof: mutating heap array works, swapping or reassigning parameter fails',
        language: 'java',
        code: `public class PassByValueDemo {
    static void tryChangePrimitive(int x) {
        x = 999; // modifies ONLY the copy in this stack frame
    }

    static void mutateArrayContents(int[] arr) {
        arr[0] = 999; // follows copied address to caller's Heap array -> VISIBLE!
    }

    static void reassignArrayRef(int[] arr) {
        arr = new int[] {7, 8, 9}; // overwrites ONLY local copy of address -> INVISIBLE!
    }

    public static void main(String[] args) {
        int n = 10;
        tryChangePrimitive(n);
        System.out.println("n = " + n);                    // 10 (unchanged!)

        int[] data = {1, 2, 3};
        mutateArrayContents(data);
        System.out.println("after mutate: " + data[0]);    // 999 (mutated shared object!)

        reassignArrayRef(data);
        System.out.println("after reassign: " + data[0]);  // STILL 999 (not 7!)
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Why you cannot write a `swap(int a, int b)` method in Java',
        body: 'Calling `swap(x, y)` only swaps the two *copied* parameters inside `swap`’s frame, which is immediately popped and thrown away. To swap array elements, pass the **array and two indexes**: `swap(int[] arr, int i, int j)`.',
      },

      { type: 'heading', id: 'overloading-resolution', text: 'Method overloading & exact compiler resolution order' },
      {
        type: 'paragraph',
        text: '**Overloading** lets a class declare multiple methods with the **same name** as long as their **parameter lists differ** (count, type, or order). Overloading is resolved **entirely at compile time** based on the static types of the arguments — **never** on the return type alone!',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Exact primitive / reference match** (`int` → `f(int)`).',
          '**Primitive widening** (`int` → `f(long)` → `f(float)` → `f(double)`).',
          '**Autoboxing** (`int` → `f(Integer)` — see Part 3 · Wrappers!).',
          '**Varargs** (`int` → `f(int...)` — lowest priority fallback!).',
        ],
      },
      {
        type: 'code',
        title: 'Overloading rules & ambiguous call trap',
        language: 'java',
        code: `public class OverloadDemo {
    static void show(int x)       { System.out.println("exact int"); }
    static void show(long x)      { System.out.println("widened long"); }
    static void show(Integer x)   { System.out.println("boxed Integer"); }
    static void show(int... xs)   { System.out.println("varargs"); }

    // INVALID overload (differs ONLY by return type -> COMPILE ERROR!):
    // static long show(int x) { return x; }

    public static void main(String[] args) {
        show(5);          // exact int
        short s = 5;
        show(s);          // exact int (closest widening: short -> int beats long!)
        show(5L);         // widened long (exact long!)
        show(1, 2);       // varargs
    }
}`,
      },

      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Ambiguous overload compile errors (`null` & crossed widenings)',
        body: 'If both `void f(String s)` and `void f(Integer i)` exist, calling **`f(null)`** fails with `reference to f is ambiguous` (neither `String` nor `Integer` is more specific!). Likewise, **`f(1, 2)`** fails when both `f(int, long)` and `f(long, int)` exist — cast one argument explicitly.',
      },

      { type: 'heading', id: 'varargs-and-recursion', text: 'Varargs (`...`) & recursion fundamentals' },
      {
        type: 'paragraph',
        text: '**Varargs** (`Type... name`) lets callers pass zero, one, many arguments, or an existing array — inside the method body, Java literally treats it as a **`Type[]`** array! Rules: at most **one** varargs parameter per method, and it must be the **last** parameter.',
      },
      {
        type: 'code',
        title: 'Varargs sum & recursive factorial with base case',
        language: 'java',
        code: `// Varargs: accepts sum(), sum(5), sum(1, 2, 3), or sum(new int[]{4, 5})
static int sum(int... numbers) {
    int total = 0;
    for (int n : numbers) {
        total += n;
    }
    return total;
}

// Recursion: MUST have a base case + progress toward it, else StackOverflowError!
static long factorial(int n) {
    if (n < 0) throw new IllegalArgumentException("n must be >= 0");
    if (n <= 1) return 1;               // base case stops unwinding
    return n * factorial(n - 1);        // recursive step shrinks problem
}

// Varargs combined with a required leading parameter (varargs MUST be last!)
static void log(String level, String... messages) {
    System.out.println("[" + level + "] " + String.join(" | ", messages));
}
// Calling log("INFO", "started", "port=8080") -> "[INFO] started | port=8080"
// Beware: calling sum((int[]) null) passes a null array -> NullPointerException inside loop!

// Recursive sum of array elements from index 'idx' to end
static int sumFrom(int[] arr, int idx) {
    if (idx == arr.length) return 0;    // base case
    return arr[idx] + sumFrom(arr, idx + 1);
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'JVM does NOT optimize tail recursion automatically',
        body: 'Unlike Scala or Haskell, HotSpot does **not** perform automatic tail-call elimination. A recursive depth of ~5,000–15,000 calls will throw **`StackOverflowError`**. For very deep linear iterations, prefer a loop (`for` / `while`).',
      },

      {
        type: 'table',
        headers: ['Dimension', 'Iteration (`for` / `while`)', 'Recursion (self-calling method)'],
        rows: [
          ['Memory usage', '**O(1)** extra stack space', '**O(depth)** Stack Frames (risks `StackOverflowError`)'],
          ['Overhead', 'Fastest — simple loop jump', 'Higher — pushes/pops frame per call (no tail-call opt)'],
          ['Best fit', 'Linear scans, math series, deep traversals', 'Trees, graphs, divide-and-conquer, backtracking'],
        ],
      },

      {
        type: 'subheading',
        text: 'Most-used guard methods (`java.util.Objects`) for backend services',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend usage'],
        rows: [
          ['`Objects.requireNonNull(x, msg)`', 'Throws `NullPointerException(msg)` if `null`, else returns `x`', 'Fail-fast constructor/service validation'],
          ['`Objects.requireNonNullElse(x, fallback)`', 'Returns `x` if non-null, else `fallback` (Java 9+)', 'Default optional config/DTO fields cleanly'],
          ['`Objects.requireNonNullElseGet(x, supplier)`', 'Lazy fallback (only computes if `null`)', 'Avoid expensive default object creation'],
          ['`Objects.checkIndex(idx, len)`', 'Validates `0 <= idx < len` (Java 9+)', 'Explicit bounds guard before slice/buffer access'],
          ['`Objects.checkFromToIndex(from, to, len)`', 'Validates `0 <= from <= to <= len` (Java 9+)', 'Safe pagination/sub-array range checks'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Defensive copies for mutable array parameters & getters',
        body: 'Because Java passes array references by value, storing `this.bytes = input;` lets callers mutate your object’s internal state! Store **`input.clone()`** (or `Arrays.copyOf`) in constructors/getters when guarding invariants or secrets.',
      },

      { type: 'heading', id: 'self-check-ch11', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 11)',
        items: [
          {
            question: 'Is Java pass-by-reference when you pass an array or object to a method?',
            answer: '**No!** Java is **always pass-by-value**. For arrays/objects, the value copied is the **reference (pointer)**. You can mutate fields/elements through that copied pointer, but reassigning the parameter (`param = newObj`) never affects the caller’s variable.',
          },
          {
            question: 'Can you overload two methods that share the exact same name and parameters but return `int` vs `double`?',
            answer: '**No.** Return type is **not** part of the method signature, so `javac` rejects it as a duplicate method declaration.',
          },
          {
            question: 'Given `void f(long x)` and `void f(Integer x)` and `void f(int... x)`, which one runs for `f(5)`?',
            answer: '**`f(long x)`**! Compiler resolution prefers **primitive widening** before autoboxing, and autoboxing before varargs.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch11', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Method signature = **name + parameter types** (return type excluded).',
          'Each call pushes a **Stack Frame**; infinite or overly deep recursion throws **`StackOverflowError`**.',
          'Java is **strictly pass-by-value** for everything (primitives copy bits; references copy the address).',
          'Overload resolution order: **Exact → Widening → Boxing → Varargs**.',
          'Varargs (`T...`) acts as `T[]` inside the method, must be unique, and must be the **last** parameter.',
        ],
      },
    ],
  },

  'ch-12-packages-cli-io': {
    chapterId: 'ch-12-packages-cli-io',
    summary:
      'Organize real multi-file Java projects cleanly and communicate with users: package & folder alignment, regular/wildcard/static & Java 25 module imports, parsing CLI args, reading stdin reliably (Scanner newline trap vs BufferedReader vs Java 25 java.lang.IO), and writing Javadoc.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'packages-and-layout', text: 'Packages, folder layout & reverse-DNS naming' },
      {
        type: 'paragraph',
        text: '**Definition:** A **package** is simply a **folder** that groups related classes together and stops two classes with the same name (like `java.util.Date` and `java.sql.Date`) from clashing. Rule: the `package` line must match your folder path.',
      },
      {
        type: 'diagram',
        variant: 'package-tree',
        title: 'Directory structure mirrors package name',
        caption: 'Compile with javac -d out src/com/example/billing/*.java and run with java -cp out com.example.billing.Invoice (dots, never .class).',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Naming rules for packages',
        body: 'Always **all lowercase**, dot-separated, starting with a reversed domain you own (e.g. `org.junit.jupiter.api`, `com.acme.orders`). Never put production classes in the unnamed default package — named packages **cannot** import classes from the default package!',
      },

      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Subpackages are NOT related by visibility!',
        body: '`com.acme.orders` and `com.acme.orders.internal` are **two completely separate packages** to the JVM! Package-private classes in `orders` are **invisible** to `orders.internal` — always make shared contracts `public` or keep collaborators in the same package.',
      },

      { type: 'heading', id: 'imports-modern', text: 'Regular, wildcard, `static` & module imports (Java 25)' },
      {
        type: 'paragraph',
        text: 'Note that **`import` adds ZERO runtime cost or JAR bloat** — it is purely a compile-time naming shortcut so you can write `ArrayList` instead of `java.util.ArrayList`. Everything in **`java.lang.*`** (`String`, `System`, `Math`, `Integer`, `IO`) is imported automatically in every file.',
      },
      {
        type: 'code',
        title: 'All four import styles in Java 8–25',
        language: 'java',
        code: `package com.example.app;

// 1. Explicit single-type import (preferred for clarity)
import java.util.ArrayList;

// 2. Wildcard import (only imports classes directly in java.util — NOT subpackages!)
import java.util.*;

// 3. Static import (brings static constants/methods directly into scope)
import static java.lang.Math.PI;
import static java.lang.Math.sqrt;

// 4. Module import (Java 25 LTS — imports ALL exported packages of a module!)
// import module java.base;

// Note: if two imports collide (e.g. java.util.Date & java.sql.Date),
// use the fully qualified name for at least one of them!`,
      },

      { type: 'heading', id: 'cli-arguments', text: 'Parsing command-line arguments (`String[] args`)' },
      {
        type: 'paragraph',
        text: 'Everything passed after your class name on the command line lands in `args` as **`String` elements** — so convert numeric flags explicitly with `Integer.parseInt` / `Double.parseDouble` and handle invalid input cleanly.',
      },
      {
        type: 'code',
        title: 'Safe CLI argument parsing with validation',
        language: 'java',
        code: `public class RepeatCli {
    public static void main(String[] args) {
        if (args.length < 2) {
            System.err.println("Usage: RepeatCli <message> <count>");
            System.exit(2);
        }

        String message = args[0];
        int count;
        try {
            count = Integer.parseInt(args[1]);
        } catch (NumberFormatException ex) {
            System.err.println("Count must be an integer, got: " + args[1]);
            System.exit(2);
            return;
        }

        for (int i = 0; i < count; i++) {
            System.out.println(message);
        }
    }
}`,
      },

      { type: 'heading', id: 'stdin-input-comparison', text: 'Reading stdin: `Scanner`, `BufferedReader`, `Console` & `java.lang.IO`' },
      {
        type: 'paragraph',
        text: 'Choosing the right input API depends on whether you are writing a quick learning exercise, a password prompt, or high-throughput competitive programming / log parsing.',
      },
      {
        type: 'table',
        headers: ['API', 'Best for', 'Speed', 'Notable quirk / feature'],
        rows: [
          ['`java.lang.IO` (Java 25+)', 'Learning, compact source files, simple CLI prompts', 'Simple / convenient', '`IO.readln("Prompt: ")` reads a whole line with built-in prompt; zero imports!'],
          ['`Scanner(System.in)`', 'Token-based small interactive inputs', 'Slow (uses regex)', 'Infamous **`nextInt()` + `nextLine()` newline trap!** Close carefully — closing closes `System.in` too!'],
          ['`BufferedReader`', 'Large inputs, line-by-line files, DSA/competitive coding', '**Fast**', 'Only reads strings (`readLine()`); parse numbers manually; throws checked `IOException`'],
          ['`System.console()`', 'Interactive terminals & **masked passwords**', 'Standard', '`readPassword()` returns `char[]` (wipe after use); returns **`null`** inside most IDE consoles / piped input!'],
        ],
      },
      {
        type: 'code',
        title: 'Fixing the #1 Scanner bug: leftover newline after nextInt()',
        language: 'java',
        code: `import java.util.Scanner;

Scanner sc = new Scanner(System.in);

// TRAP: nextInt() reads ONLY digits "25", leaving "\\n" waiting in the buffer!
// Calling nextLine() immediately afterward reads "" (empty line) and skips the name!
System.out.print("Age: ");
int ageWrong = sc.nextInt();
sc.nextLine(); // <-- CONSUME leftover newline!

System.out.print("Full name: ");
String name = sc.nextLine();

// CLEANER HABIT: ALWAYS read full lines with nextLine() and parse explicitly!
System.out.print("Score: ");
int score = Integer.parseInt(sc.nextLine().trim());

System.out.printf("%s (age %d) scored %d%n", name, ageWrong, score);`,
      },
      {
        type: 'code',
        title: 'Fast stdin template with BufferedReader (great for big inputs)',
        language: 'java',
        code: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class FastInput {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();           // returns null at EOF
        if (line != null) {
            String[] parts = line.trim().split("\\\\s+");
            int a = Integer.parseInt(parts[0]);
            int b = Integer.parseInt(parts[1]);
            System.out.println(a + b);
        }
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Do NOT close a `Scanner(System.in)` you still need later',
        body: 'Calling `sc.close()` closes the underlying **`System.in`** stream for the **entire JVM process**! Any second `Scanner(System.in)` created later will immediately fail with `NoSuchElementException`. Create one shared reader at the program boundary.',
      },
      {
        type: 'subheading',
        text: 'Essential `Scanner` methods cheat sheet',
      },
      {
        type: 'table',
        headers: ['Method', 'Reads / checks', 'Example note'],
        rows: [
          ['`next()`', 'Next whitespace-delimited token as `String`', 'Stops at space, tab, or newline'],
          ['`nextLine()`', 'Everything up to the next line break', 'Consumes the newline character'],
          ['`nextInt()` / `nextLong()`', 'Next integer token', 'Throws `InputMismatchException` if non-numeric'],
          ['`nextDouble()` / `nextBoolean()`', 'Next decimal or `true`/`false` token', 'Locale-sensitive for decimal separator'],
          ['`hasNext()` / `hasNextInt()`', 'Lookahead check before reading', 'Prevents crashes on EOF or bad input'],
          ['`useDelimiter(regex)`', 'Changes token separator', '`sc.useDelimiter(",\\\\s*")` for CSV'],
        ],
      },

      { type: 'heading', id: 'javadoc-comments', text: 'Documenting APIs with Javadoc' },
      {
        type: 'paragraph',
        text: 'Place **`/** ... */`** Javadoc comments directly above public classes, constructors, and methods. Run **`javadoc -d docs src/com/example/*.java`** to generate browsable HTML documentation identical to the official JDK API docs — and modern IDEs display them inline on hover.',
      },
      {
        type: 'code',
        title: 'Idiomatic Javadoc comment with standard tags',
        language: 'java',
        code: `/**
 * Converts a Celsius temperature to Fahrenheit.
 *
 * @param celsius temperature in degrees Celsius
 * @return equivalent temperature in degrees Fahrenheit
 * @throws IllegalArgumentException if below absolute zero (-273.15)
 */
public static double celsiusToFahrenheit(double celsius) {
    if (celsius < -273.15) {
        throw new IllegalArgumentException("Below absolute zero: " + celsius);
    }
    return celsius * 9.0 / 5.0 + 32.0;
}`,
      },
      {
        type: 'table',
        headers: ['Javadoc tag', 'Purpose', 'Example'],
        rows: [
          ['`@param name desc`', 'Documents a method/record parameter', '`@param celsius input in °C`'],
          ['`@return desc`', 'Documents return value', '`@return equivalent in °F`'],
          ['`@throws Type desc`', 'Documents exceptions thrown', '`@throws IllegalArgumentException below absolute zero`'],
          ['`@see Class#method`', 'Adds cross-reference link', '`@see java.util.Arrays#sort(int[])`'],
          ['`@since version`', 'Marks release when API was introduced', '`@since 21`'],
          ['`@deprecated reason`', 'Warns callers toward a replacement', '`@deprecated Use newApi() instead`'],
          ['`{@code expr}`', 'Renders inline monospace without HTML escaping', '`Returns {@code null} if absent`'],
        ],
      },

      {
        type: 'subheading',
        text: 'Backend config & timing methods (`System`)',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / cloud usage'],
        rows: [
          ['`System.getenv("PORT")`', 'Reads OS env var (`null` if unset)', '12-factor config & secrets (`DB_PASSWORD`, `API_KEY`)'],
          ['`System.getenv()`', 'Unmodifiable `Map<String, String>` of all env vars', 'Diagnostic snapshots (never log secrets!)'],
          ['`System.getProperty("user.dir")`', 'Current working directory', 'Resolving relative config/data paths'],
          ['`System.getProperty("java.io.tmpdir")`', 'OS temp folder (`/tmp` on Linux)', 'Staging temporary uploads/exports'],
          ['`System.nanoTime()`', 'Monotonic high-res clock (arbitrary origin)', 'Measuring **elapsed duration** (`end - start`) safely'],
          ['`System.currentTimeMillis()`', 'Wall-clock UTC ms since 1970 (can jump via NTP!)', 'Epoch timestamps — prefer `Instant.now()` in modern code'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Why web backends never use `Scanner(System.in)`',
        body: '`Scanner` is blocking, regex-heavy, and tied to terminal stdin — web servers read requests over HTTP/JSON controllers and emit logs through SLF4J. Keep `Scanner` / `IO.readln()` for CLI utilities and coding practice.',
      },

      { type: 'heading', id: 'self-check-ch12', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 12)',
        items: [
          {
            question: 'Does `import java.util.*;` import classes inside `java.util.concurrent`?',
            answer: '**No.** Wildcard imports are **never recursive** — they import only direct types inside `java.util`. You must add `import java.util.concurrent.*;` separately.',
          },
          {
            question: 'Why does `sc.nextLine()` immediately return an empty string after `sc.nextInt()`?',
            answer: '`nextInt()` consumes only the numeric digits and leaves the trailing newline (`\\n`) in the input buffer. The next `nextLine()` reads up to that waiting newline and returns `""`. Consume it first or always read lines via `nextLine()` + `Integer.parseInt()`.',
          },
          {
            question: 'What happens if you call `System.console().readPassword()` when running inside an IDE or with piped stdin?',
            answer: '`System.console()` returns **`null`** whenever stdin/stdout is redirected or not attached to a real interactive terminal, so calling `.readPassword()` directly throws `NullPointerException`. Always null-check first.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch12', text: 'Quick revision summary — Chapter 01 complete!' },
      {
        type: 'list',
        items: [
          'Always match **`package com.example.app;`** to directory `src/com/example/app/` and run with the dot-separated class name.',
          '`java.lang.*` is auto-imported; wildcard `.*` is **not** recursive; `import module java.base;` arrives in **Java 25**.',
          'Parse CLI `args[]` with length checks + `NumberFormatException` handling.',
          'Prefer **`nextLine()` + `parse*()`** over mixing `nextInt()`/`nextLine()`; use **`BufferedReader`** for high-speed input and **`IO.readln()`** in Java 25 compact programs.',
          'Write Javadoc (`/** ... */`) with `@param`, `@return`, and `@throws` on public APIs.',
        ],
      },
    ],
  },
};
