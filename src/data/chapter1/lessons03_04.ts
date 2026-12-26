import type { ChapterLesson } from '../../types/notes';

export const LESSONS_03_04: Record<string, ChapterLesson> = {
  'ch-3-variables-scope-var': {
    chapterId: 'ch-3-variables-scope-var',
    summary:
      'Start with the foundation every value sits inside: what a variable actually is in memory, declaration vs initialization, legal identifier rules, variable kinds and lexical scope, definite assignment, final constants, shadowing, and modern local type inference with var.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'why-variables-first', text: 'Why variables come before data types' },
      {
        type: 'paragraph',
        text: '**Definition:** A **variable** is a **labeled box** in memory that holds one value. Every box has a **name** (label), a **type** (what fits inside), and a **scope** (where in your code you can open it).',
      },
      {
        type: 'code',
        title: 'Declaring, initializing, and reassigning a variable',
        language: 'java',
        code: `// 1. Declaration — reserves a named slot of type int (no value yet!)
int score;

// 2. Assignment / Initialization — writes the first value into the slot
score = 10;

// 3. Combined declaration + initialization (preferred whenever possible)
int maxScore = 100;

// 4. Reassignment — overwrites the existing value (type stays int forever)
score = 42;
score = score + 8;  // reads 42, computes 50, stores 50 back into score

System.out.println(score);     // 50
System.out.println(maxScore);  // 100`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Assignment `=` is NOT mathematical equality',
        body: 'In math, `score = score + 8` is impossible. In Java, `=` always means **“evaluate the right-hand side completely, then copy the resulting value into the variable on the left-hand side.”** Java uses `==` to test equality (covered in Lesson 7).',
      },

      { type: 'heading', id: 'identifiers-and-naming', text: 'Identifiers, reserved keywords & naming conventions' },
      {
        type: 'paragraph',
        text: 'An **identifier** is any name you invent for a variable, method, class, or package. Java enforces strict compiler rules on valid identifiers, plus strong community conventions that every Java codebase follows.',
      },
      {
        type: 'table',
        headers: ['Rule category', 'Requirement or convention', 'Examples'],
        rows: [
          ['Allowed start character', 'Letter (`a-z`, `A-Z`, Unicode letters), underscore `_`, or currency `$` (avoid `$` — reserved for generated code)', 'Valid: `age`, `_count`, `café` · Invalid: `2fast`, `my-var`'],
          ['Subsequent characters', 'Letters, digits (`0-9`), `_`, or `$` (no spaces or hyphens)', 'Valid: `user2Id`, `total_sum` · Invalid: `user name`'],
          ['Case sensitivity', '`score` and `Score` are completely different variables', '`count != Count != COUNT`'],
          ['Reserved words banned', 'Cannot use keywords (`int`, `class`, `if`, `for`, `return`, `static`, `new`, `void`) or literals (`true`, `false`, `null`)', 'Invalid: `int class = 5;`'],
          ['Java 9+ single `_`', 'A lone underscore `_` is a reserved unnamed variable/pattern token (finalized in Java 22)', 'Valid for ignored vars in Java 22+: `for (var _ : items)` — cannot read it'],
          ['Local variables & fields', '`lowerCamelCase` — descriptive nouns', '`itemCount`, `isReady`, `httpTimeoutMs`'],
          ['Constants (`static final`)', '`UPPER_SNAKE_CASE`', '`MAX_RETRIES`, `DEFAULT_PORT`, `PI`'],
          ['Classes / Records / Enums', '`UpperCamelCase` (`PascalCase`)', '`BankAccount`, `OrderStatus`'],
        ],
      },
      {
        type: 'table',
        headers: ['Keyword group', 'Reserved keywords (all 51 + 3 literals)'],
        rows: [
          ['Primitive types (8)', '`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`'],
          ['Control flow (11)', '`if`, `else`, `switch`, `case`, `default`, `for`, `while`, `do`, `break`, `continue`, `return`'],
          ['Modifiers (11)', '`public`, `protected`, `private`, `static`, `final`, `abstract`, `synchronized`, `volatile`, `transient`, `native`, `strictfp`'],
          ['Class & OOP (10)', '`class`, `interface`, `enum`, `extends`, `implements`, `new`, `this`, `super`, `instanceof`, `void`'],
          ['Exceptions (5)', '`try`, `catch`, `finally`, `throw`, `throws`'],
          ['Packages & misc (4)', '`package`, `import`, `assert`, `_` *(unnamed var, Java 9+ reserved)*'],
          ['Unused reserved (2)', '`goto`, `const` *(cannot be used as identifiers)*'],
          ['Literals (3)', '`true`, `false`, `null`'],
          ['Contextual (Java 9–21)', '`var`, `yield`, `record`, `sealed`, `non-sealed`, `permits`, `when`, `module`, `open`, `opens`, `exports`, `requires`, `uses`, `provides`, `to`, `with`, `transitive`'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: '`var` is a contextual type name, NOT a keyword',
        body: 'Because Java keeps strict backward compatibility, you can technically name a variable `int var = 10;` in existing code — though you obviously shouldn’t! `var` only triggers type inference when placed in a local variable type position.',
      },

      { type: 'heading', id: 'variable-kinds-and-scope', text: 'The 4 kinds of variables, lifetimes & scope' },
      {
        type: 'paragraph',
        text: 'Where you declare a variable determines **who can see it**, **whether Java initializes it automatically**, and **which memory area holds it**. Every variable in Java uses **lexical (block) scope**: it exists only from the line where it is declared until the closing curly brace `}` of its enclosing block.',
      },
      {
        type: 'table',
        headers: ['Kind', 'Where declared', 'Default value if uninitialized?', 'Memory & lifetime'],
        rows: [
          ['**Local variable**', 'Inside a method, constructor, loop, or `{}` block', '**NONE** — compiler error if read before assignment', 'Current thread’s **Stack frame**; destroyed when block/method returns'],
          ['**Parameter**', 'Inside a method or constructor `(...)` signature', 'Initialized by the caller’s argument', 'Current thread’s **Stack frame**; destroyed when method returns'],
          ['**Instance variable (field)**', 'Directly inside a class, *without* `static`', 'Yes (`0`, `0.0`, `false`, `\\u0000`, `null`)', '**Heap** inside each object; lives until object is garbage-collected'],
          ['**Static (class) variable**', 'Directly inside a class, *with* `static`', 'Yes (`0`, `0.0`, `false`, `\\u0000`, `null`)', 'Shared across all instances; lives as long as the class stays loaded'],
        ],
      },
      {
        type: 'code',
        title: 'Block scope and lifetime visualized',
        language: 'java',
        code: `public class ScopeDemo {
    static int appUsers = 0;        // static: shared by the entire class
    int instanceScore = 0;          // instance: separate copy per object

    public void play(int bonus) {   // parameter: scoped to play()
        int total = bonus;          // local: visible inside play()

        if (total > 0) {
            int multiplier = 2;     // block-local: visible ONLY inside this if { }
            total = total * multiplier;
            System.out.println(total);
        }

        // System.out.println(multiplier); // COMPILE ERROR: cannot find symbol!
        // 'multiplier' went out of scope at the closing brace above.
    }
}`,
      },

      { type: 'heading', id: 'definite-assignment', text: 'Definite assignment (why locals have no defaults)' },
      {
        type: 'paragraph',
        text: 'Java refuses to let you read a local variable before you put a value inside it. Think of it as the compiler catching an **empty box** before your program runs and crashes with nonsense.',
      },
      {
        type: 'code',
        title: 'Definite assignment passes vs fails',
        language: 'java',
        code: `// FAILS TO COMPILE — 'message' might not be initialized if flag is false
int flag = 1;
String message;
if (flag == 1) {
    message = "One";
}
// System.out.println(message); // COMPILE ERROR: variable message might not have been initialized

// PASSES — compiler proves BOTH branches assign before reading
String result;
if (flag == 1) {
    result = "One";
} else {
    result = "Other";
}
System.out.println(result); // OK: "One"`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'No duplicate local names in nested blocks (unlike C/C++)',
        body: 'In Java, you **cannot** redeclare a local variable with the same name inside a nested block (`if`, `for`, `{}`): `int x = 1; { int x = 2; }` is a **compile error**. However, a local variable *is* allowed to **shadow** an instance or static field with the same name — use `this.x` to access the shadowed field unambiguously.',
      },
      {
        type: 'code',
        title: 'Field shadowing with this.x & unnamed variable _ (Java 22+)',
        language: 'java',
        code: `public class ShadowDemo {
    int count = 100;                        // instance field

    void update(int count) {                // parameter shadows field 'count'
        System.out.println(count);          // prints parameter (e.g. 5)
        System.out.println(this.count);     // prints field (100)
        this.count = count;                 // copies parameter into field
    }

    int countItems(String[] items) {
        int total = 0;
        for (String _ : items) {            // Java 22+: '_' ignores unused variable
            total++;
        }
        return total;
    }
}`,
      },

      { type: 'heading', id: 'final-constants', text: '`final` variables, blank finals & true constants' },
      {
        type: 'paragraph',
        text: 'Marking a variable **`final`** tells the compiler it can be assigned **at most once**. After that first write, attempting to reassign it fails at compile time. This eliminates accidental state mutations and makes code vastly easier to reason about.',
      },
      {
        type: 'code',
        title: 'final, blank final, and static final constants',
        language: 'java',
        code: `final int DAYS_IN_WEEK = 7;          // assigned immediately
// DAYS_IN_WEEK = 8;                 // COMPILE ERROR: cannot assign a value to final variable

// Blank final: declared first, assigned ONCE later before reading
final String tier;
int points = 1500;
if (points >= 1000) {
    tier = "Gold";
} else {
    tier = "Standard";
}
System.out.println(tier);            // Gold (now locked permanently)

// Class-wide compile-time constant (convention: UPPER_SNAKE_CASE)
// public static final double TAX_RATE = 0.18;`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Crucial distinction: `final` locks the variable, NOT mutable contents',
        body: 'For a reference variable (like an array or object, covered in Lessons 10 & OOP), `final` prevents pointing the variable at a *different* object, but it does **not** freeze the contents inside that object. We will revisit this when comparing immutable values with `final` references.',
      },

      { type: 'heading', id: 'local-var-inference', text: 'Local variable type inference with `var` (Java 10+)' },
      {
        type: 'paragraph',
        text: '**Definition:** `var` lets Java **figure out a local variable’s type automatically** from the value on the right side. Java is still strictly typed — once `var count = 42;` becomes an `int`, it stays an `int` forever.',
      },
      {
        type: 'code',
        title: 'Where `var` works — and where it is forbidden',
        language: 'java',
        code: `// VALID: type is crystal clear at compile time
var count = 42;                 // inferred as int
var price = 19.99;              // inferred as double
var name = "Aarav";             // inferred as String
var active = true;              // inferred as boolean

// count = "forty-two";         // COMPILE ERROR: incompatible types!
                                // 'count' is permanently int, NOT dynamic!

// FORBIDDEN places for var:
// var uninitialized;           // ERROR: cannot infer type without initializer
// var nothing = null;          // ERROR: null has no concrete type
// var a = 1, b = 2;            // ERROR: compound declarations not allowed with var
// var nums = {1, 2, 3};        // ERROR: array initializer needs explicit type (new int[]{1, 2, 3})
// class Demo { var x = 1; }    // ERROR: NOT allowed on fields, parameters, or return types`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Style guideline: optimize for the reader, not keystrokes',
        body: 'Use `var` when the type is **already obvious from the right side** (`var builder = new StringBuilder();`) or painfully verbose in generic types. Avoid `var` when it hides an important distinction (`var result = compute();` — is `result` an `int`, `long`, `double`, or `Optional`?).',
      },

      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Backend rule: avoid mutable `static` fields & stateful singletons',
        body: 'In web backends (Spring Boot, Servlets, Netty), **hundreds of threads share one JVM**. A mutable `static` counter or field (`static User currentUser;`) causes **race conditions and cross-user data leaks**! Keep `static` strictly for immutable constants (`static final`), and use **`ThreadLocal`** or **`ScopedValue`** (Java 25, preferred with virtual threads) for per-request context like trace IDs.',
      },

      { type: 'heading', id: 'self-check-ch3', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 3)',
        items: [
          {
            question: 'Does `var x = 10;` turn Java into a dynamically typed language like JavaScript or Python?',
            answer: 'No. **`var` is purely compile-time type inference**. The bytecode generated for `var x = 10;` is byte-for-byte identical to `int x = 10;`. Reassigning `x = "hello"` fails to compile.',
          },
          {
            question: 'Why does Java give default values (`0`, `false`, `null`) to class fields, but refuse to compile when reading an uninitialized local variable?',
            answer: 'Local variables live on the stack inside a single method where the compiler can trace every branch cheaply with **definite assignment** to catch forgotten initializations immediately. Fields can be set across arbitrary constructors, reflection, or methods, so the JVM guarantees clean zeroed heap memory instead of exposing leftover garbage bytes.',
          },
          {
            question: 'Is `final int x; x = 5;` valid if `x` is a local variable?',
            answer: 'Yes — that is a **blank final** variable. As long as every execution path assigns `x` **exactly once** before reading it, it compiles cleanly.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch3', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'A variable is a named storage slot with a fixed **type**, **name**, and **lexical scope**.',
          'Naming: `lowerCamelCase` for variables/fields, `UPPER_SNAKE_CASE` for `static final` constants, avoid `$` and lone `_` (unnamed variable since Java 22).',
          'Locals & parameters live on the **Stack** with **no default value** (definite assignment enforced). Instance & static fields live with objects/classes and receive zero/false/`null` defaults.',
          '`final` prevents reassigning the variable slot itself; blank finals can be assigned once later.',
          '`var` (Java 10+) works only for immediately initialized local variables (never fields, parameters, returns, or `null` initializers).',
        ],
      },
    ],
  },

  'ch-4-primitives-types': {
    chapterId: 'ch-4-primitives-types',
    summary:
      'Master every one of Java’s 8 primitive data types now that you know how variables hold values: static vs strong typing, exact bit widths & ranges, integer/floating/boolean literals, number bases & underscores, how two’s complement works under the hood, and IEEE 754 floating-point quirks.',
    readTime: '18 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'two-worlds-of-types', text: 'Static, strong typing & Java’s two type worlds' },
      {
        type: 'paragraph',
        text: '**Definition:** Every variable in Java has a fixed **data type** checked before running (so you can’t accidentally add text to a number). Java splits types into two simple groups:',
      },
      {
        type: 'list',
        items: [
          '**Primitive types (8 total)**: store the **actual value directly** in the box (like writing `42` on a sticky note). Fixed size everywhere and never `null`.',
          '**Reference types (objects, arrays, `String`)**: store the **address** pointing to the real object in memory (like a house address written on the sticky note). Can be `null` (pointing nowhere).',
        ],
      },
      {
        type: 'diagram',
        variant: 'stack-vs-heap',
        title: 'Direct value storage vs reference storage',
        caption: 'Primitive variables hold raw bits right inside the Stack Frame; reference variables hold a memory address pointing to an object on the Heap.',
      },

      { type: 'heading', id: 'all-8-primitives', text: 'All 8 primitive types at a glance' },
      {
        type: 'paragraph',
        text: 'Every Java programmer should know the bit width, default value (when used as a field), literal suffix, and practical range of all eight primitives by heart.',
      },
      {
        type: 'table',
        headers: ['Type', 'Bits', 'Default (field)', 'Exact range / values', 'Literal suffix & typical use'],
        rows: [
          ['`byte`', '8 (signed)', '`0`', '`-128` to `127` (`-2^7` to `2^7-1`)', 'Raw binary streams, compact byte buffers, network packets'],
          ['`short`', '16 (signed)', '`0`', '`-32,768` to `32,767`', 'Rare; compact legacy/audio arrays (16-bit PCM)'],
          ['`int`', '32 (signed)', '`0`', '`-2,147,483,648` to `2,147,483,647` (~±2.14B)', '**Default integer literal** — counters, indexes, general math'],
          ['`long`', '64 (signed)', '`0L`', '`-9.22 × 10^18` to `9.22 × 10^18`', 'Requires **`L`** suffix (`10_000_000_000L`) — IDs, epoch timestamps, file sizes'],
          ['`float`', '32 (IEEE 754)', '`0.0f`', '~±3.4×10³⁸ (~6–7 significant digits)', 'Requires **`f` / `F`** suffix (`3.14f`) — GPUs, memory-tight ML/game buffers'],
          ['`double`', '64 (IEEE 754)', '`0.0d`', '~±1.8×10³⁰⁸ (~15–17 significant digits)', '**Default decimal literal** — scientific & general floating math'],
          ['`char`', '16 (unsigned)', '`\\u0000` (0)', '`0` to `65,535` (`\\u0000`–`\\uFFFF`)', 'Single UTF-16 code unit (deep dive in Lesson 5!)'],
          ['`boolean`', 'JVM-dependent*', '`false`', '`true` or `false` ONLY', 'Logical flags & conditions (*never convertible to/from `int`!)'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'How big is a `boolean` in memory?',
        body: 'The JVM specification does not fix `boolean` to 1 bit. In HotSpot, a standalone `boolean` field or `boolean[]` element typically uses **1 byte (8 bits)**, and on the operand stack booleans compile down to 32-bit `int` instructions (`iconst_0` / `iconst_1`).',
      },
      {
        type: 'code',
        title: 'Inspecting built-in primitive constants via wrapper classes',
        language: 'java',
        code: `System.out.println("byte:   " + Byte.MIN_VALUE + " to " + Byte.MAX_VALUE);
System.out.println("int:    " + Integer.MIN_VALUE + " to " + Integer.MAX_VALUE);
System.out.println("long:   " + Long.MIN_VALUE + " to " + Long.MAX_VALUE);
System.out.println("int bits: " + Integer.SIZE + " (" + Integer.BYTES + " bytes)");
System.out.println("double max: " + Double.MAX_VALUE);`,
      },

      { type: 'heading', id: 'literals-and-bases', text: 'Literals, number bases & underscores' },
      {
        type: 'paragraph',
        text: 'A **literal** is a fixed value written directly in source code (like `42`, `3.14`, `true`, `\'A\'`). Java supports four integer bases and readability underscores (Java 7+):',
      },
      {
        type: 'code',
        title: 'All numeric literal formats in Java',
        language: 'java',
        code: `// Integer bases — all four lines store the exact same value (decimal 42)
int decimal = 42;
int binary  = 0b101010;      // prefix 0b or 0B (Java 7+)
int octal   = 052;           // leading zero = OCTAL! (Watch out for 010 == 8!)
int hex     = 0x2A;          // prefix 0x or 0X (0-9, A-F case-insensitive)

// Readability underscores (Java 7+) — compiler ignores them completely
long worldPopulation = 8_100_000_000L;  // ALWAYS use uppercase L, never lowercase l!
int colorMask        = 0xFF_80_00_FF;
double avogadro      = 6.022_140_76e23; // scientific notation (e / E)

// Floating-point suffixes
float ratio   = 0.75f;       // without 'f', 0.75 is a double -> COMPILE ERROR!
double weight = 72.5;        // double is default ('d' suffix optional)

// Illegal underscore placements (all fail to compile):
// int bad1 = _100;          // cannot start with _
// int bad2 = 100_;          // cannot end with _
// double bad3 = 3_.14;      // cannot sit next to decimal point
// long bad4 = 100_L;        // cannot sit next to type suffix`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'The silent octal trap (`010` is `8`, not `10`!)',
        body: 'In Java, **any integer literal starting with a leading `0` (followed by digits 0–7) is interpreted in base 8 (octal)**. Writing `int zip = 012;` assigns **`10`**, and `int month = 08;` fails to compile because `8` is not a valid octal digit! Never zero-pad numeric literals.',
      },

      { type: 'heading', id: 'twos-complement', text: 'Under the hood: two’s complement & silent overflow' },
      {
        type: 'paragraph',
        text: 'Whole numbers in Java have a **fixed maximum and minimum**, like a **car odometer**: go 1 past the maximum (`Integer.MAX_VALUE`), and it silently flips around to the smallest negative number without throwing an error!',
      },
      {
        type: 'diagram',
        variant: 'twos-complement-wrap',
        title: '8-bit signed byte wraparound (car odometer effect)',
        caption: 'Click "Add +1 (overflow)" to see the carry flip the sign bit from 0 to 1, wrapping +127 directly to -128 without throwing an exception.',
      },
      {
        type: 'code',
        title: 'Safe arithmetic: detecting overflow with Math.*Exact (Java 8+)',
        language: 'java',
        code: `int big = Integer.MAX_VALUE;
System.out.println(big + 1);           // -2147483648 (silent bug!)

// Math.addExact / multiplyExact / subtractExact throw ArithmeticException instead:
try {
    int safe = Math.addExact(big, 1);
    System.out.println(safe);
} catch (ArithmeticException ex) {
    System.out.println("Overflow detected safely!");
}`,
      },

      { type: 'heading', id: 'ieee-754', text: 'Under the hood: IEEE 754 floating-point pitfalls' },
      {
        type: 'paragraph',
        text: 'Computers store decimal numbers (`float`, `double`) in **binary (base 2)**. Just like `1/3` never ends cleanly in base 10 (`0.3333...`), `0.1` and `0.2` don’t end cleanly in binary — so `0.1 + 0.2` gives `0.30000000000000004`. **Never use `double` for money** — use `BigDecimal` or integer cents!',
      },
      {
        type: 'code',
        title: 'Why 0.1 + 0.2 != 0.3 and special IEEE 754 values',
        language: 'java',
        code: `double sum = 0.1 + 0.2;
System.out.println(sum);                // 0.30000000000000004
System.out.println(sum == 0.3);         // false!

// Fix 1: compare floats within an epsilon tolerance
double eps = 1e-9;
System.out.println(Math.abs(sum - 0.3) < eps); // true

// Fix 2: for money & exact decimal math, ALWAYS use BigDecimal with String constructor
// (covered in Part 4 · Core APIs)

// Special IEEE 754 values (NO exception thrown for double division by zero!)
System.out.println(1.0 / 0.0);          // Infinity
System.out.println(-1.0 / 0.0);         // -Infinity
System.out.println(0.0 / 0.0);          // NaN (Not a Number)
System.out.println(Double.NaN == Double.NaN);       // false! (IEEE 754 rule)
System.out.println(Double.isNaN(0.0 / 0.0));        // true  (always use Double.isNaN)
System.out.println(-0.0 == 0.0);                    // true`,
      },
      {
        type: 'table',
        headers: ['IEEE 754 type', 'Sign bit', 'Exponent bits', 'Mantissa (fraction)', 'Decimal precision'],
        rows: [
          ['`float` (32 bits)', '1 bit', '8 bits (bias 127)', '23 bits (24 effective)', '~6–7 significant digits'],
          ['`double` (64 bits)', '1 bit', '11 bits (bias 1023)', '52 bits (53 effective)', '~15–17 significant digits'],
        ],
      },
      {
        type: 'table',
        headers: ['Comparison expression', 'Result', 'Why'],
        rows: [
          ['`Double.NaN == Double.NaN`', '`false`', 'IEEE 754 says NaN never equals anything, including itself'],
          ['`Double.compare(NaN, NaN)`', '`0`', 'Total ordering for sorting & `Collections`'],
          ['`-0.0 == 0.0`', '`true`', 'Numeric equality treats both zeros identically'],
          ['`Double.compare(-0.0, 0.0)`', '`-1`', 'Distinguishes `-0.0 < +0.0` for consistent `Map`/`Set` ordering'],
        ],
      },

      { type: 'callout',
        variant: 'gotcha',
        title: 'Integer `1 / 0` vs floating-point `1.0 / 0.0`',
        body: 'Dividing an `int` or `long` by `0` throws **`ArithmeticException: / by zero`** immediately. Dividing a `float` or `double` by `0.0` **never throws** — it silently produces `Infinity`, `-Infinity`, or `NaN` (for `0.0 / 0.0`).',
      },
      { type: 'heading', id: 'math-and-numeric-helpers', text: 'Essential `Math` & numeric conversion methods' },
      {
        type: 'table',
        headers: ['Method', 'Purpose', 'Example → Output'],
        rows: [
          ['`Math.abs(x)` / `absExact(x)`', 'Absolute value (`absExact` throws on `MIN_VALUE`, Java 15+)', '`Math.abs(-7)` → `7`'],
          ['`Math.min(a, b)` / `max(a, b)`', 'Smaller or larger of two values', '`Math.max(4, 9)` → `9`'],
          ['`Math.clamp(val, min, max)`', 'Restricts value into `[min, max]` (Java 21+)', '`Math.clamp(120, 0, 100)` → `100`'],
          ['`Math.pow(a, b)` / `sqrt(x)` / `cbrt(x)`', 'Power, square root, cube root (returns `double`)', '`Math.pow(2, 10)` → `1024.0`'],
          ['`Math.round(x)` / `floor(x)` / `ceil(x)`', 'Nearest integer, round down, round up', '`Math.floor(3.9)` → `3.0`'],
          ['`Math.addExact` / `multiplyExact`', 'Arithmetic that throws `ArithmeticException` on overflow', '`Math.addExact(MAX, 1)` → throws'],
          ['`Math.random()`', 'Pseudorandom `double` in `[0.0, 1.0)`', '`(int)(Math.random() * 6) + 1` → `1..6`'],
          ['`Integer.toBinaryString` / `toHexString`', 'Formats integer as base-2 or base-16 string', '`Integer.toHexString(255)` → `"ff"`'],
          ['`Integer.parseInt(s, radix)`', 'Parses text in base 10, 2, or 16 to `int`', '`Integer.parseInt("1010", 2)` → `10`'],
          ['`Double.isNaN` / `isInfinite` / `isFinite`', 'Safe IEEE 754 special-value checks', '`Double.isFinite(1.0 / 0.0)` → `false`'],
        ],
      },
      {
        type: 'code',
        title: 'Using Math, Integer, and Double helpers in practice',
        language: 'java',
        code: `System.out.println(Math.clamp(150, 0, 100));          // 100 (Java 21+)
System.out.println(Math.round(3.5));                  // 4 (returns long for double!)
System.out.println(Math.ceil(3.1));                   // 4.0
System.out.println(Math.floor(-3.1));                 // -4.0 (toward -infinity!)
System.out.println(Math.sqrt(81));                    // 9.0
System.out.println(Integer.toBinaryString(42));       // "101010"
System.out.println(Integer.parseInt("FF", 16));       // 255
System.out.println(Integer.compare(10, 20));          // -1 (no subtraction overflow!)
System.out.println(Double.isInfinite(1.0 / 0.0));     // true`,
      },

      {
        type: 'table',
        headers: ['Most-used wrapper method', 'What it does', 'Backend / API usage'],
        rows: [
          ['`Integer.parseInt(s)` / `Long.parseLong(s)`', 'Parses `String` → primitive (`NumberFormatException` if invalid)', 'Parse path/query IDs; map failure to HTTP `400`'],
          ['`Integer.valueOf(s)` / `Long.valueOf(s)`', 'Parses `String` → boxed wrapper (caches `-128..127`)', 'DTO/Map keys & nullable fields'],
          ['`Integer.compare(a, b)` / `Long.compare(a, b)`', 'Overflow-safe `-1 / 0 / 1` comparator', 'Sorting IDs/timestamps (never `a - b`!)'],
          ['`Double.parseDouble(s)`', 'Parses decimal text → `double`', 'Non-financial metrics/coords (validate `Double.isFinite`)'],
          ['`Boolean.parseBoolean(s)`', 'Returns `true` **only** for `"true"` (case-insensitive)', 'Env/config flags (`"yes"` or `"1"` silently become `false`!)'],
          ['`Integer.parseUnsignedInt` / `Long.toUnsignedString`', 'Unsigned 32/64-bit parsing & display', 'Checksums, bitsets, binary protocol fields'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend rule: `long` for IDs, `BigDecimal` / cents for money',
        body: 'Database `BIGINT` primary keys map to **`long`/`Long`** (never `int`, which overflows at 2.1B rows!). Prices, balances, and tax rates must use **`BigDecimal`** (with `String` constructor) or `long` minor units (cents/paise) — never `float`/`double`.',
      },

      { type: 'heading', id: 'self-check-ch4', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 4)',
        items: [
          {
            question: 'Why does `long pop = 8_000_000_000;` fail to compile even though `long` easily holds 8 billion?',
            answer: 'Because integer literals without a suffix are always parsed as **`int`** first (max ~2.14 billion). Add the **`L`** suffix (`8_000_000_000L`) so `javac` parses it as a `long` literal.',
          },
          {
            question: 'What does `0.1 + 0.2 == 0.3` evaluate to, and what should you use for banking/currency?',
            answer: 'It evaluates to **`false`** (`0.30000000000000004`). For money, use **`BigDecimal`** constructed from a `String` (e.g., `new BigDecimal("0.1")`) or store minor units as `long` cents/paise.',
          },
          {
            question: 'What does `Math.abs(Integer.MIN_VALUE)` return in Java?',
            answer: 'It returns **`Integer.MIN_VALUE`** (`-2_147_483_648`, still negative!) because `+2_147_483_648` does not fit in a signed 32-bit `int` under two’s complement. Use `Math.absExact` (Java 15+) if you want an exception instead of wraparound.',
          },
          {
            question: 'Can you test if `x` is NaN by writing `x == Double.NaN`?',
            answer: 'No — under IEEE 754, **`NaN` is never equal to anything, including itself**, so `x == Double.NaN` is always `false`. Always call `Double.isNaN(x)` (or `Float.isNaN`).',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch4', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Java has **8 primitives** storing raw bits directly: `byte` (8), `short` (16), `int` (32), `long` (64), `float` (32), `double` (64), `char` (16 unsigned), `boolean`.',
          'Integer literals default to `int` (append **`L`** for `long`); decimals default to `double` (append **`f`** for `float`).',
          'Bases: decimal, `0b` binary, `0x` hex, and leading `0` octal (**avoid accidental leading zeros!**).',
          'Signed integers use **two’s complement** and overflow silently — use `Math.addExact` / `multiplyExact` when overflow must fail loudly.',
          'Never compare money with `double` or test `NaN` with `==` — use `BigDecimal` / epsilon tolerance and `Double.isNaN()`.',
        ],
      },
    ],
  },
};
