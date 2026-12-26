import type { ChapterLesson } from '../../types/notes';

export const LESSONS_30_31: Record<string, ChapterLesson> = {
  'ch-30-instanceof-patterns': {
    chapterId: 'ch-30-instanceof-patterns',
    summary:
      'Pattern matching for instanceof (Java 16, JEP 394) merges the type test, safe cast, and variable declaration into one readable expression. Understanding flow scoping, negation rules, null behavior, and generic type erasure keeps your code concise and bug-free.',
    readTime: '11 min read',
    javaVersions: 'Java 16–25',
    blocks: [
      { type: 'heading', id: 'pattern-basics', text: 'Replacing check-then-cast boilerplate' },
      {
        type: 'paragraph',
        text: 'Before Java 16, inspecting an `Object` required writing the type name three times (test, variable type, cast). With type patterns, `obj instanceof String s` simultaneously checks that `obj` is a non-null `String` and binds it to the pattern variable `s` only when the test succeeds.',
      },
      {
        type: 'code',
        title: 'InstanceofPatternsBasics.java',
        language: 'java',
        code: `public class InstanceofPatternsBasics {
    static int measureOld(Object obj) {
        if (obj instanceof String) {
            String s = (String) obj; // redundant cast + chance to cast wrong type
            return s.length();
        }
        return 0;
    }

    static int measureNew(Object obj) {
        if (obj instanceof String s) {
            return s.length();       // s is guaranteed non-null String
        }
        return 0;
    }

    // Null behavior: (null instanceof String s) is ALWAYS false (no NPE!)
    // Idiomatic equals() method using pattern matching:
    record Point(int x, int y) {}
    static boolean manualEquals(Point self, Object o) {
        return (o instanceof Point other)
            && self.x() == other.x()
            && self.y() == other.y();
    }
}`,
      },
      { type: 'heading', id: 'flow-scoping', text: 'Flow scoping: exactly where is the variable in scope?' },
      {
        type: 'paragraph',
        text: 'Unlike ordinary block-scoped variables, pattern variables use **flow scoping**: a pattern variable is in scope at any point in the program where the compiler can *prove* the pattern matched. This works seamlessly with `&&`, `!`, early `return`/`throw`, and ternary expressions — and rejects `||` where the test might have failed.',
      },
      {
        type: 'code',
        title: 'FlowScopingRules.java',
        language: 'java',
        code: `public class FlowScopingRules {
    static void check(Object obj) {
        // 1. Short-circuit AND (&&): valid! right side runs only if match succeeded
        if (obj instanceof String s && s.length() > 5) {
            System.out.println("Long string: " + s.toUpperCase());
        }

        // 2. Logical OR (||): COMPILE ERROR! Right side can run when match failed
        // if (obj instanceof String s || s.length() > 5) { ... }

        // 3. Guard clause with negation + early return (very clean!)
        if (!(obj instanceof String s)) {
            return; // if we do NOT exit here (throw/return/break/continue), s is NOT in scope!
        }
        // Compiler proves obj IS a String here:
        System.out.println(s.trim());
    }

    // 4. Shadowing warning: a pattern variable CAN shadow a field!
    private final String s = "field value";
    void shadowing(Object obj) {
        if (!(obj instanceof String s)) {
            System.out.println(s); // refers to FIELD this.s!
            return;
        }
        System.out.println(s);     // refers to PATTERN VARIABLE s!
    }
}`,
      },
      { type: 'heading', id: 'combining-guards', text: 'Combining guards, final rules & unnamed patterns' },
      {
        type: 'table',
        headers: ['Rule', 'Allowed?', 'Explanation'],
        rows: [
          ['Reassigning pattern variable `s = "x"`', 'Yes (Java 16+)', 'Finalized Java 16 allows reassignment inside scope — though capturing `s` inside a lambda still requires it to be effectively final.'],
          ['`obj instanceof List<String> list`', 'No (compile error)', 'Type erasure prevents verifying `<String>` at runtime — use `List<?>`.'],
          ['`list instanceof ArrayList<String> a` (when `list` is `List<String>`)', 'Yes', 'Allowed when the generic type argument is already statically proven to match.'],
          ['`str instanceof Object o` (unconditional)', 'Java 21+ only', 'Compile error in Java 16–20; **allowed in Java 21+ (JEP 440/441)** for consistency with record patterns & switch (still returns `false` for `null`).'],
          ['`obj instanceof Point(_)` / `var`', 'Java 22+ (`_`)', 'Record pattern with `_` ignores components; Java 22 finalized unnamed variables/patterns (JEP 456).'],
          ['`null instanceof String s`', 'Always `false`', 'Safe: never throws `NullPointerException`.'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Early-return guard clauses beat deep nesting',
        body: 'In validation methods, `if (!(input instanceof UserRequest req)) throw new IllegalArgumentException();` keeps the entire rest of the method unindented with `req` in scope, avoiding pyramid-shaped `if/else` blocks.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Unconditional instanceof changed between Java 17 and Java 21',
        body: 'If your project targets Java 17 (`--release 17`), writing `String s = "hi"; if (s instanceof Object o)` fails to compile ("expression type String is a subtype of pattern type Object"). Java 21 removed that restriction — though `if (s != null)` remains clearer when no new variable binding is needed.',
      },
      {
        type: 'qa',
        title: 'Self-check: instanceof patterns',
        items: [
          {
            question: 'Why does (obj instanceof String s && s.isEmpty()) compile while (obj instanceof String s || s.isEmpty()) does not?',
            answer: 'Pattern variables use flow scoping. With &&, the right-hand operand executes only when the left-hand pattern definitely matched. With ||, the right-hand operand executes when the match failed, so s is not definitely assigned.',
          },
          {
            question: 'Can you write (obj instanceof Map<String, Integer> m) where obj is typed as Object?',
            answer: 'No. Because of runtime type erasure, the JVM cannot verify generic type arguments on an Object. You must match against raw/wildcard types such as Map<?, ?>.',
          },
          {
            question: 'In a class with a field named x, what happens inside if (!(obj instanceof Integer x)) { use(x); return; } use(x);?',
            answer: 'Inside the if block, the pattern did not match so the pattern variable is not in scope — use(x) silently reads the field this.x. After the return, the pattern definitely matched, so use(x) refers to the pattern variable x.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`obj instanceof Type v` combines null check, type test, cast, and binding in one step.',
          'Flow scoping keeps `v` alive wherever the compiler proves the match succeeded (`&&`, guard returns).',
          'Watch out for `s` shadowing instance fields when mixing negated `instanceof` with early returns.',
          'Generic type tests only allow wildcards (`List<?>`) unless the type argument is already statically known.',
        ],
      },
    ],
  },

  'ch-31-switch-patterns': {
    chapterId: 'ch-31-switch-patterns',
    summary:
      'Pattern matching for switch (Java 21, JEP 441) transforms switch from a primitive/enum dispatcher into a declarative, exhaustive expression over types, nulls, sealed hierarchies, and boolean when-guards — with compiler-enforced dominance and exhaustiveness.',
    readTime: '15 min read',
    javaVersions: 'Java 21–25',
    blocks: [
      { type: 'heading', id: 'switch-evolution', text: 'From Java 14 switch expressions to Java 21 pattern switch' },
      {
        type: 'paragraph',
        text: '**Definition:** Modern `switch` can **check an object’s type directly** (not just numbers or strings), handle `case null` safely, and add extra conditions with `when` — no clunky `if/else instanceof` chains!',
      },
      {
        type: 'diagram',
        variant: 'pattern-switch-flow',
        title: 'Java 21+ Pattern Switch Dispatch & Guard Evaluation',
        caption: 'Pick a runtime input to trace top-to-bottom case evaluation, null handling, when-guard fall-through, and the yielded result.',
      },
      {
        type: 'code',
        title: 'PatternSwitchDemo.java',
        language: 'java',
        code: `public class PatternSwitchDemo {
    static String describe(Object obj) {
        return switch (obj) {
            case null                       -> "null value";
            case String s when s.isBlank()  -> "blank string";
            case String s                   -> "string(" + s.length() + "): " + s;
            case Integer i when i > 0       -> "positive int: " + i;
            case Integer i                  -> "non-positive int: " + i;
            case Double d when d.isNaN()    -> "NaN";
            case Double d                   -> "double: " + d;
            case int[] arr                  -> "int array len=" + arr.length;
            default                         -> "other: " + obj.getClass().getSimpleName();
        };
    }

    // Combining null + default explicitly!
    static String classify(String s) {
        return switch (s) {
            case null, default -> s == null ? "missing" : "value=" + s;
        };
    }
}`,
      },
      { type: 'heading', id: 'null-semantics', text: 'Explicit null handling & legacy compatibility' },
      {
        type: 'paragraph',
        text: 'For backwards compatibility, if a `switch` does **not** contain a `case null` label, passing `null` still throws `NullPointerException` right at the switch header before evaluating any arm. Adding `case null -> ...` or `case null, default -> ...` handles `null` cleanly inside the switch.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Order of case null, colon fall-through & pure guards',
        body: 'You cannot combine `case null, String s ->` in Java 21 because `s` would be uninitialized on the null path (whereas `case null, default ->` IS allowed). Similarly, a traditional colon-label pattern case cannot fall through to another pattern or constant label (`case String s: case Integer i:` is a compile error). Keep `when` guard expressions pure and side-effect free because evaluation order across arms is conceptual, not a place for mutations.',
      },
      { type: 'heading', id: 'dominance-exhaustiveness', text: 'Dominance, exhaustiveness & MatchException' },
      {
        type: 'table',
        headers: ['Rule', 'Compiler behavior', 'Example'],
        rows: [
          ['Dominance (more specific first)', 'Compile error if an earlier case shadows a later one', '`case CharSequence c` BEFORE `case String s` fails to compile.'],
          ['Guarded patterns vs unguarded', 'Guarded case MUST precede unguarded same-type case', '`case String s when s.isEmpty()` before `case String s` is valid; reversed fails.'],
          ['Constant labels vs guarded pattern', 'Constant case (`case "YES"`) must precede `case String s`', 'And a guarded pattern `case String s when ...` is never treated as exhaustive by itself.'],
          ['Exhaustiveness on `sealed` / `enum`', 'No `default` needed when all permitted subtypes/constants are covered', 'Adding a new permitted subtype breaks compilation at the switch.'],
          ['`MatchException` (Java 21+)', 'Runtime safety net for separate compilation', 'Thrown if a sealed hierarchy or enum gained a new subtype *after* compiling the switch caller (or if a record accessor throws during deconstruction).'],
        ],
      },
      { type: 'heading', id: 'qualified-enums', text: 'Qualified enum constants in pattern switches' },
      {
        type: 'paragraph',
        text: 'Before Java 21, enum case labels could only use unqualified names (`case NORTH ->`). Java 21 allows qualified enum constants (`case CardSuit.SPADES ->`) whenever switching over a supertype like `sealed interface Card` implemented by multiple enums.',
      },
      {
        type: 'code',
        title: 'QualifiedEnumSwitch.java',
        language: 'java',
        code: `sealed interface Currency permits Fiat, Crypto {}
enum Fiat   implements Currency { USD, EUR, INR }
enum Crypto implements Currency { BTC, ETH }

public class QualifiedEnumSwitch {
    static String feeLabel(Currency c) {
        return switch (c) {
            case Fiat.USD, Fiat.EUR -> "0.5% bank fee";
            case Fiat.INR           -> "UPI free";
            case Crypto.BTC         -> "network gas";
            case Crypto.ETH         -> "L2 rollup gas";
            // No default required — ALL variants of BOTH enums covered!
        };
    }
}`,
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Java 23–25 preview: Primitive types in patterns & switch (JEP 455 / 488 / 507)',
        body: 'In Java 25 LTS (3rd Preview, `--enable-preview`), pattern matching extends to primitive types directly: `case int i when i >= 0 ->` inside `switch (longValue)` performs an exact lossless range check without manual casting, and `boolean`, `float`, `double`, `long` selectors work seamlessly inside `switch`.',
      },
      {
        type: 'code',
        title: 'Backend usage: mapping sealed service outcomes to HTTP status codes',
        language: 'java',
        code: `sealed interface LoginResult {
    record Success(String jwt) implements LoginResult {}
    record InvalidCredentials() implements LoginResult {}
    record AccountLocked(long retryAfterSeconds) implements LoginResult {}
}

static int toHttpStatus(LoginResult result) {
    return switch (result) {
        case LoginResult.Success _ -> 200;
        case LoginResult.InvalidCredentials _ -> 401;
        case LoginResult.AccountLocked(var secs) when secs > 0 -> 429;
        case LoginResult.AccountLocked _ -> 403;
    };
}`,
      },
      {
        type: 'qa',
        title: 'Self-check: Pattern matching for switch',
        items: [
          {
            question: 'Does a default label in a Java 21 switch match null?',
            answer: 'No. For backward compatibility, a switch throws NullPointerException on a null selector unless an explicit case null (or case null, default) label is present.',
          },
          {
            question: 'Why does placing case String s before case String s when s.isEmpty() fail to compile?',
            answer: 'That violates the dominance rule: the unguarded case String s matches every possible String, making the guarded case completely unreachable.',
          },
          {
            question: 'When can an exhaustive switch over an enum or sealed interface throw MatchException at runtime?',
            answer: 'During separate compilation, if a new enum constant or permitted sealed subtype is added and compiled into a dependency JAR without recompiling the switch caller, the JVM emits MatchException instead of silently misbehaving.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Pattern `switch` supports type patterns, `when` guards, `case null`, qualified enum constants, and `default`.',
          'Order cases from most specific to most general (dominance rule): constants, then guarded patterns, then unguarded subtypes, then `default`.',
          'Always prefer omitting `default` on `sealed` and `enum` switches so the compiler catches missing cases when types evolve.',
          'Note that `case null` must be written explicitly — `default` alone still throws `NullPointerException`.',
        ],
      },
    ],
  },
};
