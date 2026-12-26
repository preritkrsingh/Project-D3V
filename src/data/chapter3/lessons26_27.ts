import type { ChapterLesson } from '../../types/notes';

export const LESSONS_26_27: Record<string, ChapterLesson> = {
  'ch-26-wrappers-boxing': {
    chapterId: 'ch-26-wrappers-boxing',
    summary:
      'Every primitive has a heap-allocated immutable wrapper class so it can live in generics, collections, and nullable APIs. Understanding autoboxing cost, IntegerCache identity traps, ternary unboxing NPEs, and parsing APIs prevents subtle production bugs.',
    readTime: '14 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'why-wrappers', text: 'Why wrapper classes exist & the 8 pairs' },
      {
        type: 'paragraph',
        text: '**Definition:** A **wrapper class** (like `Integer` for `int`) puts a primitive value inside an object box so it can go into `List<Integer>`, `Map`, or hold `null`. **Careful:** comparing two `Integer`s with `==` checks box addresses — always use **`.equals()`**!',
      },
      {
        type: 'table',
        headers: ['Primitive', 'Wrapper class', 'Superclass', 'Default cache range (JLS)', 'Parse method'],
        rows: [
          ['`byte`', '`Byte`', '`Number`', 'All values (`-128..127`)', '`Byte.parseByte(s)`'],
          ['`short`', '`Short`', '`Number`', '`-128..127`', '`Short.parseShort(s)`'],
          ['`int`', '`Integer`', '`Number`', '`-128..127` (tunable via `-XX:AutoBoxCacheMax`)', '`Integer.parseInt(s)`'],
          ['`long`', '`Long`', '`Number`', '`-128..127`', '`Long.parseLong(s)`'],
          ['`float`', '`Float`', '`Number`', 'None (no cache)', '`Float.parseFloat(s)`'],
          ['`double`', '`Double`', '`Number`', 'None (no cache)', '`Double.parseDouble(s)`'],
          ['`char`', '`Character`', '`Object`', '`\\u0000.. \\u007f` (`0..127`)', '`s.charAt(0)`'],
          ['`boolean`', '`Boolean`', '`Object`', '`TRUE` and `FALSE` singletons', '`Boolean.parseBoolean(s)`'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'All numeric wrappers extend `java.lang.Number`',
        body: '`Byte`, `Short`, `Integer`, `Long`, `Float`, `Double` (plus `BigInteger`, `BigDecimal`, `AtomicInteger`) extend `Number`, which provides `byteValue()`, `shortValue()`, `intValue()`, `longValue()`, `floatValue()`, and `doubleValue()`. `Boolean` and `Character` extend `Object` directly. Every wrapper implements `Comparable<Self>` and `Serializable`.',
      },
      { type: 'heading', id: 'caching-identity', text: 'Autoboxing cache & the == vs equals() trap' },
      {
        type: 'paragraph',
        text: '**Autoboxing** automatically converts `int` → `Integer` when needed. Java reuses cached boxes for numbers **`-128` to `127`** only — so `==` works by luck at `127` and breaks silently at `128`!',
      },
      {
        type: 'diagram',
        variant: 'autoboxing-cache',
        title: 'IntegerCache [-128..127] vs Separate Heap Objects',
        caption: 'Select a value to inspect whether two autoboxed Integer variables share a cached reference or allocate distinct objects on the Heap.',
      },
      {
        type: 'code',
        title: 'WrapperIdentityAndCache.java',
        language: 'java',
        code: `public class WrapperIdentityAndCache {
    public static void main(String[] args) {
        Integer a = 127;                // Integer.valueOf(127) -> cached
        Integer b = 127;                // same reference
        System.out.println(a == b);     // true (accidentally!)

        Integer c = 128;                // Integer.valueOf(128) -> new heap object
        Integer d = 128;                // another heap object
        System.out.println(c == d);     // false! different identity
        System.out.println(c.equals(d));// true  (ALWAYS compare wrappers with equals)

        // Compare with null safety
        Integer maybe = null;
        System.out.println(java.util.Objects.equals(c, maybe)); // false, no NPE

        // Mixed primitive + wrapper unboxes the wrapper and compares values
        int p = 128;
        System.out.println(c == p);     // true (c.intValue() == p)
        // WARNING: if maybe is null, (maybe == p) throws NullPointerException!
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never rely on -XX:AutoBoxCacheMax for correctness',
        body: 'You can raise the upper bound of `IntegerCache` via `-XX:AutoBoxCacheMax=1000` (or `-Djava.lang.Integer.IntegerCache.high=1000`), which only affects `Integer`, never `Long`, `Short`, or `Byte`. Always use `.equals()` or `Objects.equals()`, never `==`, on wrapper types.',
      },
      { type: 'heading', id: 'boxing-cost-overloads', text: 'Autoboxing cost, overload traps & List.remove' },
      {
        type: 'paragraph',
        text: 'Each boxed `Integer` occupies 16 bytes on a 64-bit JVM with compressed oops (12-byte object header + 4-byte `int`) versus 4 bytes for a primitive `int`. Summing into a `Long` inside a hot loop allocates millions of short-lived objects and destroys CPU cache locality.',
      },
      {
        type: 'code',
        title: 'BoxingCostAndOverloads.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class BoxingCostAndOverloads {
    static long sumFast(int n) {
        long sum = 0L;                  // primitive accumulator: zero allocations
        for (int i = 0; i < n; i++) sum += i;
        return sum;
    }

    static long sumSlow(int n) {
        Long sum = 0L;                  // BOXED accumulator: creates n Long objects!
        for (int i = 0; i < n; i++) {
            sum += i;                   // Long.valueOf(sum.longValue() + i)
        }
        return sum;
    }

    // Overload resolution order: exact primitive -> widening -> boxing -> varargs
    static void pick(long x)    { System.out.println("widened to long"); }
    static void pick(Integer x) { System.out.println("boxed to Integer"); }

    public static void main(String[] args) {
        int val = 42;
        pick(val);                      // prints "widened to long" (NOT boxed!)

        // Classic List<Integer>.remove trap:
        List<Integer> nums = new ArrayList<>(List.of(10, 20, 30));
        nums.remove(1);                 // removes INDEX 1 -> value 20!
        nums.remove(Integer.valueOf(10)); // removes ELEMENT 10!
        System.out.println(nums);       // [30]

        // Widening + boxing CANNOT happen together in one step!
        // Long wideBox = 10;           // COMPILE ERROR (int cannot widen to long AND box to Long)
        Long wideBoxOk = 10L;           // OK: exact match long -> Long
        Number numOk = 10;              // OK: int boxes to Integer, which widens to Number
        System.out.println(wideBoxOk + ", " + numOk);
    }
}`,
      },
      { type: 'heading', id: 'unboxing-npe', text: 'NullPointerException traps during unboxing' },
      {
        type: 'paragraph',
        text: 'Unboxing converts a wrapper reference to a primitive by calling `.intValue()`, `.booleanValue()`, etc. If the reference is `null`, the JVM throws a `NullPointerException` at runtime — often in places where no explicit method call is visible.',
      },
      {
        type: 'code',
        title: 'UnboxingTraps.java',
        language: 'java',
        code: `import java.util.HashMap;
import java.util.Map;

public class UnboxingTraps {
    public static void main(String[] args) {
        Map<String, Integer> scores = new HashMap<>();
        // Trap 1: direct assignment from Map.get (returns null)
        int alice = scores.getOrDefault("Alice", 0); // safe
        // int bob = scores.get("Bob");              // throws NPE!

        // Trap 2: ternary operator type promotion!
        boolean flag = true;
        Integer maybeNull = null;
        // Because one branch is primitive int (0) and the other is Integer,
        // Java types the ternary as primitive int and UNBOXES maybeNull!
        // Integer result = flag ? maybeNull : 0;    // throws NPE when flag is true!
        Integer safe = flag ? maybeNull : Integer.valueOf(0); // stays Integer -> null

        // Trap 3: if/while condition
        Boolean enabled = null;
        // if (enabled) { ... }                      // throws NPE!
        if (Boolean.TRUE.equals(enabled)) {          // safe idiom
            System.out.println("enabled");
        }

        // Trap 4: arithmetic / switch / comparison
        // int x = maybeNull + 1;                    // NPE
        // switch (maybeNull) { case 1 -> ... }      // NPE unless case null exists (Java 21+)
        System.out.println(alice + ", " + safe);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Synchronizing on wrappers & Project Valhalla',
        body: 'In Java 16+, wrapper classes are designated value-based classes (`@ValueBased` internally): synchronizing on an `Integer` or `Boolean` emits a javac warning and can deadlock across unrelated code because instances are cached. Avoid `synchronized (myInteger)` and always lock on a private `new Object()`.',
      },
      { type: 'heading', id: 'parsing-conversion', text: 'Parsing, formatting & unsigned utility APIs' },
      {
        type: 'paragraph',
        text: 'Wrapper classes double as the JDK utility hub for parsing strings, formatting numbers in arbitrary radices, inspecting floating-point special values (`NaN`, `Infinity`), and performing overflow-free or unsigned arithmetic.',
      },
      {
        type: 'table',
        headers: ['Method', 'Return type', 'Behavior / Gotcha'],
        rows: [
          ['`Integer.parseInt(s)` / `(s, radix)`', '`int`', 'Returns primitive; throws `NumberFormatException` on null/blank/overflow'],
          ['`Integer.valueOf(s)` / `(s, radix)`', '`Integer`', 'Calls `parseInt`, then boxes (uses cache for `-128..127`)'],
          ['`Integer.decode(s)`', '`Integer`', 'Accepts decimal, hex (`0x`, `0X`, `#`), and octal (`0`) prefixes'],
          ['`Boolean.parseBoolean(s)`', '`boolean`', 'Returns `true` ONLY for case-insensitive `"true"`; everything else (including `null`, `"yes"`, `"1"`) is `false`'],
          ['`Integer.compare(a, b)`', '`int`', 'Safe overflow-free comparison (never use `a - b`!)'],
          ['`Integer.compareUnsigned(a, b)`', '`int`', 'Treats bits as `0..2^32-1`; pair with `toUnsignedString` / `parseUnsignedInt`'],
          ['`Double.isNaN(d)` / `Double.isFinite(d)`', '`boolean`', 'Correct NaN/Infinity checks (`d == Double.NaN` is always `false`!)'],
          ['`Character.isDigit(cp)` / `isLetterOrDigit`', '`boolean`', 'Supports full Unicode code points (`int`), not just BMP `char`'],
        ],
      },
      {
        type: 'code',
        title: 'ParsingAndNumericHelpers.java',
        language: 'java',
        code: `public class ParsingAndNumericHelpers {
    public static void main(String[] args) {
        int dec = Integer.parseInt("42");
        int hex = Integer.parseInt("FF", 16);      // 255
        int bin = Integer.parseInt("1010", 2);     // 10
        int decoded = Integer.decode("#1A");       // 26

        String asHex = Integer.toHexString(255);   // "ff"
        String asBin = Integer.toBinaryString(10); // "1010"

        // Safe overflow-free compare (a - b overflows on MIN_VALUE - 1!)
        System.out.println(Integer.compare(Integer.MIN_VALUE, 1)); // -1

        // Unsigned helpers (Java 8+)
        int unsigned = Integer.parseUnsignedInt("4000000000");
        System.out.println(Integer.toUnsignedString(unsigned));    // "4000000000"

        // Special float/double checks (wrapper equals differs from primitive ==!)
        double nan = 0.0 / 0.0;
        System.out.println(nan == Double.NaN);                  // false (IEEE 754)
        System.out.println(Double.isNaN(nan));                  // true
        System.out.println(Double.valueOf(nan).equals(nan));    // TRUE (boxed NaN equals NaN!)
        System.out.println(-0.0 == +0.0);                       // true (primitive)
        System.out.println(Double.valueOf(-0.0).equals(+0.0));  // FALSE (boxed signed zero!)
        System.out.println(Double.compare(nan, nan));           // 0 (total order for sorting)

        // Parsing edge cases: accepts "+42" / "-42", REJECTS spaces (" 42 ") and underscores ("1_000")
        System.out.println(Integer.parseInt("+42"));            // 42
        System.out.println(Boolean.parseBoolean("TrUe"));       // true
        System.out.println(Boolean.parseBoolean("yes"));        // false
        System.out.println(dec + hex + bin + decoded + " " + asHex + " " + asBin);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: primitive vs wrapper in DTOs, JSON & JPA',
        body: 'Use **primitives** (`long`, `int`, `boolean`) for always-present fields (counters, flags, loop sums) — zero allocation and never `null`. Use **wrappers** (`Long`, `Integer`, `Boolean`) when **`null` has meaning**: unset JSON PATCH fields, nullable DB foreign keys (`parentId`), or JPA unsaved entity IDs (`null` before `INSERT`, unlike `0L`!). Also know `Integer.max/min/sum` and `Boolean.logicalAnd/Or/Xor` for clean method refs (`list.stream().reduce(0, Integer::sum)`).',
      },
      {
        type: 'qa',
        title: 'Self-check: Wrappers & autoboxing',
        items: [
          {
            question: 'Why does Integer.valueOf(100) == Integer.valueOf(100) evaluate to true while 200 == 200 evaluates to false?',
            answer: 'Integer.valueOf caches instances in [-128, 127]. Values inside that range return the same object reference; values outside allocate distinct heap objects unless -XX:AutoBoxCacheMax raises the upper limit.',
          },
          {
            question: 'Why does (flag ? maybeNullInteger : 0) throw NullPointerException when flag is true?',
            answer: 'Because the second branch is primitive int (0), the JLS binary numeric promotion rules type the whole ternary expression as int. When flag is true, Java unboxes maybeNullInteger to int and throws NPE.',
          },
          {
            question: 'What is the difference between list.remove(5) and list.remove(Integer.valueOf(5)) on a List<Integer>?',
            answer: 'List defines remove(int index) and remove(Object o). Passing a primitive int selects remove(int index) and removes the element at index 5; passing Integer.valueOf(5) selects remove(Object) and removes the first element equal to 5.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always compare wrapper objects with `.equals()` or `Objects.equals()` — never `==`.',
          'Never box inside tight numeric loops; prefer primitive accumulators (`long`, `double`, `IntStream`).',
          'Watch out for silent unboxing NPEs in `Map.get`, `if (boolWrapper)`, ternary mixed types, and arithmetic.',
          'Prefer `Integer.parseInt` when you need a primitive, `Integer.valueOf` when you need a wrapper, and `Integer.compare(a, b)` over `a - b`.',
          'Never use `new Integer(...)` (deprecated for removal) and never synchronize on wrapper instances.',
        ],
      },
    ],
  },

  'ch-27-enums': {
    chapterId: 'ch-27-enums',
    summary:
      'Java enums are full type-safe classes extending java.lang.Enum<E> with a fixed, JVM-guaranteed set of singleton constants. They support fields, methods, constant-specific behavior, interfaces, and ultra-fast bitmask-backed EnumSet and EnumMap collections.',
    readTime: '14 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'enum-anatomy', text: 'What an enum compiles to & singleton guarantees' },
      {
        type: 'paragraph',
        text: '**Definition:** An **`enum`** is a **fixed list of named constants** (like `PENDING`, `PAID`, `CANCELLED`). Each constant is a real Java object, so it can carry fields and methods — way safer than plain strings or `int` codes!',
      },
      {
        type: 'code',
        title: 'HttpStatusEnum.java',
        language: 'java',
        code: `public enum HttpStatus {
    OK(200, "OK"),
    NOT_FOUND(404, "Not Found"),
    TOO_MANY_REQUESTS(429, "Too Many Requests"),
    INTERNAL_ERROR(500, "Internal Server Error");

    private final int code;
    private final String reason;

    // Implicitly private (cannot be public or protected)
    HttpStatus(int code, String reason) {
        this.code = code;
        this.reason = reason;
    }

    public int code()     { return code; }
    public String reason(){ return reason; }
    public boolean isError() { return code >= 400; }

    // Safe lookup table instead of linear scan
    private static final java.util.Map<Integer, HttpStatus> BY_CODE =
        java.util.Arrays.stream(values())
            .collect(java.util.stream.Collectors.toUnmodifiableMap(
                HttpStatus::code, java.util.function.Function.identity()));

    public static java.util.Optional<HttpStatus> fromCode(int code) {
        return java.util.Optional.ofNullable(BY_CODE.get(code));
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Static fields & enum initialization order',
        body: 'Enum constants are initialized first as `public static final` fields inside the static initializer `<clinit>`, before any other `static` fields declared below them. An enum constructor therefore CANNOT read a `static` field (such as a `static Map` for self-registration) — it fails to compile with "illegal forward reference". Populate lookup maps in a `static { ... }` block after the constants.',
      },
      { type: 'heading', id: 'constant-bodies', text: 'Constant-specific class bodies & strategy interfaces' },
      {
        type: 'paragraph',
        text: 'An enum can declare an `abstract` method and force every constant to implement it, or implement one or more interfaces. Each constant with a body compiles to an anonymous subclass of the enum (e.g., `Operation$1.class`). This creates a concise, type-safe Strategy pattern.',
      },
      {
        type: 'code',
        title: 'OperationStrategyEnum.java',
        language: 'java',
        code: `import java.util.function.DoubleBinaryOperator;

public interface MetricOp {
    double apply(double a, double b);
}

// Approach A: constant-specific method bodies
public enum Operation implements MetricOp {
    ADD("+") {
        @Override public double apply(double a, double b) { return a + b; }
    },
    SUB("-") {
        @Override public double apply(double a, double b) { return a - b; }
    },
    MUL("*") {
        @Override public double apply(double a, double b) { return a * b; }
    },
    DIV("/") {
        @Override public double apply(double a, double b) {
            if (b == 0) throw new ArithmeticException("Division by zero");
            return a / b;
        }
    };

    private final String symbol;
    Operation(String symbol) { this.symbol = symbol; }
    @Override public String toString() { return symbol; }
}

// Approach B: cleaner lambda field (no extra $1..$4 subclasses!)
enum CompactOp implements MetricOp {
    ADD("+", (a, b) -> a + b),
    SUB("-", (a, b) -> a - b);

    private final String symbol;
    private final DoubleBinaryOperator fn;
    CompactOp(String symbol, DoubleBinaryOperator fn) {
        this.symbol = symbol;
        this.fn = fn;
    }
    @Override public double apply(double a, double b) { return fn.applyAsDouble(a, b); }
    public String symbol() { return symbol; }
}`,
      },
      { type: 'heading', id: 'built-in-methods', text: 'values(), valueOf(), name(), ordinal(), compareTo()' },
      {
        type: 'table',
        headers: ['Method', 'Defined on', 'Behavior & best practice'],
        rows: [
          ['`values()`', 'Compiler-generated static', 'Returns a **fresh cloned array** on every call in declaration order — cache it in a `static final` list/array in hot paths!'],
          ['`valueOf(String)`', 'Compiler-generated static', 'Case-sensitive match against constant `name()`; throws `IllegalArgumentException` if missing or `NullPointerException` if `null`.'],
          ['`Enum.valueOf(Class, String)`', '`java.lang.Enum`', 'Reflective generic variant for framework code working with `Class<E>`.'],
          ['`name()`', '`final` on `Enum`', 'Exact identifier string as written in source. Never override semantics; use `toString()` or a field for display labels.'],
          ['`ordinal()`', '`final` on `Enum`', 'Zero-based declaration index. **NEVER persist `ordinal()`** in a DB or wire format — reordering constants silently corrupts data!'],
          ['`compareTo(E)`', '`final` on `Enum`', 'Compares constants by `ordinal()`.'],
          ['`getDeclaringClass()`', '`Enum`', 'Always returns the base enum class (unlike `getClass()`, which returns `Operation$1` for constants with bodies).'],
          ['`describeConstable()`', '`Enum` (Java 12+)', 'Returns `Optional<EnumDesc<E>>` for bytecode/constant-pool APIs.'],
        ],
      },
      { type: 'heading', id: 'enumset-enummap', text: 'EnumSet, EnumMap & high-performance idioms' },
      {
        type: 'paragraph',
        text: 'Never use `HashSet<MyEnum>` or integer bit-flags (`int READ = 1, WRITE = 2`) when Java provides `EnumSet` and `EnumMap`. `EnumSet` stores membership in a single `long` bitmask (`RegularEnumSet` for <= 64 constants) or `long[]` (`JumboEnumSet` for > 64). `EnumMap` stores values in a plain `Object[]` indexed directly by `ordinal()`, giving array-speed O(1) lookups with zero hashing.',
      },
      {
        type: 'code',
        title: 'EnumCollectionsDemo.java',
        language: 'java',
        code: `import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public class EnumCollectionsDemo {
    enum Permission { READ, WRITE, EXECUTE, DELETE }

    public static void main(String[] args) {
        // Replaces fragile int bit-flags with type-safe bitmask operations
        Set<Permission> editor = EnumSet.of(Permission.READ, Permission.WRITE);
        Set<Permission> all    = EnumSet.allOf(Permission.class);
        Set<Permission> denied = EnumSet.complementOf(EnumSet.copyOf(editor));

        System.out.println(editor.contains(Permission.WRITE)); // true (single bit check)
        System.out.println(denied);                            // [EXECUTE, DELETE]
        System.out.println(all.size());                        // 4

        // Array-backed map indexed by ordinal()
        Map<Permission, String> labels = new EnumMap<>(Permission.class);
        labels.put(Permission.READ, "View resource");
        labels.put(Permission.WRITE, "Modify resource");
        labels.put(Permission.DELETE, "Remove resource");

        // Identity comparison with == is null-safe and canonical for enums!
        Permission current = null;
        System.out.println(current == Permission.READ);        // false (NO NPE!)
        // System.out.println(current.equals(Permission.READ)); // throws NPE!
    }
}`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Prefer == over .equals() for enums',
        body: 'Enum constants are guaranteed singletons within a classloader, so `status == HttpStatus.OK` is both faster and null-safe (whereas `status.equals(HttpStatus.OK)` throws `NullPointerException` if `status` is `null`). Also, enums can be used as the safest single-element Singleton (`enum AppConfig { INSTANCE; }`).',
      },
      {
        type: 'code',
        title: 'OrderStateMachine.java',
        language: 'java',
        code: `import java.util.EnumSet;
import java.util.Set;

// Real-world idiom: encode legal state transitions directly on the enum
public enum OrderState {
    DRAFT, PAID, SHIPPED, DELIVERED, CANCELLED;

    public Set<OrderState> nextAllowed() {
        return switch (this) {
            case DRAFT     -> EnumSet.of(PAID, CANCELLED);
            case PAID      -> EnumSet.of(SHIPPED, CANCELLED);
            case SHIPPED   -> EnumSet.of(DELIVERED);
            case DELIVERED, CANCELLED -> EnumSet.noneOf(OrderState.class);
        };
    }

    public boolean canTransitionTo(OrderState target) {
        return nextAllowed().contains(target);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Enums with Java 21+ switch & qualified names',
        body: 'In Java 21+, `switch` over an `enum` is exhaustive without a `default` branch — adding a new constant breaks compilation at every switch site that forgot to handle it. In pattern switches, qualified enum constants (like `case Color.RED ->`) are allowed (Java 8–20 only permitted unqualified `case RED:`), enabling a single switch over multiple enums implementing a shared `sealed interface`.',
      },
      {
        type: 'subheading',
        text: 'Most-used `EnumSet` methods & backend persistence rules',
      },
      {
        type: 'table',
        headers: ['Method / Annotation', 'What it does', 'Backend usage'],
        rows: [
          ['`EnumSet.of(A, B)` / `noneOf(E.class)`', 'Creates compact bitmask `Set<E>`', 'Roles, feature flags, allowed workflow transitions'],
          ['`EnumSet.allOf(E.class)` / `range(A, C)`', 'All constants or inclusive declaration slice', 'Validation sets & ordered tiers'],
          ['`EnumSet.complementOf(set)`', 'All constants NOT in `set`', 'Denied permissions / remaining states'],
          ['`@Enumerated(EnumType.STRING)` (JPA)', 'Persists enum `name()` as text column', '**Never** default `ORDINAL` — reordering breaks DB rows!'],
          ['`@JsonValue` / `@JsonCreator` (Jackson)', 'Maps stable wire code (e.g. `"in_progress"`)', 'Decouples API JSON from Java constant names'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Enums',
        items: [
          {
            question: 'Why should you never store enum.ordinal() in a database column?',
            answer: 'ordinal() depends strictly on declaration order. Inserting a new constant in the middle or reordering constants silently shifts every subsequent ordinal and corrupts existing stored records. Persist an explicit stable code or name() string instead.',
          },
          {
            question: 'What is the hidden cost of calling MyEnum.values() inside a hot loop?',
            answer: 'values() clones the internal backing array every single time to prevent callers from mutating it. Cache it in a private static final List<MyEnum> VALUES = List.of(values()) when iterated frequently.',
          },
          {
            question: 'Why does Operation.ADD.getClass() sometimes differ from Operation.ADD.getDeclaringClass()?',
            answer: 'Constants with constant-specific class bodies compile to anonymous subclasses like Operation$1. getClass() returns that subclass, whereas getDeclaringClass() always returns Operation.class.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Enums implicitly extend `java.lang.Enum<E>`, have `private` constructors, and resist reflection & serialization duplication.',
          'Never read static fields declared below enum constants inside an enum constructor.',
          'Prefer `EnumSet` over int bit-flags and `EnumMap` over `HashMap<MyEnum, V>`.',
          'Prefer `==` over `.equals()` for enum comparisons (compile-time type checked & null-safe).',
          'Avoid storing `ordinal()`, and cache `values()` when called in hot paths.',
        ],
      },
    ],
  },
};
