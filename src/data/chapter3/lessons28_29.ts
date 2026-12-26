import type { ChapterLesson } from '../../types/notes';

export const LESSONS_28_29: Record<string, ChapterLesson> = {
  'ch-28-records': {
    chapterId: 'ch-28-records',
    summary:
      'Introduced in Java 16 (JEP 395), records declare concise, shallowly immutable data carriers with compiler-generated canonical constructors, accessors, equals, hashCode, and toString. Learn compact constructors, validation, local records, serialization safety, and DTO boundaries.',
    readTime: '15 min read',
    javaVersions: 'Java 16–25',
    blocks: [
      { type: 'heading', id: 'record-anatomy', text: 'What the compiler generates for a record' },
      {
        type: 'paragraph',
        text: '**Definition:** A **`record`** is a **one-line data holder** (like a clean DTO or API response). Write the fields once in the header, and Java automatically writes the constructor, getters (`x()`), `equals()`, `hashCode()`, and `toString()` for you!',
      },
      {
        type: 'code',
        title: 'PointRecord.java',
        language: 'java',
        code: `// One line replaces ~60 lines of boilerplate POJO code:
public record Point(int x, int y) {}

// Compiler generates:
// 1. final class Point extends java.lang.Record
// 2. private final int x; private final int y;
// 3. public Point(int x, int y) { this.x = x; this.y = y; }  (canonical ctor)
// 4. public int x() { return x; }  (accessor — NO "get" prefix!)
// 5. public int y() { return y; }
// 6. equals(Object) using all components (Objects.equals / Float.compare)
// 7. hashCode() using all components
// 8. toString() -> "Point[x=3, y=4]"

// Note: records CAN implement interfaces, have static fields/methods,
// and define instance methods — they just cannot extend a class
// or declare extra instance fields.
record Money(java.math.BigDecimal amount, String currency) implements Comparable<Money> {
    @Override
    public int compareTo(Money other) {
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("Currency mismatch");
        }
        return amount.compareTo(other.amount);
    }
}`,
      },
      { type: 'heading', id: 'constructors-validation', text: 'Compact, canonical & delegating constructors' },
      {
        type: 'paragraph',
        text: 'Records offer a **compact constructor** (omitting the parameter list) strictly for validating and normalizing inputs — including making defensive copies of mutable collections or arrays. At the end of the compact constructor, the compiler automatically assigns each parameter to its matching `private final` field.',
      },
      {
        type: 'code',
        title: 'RecordConstructors.java',
        language: 'java',
        code: `import java.util.List;
import java.util.Objects;

public record Order(String id, List<String> items, double total) {

    // 1. Compact constructor: validate, normalize, and defensively copy!
    public Order {
        Objects.requireNonNull(id, "id must not be null");
        id = id.strip(); // reassigns parameter; field assigned automatically at exit
        if (id.isEmpty()) throw new IllegalArgumentException("id blank");
        if (total < 0)    throw new IllegalArgumentException("total negative");

        // Records are SHALLOWLY immutable — copying prevents caller mutation!
        items = List.copyOf(items); // rejects null elements & makes immutable snapshot
    }

    // 2. Non-canonical (overloaded) constructor MUST delegate to another via this(...)
    public Order(String id, List<String> items) {
        this(id, items, 0.0);
    }

    // 3. Wither idiom for "updated copy" (Java lacks built-in withers yet)
    public Order withTotal(double newTotal) {
        return new Order(this.id, this.items, newTotal);
    }

    // Cannot write both a compact constructor AND an explicit canonical constructor.
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Shallow immutability & array component traps',
        body: 'Two classic record mistakes: (1) Putting a `List` or `Date` component without calling `List.copyOf` / cloning in the compact constructor allows callers to mutate the record internals. (2) Putting a raw array `int[]` component breaks `equals()` and `hashCode()` because records call `Objects.equals` / array identity — NOT `Arrays.equals`! Wrap arrays in `List`, `ByteString`, or override `equals`/`hashCode`/`toString`.',
      },
      { type: 'heading', id: 'local-records', text: 'Local records inside methods (Java 16+)' },
      {
        type: 'paragraph',
        text: 'Local records eliminate throwaway `Pair` classes or `Object[]` tuples when carrying intermediate values inside stream pipelines or complex algorithms. They are implicitly `static`, meaning they cannot capture mutable or effectively final local variables from the enclosing method.',
      },
      {
        type: 'code',
        title: 'LocalRecordPipeline.java',
        language: 'java',
        code: `import java.util.Comparator;
import java.util.List;

public class LocalRecordPipeline {
    record Product(String name, double price, double taxRate) {}

    public static List<String> topTaxedProducts(List<Product> products, int limit) {
        // Local record scoped strictly to this method
        record Priced(Product product, double totalPrice) {}

        return products.stream()
            .map(p -> new Priced(p, p.price() * (1.0 + p.taxRate())))
            .sorted(Comparator.comparingDouble(Priced::totalPrice).reversed())
            .limit(limit)
            .map(pr -> pr.product().name() + " ($" + String.format("%.2f", pr.totalPrice()) + ")")
            .toList();
    }
}`,
      },
      { type: 'heading', id: 'limitations-serialization', text: 'Limitations, reflection & serialization safety' },
      {
        type: 'table',
        headers: ['Aspect', 'Traditional Class / POJO', 'Java Record'],
        rows: [
          ['Inheritance', 'Can extend any non-final class', 'Implicitly `final`; always extends `java.lang.Record`'],
          ['Instance fields', 'Arbitrary private/mutable fields', 'Only the components declared in the header'],
          ['Mutability', 'Mutable or immutable', 'Shallowly immutable (`final` fields, no setters)'],
          ['Accessors', 'Usually `getName()` / `isActive()`', 'Always `name()` / `active()` (no `get`/`is` prefix)'],
          ['Deserialization', 'Bypasses constructors via reflection (security risk!)', '**ALWAYS** invokes the canonical constructor, guaranteeing invariants'],
          ['Reflection API', 'Standard `getDeclaredFields()`', '`Class.isRecord()` & `Class.getRecordComponents()`'],
          ['JPA / Hibernate Entities', 'Supported (proxies, lazy loading, identity)', 'Not suitable for mutable `@Entity` — use for projections & DTOs'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Record rules easy to miss in interviews',
        body: '(1) Records cannot be `abstract`, cannot extend another class, and cannot contain instance initializer blocks (`{ ... }`) — only `static { ... }` blocks. (2) Component names cannot collide with `Object` methods (`clone`, `finalize`, `getClass`, `hashCode`, `notify`, `notifyAll`, `toString`, `wait`). (3) Generated `equals`/`hashCode`/`toString` read the **private fields directly**, bypassing any overridden accessor method. (4) Nested records inside classes are implicitly `static`.',
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Records + Jackson, Bean Validation & Spring',
        body: 'Modern Jackson (2.12+), Jakarta Bean Validation, Spring Boot 3+, and JUnit fully support records. Generic records (`record ApiResponse<T>(boolean ok, T data) {}`) work seamlessly, and annotations placed on a record component (e.g., `@NotBlank String email`) propagate to the canonical constructor parameter, field, and accessor depending on their `@Target` meta-annotation.',
      },
      {
        type: 'subheading',
        text: 'Where records shine in backend services',
      },
      {
        type: 'table',
        headers: ['Backend layer', 'Record example', 'Why it fits'],
        rows: [
          ['REST request/response DTO', '`record CreateUserReq(@NotBlank String email) {}`', 'Zero boilerplate; native Jackson + Bean Validation'],
          ['Spring Data projection', '`record UserRow(long id, String email) {}`', 'Fetches only needed columns (skips heavy `@Entity` graph)'],
          ['App configuration', '`@ConfigurationProperties("app") record AppProps(...) {}`', 'Immutable startup config validated once'],
          ['Kafka / domain event', '`record OrderPaid(String orderId, long cents, Instant at) {}`', 'Immutable event payload safe across threads'],
          ['Composite cache/map key', '`record TenantUserKey(long tenantId, long userId) {}`', 'Free correct `equals` & `hashCode`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Records',
        items: [
          {
            question: 'Why does a record compact constructor prohibit writing this.x = x;?',
            answer: 'The compiler automatically appends this.field = field; for every component at the end of a compact constructor. Explicitly assigning this.x inside a compact constructor is a compile-time error; reassign the parameter x instead.',
          },
          {
            question: 'How does record serialization differ from ordinary class serialization?',
            answer: 'Deserializing an ordinary class bypasses constructors and writes fields directly from the byte stream, allowing attackers to forge invalid states. Deserializing a record strictly invokes its canonical constructor, enforcing all validation rules.',
          },
          {
            question: 'Why should you avoid raw arrays like byte[] as record components?',
            answer: 'The compiler-generated equals() and hashCode() compare array components by reference identity rather than Arrays.equals/Arrays.hashCode, and toString() prints [B@hash. Either wrap in an immutable type or override all three methods.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Records are `final`, shallowly immutable data carriers with header-driven `equals`, `hashCode`, `toString`, and `x()` accessors.',
          'Use compact constructors to validate, normalize, and defensively copy mutable components (`List.copyOf`, `Map.copyOf`).',
          'Avoid mutable fields and raw array components unless overriding `equals`, `hashCode`, and `toString`.',
          'Use local records inside methods to replace awkward `Pair` or `Object[]` tuples in stream pipelines.',
          'Records cannot be JPA `@Entity` classes because entities require mutable state, proxies, and no-arg constructors.',
        ],
      },
    ],
  },

  'ch-29-sealed-types': {
    chapterId: 'ch-29-sealed-types',
    summary:
      'Introduced in Java 17 (JEP 409), sealed classes and interfaces let you declare a closed, compiler-verified hierarchy of permitted subtypes. Combined with records and pattern-matching switch, they bring true algebraic data types (sum types + product types) to Java.',
    readTime: '14 min read',
    javaVersions: 'Java 17–25',
    blocks: [
      { type: 'heading', id: 'sealed-syntax', text: 'sealed, permits & the three subtype modifiers' },
      {
        type: 'paragraph',
        text: '**Definition:** A **`sealed`** class or interface lets you **lock down exactly which child types are allowed** using `permits`. Think of a **fixed menu**: only the items listed on the menu can exist, so Java can check that your `switch` handles every single one!',
      },
      {
        type: 'diagram',
        variant: 'sealed-adt-tree',
        title: 'Closed Sealed Hierarchy (ADT) & Subtype Modifiers',
        caption: 'Click any type in the Payment hierarchy to inspect its modifier rule, compiler contract, and exact Java declaration.',
      },
      {
        type: 'code',
        title: 'PaymentHierarchy.java',
        language: 'java',
        code: `// Same source file? The permits clause is OPTIONAL — compiler infers subtypes!
public sealed interface Payment
        permits CardPayment, BankTransfer, CashPayment {
    long amountCents();
}

// 1. Records are implicitly final — perfect leaf nodes!
public record CardPayment(long amountCents, String last4) implements Payment {}

// 2. sealed subclass keeps its branch closed with its own permits list
public sealed class BankTransfer implements Payment
        permits DomesticWire, SwiftWire {
    private final long amountCents;
    protected BankTransfer(long amountCents) { this.amountCents = amountCents; }
    @Override public long amountCents() { return amountCents; }
}

final class DomesticWire extends BankTransfer {
    DomesticWire(long amountCents) { super(amountCents); }
}

final class SwiftWire extends BankTransfer {
    SwiftWire(long amountCents) { super(amountCents); }
}

// 3. non-sealed deliberately re-opens this specific branch for external extension
public non-sealed class CashPayment implements Payment {
    private final long amountCents;
    public CashPayment(long amountCents) { this.amountCents = amountCents; }
    @Override public long amountCents() { return amountCents; }
}`,
      },
      { type: 'heading', id: 'constraints-modules', text: 'Package, module & same-file placement rules' },
      {
        type: 'list',
        items: [
          '**Same module or same package**: If inside a named JPMS module, every permitted subtype must live in the same module (may be in different packages). If in the unnamed module, every permitted subtype must live in the **exact same package**.',
          '**Direct extension**: Every class listed in `permits` must directly extend or implement the sealed supertype (no skipping levels).',
          '**Implicit permits**: When all subtypes are declared in the same `.java` compilation unit as the sealed parent (either top-level or nested), you may omit `permits` entirely.',
          '**Enums are implicitly final**: An `enum` can implement a `sealed interface`, giving a neat closed union of singleton constants and data-carrying records.',
          '**No local/anonymous subclasses**: Anonymous classes and lambdas cannot extend or implement a `sealed` interface directly — so a `sealed` interface cannot be a `@FunctionalInterface`.',
        ],
      },
      { type: 'heading', id: 'adts-sum-product', text: 'Algebraic Data Types (ADTs): Sum types + Product types' },
      {
        type: 'paragraph',
        text: 'Functional programming models domains cleanly with **product types** (a type combining fields: "A *and* B" -> `record`) and **sum types** (a fixed set of alternatives: "A *or* B *or* C" -> `sealed interface`). Together, they let you "make illegal states unrepresentable" at compile time.',
      },
      {
        type: 'code',
        title: 'ResultAdt.java',
        language: 'java',
        code: `public sealed interface Result<T> permits Result.Ok, Result.Err {
    record Ok<T>(T value) implements Result<T> {}
    record Err<T>(String code, String message) implements Result<T> {}

    static <T> Result<T> ok(T value) { return new Ok<>(value); }
    static <T> Result<T> err(String code, String msg) { return new Err<>(code, msg); }
}

// Expression AST example — classic ADT!
sealed interface Expr permits Expr.Num, Expr.Add, Expr.Neg {
    record Num(double value) implements Expr {}
    record Add(Expr left, Expr right) implements Expr {}
    record Neg(Expr inner) implements Expr {}
}

class Eval {
    static double eval(Expr e) {
        // Exhaustive switch: NO default needed!
        // Adding Expr.Mul later causes a compile error right here.
        return switch (e) {
            case Expr.Num(var v)       -> v;
            case Expr.Add(var l, var r)-> eval(l) + eval(r);
            case Expr.Neg(var inner)   -> -eval(inner);
        };
    }
}`,
      },
      { type: 'heading', id: 'sealed-vs-enum', text: 'Sealed hierarchy vs enum vs open interface' },
      {
        type: 'table',
        headers: ['Feature', '`enum`', '`sealed interface` + records', 'Normal `interface`'],
        rows: [
          ['Closed set of variants?', 'Yes (fixed instances)', 'Yes (fixed types)', 'No (open world)'],
          ['Per-variant data fields?', 'Same fields on every constant', 'Distinct fields per variant', 'Distinct fields per impl'],
          ['Multiple instances per variant?', 'No (singletons only)', 'Yes (arbitrary objects)', 'Yes'],
          ['Exhaustive `switch`?', 'Yes (no `default`)', 'Yes (no `default`)', 'No (`default` required)'],
          ['Can extend a class?', 'No (extends `Enum`)', 'Sealed *class* can; interface cannot', 'Interfaces cannot'],
          ['Best fit', 'Days, HTTP codes, states with no payload', 'API responses, events, ASTs, payment methods', 'Plugin/SPI extension points'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Reflection, nested exhaustiveness & narrowing casts on sealed types',
        body: '`Class.isSealed()` returns `true` for sealed types, and `Class.getPermittedSubclasses()` returns the array of permitted `Class<?>` descriptors (even before class loading). In a nested sealed hierarchy (like `Payment` -> `sealed BankTransfer` -> `DomesticWire`, `SwiftWire`), a `switch` is exhaustive if it covers either `BankTransfer` as a whole OR all of its leaf subtypes. For narrowing casts to an unrelated interface `Printable`, the cast compiles if any permitted subtype is `non-sealed` — otherwise, if all permitted subtypes are `final` and none implement `Printable`, the compiler rejects the cast immediately (JLS 5.1.6).',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: explicit domain outcomes & polymorphic JSON',
        body: 'Prefer returning a **`sealed interface ChargeResult permits Charged, Declined, RetryLater`** from service methods instead of throwing exceptions for expected business declines! For REST/Kafka JSON serialization of sealed hierarchies, annotate the parent with Jackson **`@JsonTypeInfo(use = NAME, property = "type")`** + **`@JsonSubTypes(...)`** so every subtype carries a clear discriminator field.',
      },
      {
        type: 'qa',
        title: 'Self-check: Sealed types',
        items: [
          {
            question: 'What are the three required modifier choices for a direct subtype of a sealed class?',
            answer: 'Every permitted direct subtype must be explicitly declared final (records and enums are implicitly final), sealed (with its own permits clause), or non-sealed (deliberately re-opening that branch).',
          },
          {
            question: 'Can a lambda expression implement a sealed interface?',
            answer: 'No. Because a sealed interface restricts its subtypes via permits, neither lambdas nor anonymous classes can implement it.',
          },
          {
            question: 'Why are sealed hierarchies so much safer than adding a default branch in switch?',
            answer: 'Without a default branch, the compiler verifies exhaustiveness over every permitted subtype. If a teammate adds a new subtype later, every switch across the codebase fails to compile until that new case is handled.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`sealed` restricts inheritance to an explicit `permits` list (optional if all subtypes live in the same `.java` file).',
          'Permitted subtypes must reside in the same JPMS module (or same package in the unnamed module).',
          'Every permitted subtype must be `final` (or `record`/`enum`), `sealed`, or `non-sealed`.',
          'Pair `sealed interface` (sum type) with `record` (product type) to eliminate invalid states and enable exhaustive `switch`.',
        ],
      },
    ],
  },
};
