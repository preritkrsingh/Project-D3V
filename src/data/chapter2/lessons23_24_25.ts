import type { ChapterLesson } from '../../types/notes';

export const LESSONS_23_24_25: Record<string, ChapterLesson> = {
  'ch-23-object-contract': {
    chapterId: 'ch-23-object-contract',
    summary:
      'Master the universal java.lang.Object contract every Java engineer must get right: readable toString(), the 5 mathematical rules of equals(), consistent hashCode() for HashMap/HashSet, and getClass() vs instanceof.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'object-methods', text: 'Essential methods inherited from `java.lang.Object`' },
      {
        type: 'table',
        headers: ['Method', 'Default `Object` behavior', 'Why you override it'],
        rows: [
          ['`toString()`', '`ClassName@hexHash` (unreadable)', 'Clear logs, debugging, and stack diagnostics'],
          ['`equals(Object o)`', 'Reference identity (`this == o`)', 'Logical value equality (two separate objects with same key/fields)'],
          ['`hashCode()`', 'VM identity-derived `int`', 'Required whenever you override `equals()` so `HashMap`/`HashSet` work'],
          ['`getClass()`', 'Returns exact runtime `Class<?>` (`final`)', 'Exact-type inspection (cannot be overridden)'],
          ['`clone()`', 'Shallow field copy (throws if not `Cloneable`)', 'Generally avoid — prefer copy constructors (Lesson 24)'],
          ['`wait()` / `notify()` / `notifyAll()`', 'Thread monitor coordination (`final`)', 'Low-level locking — prefer `java.util.concurrent` locks/queues (Part 7)'],
          ['`finalize()` *(deprecated Java 9+)*', 'Legacy GC hook (unpredictable, slow)', 'Never use — use `try-with-resources` (`AutoCloseable`) or `Cleaner`'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'All 11 methods of `java.lang.Object`',
        body: 'Counting overloads (`wait()`, `wait(long)`, `wait(long, int)`), `Object` declares exactly **11 methods**: `getClass`, `hashCode`, `equals`, `clone`, `toString`, `notify`, `notifyAll`, `wait` (×3), and deprecated `finalize`.',
      },

      { type: 'heading', id: 'equals-and-hashcode', text: 'The `equals()` & `hashCode()` contract (never break this!)' },
      {
        type: 'paragraph',
        text: 'Whenever you override `equals(Object)`, you **must** override `hashCode()`. Violating this silently breaks `HashSet`, `HashMap`, and `Map.get()` because hash-based collections check the **hash bucket first** and only call `equals()` inside matching buckets!',
      },
      {
        type: 'list',
        items: [
          '**`equals()` rules:** Reflexive (`x.equals(x)` is `true`), Symmetric (`x.equals(y) == y.equals(x)`), Transitive, Consistent, and Null-safe (`x.equals(null)` is always `false`).',
          '**`hashCode()` rule:** If `a.equals(b)` is **`true`**, then `a.hashCode() == b.hashCode()` **MUST be `true`**. (The reverse is not required — unequal objects may collide.)',
          '**Use the same fields:** always pass the exact same immutable key fields to both `equals()` and `Objects.hash(...)`.',
        ],
      },
      {
        type: 'code',
        title: 'Clean, contract-safe toString, equals, and hashCode',
        language: 'java',
        code: `import java.util.Objects;

public final class ProductCode {
    private final String sku;
    private final String region;

    public ProductCode(String sku, String region) {
        this.sku = Objects.requireNonNull(sku);
        this.region = Objects.requireNonNull(region);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ProductCode other)) return false;
        return sku.equals(other.sku) && region.equals(other.region);
    }

    @Override
    public int hashCode() {
        return Objects.hash(sku, region);
    }

    @Override
    public String toString() {
        return "ProductCode[sku=" + sku + ", region=" + region + "]";
    }
}

// Tip: In Java 16+, a one-line record ProductCode(String sku, String region) {}
// auto-generates ALL THREE methods cleanly! (See Part 3 · Records.)`,
      },

      { type: 'heading', id: 'getclass-vs-instanceof', text: '`getClass()` vs `instanceof` inside `equals()`' },
      {
        type: 'paragraph',
        text: 'If a class is subclassable and adds new value fields (like `ColorPoint extends Point`), mixing `instanceof` can break **symmetry** (`point.equals(colorPoint)` is `true`, while `colorPoint.equals(point)` is `false`). Use `getClass() != o.getClass()` when subtypes must never equal parent types, or `final` / `record` with `instanceof` when subclassing is disallowed.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never mutate a field used in hashCode() while inside a HashMap/HashSet',
        body: 'If you put an object into a `HashSet`, then mutate a field included in its `hashCode()`, the object becomes **stranded in the wrong bucket** — `set.contains(obj)` and `set.remove(obj)` will return `false` forever!',
      },

      {
        type: 'table',
        headers: ['`java.util.Objects` helper', 'What it does', 'Why use it'],
        rows: [
          ['`Objects.equals(a, b)`', 'Null-safe equality check', 'Prevents NPE when `a` or `b` may be `null`'],
          ['`Objects.deepEquals(a, b)`', 'Deep check for nested arrays', 'Works safely on `int[][]` and `String[]`'],
          ['`Objects.hash(f1, f2, ...)`', 'Computes prime-31 combined hash', 'Concise (note: allocates varargs array; write manual `31 * h + f` in ultra-hot loops)'],
          ['`Objects.hashCode(o)`', 'Returns `0` for `null`, else `o.hashCode()`', 'Null-safe single-field hashing'],
          ['`Objects.requireNonNull(o, msg)`', 'Throws descriptive NPE if `null`', 'Fail-fast validation at method entry'],
          ['`Objects.requireNonNullElse(o, def)`', 'Returns `def` if `o == null` (Java 9+)', 'Cleaner than ternary null fallback'],
          ['`Objects.toString(o, def)`', 'Returns `def` if `o == null`', 'Avoids printing `"null"` in logs'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Classic `BigDecimal` trap: `compareTo()` vs `equals()`',
        body: '`new BigDecimal("1.0").equals(new BigDecimal("1.00"))` returns **`false`** (different scale!), yet `compareTo()` returns **`0`**! In a `HashSet` they stay two elements, whereas in a `TreeSet` (which uses `compareTo`) they are treated as duplicates.',
      },

      { type: 'heading', id: 'qa-ch23', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'If `a.hashCode() == b.hashCode()`, must `a.equals(b)` be `true`?',
            answer: 'No! Different objects can share the same 32-bit hash code (a hash collision). Only the reverse is mandatory: `a.equals(b)` implies `a.hashCode() == b.hashCode()`.',
          },
          {
            question: 'What happens if you override `equals()` with parameter `equals(ProductCode other)` instead of `equals(Object other)`?',
            answer: 'It **overloads** instead of overriding! `HashSet`, `HashMap`, and `List.contains()` call `equals(Object)`, so your method is completely ignored.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch23', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always override `hashCode()` together with `equals(Object)`, using the exact same immutable fields.',
          'Always use `@Override` to guarantee you are not accidentally overloading `equals()`.',
          'For pure data carriers in Java 16+, prefer `record` so all three `Object` methods stay bug-free automatically.',
        ],
      },
    ],
  },

  'ch-24-copying-cloning': {
    chapterId: 'ch-24-copying-cloning',
    summary:
      'Compare reference identity vs value equality, understand why Joshua Bloch recommends avoiding Cloneable/clone(), implement shallow vs deep copies safely, and write expressive copy constructors and static copy factories.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'identity-vs-value', text: 'Identity equality (`==`) vs value equality (`.equals()`)' },
      {
        type: 'paragraph',
        text: '**Identity equality** checks whether two references point to the exact same allocation on the Heap (`System.identityHashCode(a)` helps inspect it). **Value equality** checks whether two distinct objects represent the same logical data. Strings, wrappers, `BigDecimal`, and records are all *value-like* types — compare them with `.equals()`.',
      },

      { type: 'heading', id: 'shallow-vs-deep', text: 'Shallow copy vs deep copy' },
      {
        type: 'table',
        headers: ['Copy depth', 'Primitive fields', 'Mutable nested objects (arrays, `List`, custom classes)', 'Safe if mutated?'],
        rows: [
          ['**Shallow copy**', 'Values copied independently', 'Only the **reference** is copied (shared between original and copy!)', 'No — mutating a nested field affects both'],
          ['**Deep copy**', 'Values copied independently', 'Each nested mutable object is **cloned/copied recursively**', 'Yes — completely isolated object graphs'],
        ],
      },
      {
        type: 'code',
        title: 'Shallow vs deep copy bug with a mutable List',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

record Address(String city) {} // immutable record: safe to share!

class Customer {
    private final String name;
    private final List<Address> addresses;

    public Customer(String name, List<Address> addresses) {
        this.name = name;
        this.addresses = new ArrayList<>(addresses);
    }

    // Shallow bug: copying this.addresses reference shares the SAME list!
    // Deep copy: create a fresh ArrayList so mutations stay isolated
    public static Customer copyOf(Customer source) {
        // Because Address is immutable, copying the list container gives full isolation!
        return new Customer(source.name, new ArrayList<>(source.addresses));
    }
}`,
      },

      { type: 'heading', id: 'cloneable-pitfalls', text: 'Why `Cloneable` & `Object.clone()` are widely avoided' },
      {
        type: 'list',
        items: [
          '`Cloneable` is a quirky marker interface with **no `clone()` method** — it flips the behavior of `Object.clone()` via JVM magic.',
          '`Object.clone()` skips constructors completely, can break `final` fields on deep copies, and throws the annoying checked `CloneNotSupportedException`.',
          'Prefer **copy constructors** (`new Customer(other)`) or **static factory copy methods** (`Customer.copyOf(other)`, `List.copyOf(list)`).',
        ],
      },
      {
        type: 'code',
        title: 'Array cloning, System.identityHashCode, and safe legacy Cloneable',
        language: 'java',
        code: `// 1. Identity vs logical hashCode
String a = new String("java");
String b = new String("java");
System.out.println(a.hashCode() == b.hashCode());                   // true  (same chars)
System.out.println(System.identityHashCode(a) == System.identityHashCode(b)); // false (different objects!)

// 2. Cloning arrays: 1D primitive array clone() IS independent
int[] nums = {1, 2, 3};
int[] numsCopy = nums.clone();
numsCopy[0] = 99;               // nums[0] stays 1!

// 3. When a legacy API forces Cloneable, use covariant public return:
class Token implements Cloneable {
    final String value;
    Token(String value) { this.value = value; }

    @Override
    public Token clone() {
        try {
            return (Token) super.clone(); // shallow copy is safe for immutable String!
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("Impossible since Cloneable is implemented", e);
        }
    }
}`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Immutable objects never need defensive copies',
        body: 'That is why modern Java leans on `String`, `LocalDate`, `BigDecimal`, `List.of(...)`, and immutable `record` types: sharing an immutable reference is 100% safe and costs zero extra memory.',
      },

      { type: 'heading', id: 'qa-ch24', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Does `Object.clone()` perform a shallow copy or a deep copy by default?',
            answer: 'A **shallow copy** (field-by-field bit copy). Any mutable array or object field remains shared unless you manually copy it inside your overridden `clone()`.',
          },
          {
            question: 'Why is `new Customer(other)` safer than implementing `Cloneable`?',
            answer: 'Copy constructors run normal constructor validation, work cleanly with `final` fields, require no casts or checked exceptions, and can even accept an interface type like `new ArrayList<>(otherCollection)`.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch24', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Shallow copy duplicates top-level references; deep copy recursively isolates mutable nested state.',
          'Avoid `Cloneable` in new code — use copy constructors or static `copyOf(...)` factory methods.',
          'Immutable objects eliminate copying overhead altogether.',
        ],
      },
    ],
  },

  'ch-25-nested-inner-classes': {
    chapterId: 'ch-25-nested-inner-classes',
    summary:
      'Choose the right nested class type in Java: static nested classes (default choice), non-static inner classes (implicit outer reference), local classes inside methods, anonymous classes, and preventing hidden memory leaks.',
    readTime: '15 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'four-nested-kinds', text: 'The 4 kinds of nested classes compared' },
      {
        type: 'table',
        headers: ['Kind', 'Where declared', 'Holds hidden outer `this`?', 'Instantiation syntax', 'Typical use case'],
        rows: [
          ['**Static nested class**', 'Inside class with `static`', '**No**', '`new Outer.Nested()`', '`Builder`, `Map.Entry`, helper structs (**default!**)'],
          ['**Non-static inner class**', 'Inside class (no `static`)', '**Yes** (`Outer.this`)', '`outer.new Inner()`', 'Iterators/views bound to one outer object'],
          ['**Local class**', 'Inside a method/block', 'Yes (if in instance method)', '`new Local()` (same block)', 'Rare — complex one-off helper in method'],
          ['**Anonymous class**', 'Inline expression', 'Yes (if in instance context)', '`new Foo() { ... }`', 'Multi-method one-off subclass (use lambdas for 1 method)'],
        ],
      },

      { type: 'heading', id: 'static-vs-inner-leak', text: 'Why `static` nested classes should be your default' },
      {
        type: 'paragraph',
        text: 'A **non-static inner class** silently stores a hidden reference (`Outer.this`) to the outer object that created it. If that inner instance outlives the outer object (stored in a cache, listener registry, or background thread), the outer object **cannot be garbage collected** — a classic hidden memory leak!',
      },
      {
        type: 'code',
        title: 'Static nested Builder vs non-static inner Iterator',
        language: 'java',
        code: `public final class HttpRequest {
    private final String url;
    private final int timeoutMs;

    private HttpRequest(Builder b) {
        this.url = b.url;
        this.timeoutMs = b.timeoutMs;
    }

    // GOOD: static nested class holds NO hidden HttpRequest reference!
    public static final class Builder {
        private String url;
        private int timeoutMs = 3000;

        public Builder url(String url) { this.url = url; return this; }
        public Builder timeoutMs(int ms) { this.timeoutMs = ms; return this; }
        public HttpRequest build() { return new HttpRequest(this); }
    }
}

// Usage: no outer HttpRequest instance needed to construct Builder!
HttpRequest req = new HttpRequest.Builder()
    .url("https://example.com")
    .timeoutMs(5000)
    .build();`,
      },

      { type: 'heading', id: 'effectively-final', text: 'Effectively final capture & `Outer.this` syntax' },
      {
        type: 'paragraph',
        text: 'Inside local classes, anonymous classes, and lambdas, any local variable you read from the enclosing method must be **`final` or *effectively final*** (assigned exactly once and never mutated). Inside a non-static inner class, you can explicitly reference the outer instance using `OuterClass.this`.',
      },
      {
        type: 'code',
        title: 'Anonymous class vs modern lambda (Java 8+)',
        language: 'java',
        code: `import java.util.Comparator;

// Classic anonymous class (verbose — needed before Java 8 or for multi-method interfaces)
Comparator<String> legacy = new Comparator<>() {
    @Override
    public int compare(String a, String b) {
        return Integer.compare(a.length(), b.length());
    }
};

// Modern equivalent: clean lambda or method reference
Comparator<String> modern = Comparator.comparingInt(String::length);`,
      },
      {
        type: 'code',
        title: 'Resolving shadowed variables: x vs this.x vs Outer.this.x',
        language: 'java',
        code: `public class Outer {
    private final int value = 10;

    public class Inner {
        private final int value = 20;

        public void printAll(int value) {
            System.out.println(value);            // parameter (e.g. 30)
            System.out.println(this.value);       // Inner.value (20)
            System.out.println(Outer.this.value); // Outer.value (10)
        }
    }

    public static void main(String[] args) {
        Outer outer = new Outer();
        Outer.Inner inner = outer.new Inner();    // requires an Outer instance!
        inner.printAll(30);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Java 16+ lifted static restrictions + nested interfaces',
        body: 'Since Java 16, non-static inner classes may declare `static` members freely, AND methods may declare **local `record`, `enum`, and `interface`** types. Also remember: any **nested interface** declared inside a class is **implicitly `static`** (never tied to an outer instance).',
      },

      { type: 'heading', id: 'qa-ch25', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'When should a nested class NOT be declared `static`?',
            answer: 'Only when it genuinely requires direct access to an enclosing instance’s fields/methods (`Outer.this`), such as an iterator tied to one parent collection.',
          },
          {
            question: 'How does an anonymous class differ from a lambda regarding `this`?',
            answer: 'Inside an anonymous class, `this` refers to the **anonymous class instance itself**. Inside a lambda, `this` refers to the **enclosing class instance**.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch25', text: 'Quick revision summary — Chapter 02 complete!' },
      {
        type: 'list',
        items: [
          'Default to **`static` nested classes** (like `Builder`) to avoid hidden `Outer.this` memory leaks.',
          'Local/anonymous classes capture only `final` or *effectively final* local variables.',
          'Prefer **lambdas** over anonymous classes whenever implementing a functional interface.',
          'You now have the full OOP foundation — continue to **Part 3 · Modern Type System & Design** (wrappers, enums, records, sealed types, pattern matching).',
        ],
      },
    ],
  },
};
