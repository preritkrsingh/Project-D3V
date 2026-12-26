import type { ChapterLesson } from '../../types/notes';

export const LESSONS_07_08: Record<string, ChapterLesson> = {
  'ch-7-operators-expressions': {
    chapterId: 'ch-7-operators-expressions',
    summary:
      'Complete command of every Java operator category: arithmetic & unary pre/post increment, relational vs equality, short-circuit logical evaluation, bitwise & shift tricks (including >>>), ternary expressions, and the full operator precedence & associativity table.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'arithmetic-and-unary', text: 'Arithmetic, remainder & pre/post increment' },
      {
        type: 'paragraph',
        text: 'Expressions combine variables, literals, and operators to produce a value. Java evaluates operands strictly **left-to-right** (unlike C/C++, where argument evaluation order is unspecified!). That makes Java predictable, though tricky expressions with `++` inside one line are still bad style.',
      },
      {
        type: 'code',
        title: 'Integer division, signed remainder (%), and ++/-- timing',
        language: 'java',
        code: `// Division truncates toward zero; % keeps the sign of the LEFT operand (dividend)!
System.out.println( 7 /  2);   //  3
System.out.println(-7 /  2);   // -3
System.out.println( 7 %  3);   //  1
System.out.println(-7 %  3);   // -1  (NOT +2! Watch out in circular-array indexing!)
System.out.println( 7 % -3);   //  1

// For true mathematical modulo (always non-negative for positive divisor):
System.out.println(Math.floorMod(-7, 3)); // 2

// Pre-increment (++i) vs Post-increment (i++):
int a = 5;
int b = ++a;   // increment FIRST (a becomes 6), THEN yield new value (b = 6)
System.out.println("a=" + a + ", b=" + b); // a=6, b=6

int c = 5;
int d = c++;   // yield OLD value (d = 5), THEN increment (c becomes 6)
System.out.println("c=" + c + ", d=" + d); // c=6, d=5

// Classic trick question:
int x = 5;
x = x++;       // 1) reads old 5 to RHS  2) increments x to 6  3) overwrites x back to 5!
System.out.println(x); // 5!`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Left-to-right `+` string concatenation vs addition',
        body: 'In Java, `+` evaluates left to right. **`1 + 2 + "3"`** computes `(1 + 2)` first → **`"33"`**. **`"1" + 2 + 3`** becomes `("1" + 2) + 3` → **`"123"`**. Always wrap numeric sums in parentheses inside print statements: `"Sum: " + (a + b)`.',
      },

      { type: 'heading', id: 'relational-and-equality', text: 'Relational operators & `==` vs `.equals()`' },
      {
        type: 'paragraph',
        text: '**Definition:** **`==`** checks if two boxes hold the exact same value. For **primitives**, that compares numbers (`5 == 5` is `true`). For **objects like `String`**, it compares **memory addresses** — so always use **`.equals()`** to compare text or object contents!',
      },
      {
        type: 'code',
        title: 'The #1 Java comparison bug: == on Strings vs .equals()',
        language: 'java',
        code: `String s1 = "hello";
String s2 = "hello";               // interned in String Pool -> same reference!
String s3 = new String("hello");   // forced NEW object on the Heap!

System.out.println(s1 == s2);       // true  (accidentally same address!)
System.out.println(s1 == s3);       // false (different Heap objects!)
System.out.println(s1.equals(s3));  // true  (same characters!)

// Null-safe equality check (never throws NullPointerException):
String userInput = null;
System.out.println("admin".equals(userInput)); // false (safe!)
// userInput.equals("admin")                   // THROWS NullPointerException!
// Objects.equals(userInput, "admin")          // false (best for two nullable vars)`,
      },

      { type: 'heading', id: 'logical-short-circuit', text: 'Logical operators & short-circuit evaluation' },
      {
        type: 'paragraph',
        text: '**Short-circuiting** means Java stops checking as soon as the answer is obvious: in `A && B`, if `A` is already `false`, Java skips `B` completely. That keeps guard checks like `user != null && user.isActive()` from crashing!',
      },
      {
        type: 'code',
        title: 'Short-circuit guards prevent runtime crashes',
        language: 'java',
        code: `String name = null;
int divisor = 0;

// SAFE: because name != null is false, Java NEVER runs name.length()!
if (name != null && name.length() > 3) {
    System.out.println("Long name");
}

// SAFE: because divisor == 0 is true, Java NEVER runs 10 / divisor!
if (divisor == 0 || (10 / divisor) > 2) {
    System.out.println("Guard succeeded without ArithmeticException");
}

// UNSAFE: single & evaluates BOTH sides -> NullPointerException!
// if (name != null & name.length() > 3) { ... }

// Logical XOR (true when EXACTLY ONE operand is true):
System.out.println(true ^ false);  // true
System.out.println(true ^ true);   // false

// Side-effect proof: && skips RHS; & still executes RHS!
int x = 0;
if (false && ++x > 0) {}           // x stays 0 (short-circuited!)
if (false &  ++x > 0) {}           // x becomes 1 (non-short-circuit!)
System.out.println("x = " + x);    // 1`,
      },

      { type: 'heading', id: 'bitwise-and-shift', text: 'Bitwise & shift operators (`&`, `|`, `^`, `~`, `<<`, `>>`, `>>>`)' },
      {
        type: 'paragraph',
        text: 'Bitwise operators manipulate individual binary bits of integer types (`byte`, `short`, `char`, `int`, `long` — promoted to `int`/`long` first). They shine in permission bitmasks, hashing, low-level protocols, and algorithm tricks.',
      },
      {
        type: 'table',
        headers: ['Operator', 'Name', 'Effect (example with 8-bit view)', 'Common real-world use'],
        rows: [
          ['`&`', 'Bitwise AND', '`0b1100 & 0b1010 = 0b1000` (8)', 'Test bit flag: `(flags & MASK) != 0`, check even: `(n & 1) == 0`'],
          ['`|`', 'Bitwise OR', '`0b1100 | 0b1010 = 0b1110` (14)', 'Set/combine flags: `READ | WRITE`'],
          ['`^`', 'Bitwise XOR', '`0b1100 ^ 0b1010 = 0b0110` (6)', 'Toggle flag; find single unpaired element in DSA'],
          ['`~`', 'Bitwise NOT', '`~n == -(n + 1)` (flips every bit)', 'Clear flag: `flags & ~READ`'],
          ['`<<`', 'Left shift', '`5 << 1 = 10` (shifts left, fills `0` right)', 'Fast multiply by `2^k` (beware overflow)'],
          ['`>>`', 'Signed right shift', 'Fills left with **sign bit** (`-8 >> 1 == -4`)', 'Arithmetic divide by `2^k` preserving sign'],
          ['`>>>`', 'Unsigned right shift', 'Fills left with **`0`** always', 'Safe binary-search midpoint: `(lo + hi) >>> 1`, hash mixing'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Shift distance is masked modulo 32 (for `int`) or 64 (for `long`)!',
        body: 'In Java, **`1 << 32`** does **NOT** yield `0`! The CPU/JVM masks the shift count to the bottom 5 bits (`32 & 31 == 0`), so **`1 << 32 == 1`**! Similarly, `1L << 64 == 1L`.',
      },
      {
        type: 'code',
        title: 'Bitwise flags & overflow-proof midpoint trick',
        language: 'java',
        code: `// Overflow-proof midpoint in binary search:
int lo = 1_500_000_000;
int hi = 2_000_000_000;
// int badMid = (lo + hi) / 2;   // lo + hi overflows to negative!
int goodMid   = (lo + hi) >>> 1; // unsigned shift treats sum as unsigned -> 1_750_000_000!

// Bitmask permissions
final int READ  = 1 << 0;  // 001
final int WRITE = 1 << 1;  // 010
final int EXEC  = 1 << 2;  // 100

int perms = READ | WRITE;          // 011
boolean canWrite = (perms & WRITE) != 0; // true
perms &= ~WRITE;                   // clear WRITE -> 001

// Useful Integer bit-manipulation & Math division helpers (great for DSA!)
System.out.println(Integer.bitCount(0b10110));            // 3 set bits
System.out.println(Integer.highestOneBit(20));            // 16
System.out.println(Integer.numberOfLeadingZeros(1));      // 31
System.out.println(Math.floorDiv(-7, 3));                 // -3 (floors toward -infinity)
System.out.println(Math.floorMod(-7, 3));                 // 2  (always 0..2)`,
      },

      { type: 'heading', id: 'ternary-and-precedence', text: 'Ternary operator & complete precedence table' },
      {
        type: 'paragraph',
        text: 'The **ternary conditional operator** `condition ? exprIfTrue : exprIfFalse` is a concise expression (produces a value) — unlike `if/else` (a statement). Use it for simple one-line choices; never nest ternaries deeply where an `if/else` or `switch` expression reads far more clearly.',
      },
      {
        type: 'code',
        title: 'Ternary operator (and hidden numeric promotion rule)',
        language: 'java',
        code: `int age = 20;
String label = (age >= 18) ? "Adult" : "Minor";

// Subtle unboxing/promotion trap:
Object result = true ? Integer.valueOf(1) : Double.valueOf(2.0);
System.out.println(result);             // 1.0  (promoted to Double, NOT Integer 1!)
System.out.println(result.getClass());  // class java.lang.Double`,
      },
      {
        type: 'table',
        headers: ['Tier (high → low)', 'Operators', 'Associativity'],
        rows: [
          ['1. Postfix', '`expr++`, `expr--`, `.`, `[]`, `()`', 'Left → Right'],
          ['2. Unary', '`++expr`, `--expr`, `+expr`, `-expr`, `~`, `!`', 'Right → Left'],
          ['3. Cast / `new`', '`(type)`, `new`', 'Right → Left'],
          ['4. Multiplicative', '`*`, `/`, `%`', 'Left → Right'],
          ['5. Additive', '`+`, `-`', 'Left → Right'],
          ['6. Shift', '`<<`, `>>`, `>>>`', 'Left → Right'],
          ['7. Relational', '`<`, `<=`, `>`, `>=`, `instanceof`', 'Left → Right'],
          ['8. Equality', '`==`, `!=`', 'Left → Right'],
          ['9–11. Bitwise', '`&` then `^` then `|`', 'Left → Right'],
          ['12. Logical AND', '`&&`', 'Left → Right'],
          ['13. Logical OR', '`||`', 'Left → Right'],
          ['14. Ternary', '`? :`', 'Right → Left'],
          ['15. Assignment', '`=`, `+=`, `-=`, `*=`, `/=`, `%=`, `&=`, `|=`, `^=`, `<<=`, `>>=`, `>>>=`', 'Right → Left'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Never force readers to memorize tier 9 vs tier 6',
        body: 'In production code, **`a + b << 1`** binds as `(a + b) << 1` — and **`flags & MASK == 0`** actually fails to compile because **`==` binds tighter than `&`!** Always add explicit parentheses: `(flags & MASK) == 0`.',
      },

      {
        type: 'subheading',
        text: 'Most-used comparison & bit methods in backend / DSA code',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Usage'],
        rows: [
          ['`Objects.equals(a, b)`', 'Null-safe equality (`true` if both `null`)', 'Comparing nullable DTO/entity fields & `equals()`'],
          ['`Objects.isNull(x)` / `Objects.nonNull(x)`', 'Null check predicates', 'Clean method refs: `list.stream().filter(Objects::nonNull)`'],
          ['`Math.floorDiv(a, b)` / `Math.floorMod(a, b)`', 'True mathematical division/modulo', 'Circular buffers, wraparound indexes, shard buckets'],
          ['`Integer.bitCount(n)` / `Long.bitCount(n)`', 'Counts `1` bits in binary', 'Bitmask permission counts, DP bitsets'],
          ['`Integer.numberOfTrailingZeros(n)`', 'Index of lowest set bit', 'Power-of-2 checks, Fenwick trees, allocators'],
        ],
      },

      { type: 'heading', id: 'self-check-ch7', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 7)',
        items: [
          {
            question: 'What does `System.out.println(1 + 2 + "3" + 4 + 5);` print?',
            answer: '**`"3345"`**. Left-to-right: `1 + 2` is integer `3`, then `3 + "3"` becomes `"33"`, then `"33" + 4` becomes `"334"`, then `"334" + 5` becomes `"3345"`.',
          },
          {
            question: 'Why does `if (flags & MASK == 0)` fail to compile?',
            answer: 'Equality `==` has **higher precedence** than bitwise `&`, so Java parses it as `flags & (MASK == 0)` — attempting `&` between an `int` and a `boolean`. Write `if ((flags & MASK) == 0)`.',
          },
          {
            question: 'What is the difference between `>>` and `>>>` on `-8`?',
            answer: '`**>>**` is signed right shift (preserves sign bit `1` on the left): `-8 >> 1 == -4`. `**>>>**` is unsigned right shift (shifts in `0` bits on the left): `-8 >>> 1 == 2_147_483_644`.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch7', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Java evaluates operands strictly **left-to-right**. `%` keeps the dividend’s sign — use `Math.floorMod` for circular math.',
          'Always use **`.equals()`** / `Objects.equals()` for `String` and object values; `==` compares identity on references.',
          'Use **`&&` / `||`** for short-circuit safety; single `&` / `|` always evaluate both sides.',
          'Shift counts wrap mod 32 (`int`) / 64 (`long`); use `(lo + hi) >>> 1` to avoid midpoint overflow.',
          'Parenthesize mixed bitwise/shift/comparison expressions — `==` binds tighter than `&`, `^`, `|`.',
        ],
      },
    ],
  },

  'ch-8-control-flow-switch': {
    chapterId: 'ch-8-control-flow-switch',
    summary:
      'Write clean, bug-free branching logic: if/else-if/else and the dangling-else rule, classic switch fall-through pitfalls, Java 14+ arrow switch expressions, yield, multi-label cases, compiler-enforced exhaustiveness, and previewing how pattern matching builds on switch.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'if-else-essentials', text: '`if` / `else-if` / `else` & guard clauses' },
      {
        type: 'paragraph',
        text: 'Unlike C or Python, Java’s `if (...)` condition **must strictly be type `boolean`**. Writing `if (x = 5)` is caught at compile time (unless `x` itself is a `boolean` — one reason to avoid `if (flag == true)` and just write `if (flag)`!).',
      },
      {
        type: 'code',
        title: 'Guard clauses beat deeply nested if/else pyramids',
        language: 'java',
        code: `// Deep nesting obscures the happy path
if (amount > 0) {
    if (hasBalance) {
        if (!accountLocked) {
            processPayment(amount);
        }
    }
}

// Flat guard clauses (preferred in real Java codebases):
if (amount <= 0) return;
if (!hasBalance) return;
if (accountLocked) return;
processPayment(amount);`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Always use braces `{}` on `if` / `else`',
        body: 'Omitting braces lets a future developer add a second line that silently runs **unconditionally**, and creates the classic **dangling-else** ambiguity (an `else` always pairs with the *nearest unmatched `if`*, ignoring indentation!). Always include `{}`.',
      },

      { type: 'heading', id: 'classic-switch', text: 'Classic `switch` statement & the fall-through trap' },
      {
        type: 'paragraph',
        text: 'A classic `switch` (colon syntax `:`) supports `byte`, `short`, `char`, `int` (plus their wrappers), `enum`, and `String` (since Java 7). It **cannot** switch on `long`, `float`, `double`, or `boolean`. Its biggest design flaw is **silent fall-through**: forgetting `break;` causes execution to tumble straight into the next `case` block!',
      },
      {
        type: 'code',
        title: 'Classic switch bug (missing break) vs intentional grouping',
        language: 'java',
        code: `int day = 1;
String type;

// BUG: missing break causes Monday to overwrite itself through Wednesday!
switch (day) {
    case 1:
        type = "Monday";     // falls through!
    case 2:
        type = "Tuesday";    // falls through!
    default:
        type = "Other";      // FINAL VALUE IS "Other"!
}

// Intentional fall-through grouping in Java 8:
switch (day) {
    case 1: case 2: case 3: case 4: case 5:
        type = "Weekday";
        break;
    case 6: case 7:
        type = "Weekend";
        break;
    default:
        throw new IllegalArgumentException("Invalid day: " + day);
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Null in `switch` throws `NullPointerException` (pre-Java 21)',
        body: 'Passing a `null` `String`, `enum`, or wrapper (`Integer`) into a classic `switch` immediately throws **`NullPointerException`** before checking any `case`. In Java 21+, pattern switches can handle **`case null ->`** explicitly (covered in Part 3)!',
      },

      {
        type: 'callout',
        variant: 'note',
        title: 'Rules for classic `switch` `case` labels',
        body: 'Every `case` label must be a **compile-time constant expression** (literal or `static final` constant initialized inline — never a mutable variable), must be **unique** (no duplicate labels), and must fit inside the selector type’s range (`case 200:` fails when switching on a `byte`).',
      },

      { type: 'heading', id: 'modern-switch-expressions', text: 'Modern arrow `switch` expressions (Java 14+)' },
      {
        type: 'paragraph',
        text: '**Definition:** `switch` picks one branch based on a single value. Modern arrow syntax (**`->`**, Java 14+) fixes the old `switch` bugs: **no accidental fall-through**, **no `break` spam**, and it can **return a value directly**!',
      },
      {
        type: 'list',
        items: [
          '**Zero accidental fall-through**: only the matched branch runs — no `break;` needed!',
          '**Comma-separated labels**: `case 1, 2, 3, 4, 5 ->` replaces stacked empty `case` lines.',
          '**Produces a value directly**: guarantees every branch assigns the result (no uninitialized variable bugs).',
          '**Compiler-checked exhaustiveness**: if you forget a case (or miss an `enum` constant), **`javac` refuses to compile**!',
        ],
      },
      {
        type: 'code',
        title: 'Arrow switch expression with yield for multi-line blocks',
        language: 'java',
        code: `int month = 2;
int year = 2024;

// 1. Direct expression return (comma labels + arrow)
int days = switch (month) {
    case 1, 3, 5, 7, 8, 10, 12 -> 31;
    case 4, 6, 9, 11 -> 30;
    case 2 -> {
        boolean leap = (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
        yield leap ? 29 : 28;   // 'yield' returns a value from a switch block!
    }
    default -> throw new IllegalArgumentException("Invalid month: " + month);
};

System.out.println("Days: " + days); // 29

// Note the semicolon ';' after the closing brace because it's a variable assignment!`,
      },
      {
        type: 'code',
        title: 'Exhaustive enum switch (no default needed when every constant is covered)',
        language: 'java',
        code: `enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }

Day today = Day.SAT;
String kind = switch (today) {
    case MON, TUE, WED, THU, FRI -> "Workday";
    case SAT, SUN -> "Weekend";
};
// If you later add a new enum constant, javac flags every incomplete switch!`,
      },
      {
        type: 'table',
        headers: ['Feature', 'Classic `switch` (`:`)', 'Arrow `switch` (`->`)'],
        rows: [
          ['Fall-through by default', 'Yes — needs `break`', '**No** — strictly single-arm execution'],
          ['Multiple labels per case', 'Stacked `case 1: case 2:`', 'Clean `case 1, 2 ->`'],
          ['Returns a value?', 'No (statement only)', 'Yes (expression — semicolon required)'],
          ['Multi-statement arm', 'Multiple lines ending in `break`', 'Block `{ ... yield value; }`'],
          ['Exhaustiveness checked?', 'No (statement can silently do nothing)', '**Yes** when used as an expression'],
          ['Local variable scoping', 'All cases share ONE scope (name collisions!)', 'Each `->` block gets its own clean scope'],
        ],
      },

      { type: 'heading', id: 'when-switch-vs-if', text: 'Choosing between `if/else`, ternary, and `switch`' },
      {
        type: 'list',
        items: [
          '**Ternary (`? :`)**: single simple boolean choice returning a value (`isOpen ? "Open" : "Closed"`).',
          '**`if / else-if`**: range checks (`score >= 90`), complex boolean combinations, or guard clauses.',
          '**`switch` expression**: mapping one discrete value (int, char, String, enum — and in Part 3, types & records!) to a result.',
          '**Under the hood**: for dense integer/enum cases, `javac` compiles `switch` to a **`tableswitch`** opcode — **O(1)** jump-table dispatch! Sparse constants compile to **`lookupswitch`** — **O(log n)** binary search.',
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Where this leads in Part 3',
        body: 'In **Part 3 · Modern Type System**, Java 21+ extends this exact `switch` syntax with **type patterns**, **`when` guards**, **`case null`**, and **record deconstruction** — turning `switch` into one of Java’s strongest tools for modeling domain logic.',
      },

      {
        type: 'code',
        title: 'Backend usage: mapping domain status enums to HTTP responses',
        language: 'java',
        code: `enum PaymentStatus { PENDING, PAID, FAILED, REFUNDED }

static int toHttpStatus(PaymentStatus status) {
    return switch (status) {
        case PENDING -> 202;  // Accepted (processing async)
        case PAID, REFUNDED -> 200;
        case FAILED -> 402;   // Payment Required
    };
}
// Adding EXPIRED later breaks compilation here immediately — zero silent bugs!`,
      },

      { type: 'heading', id: 'self-check-ch8', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 8)',
        items: [
          {
            question: 'Why does a `switch` expression fail to compile if you write `return 42;` inside one of its `{ ... }` arms?',
            answer: 'Inside a `switch` **expression**, you must return a value to the *switch expression itself* using **`yield 42;`**. Writing `return` is forbidden because jumping straight out of the enclosing method would break expression semantics.',
          },
          {
            question: 'Which primitive types CANNOT be used directly in a `switch` selector?',
            answer: '**`long`**, **`float`**, **`double`**, and **`boolean`**. Classic switch allows `byte`, `short`, `char`, `int` (plus wrappers), `enum`, and `String`.',
          },
          {
            question: 'What happens if you switch on a variable `String s = null;` without a `case null`?',
            answer: 'The JVM throws **`NullPointerException`** immediately before entering any case or `default` branch.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch8', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`if` requires a strict `boolean`. Always use `{}` braces and flatten deep nesting with guard clauses.',
          'Prefer **arrow `switch` expressions (Java 14+)** over classic colon `switch` to eliminate fall-through bugs and gain exhaustiveness checks.',
          'Use **`yield`** to return a value from a multi-statement `{ ... }` switch expression arm, and remember the trailing `;`.',
          'Under the hood, `javac` compiles switch into O(1) **`tableswitch`** or O(log n) **`lookupswitch`**.',
        ],
      },
    ],
  },
};
