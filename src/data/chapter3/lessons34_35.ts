import type { ChapterLesson } from '../../types/notes';

export const LESSONS_34_35: Record<string, ChapterLesson> = {
  'ch-34-null-safety': {
    chapterId: 'ch-34-null-safety',
    summary:
      'NullPointerException remains Java\'s most frequent production bug. Combining JSpecify nullability annotations (@NullMarked, @Nullable), fail-fast Objects.requireNonNull guards, empty collections instead of null, and disciplined Optional usage eliminates null guesswork.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'jspecify', text: 'JSpecify: Java\'s standard nullability annotations' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Use **`@Nullable`** to mark values that *might* be missing, and **`@NullMarked`** on a package to mean "nothing is `null` unless I say so." That turns hidden `NullPointerException` bugs into clear warnings in your editor.',
      },
      {
        type: 'code',
        title: 'JSpecifyUserRepo.java',
        language: 'java',
        code: `// package-info.java: flip the default for the entire package to non-null!
// @NullMarked
// package com.acme.users;

import org.jspecify.annotations.NullMarked;
import org.jspecify.annotations.Nullable;
import java.util.List;

@NullMarked
public interface UserRepository {
    // Non-null by default because of @NullMarked
    User getById(String id);

    // Explicitly marks absence with @Nullable (static analyzers & Kotlin respect this!)
    @Nullable User findByEmail(String email);

    // Works on type arguments too! List itself is non-null; elements may be null:
    List<@Nullable String> rawAliases(String userId);
}

record User(String id, String name, @Nullable String nickname) {}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'JSpecify annotations do NOT enforce runtime checks',
        body: 'Annotations like `@Nullable` and `@NullMarked` are checked statically by IDEs, Error Prone, NullAway, and Kotlin compilers. Always pair them with runtime `Objects.requireNonNull` guards at public API boundaries.',
      },
      { type: 'heading', id: 'fail-fast-boundaries', text: 'Fail-fast boundaries with Objects.requireNonNull' },
      {
        type: 'paragraph',
        text: 'Allowing `null` to travel deep into your application hides the true bug behind a confusing stack trace ten layers later. Fail fast right where external input enters (constructors, public service methods, controllers) so the error message points straight to the caller.',
      },
      {
        type: 'code',
        title: 'FailFastGuards.java',
        language: 'java',
        code: `import java.util.Objects;

public class FailFastGuards {
    record Invoice(String id, String customerId, String currency) {
        Invoice {
            this.id         = Objects.requireNonNull(id, "id must not be null");
            this.customerId = Objects.requireNonNull(customerId, "customerId must not be null");
            // Lazy supplier form (Java 8+): avoids string concatenation on happy path!
            this.currency   = Objects.requireNonNullElseGet(currency, () -> "USD");
            if (currency != null) {
                Objects.requireNonNull(id, () -> "Invalid invoice for " + customerId);
            }
        }
    }

    static String display(String maybeName) {
        // Java 9+: fallback value without ternary boilerplate
        String safe = Objects.requireNonNullElse(maybeName, "Anonymous");
        return safe.toUpperCase();
    }

    static boolean matches(String a, String b) {
        // Null-safe equality (never throws NPE)
        return Objects.equals(a, b);
    }
}`,
      },
      { type: 'heading', id: 'empty-over-null', text: 'Return empty collections, Optional, or Null Object' },
      {
        type: 'table',
        headers: ['Situation', 'Avoid', 'Prefer'],
        rows: [
          ['Query returns 0 rows', 'Returning `null` `List`', 'Return `List.of()` / `Collections.emptyList()` (zero allocation!)'],
          ['Method may find 0 or 1 item', 'Undocumented `null` return', 'Return `Optional<T>` (or `@Nullable T` in hot paths)'],
          ['Method parameter', '`Optional<String> name` (extra wrapper + still nullable!)', 'Overload method or use `@Nullable String name`'],
          ['Record / DTO / entity field', '`Optional<String> middleName` (not `Serializable`!)', '`@Nullable String middleName`'],
          ['Missing strategy / logger', 'Scattering `if (logger != null)` everywhere', '**Null Object pattern**: e.g., `NoOpLogger.INSTANCE`'],
          ['Helpful NPE debugging', 'Old JDK cryptic NPE message', 'Java 14+ **Helpful NPEs** (enabled by default in Java 15+) pinpoint the exact dereferenced expression!'],
        ],
      },
      {
        type: 'code',
        title: 'OptionalRightAndWrong.java',
        language: 'java',
        code: `import java.util.List;
import java.util.Optional;

public class OptionalRightAndWrong {
    record Profile(String name, String city) {}

    // GOOD: Optional return type communicating possible absence
    static Optional<Profile> findProfile(String id) {
        return "u1".equals(id) ? Optional.of(new Profile("Asha", "Pune")) : Optional.empty();
    }

    // GOOD: Empty collection instead of null (never forces caller null-check!)
    static List<String> tagsFor(String id) {
        return "u1".equals(id) ? List.of("java", "backend") : List.of();
    }

    public static void main(String[] args) {
        // GOOD: fluent pipeline — NEVER call .get() without checking!
        String city = findProfile("u2")
            .map(Profile::city)
            .orElse("Unknown");

        // orElse vs orElseGet:
        // orElse(expensive()) ALWAYS evaluates expensive() even when present!
        // orElseGet(() -> expensive()) evaluates LAZILY only when empty.
        String lazy = findProfile("u1")
            .map(Profile::name)
            .orElseGet(() -> computeExpensiveDefault());

        System.out.println(city + ", " + lazy + ", tags=" + tagsFor("u9"));
    }

    private static String computeExpensiveDefault() { return "Guest"; }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Stream, Collectors.toMap, assert & Optional.orElse traps',
        body: '(1) `opt.orElse(db.fetchDefault())` eagerly runs `db.fetchDefault()` even when present — use `orElseGet(() -> ...)`. (2) `Stream.of(x)` throws NPE if `x` is `null` — use `Stream.ofNullable(x)` (Java 9+). (3) `Collectors.toMap` throws NPE on `null` **values** even though `HashMap` allows them. (4) Never validate public arguments with `assert arg != null` — assertions are disabled at runtime unless `-ea` is passed! Also remember `OptionalInt`/`OptionalLong`/`OptionalDouble` avoid boxing, and Java 9–11 added `opt.isEmpty()`, `opt.ifPresentOrElse()`, `opt.or()`, and `opt.stream()`.',
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Helpful NullPointerExceptions (JEP 358, default since Java 15)',
        body: 'Modern JVMs inspect bytecode to report the exact failing expression — e.g. `Cannot invoke "Address.city()" because the return value of "Order.address()" is null` — eliminating guesswork on chained calls.',
      },
      {
        type: 'subheading',
        text: 'Most-used `Optional<T>` methods (complete backend cheat sheet)',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend idiom'],
        rows: [
          ['`Optional.of(v)` / `ofNullable(v)` / `empty()`', 'Creates (`of` throws NPE on `null`!)', 'Wrap nullable legacy/JDBC results with `ofNullable`'],
          ['`isPresent()` / `isEmpty()` (Java 11+)', 'Checks presence', 'Prefer fluent methods over `if (isPresent()) get()`'],
          ['`map(fn)` / `flatMap(fn)`', 'Transforms inner value (`flatMap` avoids `Optional<Optional<T>>`)', 'Chaining DTO/lookup transforms safely'],
          ['`filter(pred)`', 'Keeps value only if predicate holds', '`findUser(id).filter(User::active)`'],
          ['`orElse(val)` vs `orElseGet(supplier)`', 'Fallback value (**`orElse` always evaluates!**)', 'Always use `orElseGet` when fallback calls DB/helper'],
          ['`orElseThrow(exSupplier)`', 'Throws custom exception if absent', '`repo.findById(id).orElseThrow(() -> new NotFoundException(id))`'],
          ['`ifPresent(fn)` / `ifPresentOrElse(fn, empty)`', 'Side-effect if present (or empty, Java 9+)', 'Publish event or log warning'],
          ['`or(supplier)` / `stream()` (Java 9+)', 'Fallback `Optional` / 0-or-1 element stream', 'Primary cache → DB fallback chain; `flatMap(Optional::stream)`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Null safety',
        items: [
          {
            question: 'Why should Optional generally NOT be used as a field type or method parameter?',
            answer: 'Optional is not Serializable, adds an extra heap allocation per value, and the Optional reference itself can still be null. It was designed specifically as a clear method return type for absent single values.',
          },
          {
            question: 'What is the difference between @NullMarked and @Nullable in JSpecify?',
            answer: '@NullMarked (usually on a package or class) establishes non-null as the default for all unannotated types within its scope. @Nullable explicitly opts individual parameters, returns, fields, or generic type arguments back into allowing null.',
          },
          {
            question: 'Why is returning List.of() better than returning null?',
            answer: 'List.of() is a shared zero-allocation immutable singleton. Callers can immediately iterate, stream, or check .isEmpty() without wrapping every call site in defensive null checks.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Annotate packages with JSpecify `@NullMarked` and explicitly mark optional references with `@Nullable`.',
          'Fail fast at boundaries with `Objects.requireNonNull(arg, message)`.',
          'Return `List.of()` / `Map.of()` / `Set.of()` instead of `null` collections.',
          'Use `Optional<T>` for return types only; prefer `orElseGet` over eager `orElse` and avoid bare `.get()`.',
        ],
      },
    ],
  },

  'ch-35-solid-principles': {
    chapterId: 'ch-35-solid-principles',
    summary:
      'SOLID (SRP, OCP, LSP, ISP, DIP) paired with KISS, DRY, YAGNI, and the Law of Demeter form the backbone of maintainable Java architecture. Learn each principle with concrete BAD-to-GOOD Java refactors and know when to keep designs simple instead of over-engineering.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'srp-ocp', text: 'SRP (Single Responsibility) & OCP (Open/Closed)' },
      {
        type: 'paragraph',
        text: '**Simple definitions:** **SRP** means each class has **one clear job** (don’t mix SQL, PDF, and email in one class). **OCP** means you can **add a new feature by adding a new class** (like `VipDiscount`) instead of editing a giant `if/else` every time.',
      },
      {
        type: 'code',
        title: 'SrpAndOcpRefactor.java',
        language: 'java',
        code: `// BAD: Violates SRP (pricing + PDF + email + DB) AND OCP (edit class for every discount!)
class BadOrderProcessor {
    void process(String tier, double amount) {
        if (tier.equals("GOLD")) amount *= 0.9;
        else if (tier.equals("VIP")) amount *= 0.8; // keep editing this forever!
        // save to DB, generate PDF, send SMTP email all in one method...
    }
}

// GOOD: Focused collaborators (SRP) + strategy interface (OCP)
interface DiscountPolicy {
    double apply(double amount);
}

final class GoldDiscount implements DiscountPolicy {
    @Override public double apply(double amount) { return amount * 0.90; }
}

final class VipDiscount implements DiscountPolicy {
    @Override public double apply(double amount) { return amount * 0.80; }
}

// Extending with SeasonalDiscount requires ZERO changes to OrderService!
final class OrderService {
    private final OrderRepository repo;
    private final OrderNotifier notifier;

    OrderService(OrderRepository repo, OrderNotifier notifier) {
        this.repo = repo;
        this.notifier = notifier;
    }

    double checkout(double amount, DiscountPolicy discount) {
        double total = discount.apply(amount);
        repo.save(total);
        notifier.sendReceipt(total);
        return total;
    }
}
interface OrderRepository { void save(double total); }
interface OrderNotifier   { void sendReceipt(double total); }`,
      },
      { type: 'heading', id: 'lsp', text: 'LSP (Liskov Substitution Principle)' },
      {
        type: 'paragraph',
        text: '**LSP**: Subtypes must be substitutable for their base types without surprising callers or breaking invariants. Subtypes must **not** strengthen preconditions, weaken postconditions, or throw unexpected `UnsupportedOperationException`s (the classic `Rectangle`/`Square` and read-only `List.add()` violations).',
      },
      {
        type: 'code',
        title: 'LspViolationAndFix.java',
        language: 'java',
        code: `// BAD: Square extends Rectangle breaks callers expecting independent width/height!
class BadRect {
    int width, height;
    void setWidth(int w)  { this.width = w; }
    void setHeight(int h) { this.height = h; }
    int area()            { return width * height; }
}
class BadSquare extends BadRect {
    @Override void setWidth(int w)  { width = height = w; }  // surprise side effect!
    @Override void setHeight(int h) { width = height = h; }
}
// Caller: r.setWidth(5); r.setHeight(4); assert r.area() == 20; -> FAILS (16) for BadSquare!

// GOOD: Separate immutable types implementing a common Shape contract
sealed interface Shape permits Rect, Square {
    int area();
}
record Rect(int width, int height) implements Shape {
    @Override public int area() { return width * height; }
}
record Square(int side) implements Shape {
    @Override public int area() { return side * side; }
}`,
      },
      { type: 'heading', id: 'isp-dip', text: 'ISP (Interface Segregation) & DIP (Dependency Inversion)' },
      {
        type: 'paragraph',
        text: '**ISP**: Clients should not be forced to depend on methods they do not use — prefer small, role-based interfaces over bloated "fat" interfaces. **DIP**: High-level policy modules and low-level detail modules should both depend on **abstractions** (interfaces), wired via constructor injection rather than `new ConcreteDependency()` inside business classes.',
      },
      {
        type: 'code',
        title: 'IspAndDipRefactor.java',
        language: 'java',
        code: `// BAD ISP: BasicPrinter forced to implement fax() and scan() throwing UnsupportedOperationException
interface FatMachine { void print(); void scan(); void fax(); }

// GOOD ISP: Fine-grained capability interfaces
interface Printer { void print(); }
interface Scanner { void scan(); }

final class BasicPrinter implements Printer {
    @Override public void print() { System.out.println("Printing..."); }
}
final class MultiFunctionPrinter implements Printer, Scanner {
    @Override public void print() { System.out.println("Printing..."); }
    @Override public void scan()  { System.out.println("Scanning..."); }
}

// GOOD DIP: High-level AlertService depends on MessageSender interface, NOT SmtpClient
interface MessageSender { void send(String to, String text); }

final class AlertService {
    private final MessageSender sender; // injected via constructor (easy to unit test!)

    AlertService(MessageSender sender) { this.sender = sender; }
    void alert(String admin, String msg) { sender.send(admin, "[ALERT] " + msg); }
}`,
      },
      { type: 'heading', id: 'pragmatic-principles', text: 'DRY, WET, AHA, KISS, YAGNI & Law of Demeter' },
      {
        type: 'table',
        headers: ['Principle', 'Core Idea', 'Practical Java Guardrail'],
        rows: [
          ['**DRY** (Don\'t Repeat Yourself)', 'Every piece of *knowledge/business rule* has one authoritative source', 'Extract shared rules — but avoid merging two functions that only *look* similar today by coincidence.'],
          ['**WET / AHA** (Avoid Hasty Abstractions)', 'Duplication is cheaper than the *wrong* abstraction', 'Rule of three: wait until a pattern repeats 3 times with the same reason to change before abstracting.'],
          ['**KISS** (Keep It Simple)', 'Choose the simplest solution that satisfies today\'s requirements', 'Prefer a 15-line method with clear names over a 4-layer `AbstractFactoryVisitorStrategy`.'],
          ['**YAGNI** (You Aren\'t Gonna Need It)', 'Don\'t build speculative extension points or flags for imaginary futures', 'Add an interface when you have a real second implementation or test seam — not for every DTO/helper.'],
          ['**Law of Demeter**', 'Only talk to immediate collaborators ("one dot")', 'Avoid `order.getCustomer().getAddress().getZip()`; ask `order.shippingZip()` (Tell, Don\'t Ask). Note: fluent builders/streams are exempt!'],
          ['**Composition over Inheritance**', 'Assemble capabilities via `has-a` fields', 'Delegate to collaborators instead of fragile multi-level `extends` hierarchies.'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'DIP vs Dependency Injection (DI) vs IoC (common interview question)',
        body: '**DIP** is the *design principle* ("high-level code depends on abstractions"). **IoC** (Inversion of Control) is the broader *architectural shift* where a framework/caller controls object wiring instead of the class itself. **DI** (Dependency Injection) is the *technique* (constructor injection, preferred over field/setter injection) that delivers those abstractions at runtime — with or without Spring.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Composition over Inheritance: the HashSet.addAll double-count trap',
        body: 'In *Effective Java* Item 18, subclassing `HashSet` to count insertions overrides both `add()` and `addAll()`. Because `HashSet.addAll()` internally calls `add()`, adding 3 elements increments the counter to **6**! Wrapping a private `Set<E>` field and delegating (composition) completely eliminates fragility to superclass internals.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'SOLID is a compass, not a dogma',
        body: 'Over-applying SOLID produces interface explosion (`UserService` + `UserServiceImpl` with only one implementation ever) and indirection nightmares. Balance SOLID with **Command-Query Separation (CQS)** (methods either mutate state or return a query, not both), apply abstraction where change actually hurts, and use constructor injection for I/O boundaries.',
      },
      {
        type: 'subheading',
        text: 'How SOLID maps directly to a Spring / Java backend',
      },
      {
        type: 'table',
        headers: ['Layer / Pattern', 'Principle in action', 'Why it pays off'],
        rows: [
          ['Controller / Service / Repository', '**SRP**', 'HTTP mapping, business rules, and SQL evolve independently'],
          ['`List<PaymentHandler>` strategy map', '**OCP**', 'Add a new gateway bean without editing checkout logic'],
          ['`PaymentGateway` port + `Stripe`/`Fake` adapters', '**DIP + ISP**', 'Unit tests run in milliseconds with zero external calls'],
          ['Interface return contracts', '**LSP**', 'Callers never need `instanceof` checks for surprise subtypes'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: SOLID & clean design',
        items: [
          {
            question: 'Why does the classic Square extends Rectangle hierarchy violate LSP?',
            answer: 'Callers of Rectangle legitimately assume setWidth() does not alter height(). Square breaks that behavioral contract so area() returns a different value than expected when substituted for Rectangle.',
          },
          {
            question: 'What is the difference between SRP ("one reason to change") and "a class should have only one method"?',
            answer: 'A class can have several cohesive methods (like save, findById, delete on a Repository) while still serving a single actor/responsibility. SRP separates unrelated axes of change such as pricing math vs email formatting.',
          },
          {
            question: 'When does DRY hurt more than it helps?',
            answer: 'When you prematurely couple two pieces of code that happen to look identical today (e.g., UI validation and billing validation) even though they evolve for completely different business reasons. That creates a brittle shared abstraction (why AHA warns against hasty abstractions).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '**S**RP: one cohesive axis of change per class. **O**CP: extend via polymorphism/strategies, not endless `if/else`.',
          '**L**SP: subtypes must honor the base type\'s behavioral contracts without surprise exceptions.',
          '**I**SP: prefer focused capability interfaces over bloated ones. **D**IP: inject abstractions via constructors.',
          'Balance SOLID with **KISS**, **YAGNI**, **AHA**, and **Law of Demeter** — avoid over-abstraction.',
        ],
      },
    ],
  },
};
