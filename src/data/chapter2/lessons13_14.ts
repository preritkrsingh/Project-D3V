import type { ChapterLesson } from '../../types/notes';

export const LESSONS_13_14: Record<string, ChapterLesson> = {
  'ch-13-classes-objects': {
    chapterId: 'ch-13-classes-objects',
    summary:
      'Build the foundational OOP mental model: separating class blueprints from Heap object instances, modeling state and behavior, understanding reference aliasing, null safety pitfalls, and garbage-collection reachability.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'four-pillars', text: 'The 4 pillars of OOP (big-picture map)' },
      {
        type: 'paragraph',
        text: 'Object-Oriented Programming organizes software around **objects** combining data and behavior rather than loose global variables and disconnected functions. Chapter 02 covers every one of the four classic pillars in depth:',
      },
      {
        type: 'table',
        headers: ['Pillar', 'Core idea', 'Primary Java mechanism', 'Where mastered'],
        rows: [
          ['**Encapsulation**', 'Hide internal state; expose safe operations preserving invariants', '`private` fields + public methods + packages/modules', 'Lesson 16'],
          ['**Inheritance**', 'Reuse and specialize behavior in an IS-A hierarchy', '`extends` (single class), `implements` (multiple interfaces)', 'Lesson 17–18'],
          ['**Polymorphism**', 'One reference type triggers different behavior at runtime', 'Method overriding (dynamic dispatch) & overloading (static)', 'Lesson 19–20'],
          ['**Abstraction**', 'Expose *what* an object does while hiding *how* it works', '`abstract` classes & `interface` contracts', 'Lesson 21–22'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Two design principles alongside the 4 pillars: cohesion & coupling',
        body: 'Aim for **high cohesion** (each class focuses on one crisp responsibility) and **low coupling** (classes depend on narrow interfaces rather than each other’s internals). A class that handles HTTP parsing, SQL queries, and email formatting has low cohesion and breaks constantly.',
      },

      { type: 'heading', id: 'blueprints-vs-instances', text: 'Class blueprints vs object instances' },
      {
        type: 'paragraph',
        text: '**Definition:** A **class** is a **blueprint** (like house plans). An **object** is a real house built from that blueprint with `new` — each house has its own rooms (fields) and actions (methods).',
      },
      {
        type: 'code',
        title: 'Modeling state, behavior, and default field values',
        language: 'java',
        code: `public class BankAccount {
    // Instance fields (each object gets its own copy on the Heap)
    private final String owner;
    private long balanceCents;       // defaults to 0L if omitted
    private boolean frozen;          // defaults to false if omitted

    public BankAccount(String owner, long initialCents) {
        this.owner = owner;
        this.balanceCents = initialCents;
    }

    // Behavior manipulates the object's state safely
    public void deposit(long cents) {
        if (frozen) throw new IllegalStateException("Account is frozen");
        if (cents <= 0) throw new IllegalArgumentException("Deposit must be positive");
        this.balanceCents += cents;
    }

    public long getBalanceCents() {
        return balanceCents;
    }

    public String getOwner() {
        return owner;
    }
}`,
      },
      {
        type: 'table',
        headers: ['Field type', 'Default value (instance/static)', 'Local variable inside method'],
        rows: [
          ['`byte`, `short`, `int`, `long`', '`0` / `0L`', 'No default — compiler error if unread'],
          ['`float`, `double`', '`0.0f` / `0.0d`', 'No default — compiler error if unread'],
          ['`char`', `\'\\u0000\'`, 'No default — compiler error if unread'],
          ['`boolean`', '`false`', 'No default — compiler error if unread'],
          ['Any reference type', '`null`', 'No default — compiler error if unread'],
        ],
      },

      {
        type: 'table',
        headers: ['Aspect', 'Class', 'Object (instance)'],
        rows: [
          ['Role', 'Blueprint / template defining fields & methods', 'Concrete entity created from that blueprint'],
          ['Memory', 'Loaded once in **Metaspace**', 'Allocated on the **Heap** per `new` call'],
          ['Created via', '`class Foo { ... }` declaration', '`new Foo(...)`, reflection, deserialization, or cloning'],
          ['Multiplicity', 'One class definition per ClassLoader', 'Zero, one, or millions of independent objects'],
          ['State', 'Holds only `static` class variables', 'Holds its own independent copy of every instance field'],
        ],
      },

      { type: 'heading', id: 'references-and-aliasing', text: 'Stack references, Heap objects & aliasing' },
      {
        type: 'paragraph',
        text: '**Definition:** Writing `Account b = a;` does **not** copy the object. Both variables become **two remote controls pointing at the same TV** (**aliasing**) — changing it with `b` changes what `a` sees too!',
      },
      {
        type: 'diagram',
        variant: 'object-aliasing',
        title: 'Two Stack references aliasing a single Heap object',
        caption: 'Toggle b.deposit(500) to see shared mutation, and toggle a = null to see GC reachability rules in action.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: '== compares addresses, not contents',
        body: 'For reference types, `a == b` asks "do both references point to the exact same Heap object?". To compare logical value (like two `String` or `BankAccount` objects with the same fields), always use `.equals()` (covered in Lesson 23).',
      },

      { type: 'heading', id: 'null-and-npe', text: 'The `null` reference & `NullPointerException`' },
      {
        type: 'paragraph',
        text: '`null` is the literal value meaning "this reference points to no object on the Heap." Attempting to dereference it (`ref.field`, `ref.method()`, `ref.length`, or `ref[0]`) throws `NullPointerException` at runtime. Since **Java 14+**, HotSpot prints *helpful NPE messages* pinpointing the exact sub-expression that was `null`.',
      },
      {
        type: 'code',
        title: 'Safe checks and Objects helpers for nullable references',
        language: 'java',
        code: `import java.util.Objects;

BankAccount acct = null;

// Bad: throws NullPointerException: Cannot invoke "BankAccount.getOwner()" because "acct" is null
// String name = acct.getOwner();

// Good 1: fail fast with a clear message at method boundaries
public void printStatement(BankAccount account) {
    Objects.requireNonNull(account, "account must not be null");
    System.out.println(account.getOwner() + ": " + account.getBalanceCents());
}

// Good 2: null-safe equality (never throws even when a is null)
String a = null;
String b = "Ada";
boolean same = Objects.equals(a, b); // false (safe!)`,
      },

      { type: 'heading', id: 'this-and-gc', text: 'The `this` reference & Garbage Collection eligibility' },
      {
        type: 'paragraph',
        text: 'Inside every non-static method and constructor, Java implicitly passes a hidden parameter named **`this`**, holding the reference to the current receiver object. Use `this.field` to disambiguate shadowed parameters, pass the current object to another method, or return `this` for fluent builder-style APIs.',
      },
      {
        type: 'paragraph',
        text: 'An object becomes **eligible for Garbage Collection (GC)** the moment no live thread Stack frame, static field, or GC root can reach it by following references. Setting a variable to `null` does *not* free memory immediately — it only removes one reference; if another alias still exists, the object stays alive.',
      },
      {
        type: 'code',
        title: 'GC reachability and cyclic islands',
        language: 'java',
        code: `class Node {
    Node next;
}

void demo() {
    Node n1 = new Node();
    Node n2 = new Node();
    n1.next = n2;
    n2.next = n1;   // cycle between n1 and n2

    n1 = null;
    n2 = null;
    // BOTH objects are NOW GC-eligible!
    // Modern tracing GCs (G1, ZGC) ignore unreachable cycles (unlike naive ref-counting).
}`,
      },

      { type: 'subheading', text: 'Anonymous objects (one-shot instances)' },
      {
        type: 'paragraph',
        text: 'You do not have to store every `new` object in a local variable. An **anonymous object** has no reference variable on the Stack — ideal when you need a single method call, after which it immediately becomes eligible for GC. *(Note: distinct from anonymous inner classes covered in Lesson 25.)*',
      },
      {
        type: 'code',
        title: 'Named reference vs anonymous object & HotSpot object footprint',
        language: 'java',
        code: `// Anonymous object: created, used once, immediately GC-eligible!
long initial = new BankAccount("Maya", 25_000).getBalanceCents();
System.out.println(initial); // 25000

// Heap overhead note (64-bit HotSpot with CompressedOops enabled):
// Every object carries a 12-byte header (mark word + class pointer),
// padded to an 8-byte alignment boundary. Each reference field is 4 bytes (<= 32 GB heap).`,
      },

      {
        type: 'subheading',
        text: 'Backend usage: the 4 class archetypes in real services',
      },
      {
        type: 'table',
        headers: ['Archetype', 'Mutability', 'Typical example & purpose'],
        rows: [
          ['**DTO / Request / Response**', 'Immutable (`record`)', 'API JSON payloads (`CreateOrderRequest`, `UserResponse`)'],
          ['**Value Object**', 'Immutable (`final` / `record`)', 'Domain concepts compared by value (`Money`, `Email`, `DateRange`)'],
          ['**Entity**', 'Mutable (DB-managed)', 'Persistent rows with identity (`Order`, `User` — JPA `@Entity`)'],
          ['**Service / Repository**', 'Stateless singleton (`private final` deps)', 'Business logic & DB access (`OrderService`, `UserRepo`)'],
        ],
      },

      { type: 'heading', id: 'qa-ch13', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Does `Account b = a;` copy the object on the Heap?',
            answer: 'No. It copies only the reference bits (address). Both `a` and `b` alias the same Heap instance, so changes via `b` show up through `a`.',
          },
          {
            question: 'Can two objects that reference each other still be garbage collected?',
            answer: 'Yes. Java uses tracing GC starting from GC roots (active stack frames, static fields, JNI refs). If an entire reference cycle is unreachable from every root, the GC reclaims it.',
          },
          {
            question: 'Why does `int x; System.out.println(x);` fail to compile while a class field `int x;` prints `0`?',
            answer: 'The JVM zero-initializes Heap object fields and static fields at allocation time, whereas local Stack variables are never auto-initialized and must satisfy definite assignment.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch13', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'A **class** defines state + behavior; `new` allocates an **object** on the Heap and returns its reference.',
          'Instance fields get default zero/`false`/`null` values; local Stack variables never do.',
          'Assigning references creates **aliases** — use `equals()` for value equality and `==` for identity.',
          'Objects become GC-eligible when unreachable from all GC roots — even inside reference cycles.',
        ],
      },
    ],
  },

  'ch-14-constructors-chaining': {
    chapterId: 'ch-14-constructors-chaining',
    summary:
      'Learn how constructors guarantee valid objects from birth: the default no-arg constructor rule, overloading, this() and super() delegation, copy constructors, static factory methods, and invariant validation.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'constructor-rules', text: 'What constructors are & the default constructor rule' },
      {
        type: 'paragraph',
        text: '**Definition:** A **constructor** is the **setup method** that runs automatically when you call `new`. It gives a brand-new object valid starting values, shares the **exact class name**, and has **no return type** (not even `void`).',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Adding ANY constructor removes the free default one',
        body: 'If you write zero constructors, `javac` synthesizes a default no-arg constructor with the same visibility as the class. The instant you declare *even one* constructor (like `User(String name)`), the compiler stops generating the no-arg version — callers writing `new User()` will fail to compile unless you explicitly declare it.',
      },
      {
        type: 'code',
        title: 'Avoid the void-constructor bug',
        language: 'java',
        code: `public class Item {
    private String name;

    // This is a VALID constructor:
    public Item(String name) {
        this.name = name;
    }

    // TRAP: Adding "void" turns it into a REGULAR method, NOT a constructor!
    // public void Item() { this.name = "default"; } // Compiles, confusing bug!
}`,
      },

      {
        type: 'table',
        headers: ['Aspect', 'Constructor', 'Regular method'],
        rows: [
          ['Name', 'Must match the **exact class name**', 'Any valid lowerCamelCase identifier'],
          ['Return type', '**None** (not even `void`)', 'Must declare a return type or `void`'],
          ['Purpose', 'Initialize a brand-new object’s state', 'Perform behavior on an already-built object'],
          ['Called via', '`new Foo(...)`, `this(...)`, or `super(...)`', '`obj.bar()` or `Foo.bar()`'],
          ['Inherited by subclasses?', '**No**', 'Yes (if non-`private`)'],
          ['Allowed modifiers', 'Access modifiers only (`public`, `protected`, default, `private`)', 'Access + `static`, `final`, `abstract`, `synchronized`, `native`'],
          ['Compiler auto-generation', 'Free no-arg ctor if you write zero constructors', 'Never auto-generated'],
        ],
      },

      { type: 'heading', id: 'chaining-this-super', text: 'Constructor overloading & chaining (`this()` vs `super()`)' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Instead of copying validation into every constructor, let helper constructors call **one main constructor** with `this(...)`. One place to check rules, zero duplicate code!',
      },
      {
        type: 'code',
        title: 'Canonical constructor pattern with this() delegation',
        language: 'java',
        code: `import java.util.Objects;

public class Money {
    private final long cents;
    private final String currency;

    // Convenience constructor delegates to canonical constructor
    public Money(long cents) {
        this(cents, "USD");
    }

    // Canonical constructor: single source of truth for invariants
    public Money(long cents, String currency) {
        if (cents < 0) {
            throw new IllegalArgumentException("Amount cannot be negative: " + cents);
        }
        Objects.requireNonNull(currency, "currency must not be null");
        if (currency.length() != 3) {
            throw new IllegalArgumentException("ISO currency code must be 3 letters");
        }
        this.cents = cents;
        this.currency = currency.toUpperCase();
    }
}`,
      },
      {
        type: 'table',
        headers: ['Rule', '`this(...)`', '`super(...)`'],
        rows: [
          ['Calls', 'Another constructor in the **same** class', 'A constructor in the **direct parent** class'],
          ['Together in same ctor?', 'Mutually exclusive — pick at most one', 'Mutually exclusive — pick at most one'],
          ['If neither written', 'Not inserted automatically', '`javac` inserts `super();` automatically'],
          ['Recursive cycle?', 'Compile error (`recursive constructor invocation`)', 'Impossible (inheritance graph is acyclic)'],
        ],
      },

      {
        type: 'code',
        title: 'Tracing multi-level this() + super() execution order',
        language: 'java',
        code: `class Vehicle {
    Vehicle() {
        this("unknown");
        System.out.println("2. Vehicle()");
    }
    Vehicle(String fuel) {
        System.out.println("1. Vehicle(" + fuel + ")");
    }
}

class Car extends Vehicle {
    Car() {
        this(4);
        System.out.println("4. Car()");
    }
    Car(int doors) {
        super(); // chains into Vehicle() -> Vehicle("unknown") FIRST!
        System.out.println("3. Car(" + doors + ")");
    }
}

// new Car() prints:
// 1. Vehicle(unknown)
// 2. Vehicle()
// 3. Car(4)
// 4. Car()`,
      },

      { type: 'heading', id: 'copy-constructors', text: 'Copy constructors & defensive invariant checks' },
      {
        type: 'paragraph',
        text: 'A **copy constructor** accepts another instance of the same class and builds an independent copy, avoiding Java’s fragile `Cloneable` API. When copying mutable fields (like arrays, `List`, or `Date`), copy the *contents* (deep/defensive copy) rather than copying the reference.',
      },
      {
        type: 'code',
        title: 'Defensive copy constructor for mutable fields',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class Playlist {
    private final String title;
    private final List<String> tracks;

    public Playlist(String title, List<String> tracks) {
        this.title = title;
        this.tracks = new ArrayList<>(tracks); // defensive copy in
    }

    // Copy constructor: creates an independent Playlist with its own list
    public Playlist(Playlist other) {
        this(other.title, other.tracks);
    }

    public List<String> getTracks() {
        return List.copyOf(tracks); // unmodifiable copy out
    }
}`,
      },

      { type: 'heading', id: 'static-factory-methods', text: 'When to prefer static factory methods over constructors' },
      {
        type: 'paragraph',
        text: 'Making a constructor `private` and exposing named **static factory methods** (like `LocalDate.of(...)`, `List.of(...)`, `Optional.empty()`) unlocks three superpowers constructors never have: **meaningful names**, **instance caching/pooling** (no forced `new`), and the ability to **return subtypes**.',
      },
      {
        type: 'code',
        title: 'Named static factory methods with private constructor',
        language: 'java',
        code: `public final class Temperature {
    private final double kelvin;

    private Temperature(double kelvin) {
        if (kelvin < 0.0) throw new IllegalArgumentException("Below absolute zero");
        this.kelvin = kelvin;
    }

    public static Temperature ofCelsius(double c) {
        return new Temperature(c + 273.15);
    }

    public static Temperature ofFahrenheit(double f) {
        return new Temperature((f - 32.0) * 5.0 / 9.0 + 273.15);
    }

    public double toCelsius() {
        return kelvin - 273.15;
    }
}`,
      },

      {
        type: 'subheading',
        text: 'Standard static factory naming conventions (Effective Java / JDK)',
      },
      {
        type: 'table',
        headers: ['Method name', 'Contract / meaning', 'JDK example'],
        rows: [
          ['`from(param)`', 'Type conversion from a single input', '`Date.from(instant)`, `Path.of(...)`'],
          ['`of(a, b, ...)`', 'Aggregates values into a new instance', '`List.of(1, 2)`, `LocalDate.of(2026, 1, 1)`'],
          ['`valueOf(x)`', 'Alternative to `from`/`of` (often caches)', '`Integer.valueOf("42")`, `BigDecimal.valueOf(1.5)`'],
          ['`copyOf(src)`', 'Returns independent immutable copy', '`List.copyOf(items)`, `Map.copyOf(m)`'],
          ['`getInstance()`', 'Returns shared or cached instance', '`Calendar.getInstance()`, `NumberFormat.getInstance()`'],
          ['`create()` / `newInstance()`', 'Always allocates a fresh instance', '`Files.createTempFile(...)`, `Array.newInstance(...)`'],
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Backend usage: prefer constructor injection',
        body: 'In Spring Boot / Quarkus, declare dependencies as **`private final`** fields assigned in the constructor (`public OrderService(OrderRepo repo, PaymentClient client)`). It guarantees non-null dependencies, simplifies unit testing (`new OrderService(fakeRepo, fakeClient)`), and works cleanly without reflection.',
      },

      { type: 'heading', id: 'qa-ch14', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Can a constructor be declared `final`, `static`, or `abstract`?',
            answer: 'No. Constructors are never inherited (so `final` and `abstract` make no sense) and always initialize a specific instance (so `static` is forbidden). Only access modifiers (`public`, `protected`, package-private, `private`) are allowed.',
          },
          {
            question: 'Why does calling an overridable method from a constructor cause subtle bugs?',
            answer: 'Because the subclass constructor and subclass field initializers have NOT run yet! The overridden method will see default zero/`null` values for the subclass’s own fields.',
          },
          {
            question: 'Can a class with only a `private` constructor still be instantiated inside that same class?',
            answer: 'Yes — static factory methods and inner classes inside the class can call it, while external callers cannot (and external classes cannot subclass it either).',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch14', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'The free no-arg constructor disappears as soon as you declare **any** explicit constructor.',
          'Delegate overloaded constructors via `this(...)` to one canonical constructor that enforces all invariants.',
          'Prefer **copy constructors** over `clone()`, and defensively copy mutable collections on input and output.',
          'Use `private` constructors + **static factory methods** when clarity, caching, or subtype returns matter.',
        ],
      },
    ],
  },
};
