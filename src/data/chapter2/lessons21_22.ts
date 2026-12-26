import type { ChapterLesson } from '../../types/notes';

export const LESSONS_21_22: Record<string, ChapterLesson> = {
  'ch-21-abstract-classes': {
    chapterId: 'ch-21-abstract-classes',
    summary:
      'Model partial base implementations with abstract classes: abstract methods, shared instance state, Template Method hooks, constructors inside abstract classes, and deciding cleanly between abstract classes and interfaces.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'abstract-basics', text: 'What makes a class or method `abstract`' },
      {
        type: 'paragraph',
        text: '**Definition:** An **`abstract class`** is a **half-finished blueprint** — you cannot build it directly with `new`, but child classes extend it to fill in the missing pieces while reusing shared fields and helper methods.',
      },
      {
        type: 'code',
        title: 'Template Method pattern with an abstract base class',
        language: 'java',
        code: `public abstract class ReportExporter {
    private final String title;

    // Abstract classes CAN have constructors (invoked via super())!
    protected ReportExporter(String title) {
        this.title = title;
    }

    // Template method: locks the workflow while delegating format steps
    public final String export() {
        return header(title) + "\\n" + body() + "\\n" + footer();
    }

    protected String header(String t) { return "=== " + t + " ==="; }
    protected String footer() { return "--- END ---"; }
    protected abstract String body(); // subclasses MUST implement this
}

public class CsvExporter extends ReportExporter {
    public CsvExporter(String title) { super(title); }

    @Override
    protected String body() {
        return "id,status\\n1,PAID\\n2,PENDING";
    }
}`,
      },

      { type: 'heading', id: 'abstract-rules', text: 'Key compiler rules for `abstract`' },
      {
        type: 'list',
        items: [
          'If a class has **even one** `abstract` method, the class itself **must** be declared `abstract`.',
          'An `abstract` class may contain **zero** `abstract` methods (for example, to prevent direct instantiation of a base helper).',
          'A concrete subclass must implement **all** inherited abstract methods — otherwise it must also be declared `abstract`.',
          '**Forbidden combinations:** `abstract` cannot be combined with `final` (can never be extended), `private` (can never be overridden), or `static` (not dynamically dispatched).',
        ],
      },

      {
        type: 'code',
        title: 'Anonymous subclass of an abstract class (one-off implementation)',
        language: 'java',
        code: `ReportExporter quickNote = new ReportExporter("Quick Memo") {
    @Override
    protected String body() {
        return "Hello from an anonymous subclass!";
    }
};
System.out.println(quickNote.export());`,
      },
      {
        type: 'table',
        headers: ['Real JDK abstract class', 'Shared state / template', 'What subclasses implement'],
        rows: [
          ['`java.util.AbstractList<E>`', 'Iterators, `equals`, `hashCode`, `indexOf`', '`get(int)` and `size()`'],
          ['`java.io.InputStream`', 'Buffered `read(byte[])`, `skip`, `transferTo`', 'Single-byte `read()`'],
          ['`java.io.Reader` / `Writer`', 'Character buffering & array reads/writes', 'Core `read(char[], int, int)` / `write(...)`'],
          ['`java.lang.Number`', 'Base type for `Integer`, `Double`, `BigDecimal`', '`intValue()`, `longValue()`, `doubleValue()`'],
        ],
      },

      { type: 'heading', id: 'abstract-vs-interface', text: 'Abstract class vs interface — how to choose' },
      {
        type: 'table',
        headers: ['Feature', 'Abstract class', 'Interface'],
        rows: [
          ['Inheritance', 'Single (`extends` at most 1)', 'Multiple (`implements` many)'],
          ['Instance fields (state)', 'Yes (`private`, `protected`, mutable or `final`)', 'No — only `public static final` constants'],
          ['Constructors', 'Yes (called via `super(...)`)', 'No'],
          ['Default / static / private methods', 'Normal concrete methods', 'Yes (`default`, `static`, `private` since Java 8/9)'],
          ['Best for', 'Shared state + closely related IS-A family', 'Cross-cutting capability / contract (`Comparable`, `Closeable`)'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Rule of thumb in modern Java',
        body: 'Prefer an **interface** for your public contract (callers stay flexible and can mix multiple capabilities). Combine it with a package-private or optional `abstract` skeletal class (like `List` + `AbstractList`) only when you genuinely share non-trivial state or boilerplate.',
      },

      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: avoid bloated `BaseController` / `BaseService` hierarchies',
        body: 'Abstract classes work well for framework hooks (like Spring’s `OncePerRequestFilter` or `AbstractRoutingDataSource`). In application code, **avoid** deep `BaseService` / `BaseController` superclasses — compose small injected helpers (`Clock`, `Validator`, `AuditLogger`) instead so tests stay tiny and independent.',
      },

      { type: 'heading', id: 'qa-ch21', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Why can an `abstract` class have a constructor if you cannot call `new ReportExporter()`?',
            answer: 'Because every concrete subclass calls `super(...)` during object construction so the abstract parent can initialize its own `private`/`final` fields.',
          },
          {
            question: 'Can you declare a variable whose type is an abstract class (`ReportExporter exp`)?',
            answer: 'Yes! You simply cannot instantiate `new ReportExporter()`; the variable must hold a reference to a concrete subclass instance like `new CsvExporter("Q1")`.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch21', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Abstract classes cannot be instantiated with `new`, but **do** have constructors for subclasses.',
          'Ideal for shared instance fields and Template Method workflows.',
          'Never combine `abstract` with `final`, `private`, or `static`.',
        ],
      },
    ],
  },

  'ch-22-interfaces-defaults': {
    chapterId: 'ch-22-interfaces-defaults',
    summary:
      'Design decoupled APIs with interfaces: implicit modifiers, multiple capability implementation, Java 8/9 default/static/private interface methods, resolving diamond conflicts, functional interfaces, and marker interfaces.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'interface-contracts', text: 'Interface contracts & implicit modifiers' },
      {
        type: 'paragraph',
        text: '**Definition:** An **`interface`** is a **contract (or job description)**: it lists *what* methods a class must provide, without caring *how* the class stores data. A class can implement **many** interfaces (like a phone being both a `Camera` and a `Clock`).',
      },
      {
        type: 'table',
        headers: ['Member in interface', 'Implicit modifiers added by `javac`'],
        rows: [
          ['Regular abstract method', '`public abstract`'],
          ['Field / constant', '`public static final` (must be initialized inline)'],
          ['`default` method (Java 8+)', '`public` (has a body, inheritable & overridable)'],
          ['`static` method (Java 8+)', '`public` (not inherited — call via `InterfaceName.fn()`)'],
          ['`private` helper method (Java 9+)', 'Accessible only to `default`/`static` methods inside the same interface'],
        ],
      },

      {
        type: 'callout',
        variant: 'gotcha',
        title: 'What interfaces forbid (and constant ambiguity)',
        body: 'Interfaces **cannot** have constructors, instance fields, initializer blocks (`static {}` / `{}`), `protected` members, or `final` methods. If two implemented interfaces both declare constant `int LIMIT`, referencing `LIMIT` unqualified fails to compile — disambiguate with `A.LIMIT` or `B.LIMIT`!',
      },

      { type: 'heading', id: 'default-static-private', text: 'Evolving interfaces safely (`default`, `static` & `private`)' },
      {
        type: 'paragraph',
        text: 'Before Java 8, adding a method to a published interface broke every implementing class overnight. **`default` methods** let interfaces supply a fallback implementation (like `Collection.stream()` or `List.sort()`), and **Java 9 `private` methods** eliminate duplicated helper code across multiple `default` methods.',
      },
      {
        type: 'code',
        title: 'Modern interface with abstract, default, static, and private methods',
        language: 'java',
        code: `public interface Notifier {
    void send(String message); // implicitly public abstract

    default void sendUrgent(String message) {
        send(format("URGENT", message));
    }

    default void sendInfo(String message) {
        send(format("INFO", message));
    }

    // Java 9+: shared private helper avoids duplicating formatting logic
    private String format(String level, String msg) {
        return "[" + level + "] " + msg.trim();
    }

    // Static utility belongs to the interface itself (Notifier.noOp())
    static Notifier noOp() {
        return msg -> {}; // lambda works because Notifier has 1 abstract method!
    }
}`,
      },

      { type: 'heading', id: 'diamond-conflict', text: 'Resolving multiple-inheritance `default` diamond conflicts' },
      {
        type: 'paragraph',
        text: 'Because a class can implement multiple interfaces, two interfaces might define `default` methods with the exact same signature. Java resolves every conflict deterministically with **three exact rules**:',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Class always wins:** a concrete method in the class (or a superclass) beats any interface `default` method.',
          '**More specific sub-interface wins:** if `B extends A`, `B`’s `default` overrides `A`’s.',
          '**Explicit disambiguation required:** if two unrelated interfaces conflict, the compiler forces your class to override the method — call `A.super.greet()` or `B.super.greet()` to pick or combine them.',
        ],
      },
      {
        type: 'code',
        title: 'Explicitly resolving a default method conflict with Interface.super',
        language: 'java',
        code: `interface Printable {
    default void describe() { System.out.println("Printable"); }
}

interface Exportable {
    default void describe() { System.out.println("Exportable"); }
}

class Document implements Printable, Exportable {
    @Override
    public void describe() {
        Printable.super.describe();  // pick Printable's default
        Exportable.super.describe(); // or call both!
    }
}`,
      },

      {
        type: 'code',
        title: 'Interface extending multiple interfaces (interface C extends A, B)',
        language: 'java',
        code: `interface Readable { String read(); }
interface Writable { void write(String data); }

// Unlike classes, an interface CAN extend MULTIPLE parent interfaces!
interface ReadWritable extends Readable, Writable {
    default void copyFrom(Readable src) {
        write(src.read());
    }
}

// Tip: In Java 17+, restrict implementations with sealed interfaces (Part 3):
// public sealed interface Shape permits Circle, Rectangle { double area(); }`,
      },

      { type: 'heading', id: 'functional-and-marker', text: 'Functional interfaces & marker interfaces' },
      {
        type: 'list',
        items: [
          '**Functional interface (`@FunctionalInterface`):** an interface with **exactly one abstract method** (it may still have any number of `default`, `static`, or `Object` methods). Can be implemented with concise **lambda expressions** (like `Notifier n = msg -> System.out.println(msg);`).',
          '**Marker interface:** an interface with **zero methods** used to tag types with metadata — classic JDK examples are `Serializable`, `Cloneable`, and `RandomAccess`. In modern Java, custom **annotations** (`@Entity`, `@Deprecated`) usually replace marker interfaces.',
        ],
      },

      {
        type: 'table',
        headers: ['Core JDK interface', 'Kind', 'Key method(s)'],
        rows: [
          ['`Comparable<T>`', 'Functional', '`int compareTo(T other)` — natural sort order'],
          ['`Comparator<T>`', 'Functional', '`int compare(T a, T b)` — custom external order'],
          ['`AutoCloseable`', 'Functional', '`void close()` — enables `try-with-resources`'],
          ['`Iterable<T>`', 'Normal (1 abstract + defaults)', '`Iterator<T> iterator()` — enables `for-each`'],
          ['`Runnable`', 'Functional', '`void run()` — task with no result'],
          ['`Serializable` / `Cloneable`', 'Marker (0 methods)', 'Tags class for JDK serialization / `Object.clone()`'],
        ],
      },

      {
        type: 'subheading',
        text: 'Most-used `Comparator` default & static methods (Java 8+)',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / sorting usage'],
        rows: [
          ['`Comparator.comparing(User::name)`', 'Builds comparator from key extractor', 'Clean API/report sorting without boilerplate'],
          ['`Comparator.comparingInt` / `Long` / `Double`', 'Primitive-key comparator (zero boxing!)', 'Sorting IDs, prices, durations efficiently'],
          ['`.thenComparing(User::id)`', 'Default tie-breaker chain', 'Deterministic pagination ordering'],
          ['`.reversed()`', 'Flips ascending ↔ descending', 'Leaderboard / newest-first queries'],
          ['`Comparator.nullsLast(comp)`', 'Sorts `null` values safely at the end', 'Optional DB fields without NPE!'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend hexagonal/clean architecture pattern',
        body: 'Inject time via **`java.time.Clock`**, randomness via `Supplier<UUID>`, and external APIs via tiny single-purpose interfaces (`SmsSender`, `PaymentGateway`) — makes unit tests 100% deterministic with zero network calls!',
      },

      { type: 'heading', id: 'qa-ch22', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'If interface `A` defines `static void helper()` and class `C implements A`, can you call `C.helper()`?',
            answer: 'No. Interface `static` methods are **never inherited** by implementing classes or sub-interfaces. You must write `A.helper()`.',
          },
          {
            question: 'Does a `default` method count toward the one-abstract-method limit of `@FunctionalInterface`?',
            answer: 'No! Only abstract methods (excluding `public` methods already declared on `java.lang.Object`) count.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch22', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Interface fields are always `public static final`; abstract methods are always `public abstract`.',
          'Use `default` methods to evolve APIs, `private` methods to share helpers, and `static` methods for factories.',
          'Diamond conflict order: class wins → sub-interface wins → override explicitly using `X.super.method()`.',
        ],
      },
    ],
  },
};
