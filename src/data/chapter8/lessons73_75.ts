import type { ChapterLesson } from '../../types/notes';

export const LESSONS_73_75: Record<string, ChapterLesson> = {
  'ch-73-lambdas': {
    chapterId: 'ch-73-lambdas',
    summary:
      'Lambdas brought concise behavior-passing to Java 8 via target typing and invokedynamic bytecode — avoiding anonymous-class .class bloat. Master syntax rules, effectively final capture, this/shadowing vs inner classes, and LambdaMetafactory performance.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'syntax-target-typing', text: 'Lambda syntax, @FunctionalInterface & target typing' },
      {
        type: 'paragraph',
        text: '**Definition:** A **lambda** (`x -> x * 2`) is just a **short, nameless function** you can pass around like a value. It works anywhere Java expects an interface with **one abstract method** (like `Runnable`, `Predicate`, or `Comparator`).',
      },
      {
        type: 'code',
        title: 'LambdaSyntaxDemo.java',
        language: 'java',
        code: `import java.util.Comparator;
import java.util.function.BinaryOperator;

public class LambdaSyntaxDemo {
    @FunctionalInterface
    interface IntRule {
        boolean test(int n);
    }

    public static void main(String[] args) {
        // 1. Minimal syntax: single param omits parens; single expression omits {} and return
        IntRule isEven = n -> n % 2 == 0;

        // 2. Explicit parameter types (or Java 11+ var for adding annotations like @Nullable)
        BinaryOperator<Integer> add = (Integer a, Integer b) -> a + b;
        Comparator<String> byLen = (var a, var b) -> Integer.compare(a.length(), b.length());

        // 3. Block body requires explicit braces + return
        BinaryOperator<Integer> safeMax = (a, b) -> {
            return a >= b ? a : b;
        };

        System.out.println(isEven.test(4) + " | " + add.apply(2, 3)
            + " | " + byLen.compare("hi", "java") + " | " + safeMax.apply(5, 9));
    }
}`,
      },
      { type: 'heading', id: 'effectively-final', text: 'Effectively final capture rules' },
      {
        type: 'paragraph',
        text: '**Simple rule:** A lambda can read nearby local variables **only if they never change** (`final` or effectively final). Why? The lambda might run later after the method finishes, so Java takes a safe **snapshot copy** of the value.',
      },
      { type: 'heading', id: 'this-vs-inner-class', text: 'this binding & variable shadowing: Lambda vs Anonymous Class' },
      {
        type: 'table',
        headers: ['Aspect', 'Lambda expression', 'Anonymous inner class'],
        rows: [
          ['What `this` refers to', '**Enclosing class instance**', 'The anonymous class instance itself'],
          ['Variable shadowing', 'Cannot declare a parameter/local with the same name as an enclosing local variable', 'Allowed (new scope)'],
          ['Bytecode generated', '`invokedynamic` → `LambdaMetafactory` (no extra `.class` file!)', 'Emits a separate `Outer$1.class` file on disk'],
          ['Non-capturing allocation', 'JVM caches & reuses a **single singleton instance**!', 'Allocates a new object every time (unless cached)'],
          ['Checked exceptions', 'Allowed only if the SAM declares them', 'Same rule'],
        ],
      },
      { type: 'heading', id: 'invokedynamic-bytecode', text: 'How invokedynamic & LambdaMetafactory work' },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Zero .class bloat & singleton caching',
        body: 'Unlike anonymous classes, lambdas compile to an **`invokedynamic`** instruction pointing at `java.lang.invoke.LambdaMetafactory.metafactory(...)` (or `altMetafactory(...)` for serializable lambdas, marker interfaces, and intersection/bridge types). At first execution, the JVM links the call site dynamically — and for **non-capturing** lambdas (like `s -> s.length()`), returns the **exact same cached instance** on every call (zero allocation!). Note: because `invokedynamic` creates no separate class file, `lambda.getClass()` prints a synthetic `$$Lambda...` name.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: keep lambdas short (1–5 lines)',
        body: 'Lambdas power everyday Spring/backend templates (`transactionTemplate.execute(s -> ...)`, `retryTemplate.execute(c -> ...)`, `cache.get(key, k -> load(k))`). If a lambda grows past ~5 lines or needs comments, extract a named `private` method and pass a method reference so stack traces and code reviews stay crystal clear.',
      },
      {
        type: 'qa',
        title: 'Self-check: Lambdas & closure rules',
        items: [
          {
            question: 'Why must local variables captured by a lambda be final or effectively final?',
            answer: 'Local variables live on the stack and vanish when the method returns. Lambdas capture a copy of the value (not a mutable stack slot), so allowing mutation would create confusing race conditions and stale copies.',
          },
          {
            question: 'How does "this" behave differently inside a lambda vs an anonymous inner class?',
            answer: 'Inside a lambda, this refers to the enclosing class instance. Inside an anonymous inner class, this refers to the anonymous class instance itself.',
          },
          {
            question: 'Why does a non-capturing lambda allocate less memory than an anonymous class?',
            answer: 'javac emits invokedynamic via LambdaMetafactory, which generates the class lazily once and caches a single reusable instance for non-capturing lambdas (no Outer$1.class file or repeated allocations).',
          },
          {
            question: 'Can a @FunctionalInterface declare default, static, or Object.equals() methods?',
            answer: 'Yes. Only abstract methods not redeclaring public methods of java.lang.Object count toward the single-abstract-method (SAM) limit.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Lambdas target single-abstract-method (`@FunctionalInterface`) types; local variables captured must be `final` or *effectively final*.',
          'Inside a lambda, `this` is the enclosing class; lambdas cannot shadow enclosing local variables.',
          '`invokedynamic` + `LambdaMetafactory` eliminates `Outer$1.class` bloat and reuses non-capturing lambda instances.',
        ],
      },
    ],
  },

  'ch-74-functional-interfaces': {
    chapterId: 'ch-74-functional-interfaces',
    summary:
      'java.util.function ships 43 standard functional interfaces built around four pillars: Predicate, Function, Consumer, and Supplier — plus Bi-* variants, Unary/BinaryOperator, primitive specializations, and fluent andThen/compose combinators.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'four-pillars', text: 'The 4 core pillars + Operators & Bi-* variants' },
      {
        type: 'table',
        headers: ['Interface', 'Abstract method', 'Signature', 'Typical role'],
        rows: [
          ['`Predicate<T>`', '`test(T t)`', '`T → boolean`', 'Filtering, validation (`filter()`)'],
          ['`Function<T, R>`', '`apply(T t)`', '`T → R`', 'Transforming values (`map()`)'],
          ['`Consumer<T>`', '`accept(T t)`', '`T → void`', 'Side effects (`forEach()`, logging)'],
          ['`Supplier<T>`', '`get()`', '`() → T`', 'Lazy creation (`orElseGet()`, factories)'],
          ['`UnaryOperator<T>`', '`apply(T t)`', '`T → T`', 'Same-type transform (extends `Function<T, T>`)'],
          ['`BinaryOperator<T>`', '`apply(T a, T b)`', '`(T, T) → T`', 'Reduction/merge (extends `BiFunction<T, T, T>`)'],
          ['`BiPredicate` / `BiFunction` / `BiConsumer`', '`test`/`apply`/`accept`', '2 args → `boolean`/`R`/`void`', '`Map.forEach`, `Map.merge`, `reduce`'],
        ],
      },
      { type: 'heading', id: 'composition', text: 'Composing functions & predicates: andThen vs compose' },
      {
        type: 'code',
        title: 'FunctionalComposition.java',
        language: 'java',
        code: `import java.util.function.Function;
import java.util.function.IntUnaryOperator;
import java.util.function.Predicate;

public class FunctionalComposition {
    public static void main(String[] args) {
        Function<String, String> trim = String::strip;
        Function<String, Integer> len = String::length;

        // andThen runs LEFT -> RIGHT: trim first, THEN len!
        Function<String, Integer> trimmedLen = trim.andThen(len);
        // compose runs RIGHT -> LEFT (math f(g(x))): trim first, THEN len!
        Function<String, Integer> composedLen = len.compose(trim);
        System.out.println(trimmedLen.apply("  hi  ") + " | " + composedLen.apply("  hi  ")); // 2 | 2

        // Predicate combinators: and(), or(), negate(), and Predicate.not() (Java 11+!)
        Predicate<String> nonEmpty = Predicate.not(String::isBlank);
        Predicate<String> shortWord = s -> s.length() <= 4;
        System.out.println(nonEmpty.and(shortWord).test("java")); // true

        // Primitive specialization: ZERO autoboxing overhead!
        IntUnaryOperator incThenDouble = ((IntUnaryOperator) x -> x + 1).andThen(x -> x * 2);
        System.out.println(incThenDouble.applyAsInt(3)); // (3 + 1) * 2 = 8
    }
}`,
      },
      { type: 'heading', id: 'primitive-specializations', text: 'Primitive specializations (avoiding autoboxing!)' },
      {
        type: 'paragraph',
        text: 'Because generics cannot take `int`/`long`/`double`, calling `Function<Integer, Integer>` inside a tight loop boxes and unboxes **every element**. `java.util.function` provides primitive specializations: **`IntPredicate`**, **`LongConsumer`**, **`DoubleSupplier`**, **`IntUnaryOperator`**, **`ToIntFunction<T>`**, **`IntToLongFunction`**, **`ObjIntConsumer<T>`**, and `BooleanSupplier`!',
      },
      { type: 'heading', id: 'predicate-not-identity', text: 'Handy static helpers & checked-exception gap' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Predicate.not(), Function.identity() & Java 11+ polish',
        body: 'In **Java 11+**, write **`filter(Predicate.not(String::isBlank))`** instead of the awkward `filter(s -> !s.isBlank())`! Use **`Function.identity()`** inside `Collectors.toMap(User::id, Function.identity())`. Note that `BiFunction` provides `andThen()` but **no** `compose()`. Also, none of the standard `java.util.function` interfaces declare checked exceptions — wrap them with a tiny helper like the one below.',
      },
      {
        type: 'code',
        title: 'CheckedExceptionWrapper.java',
        language: 'java',
        code: `import java.util.List;
import java.util.function.Function;

public class CheckedExceptionWrapper {
    @FunctionalInterface
    interface ThrowingFunction<T, R, E extends Exception> {
        R apply(T t) throws E;
    }

    static <T, R> Function<T, R> unchecked(ThrowingFunction<T, R, ?> fn) {
        return t -> {
            try {
                return fn.apply(t);
            } catch (Exception ex) {
                throw new RuntimeException(ex);
            }
        };
    }

    public static void main(String[] args) {
        List<String> ok = List.of("1", "2").stream()
            .map(unchecked(s -> Integer.parseInt(s) + ":ok"))
            .toList();
        System.out.println(ok);
    }
}`,
      },
      {
        type: 'subheading',
        text: 'Most-used primitive functional interfaces (zero boxing)',
      },
      {
        type: 'table',
        headers: ['Interface', 'Abstract method', 'Common usage'],
        rows: [
          ['`IntPredicate` / `LongPredicate`', '`test(int/long)` → `boolean`', 'Numeric filtering without boxing'],
          ['`ToIntFunction<T>` / `ToLongFunction<T>`', '`applyAsInt/Long(T)`', '`Comparator.comparingLong(Order::id)`'],
          ['`IntFunction<R>`', '`apply(int)` → `R`', '`list.toArray(String[]::new)`'],
          ['`IntUnaryOperator` / `IntBinaryOperator`', '`applyAsInt(...)` → `int`', 'Transforms & primitive reductions'],
          ['`BooleanSupplier` / `LongSupplier`', '`getAsBoolean()` / `getAsLong()`', 'Lazy feature flags & monotonic timers'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Core functional interfaces',
        items: [
          {
            question: 'What is the difference between f.andThen(g) and f.compose(g)?',
            answer: 'f.andThen(g) applies f first, then feeds the result into g: g(f(x)). f.compose(g) applies g first, then feeds the result into f: f(g(x)).',
          },
          {
            question: 'Why does java.util.function include IntPredicate, ToIntFunction, and DoubleBinaryOperator?',
            answer: 'To avoid autoboxing/unboxing overhead between primitives and Integer/Long/Double wrappers in hot loops and primitive streams.',
          },
          {
            question: 'How does UnaryOperator<T> relate to Function<T, R>?',
            answer: 'UnaryOperator<T> extends Function<T, T> — it represents an operation whose input and output share the exact same type (e.g., List.replaceAll).',
          },
          {
            question: 'How do you negate a method reference like String::isBlank cleanly in Java 11+?',
            answer: 'Pass it to Predicate.not(String::isBlank).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Core 4: `Predicate` (`test`), `Function` (`apply`), `Consumer` (`accept`), `Supplier` (`get`) — plus `Bi-*` and `Unary`/`BinaryOperator`.',
          'Prefer primitive specializations (`IntPredicate`, `ToIntFunction`, etc.) to avoid boxing.',
          '`f.andThen(g)` = `g(f(x))`; `f.compose(g)` = `f(g(x))`; use `Predicate.not()` (Java 11+) and `Function.identity()`.',
        ],
      },
    ],
  },

  'ch-75-method-references': {
    chapterId: 'ch-75-method-references',
    summary:
      'Method references (::) are concise shorthands for lambdas that simply delegate to an existing method or constructor. Master all 4 forms — static, bound instance, unbound instance, and constructor/array — plus evaluation-time traps.',
    readTime: '11 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'four-forms', text: 'The 4 forms of method & constructor references' },
      {
        type: 'table',
        headers: ['Form', 'Syntax', 'Equivalent lambda', 'Example'],
        rows: [
          ['**Static method**', '`ClassName::staticMethod`', '`x -> ClassName.staticMethod(x)`', '`Integer::parseInt`'],
          ['**Bound instance**', '`instance::method`', '`x -> instance.method(x)`', '`System.out::println`'],
          ['**Unbound instance**', '`ClassName::instanceMethod`', '`(obj, x) -> obj.method(x)`', '`String::toUpperCase`, `String::compareTo`'],
          ['**Constructor / Array**', '`ClassName::new` / `Type[]::new`', '`x -> new ClassName(x)` / `n -> new Type[n]`', '`ArrayList::new`, `String[]::new`'],
        ],
      },
      { type: 'heading', id: 'examples', text: 'All 4 forms in action' },
      {
        type: 'code',
        title: 'MethodRefsDemo.java',
        language: 'java',
        code: `import java.util.List;
import java.util.function.Function;
import java.util.function.IntFunction;
import java.util.function.Supplier;

public class MethodRefsDemo {
    public static void main(String[] args) {
        // 1. Static method ref
        Function<String, Integer> parse = Integer::parseInt;

        // 2. Bound instance ref (receiver is captured NOW!)
        String prefix = "ID-";
        Function<String, String> withPrefix = prefix::concat;

        // 3. Unbound instance ref (1st lambda arg becomes the receiver!)
        List<String> upper = List.of("a", "b").stream()
            .map(String::toUpperCase) // s -> s.toUpperCase()
            .toList();

        // 4. Constructor & array refs
        Supplier<StringBuilder> newSb = StringBuilder::new;
        IntFunction<String[]> newStrArr = String[]::new;
        String[] arr = upper.toArray(newStrArr);

        System.out.println(parse.apply("42") + " | " + withPrefix.apply("7")
            + " | " + newSb.get().capacity() + " | " + arr.length);
    }
}`,
      },
      { type: 'heading', id: 'evaluation-trap', text: 'Bound-instance eager evaluation & NPE trap' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'obj::method evaluates obj IMMEDIATELY (and throws NPE if obj is null!)',
        body: 'In a **bound** method reference like `getLogger()::info`, `getLogger()` is invoked **at the moment the reference is created** — NOT when the lambda runs later! And if `obj` is `null`, `obj::toString` throws **`NullPointerException` immediately** (unlike `() -> obj.toString()`, which defers evaluating `obj`).',
      },
      { type: 'heading', id: 'ambiguity-overloads', text: 'Overload ambiguity & when lambdas read better' },
      {
        type: 'paragraph',
        text: 'If a method name has multiple overloads matching the target functional interface (e.g., `static` `Integer.toString(int)` vs instance `Integer.toString()`), `javac` can report an **ambiguous reference** error — fall back to an explicit lambda (`x -> x.toString()`). Also prefer a short lambda when a parameter name genuinely clarifies intent.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: clean DTO mapping pipelines',
        body: 'Combine static factory methods with method refs for ultra-readable service code: `orders.stream().filter(Objects::nonNull).map(OrderSummary::from).toList()`. Watch out for `service::handle` when `service` could be `null` in tests or dynamic wiring.',
      },
      {
        type: 'qa',
        title: 'Self-check: Method & constructor references',
        items: [
          {
            question: 'In String::compareTo, why does a 1-arg instance method match Comparator<String> (2 args)?',
            answer: 'Because it is an unbound instance method reference: the first parameter becomes the receiver (a) and the second becomes the argument — (a, b) -> a.compareTo(b).',
          },
          {
            question: 'What happens immediately when you execute Runnable r = maybeNull::run; if maybeNull is null?',
            answer: 'It throws NullPointerException right at the assignment line because bound method references capture and null-check the receiver eagerly.',
          },
          {
            question: 'What does String[]::new compile to?',
            answer: 'An IntFunction<String[]> equivalent to size -> new String[size], commonly passed to Collection.toArray(String[]::new) or Stream.toArray(String[]::new).',
          },
          {
            question: 'When is a lambda better than a method reference?',
            answer: 'When the method name is overloaded ambiguously, when you need lazy evaluation of the receiver, or when the explicit parameter name makes the code much clearer.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '4 forms: static (`Integer::parseInt`), bound (`out::println`), unbound (`String::toUpperCase`), constructor/array (`ArrayList::new`, `String[]::new`).',
          'Bound references evaluate the receiver **eagerly** (and fail with NPE if `null`).',
          'Use an explicit lambda whenever an overload is ambiguous or clarifies intent.',
        ],
      },
    ],
  },
};
