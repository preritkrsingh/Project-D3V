import type { ChapterLesson } from '../../types/notes';

export const LESSONS_54_55: Record<string, ChapterLesson> = {
  'ch-54-generic-basics': {
    chapterId: 'ch-54-generic-basics',
    summary:
      'Generics move ClassCastException bugs from runtime production crashes to compile-time errors. Master type parameter naming, generic classes/methods/interfaces, the diamond operator (including Java 9+ anonymous classes), target-type inference, and migrating away from raw types.',
    readTime: '14 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'type-params-naming', text: 'Generic classes, interfaces, methods & naming conventions' },
      {
        type: 'paragraph',
        text: '**Definition:** **Generics** let you put a **type label** (`<String>`, `<User>`) on classes and methods — like labeling a box *"Books Only"*. Java then catches wrong items at **compile time** instead of crashing at runtime with `ClassCastException`!',
      },
      {
        type: 'code',
        title: 'GenericBasics.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class GenericBasics {
    // Generic interface
    interface Repository<ID, T> {
        T findById(ID id);
    }

    // Generic class with diamond-friendly usage
    static final class Pair<A, B> {
        private final A first;
        private final B second;

        Pair(A first, B second) {
            this.first = first;
            this.second = second;
        }

        A first()  { return first; }
        B second() { return second; }
    }

    // Generic method: declare <T> BEFORE the return type!
    static <T> T firstOrNull(List<T> items) {
        return items.isEmpty() ? null : items.get(0);
    }

    public static void main(String[] args) {
        // Diamond operator (<>, Java 7+): compiler infers type args from the target type!
        Pair<String, Integer> entry = new Pair<>("java", 25);
        List<String> names = new ArrayList<>();
        names.add("Asha");

        // Explicit type witness when inference needs help:
        String first = GenericBasics.<String>firstOrNull(List.of());
        System.out.println(entry.first() + " " + entry.second() + " | " + firstOrNull(names) + " | " + first);
    }
}`,
      },
      { type: 'heading', id: 'diamond-and-var', text: 'Diamond operator (<>), Java 9+ anonymous classes & var trap' },
      {
        type: 'paragraph',
        text: 'The **diamond operator** (`<>`, Java 7+) avoids repeating verbose type arguments on the right-hand side (`Map<String, List<Integer>> m = new HashMap<>()`). Since **Java 9**, `<>` also works with **anonymous inner classes** as long as the inferred type is *denotable* (cannot infer non-denotable intersection/anonymous types!).',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Classic Java 10+ trap: var list = new ArrayList<>()',
        body: 'Combining `var` with the diamond operator leaves **no target type on either side**! Java infers **`ArrayList<Object>`** instead of your intended element type — silently allowing `list.add("hi"); list.add(42);`! Always write either `var list = new ArrayList<String>();` OR `List<String> list = new ArrayList<>();`.',
      },
      { type: 'heading', id: 'type-inference', text: 'Type inference rules & target typing (Java 8+)' },
      {
        type: 'paragraph',
        text: 'Simple assignment inference (`List<String> empty = Collections.emptyList();`) worked in Java 5–7; **Java 8 (JEP 101)** dramatically upgraded **invocation-context target typing**, so `process(Collections.emptyList())` and chained calls compile without `Collections.<String>emptyList()`. Also note: `static` fields, `static` initializers, `static` methods, and `static` nested classes inside `Box<T>` **cannot** reference the class’s instance type parameter `T` (unlike non-static inner classes, which can!).',
      },
      {
        type: 'code',
        title: 'InferenceAndShadows.java',
        language: 'java',
        code: `import java.util.Collections;
import java.util.List;

public class InferenceAndShadows {
    static class Box<T> {
        private final T value;
        Box(T value) { this.value = value; }
        T get() { return value; }

        // Static method CANNOT use Box's class-level T — declares its own <U>!
        static <U> Box<U> of(U value) {
            return new Box<>(value);
        }
    }

    public static void main(String[] args) {
        // Java 8+ target typing infers String from the left-hand variable type:
        List<String> empty = Collections.emptyList();
        Box<Integer> num = Box.of(42);

        // Chained calls sometimes still need an explicit type witness:
        // process(Collections.emptyList()) works in Java 8+,
        // while old Java 7 required Collections.<String>emptyList().
        System.out.println(empty.size() + " | " + num.get());
    }
}`,
      },
      { type: 'heading', id: 'raw-types', text: 'Raw types vs List<Object> vs List<?> (*Effective Java* Item 26)' },
      {
        type: 'table',
        headers: ['Type', 'Meaning', 'Can add `"hi"`?', 'Compiler safety'],
        rows: [
          ['`List` (raw type)', 'Pre-Java 5 legacy opt-out of generics', '✅ Compiles (with unchecked warning!)', '❌ **Zero safety** — throws `ClassCastException` later on read'],
          ['`List<Object>`', 'Explicitly holds *any* `Object`', '✅ Compiles cleanly', '✅ Safe (you know reads are `Object`). Note: `List<String>` is **not** a `List<Object>`!'],
          ['`List<?>`', 'List of some *unknown* specific type', '❌ Compile error (only `null` allowed!)', '✅ Safe read-only `Object` view. Accepts `List<String>`, `List<Integer>`, etc.!'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Do NOT write raw types in new code — use <?> for unknown types',
        body: 'Raw types exist *solely* for backward compatibility with pre-Java 5 bytecode (2004). **Subtle JLS §4.8 trap:** using a raw type erases *every* instance generic method on that class — even unrelated ones like `List<String> tags()` returning raw `List`! Also watch the `equals(T)` bug: defining `boolean equals(T o)` in a generic class **overloads** instead of overriding `Object.equals(Object)` (always use `@Override`). For `instanceof`, use `if (obj instanceof List<?> list)` (pattern matching: Java 16+; parameterized `instanceof List<String>` is allowed only when provably safe). And a class cannot implement both `List<String>` and `List<Integer>`, nor declare two type parameters with the same name.',
      },
      {
        type: 'subheading',
        text: 'Backend usage: generic archetypes you see every day',
      },
      {
        type: 'table',
        headers: ['Generic type', 'Role in backend', 'Example'],
        rows: [
          ['`JpaRepository<T, ID>`', 'Typed CRUD per entity + PK', '`interface OrderRepo extends JpaRepository<Order, Long>`'],
          ['`ResponseEntity<T>`', 'HTTP status + headers + typed body', '`ResponseEntity.ok(userDto)`'],
          ['`Page<T>` / `Slice<T>`', 'Paginated DB query wrapper', '`Page<OrderSummary> findByUserId(...)`'],
          ['`ApiResponse<T>` / `Result<T>`', 'Consistent REST envelope or outcome', '`record ApiResponse<T>(T data, String traceId) {}`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Generic basics',
        items: [
          {
            question: 'What is the difference between raw List, List<Object>, and List<?>?',
            answer: 'Raw List opts out of generic type checking completely (legacy). List<Object> holds any Object element, yet only a List<Object> variable can accept a List<Object> instance. List<?> accepts a List of any unknown element type (like List<String>) and forbids adding anything except null.',
          },
          {
            question: 'What type does javac infer for var items = new ArrayList<>();?',
            answer: 'ArrayList<Object>, because neither side specifies an element type. Provide the type on one side: var items = new ArrayList<String>() or List<String> items = new ArrayList<>().',
          },
          {
            question: 'Can a static method inside class Box<T> take a parameter of type T?',
            answer: 'No. T belongs to instances of Box<T>. A static method has no enclosing instance and must declare its own type parameter (e.g., static <U> Box<U> of(U value)).',
          },
          {
            question: 'Why must you write obj instanceof List<?> instead of obj instanceof List<String>?',
            answer: 'Because of type erasure, the JVM does not retain the element type String on List instances at runtime. Only unbounded wildcards (List<?>) and raw types are reifiable for instanceof.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use standard type parameter letters (`T`, `E`, `K`, `V`, `R`, `N`); generics accept reference types only.',
          'Use diamond `<>` (works on anonymous classes in Java 9+ with denotable types), never bare `var x = new ArrayList<>()`.',
          'Never use raw types in new code — use `List<Object>` for heterogeneous lists and `List<?>` for unknown-type read-only parameters.',
          'Static methods cannot reference an enclosing class’s instance type parameter `T`.',
        ],
      },
    ],
  },

  'ch-55-bounded-types': {
    chapterId: 'ch-55-bounded-types',
    summary:
      'Unbounded <T> only exposes Object methods. Upper bounds (<T extends Number>), intersection bounds (&), recursive bounds (<T extends Comparable<T>>), and self-bounded builders unlock full compile-time polymorphism without casts.',
    readTime: '14 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'upper-bounds', text: 'Upper bounds (<T extends ...>) & why super is forbidden on declarations' },
      {
        type: 'paragraph',
        text: '**Definition:** An **upper bound** `<T extends Number>` means "accept `Number` or any child class (like `Integer`, `Double`)." That lets your code safely call `doubleValue()`. Note: Java **always** writes `extends`, even for interfaces like `Comparable`!',
      },
      {
        type: 'code',
        title: 'UpperAndIntersectionBounds.java',
        language: 'java',
        code: `import java.io.Serializable;
import java.util.List;

public class UpperAndIntersectionBounds {
    // Upper bound lets us call Number.doubleValue() directly (no cast!)
    static <T extends Number> double sum(List<T> values) {
        double total = 0.0;
        for (T v : values) {
            total += v.doubleValue();
        }
        return total;
    }

    // Intersection bound (&): class MUST come FIRST (if present), interfaces after!
    static <T extends Number & Comparable<T> & Serializable> T clamp(T val, T min, T max) {
        if (val.compareTo(min) < 0) return min;
        if (val.compareTo(max) > 0) return max;
        return val;
    }

    public static void main(String[] args) {
        System.out.println(sum(List.of(1, 2, 3)));                 // 6.0
        System.out.println(clamp(15, 0, 10));                      // 10
        // Intersection cast (Java 8+; 'var' requires Java 10+): make a lambda Serializable!
        var r = (Runnable & Serializable) () -> System.out.println("ok");
        r.run();
    }
}`,
      },
      { type: 'heading', id: 'intersection-bounds', text: 'Intersection bounds (&) ordering & erasure rule' },
      {
        type: 'list',
        items: [
          '**At most one class, always FIRST**: `<T extends Number & Comparable<T>>` compiles; `<T extends Comparable<T> & Number>` is a **compile error** (*interface expected here*).',
          '**Erasure uses the FIRST (leftmost) bound**: `<T extends Number & Comparable<T>>` erases to `Number` — among interfaces (since a class must always come first), ordering the most-used interface first avoids extra synthetic `checkcast` bytecodes.',
          '**Intersection casts in Java 8+**: `(Runnable & Serializable) () -> ...` lets a lambda implement multiple marker/functional interfaces at once.',
        ],
      },
      { type: 'heading', id: 'recursive-comparable', text: 'Recursive type bounds (F-bounded polymorphism)' },
      {
        type: 'paragraph',
        text: 'The classic recursive bound **`<T extends Comparable<T>>`** means "a type `T` that can be compared to itself". It powers `max()`, `Collections.sort()`, and `Enum<E extends Enum<E>>` — and combined with PECS (`<T extends Comparable<? super T>>`), it even works for subclasses inheriting `Comparable` from a superclass (like `LocalDate`, which inherits `Comparable<ChronoLocalDate>`!). (Quick rule: prefer `List<? extends Number>` over `<T extends Number> (List<T>)` unless you need to tie two parameters or the return type to the *same* `T`.)',
      },
      {
        type: 'code',
        title: 'RecursiveMax.java',
        language: 'java',
        code: `import java.time.LocalDate;
import java.util.List;

public class RecursiveMax {
    // Works for String/Integer, FAILS for LocalDate (implements Comparable<ChronoLocalDate>)!
    static <T extends Comparable<T>> T maxStrict(List<T> items) {
        T best = items.get(0);
        for (int i = 1; i < items.size(); i++) {
            if (items.get(i).compareTo(best) > 0) best = items.get(i);
        }
        return best;
    }

    // Standard JDK/Effective Java form: accepts LocalDate AND custom subclasses!
    static <T extends Comparable<? super T>> T max(List<? extends T> items) {
        T best = items.get(0);
        for (int i = 1; i < items.size(); i++) {
            if (items.get(i).compareTo(best) > 0) best = items.get(i);
        }
        return best;
    }

    public static void main(String[] args) {
        List<LocalDate> dates = List.of(LocalDate.of(2025, 1, 1), LocalDate.of(2026, 6, 15));
        // maxStrict(dates); // COMPILE ERROR!
        System.out.println(max(dates)); // 2026-06-15!
    }
}`,
      },
      { type: 'heading', id: 'self-bounded-builders', text: 'Self-bounded generic builders (Simulated Self-Type)' },
      {
        type: 'paragraph',
        text: 'When building an **extensible fluent builder hierarchy** (like *Effective Java* Item 2’s `Pizza.Builder`), a naive `return this;` on the base builder loses the subclass builder’s methods! Using the **simulated self-type idiom** (`abstract static class Builder<T extends Builder<T>>` + `protected abstract T self()`) keeps fluent chaining intact without casts.',
      },
      {
        type: 'code',
        title: 'SelfBoundedBuilder.java',
        language: 'java',
        code: `public class SelfBoundedBuilder {
    abstract static class Request {
        final String url;
        Request(Builder<?> b) { this.url = b.url; }

        abstract static class Builder<T extends Builder<T>> {
            String url;
            T url(String url) { this.url = url; return self(); }
            protected abstract T self();
            abstract Request build();
        }
    }

    static final class HttpRequest extends Request {
        final int timeoutMs;
        HttpRequest(Builder b) { super(b); this.timeoutMs = b.timeoutMs; }

        static final class Builder extends Request.Builder<Builder> {
            int timeoutMs = 3000;
            Builder timeoutMs(int ms) { this.timeoutMs = ms; return this; }
            @Override protected Builder self() { return this; }
            @Override HttpRequest build() { return new HttpRequest(this); }
        }
    }

    public static void main(String[] args) {
        // Notice .url(...) returns HttpRequest.Builder so .timeoutMs(...) chains cleanly!
        HttpRequest req = new HttpRequest.Builder()
            .url("https://example.com")
            .timeoutMs(5000)
            .build();
        System.out.println(req.url + " (" + req.timeoutMs + "ms)");
    }
}`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Why not just use a Java record for flat immutable configs?',
        body: 'Self-bounded builders shine specifically for *inherited* builder hierarchies (like `Pizza` → `NyPizza` / `Calzone`, or framework DSLs). For flat non-inherited configs, a simple `record` + static factory or flat builder is much simpler and easier to read.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: bounded helpers & repository contracts',
        body: 'Upper bounds shine in shared infrastructure helpers: `<E extends DomainEvent> void publish(E event)` (guarantees `event.occurredAt()` & `event.tenantId()`) and `<T extends Comparable<? super T>>` for generic pagination/sorting utilities. Keep bounds minimal — if you only pass `T` through unchanged, plain `<T>` is cleaner than `<T extends Object>`.',
      },
      {
        type: 'qa',
        title: 'Self-check: Bounded & recursive type parameters',
        items: [
          {
            question: 'Why must a class appear BEFORE interfaces in <T extends Number & Comparable<T>>?',
            answer: 'Java grammar requires any class bound to appear first in an intersection bound (and allows at most one class, since Java has single class inheritance).',
          },
          {
            question: 'Why does <T extends Comparable<? super T>> accept List<LocalDate> while <T extends Comparable<T>> rejects it?',
            answer: 'LocalDate implements Comparable<ChronoLocalDate> (inherited from its super-interface), NOT Comparable<LocalDate>. Using ? super T allows comparables defined on supertypes.',
          },
          {
            question: 'Can you write class Foo<T super Integer> in Java?',
            answer: 'No. Lower bounds (super) are allowed ONLY on wildcards (? super T) at use sites — never on type parameter declarations.',
          },
          {
            question: 'What problem does the protected abstract T self() pattern solve in generic builders?',
            answer: 'It simulates a self-type so base builder methods return the concrete subclass builder type T, preserving fluent chaining across subclass methods without casts.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Bounds always use `extends` (even for interfaces); `super` is forbidden on type parameter declarations.',
          'In intersection bounds (`&`), put the single optional class **first**; erasure uses the leftmost bound.',
          'Prefer `<T extends Comparable<? super T>>` over `<T extends Comparable<T>>` so subclasses like `LocalDate` work.',
          'Use `Builder<T extends Builder<T>>` + `self()` only for hierarchical fluent builders.',
        ],
      },
    ],
  },
};
