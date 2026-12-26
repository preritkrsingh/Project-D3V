import type { ChapterLesson } from '../../types/notes';

export const LESSONS_15_16: Record<string, ChapterLesson> = {
  'ch-15-static-init-order': {
    chapterId: 'ch-15-static-init-order',
    summary:
      'Master class-level vs instance-level members: static fields, static utility methods, static and instance initializer blocks, the exact Java initialization sequence across inheritance hierarchies, and static-block gotchas.',
    readTime: '15 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'static-vs-instance', text: 'Class-level (`static`) vs instance-level members' },
      {
        type: 'paragraph',
        text: '**Definition:** **Instance** fields belong to *each object* (every student has their own name). **`static`** fields belong to the *class itself* (one shared school name for everyone — even before any object exists!).',
      },
      {
        type: 'table',
        headers: ['Aspect', '`static` member', 'Instance member'],
        rows: [
          ['Belongs to', 'The class (one shared copy)', 'Each object (`new` creates a copy)'],
          ['Accessed cleanly via', '`ClassName.member`', '`objectRef.member`'],
          ['Has `this` reference?', 'No — cannot access instance members directly', 'Yes — can read both instance and static members'],
          ['Can be overridden?', 'No (only *hidden* in subclasses — Lesson 20)', 'Yes (dynamic dispatch at runtime)'],
        ],
      },
      {
        type: 'code',
        title: 'Shared static counter vs per-object id',
        language: 'java',
        code: `public class Ticket {
    private static long nextId = 1000L; // ONE counter shared by all Tickets
    private final long id;              // UNIQUE id per Ticket object

    public Ticket() {
        this.id = nextId++;
    }

    public static long peekNextId() {
        // Cannot read this.id here — no Ticket instance exists!
        return nextId;
    }

    public long getId() {
        return id;
    }
}

// Ticket.peekNextId() -> 1000 (no object needed)
// new Ticket().getId() -> 1000
// new Ticket().getId() -> 1001`,
      },

      { type: 'heading', id: 'initializer-blocks', text: 'Static initializer blocks vs instance initializer blocks' },
      {
        type: 'paragraph',
        text: 'When a field needs multi-statement initialization (like building a `Map` or reading a config value), Java provides **static initializer blocks** (`static { ... }`), which run **once** when the class loads. Bare **`{ ... }`** instance initializer blocks run on *every* `new` call right before the constructor body (rare in modern code — prefer helper methods or canonical constructors).',
      },
      {
        type: 'code',
        title: 'Static initializer block for complex constants',
        language: 'java',
        code: `import java.util.Map;

public final class HttpCodes {
    public static final Map<Integer, String> MESSAGES;

    static {
        // Runs once when HttpCodes is first initialized
        MESSAGES = Map.of(
            200, "OK",
            400, "Bad Request",
            404, "Not Found",
            500, "Internal Server Error"
        );
    }

    private HttpCodes() {} // utility class: prevent instantiation
}`,
      },

      { type: 'heading', id: 'exact-init-order', text: 'Exact class & object initialization order' },
      {
        type: 'paragraph',
        text: 'Interviewers love asking what a parent/child pair prints on startup. Memorize one simple rule: **static runs top-down once per class load (parent → child), then instance runs top-down on every `new` (parent fields/blocks → parent ctor → child fields/blocks → child ctor).**',
      },
      {
        type: 'diagram',
        variant: 'init-order-pipeline',
        title: 'Full JVM initialization sequence for new Child()',
        caption: 'Click through each phase to trace static class loading followed by parent-to-child instance construction.',
      },
      {
        type: 'code',
        title: 'Classic interview trace: verify the output mentally',
        language: 'java',
        code: `class Parent {
    static { System.out.println("1. Parent static"); }
    { System.out.println("3. Parent instance"); }
    Parent() { System.out.println("4. Parent ctor"); }
}

class Child extends Parent {
    static { System.out.println("2. Child static"); }
    { System.out.println("5. Child instance"); }
    Child() { System.out.println("6. Child ctor"); }
}

// Calling new Child() prints:
// 1. Parent static
// 2. Child static
// 3. Parent instance
// 4. Parent ctor
// 5. Child instance
// 6. Child ctor
// Calling new Child() a SECOND time skips 1 & 2 (prints only 3, 4, 5, 6)!`,
      },

      { type: 'heading', id: 'static-gotchas', text: 'Subtle static initialization traps' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Forward references & ExceptionInInitializerError',
        body: 'Static fields and `static {}` blocks execute strictly in **textual top-to-bottom order**. If a `static` block throws an uncaught runtime exception, the JVM wraps it in `ExceptionInInitializerError` and permanently marks the class unusable (`NoClassDefFoundError` on later attempts).',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Compile-time constants do NOT trigger class initialization',
        body: 'Reading a `static final` primitive or `String` literal (`Config.MAX_SIZE`) is inlined by `javac` at the call site, so the `Config` class’s `static {}` block might never run at all!',
      },

      { type: 'subheading', text: 'Active use vs passive use — when does `static {}` actually run?' },
      {
        type: 'paragraph',
        text: 'One of the trickiest JVM questions: *which operations actually trigger class initialization (`static {}`)?* The JVM specification initializes a class lazily on **first active use** only:',
      },
      {
        type: 'table',
        headers: ['Expression', 'Triggers `Child` `static {}`?', 'Why'],
        rows: [
          ['`new Child()`', '**Yes** (Parent first, then Child)', 'Active use: instance creation'],
          ['`Child.ownStaticMethod()` or `Child.ownStaticField`', '**Yes**', 'Active use: direct static member access'],
          ['`Class.forName("com.Child")`', '**Yes**', 'Active use: reflective load with initialize=true'],
          ['`Child.PARENT_STATIC_FIELD`', '**No** (initializes `Parent` only!)', 'Passive use: field belongs to `Parent`'],
          ['`Child.COMPILE_TIME_CONST` (`static final` literal)', '**No** (neither class!)', 'Inlined directly into caller bytecode by `javac`'],
          ['`new Child[5]`', '**No**', 'Creates an array class (`[LChild;`), not a `Child` instance'],
          ['`Child.class` literal', '**No**', 'Loads metadata reference without initializing'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Why `main()` is `static` & `static` imports',
        body: 'At program startup, zero objects exist yet, so the JVM must invoke `MyApp.main(args)` directly on the class without calling a constructor. To avoid repeating `Math.PI` or `Assertions.assertEquals`, Java 5+ lets you write `import static java.lang.Math.PI;` — use sparingly so readers still recognize where symbols come from.',
      },

      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: thread-safe lazy init & avoiding static caches',
        body: 'For lazy singletons without `synchronized` overhead, use the **Initialization-on-Demand Holder idiom** (`private static class Holder { static final Heavy INSTANCE = new Heavy(); }`) — guaranteed thread-safe by JVM class loading! In distributed microservices, **never** store growing data in `static Map` caches (causes OOM leaks & stale state across pods — use **Redis** or bounded **Caffeine**).',
      },

      { type: 'heading', id: 'qa-ch15', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'What happens if you call `obj.staticMethod()` when `obj` is `null`?',
            answer: 'Surprisingly, it **does not throw NullPointerException**! `javac` resolves static calls using the declared variable type at compile time (`MyClass.staticMethod()`), ignoring the `null` reference. Still, always qualify with the class name.',
          },
          {
            question: 'If `new Child()` runs twice, how many times does `Parent`’s `static {}` block execute?',
            answer: 'Exactly **once** per ClassLoader. Only instance initializers and constructors repeat on the second `new Child()`.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch15', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`static` belongs to the class once; instance members belong to each Heap object.',
          'Always call static members via `ClassName.member`, never through an object variable.',
          'Order: Parent static → Child static → (Parent instance → Parent ctor → Child instance → Child ctor).',
          'Avoid side effects or throwing unchecked exceptions inside `static {}` blocks.',
        ],
      },
    ],
  },

  'ch-16-encapsulation-access': {
    chapterId: 'ch-16-encapsulation-access',
    summary:
      'Protect object invariants with Java’s four access modifiers (private, package-private, protected, public), design meaningful behavior instead of anemic getters/setters, and apply information hiding at package and module boundaries.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'four-modifiers', text: 'The four access modifiers & visibility matrix' },
      {
        type: 'paragraph',
        text: 'Access modifiers limit how widely a class, constructor, field, or method is visible. **Start as restrictive as possible** (`private`) and widen access only when a real caller needs it — shrinking visibility later is a breaking change, while widening it is safe.',
      },
      {
        type: 'diagram',
        variant: 'access-modifiers-matrix',
        title: 'Java access modifier visibility rules',
        caption: 'Click any row to inspect the exact design intent for that visibility level.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Top-level classes only allow public or package-private',
        body: 'You cannot declare a top-level class `private` or `protected`. Only nested classes inside another class can use all four modifiers. Also, a `public` top-level class must live in a `.java` file with the exact same name.',
      },

      {
        type: 'table',
        headers: ['Modifier', 'Top-level class', 'Member (field/method/ctor)', 'Nested class'],
        rows: [
          ['`public`', 'Yes (must match `.java` filename)', 'Yes', 'Yes'],
          ['(default / package-private)', 'Yes', 'Yes', 'Yes'],
          ['`protected`', '**No**', 'Yes', 'Yes'],
          ['`private`', '**No**', 'Yes', 'Yes'],
          ['`static`', '**No**', 'Fields & methods (not ctors)', 'Yes (recommended default)'],
          ['`final` / `abstract`', 'Yes (never together)', 'Methods (fields: `final` only)', 'Yes (never together)'],
        ],
      },

      { type: 'heading', id: 'encapsulation-invariants', text: 'Encapsulation is more than getters & setters' },
      {
        type: 'paragraph',
        text: '**Simple rule for encapsulation:** Keep fields **`private`** and expose clear actions (like `withdraw(50)`) instead of raw setters (`setBalance(-999)`). Think of a **vending machine**: you press buttons (`buy()`), you don’t reach inside and grab the cash box!',
      },
      {
        type: 'code',
        title: 'Tell-Don’t-Ask: domain behavior vs raw setter abuse',
        language: 'java',
        code: `// Weak: anemic data bag (anyone can put the account into an illegal state)
// account.setBalance(account.getBalance() - 500);

// Strong: encapsulated behavior enforces invariants in ONE place
public class Wallet {
    private long balanceCents; // invariant: always >= 0

    public Wallet(long initialCents) {
        if (initialCents < 0) throw new IllegalArgumentException("Negative start balance");
        this.balanceCents = initialCents;
    }

    public boolean withdraw(long amountCents) {
        if (amountCents <= 0) throw new IllegalArgumentException("Amount must be positive");
        if (amountCents > balanceCents) return false; // invariant preserved!
        balanceCents -= amountCents;
        return true;
    }

    public long balanceCents() {
        return balanceCents;
    }
}`,
      },

      { type: 'heading', id: 'defensive-encapsulation', text: 'Leaking mutable internals (the silent encapsulation bug)' },
      {
        type: 'paragraph',
        text: 'Even with a `private final List<String> tags;` field, returning `return tags;` directly lets any caller run `obj.getTags().clear()` and bypass your class’s rules completely! Always return an **unmodifiable snapshot** (`List.copyOf(tags)`) or a defensive copy.',
      },
      {
        type: 'code',
        title: 'Preventing representation exposure on mutable fields',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class Article {
    private final List<String> tags = new ArrayList<>();

    public void addTag(String tag) {
        if (tag == null || tag.isBlank()) {
            throw new IllegalArgumentException("Tag must not be blank");
        }
        tags.add(tag.trim().toLowerCase());
    }

    public List<String> getTags() {
        // Callers get a read-only immutable snapshot — internal list stays safe
        return List.copyOf(tags);
    }
}`,
      },

      { type: 'heading', id: 'protected-subtlety', text: 'The subtle `protected` cross-package rule' },
      {
        type: 'paragraph',
        text: 'Inside a **different package**, a subclass `Dog extends Animal` can access a `protected` member inherited from `Animal` only through a reference of type `Dog` (or `this`) — **not** through a plain `Animal` reference variable! Package-private (default) access is often cleaner than `protected` unless you intentionally design an extension hook.',
      },

      {
        type: 'code',
        title: 'Cross-package protected rule in action',
        language: 'java',
        code: `// Package a:
package com.alpha;
public class Animal {
    protected String sound = "...";
}

// Package b:
package com.beta;
import com.alpha.Animal;

public class Dog extends Animal {
    void speak(Animal other, Dog friend) {
        System.out.println(this.sound);   // OK: accessed via Dog (this)
        System.out.println(friend.sound); // OK: accessed via Dog reference
        // System.out.println(other.sound); // COMPILE ERROR: not a Dog reference!
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Tight encapsulation vs JavaBean naming conventions',
        body: 'Legacy frameworks expect **JavaBeans** (`private` fields + `getName()`, `isActive()`, `setName(v)` + public no-arg constructor). Modern domain models prefer **tight encapsulation**: immutable `final` fields, behavior methods (`deposit()`, `lock()`), and concise `record` accessors (`name()`, `active()`) without prefix clutter.',
      },

      {
        type: 'subheading',
        text: 'Backend usage: `Collections.unmodifiableList` vs `List.copyOf` & package layout',
      },
      {
        type: 'table',
        headers: ['Defensive method / pattern', 'What it does', 'Gotcha / backend choice'],
        rows: [
          ['`List.copyOf(list)` (Java 10+)', 'Returns truly immutable **snapshot**', 'Rejects `null` elements; safe even if original mutates later'],
          ['`Collections.unmodifiableList(list)`', 'Read-only **view** wrapping original list', 'If owner mutates original, callers *still see* the mutation!'],
          ['**Law of Demeter**', 'Avoid `a.getB().getC().getD()` chains', 'Expose `order.shippingCity()` to prevent tight coupling'],
          ['**Package by feature**', '`com.app.orders`, `com.app.billing`', 'Keeps helpers package-private; scales better than `services/` + `controllers/`'],
        ],
      },

      { type: 'heading', id: 'qa-ch16', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Does marking a `List` field `private final` make it immutable?',
            answer: 'No. `final` only locks the reference variable so it cannot be reassigned to another list; if you expose it through a getter, callers can still call `.add()` or `.clear()`. Return `List.copyOf(...)` instead.',
          },
          {
            question: 'Which modifier is default when you write no keyword on a member?',
            answer: 'Package-private (also called default access). Only classes inside the exact same package can access it — subclasses in other packages cannot.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch16', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Default to `private`; widen to package-private, `protected`, or `public` only with clear intent.',
          'Expose domain verbs (`withdraw()`, `approve()`) rather than raw setters that break invariants.',
          'Never return mutable fields (`List`, `Map`, arrays, `Date`) directly from getters — copy or wrap them.',
        ],
      },
    ],
  },
};
