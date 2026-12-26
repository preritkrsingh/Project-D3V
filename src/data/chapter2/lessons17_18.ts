import type { ChapterLesson } from '../../types/notes';

export const LESSONS_17_18: Record<string, ChapterLesson> = {
  'ch-17-inheritance-composition': {
    chapterId: 'ch-17-inheritance-composition',
    summary:
      'Master every type of inheritance in Java (Single, Multilevel, Hierarchical, Multiple via interfaces, Hybrid, and the Diamond Problem), the super vs this keywords, Association vs Aggregation vs Composition, and why engineers favor composition over brittle deep hierarchies.',
    readTime: '19 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'extends-and-root', text: '`extends`, IS-A relationships & `java.lang.Object`' },
      {
        type: 'paragraph',
        text: '**Definition:** **Inheritance (`extends`)** means a child class reuses a parent class (**"IS-A"** — a `Dog` *is an* `Animal`). **Composition** means a class holds another object as a field (**"HAS-A"** — a `Car` *has an* `Engine`). Rule of thumb: **prefer composition** because it’s easier to change later!',
      },
      {
        type: 'code',
        title: 'Clean IS-A inheritance with shared base state',
        language: 'java',
        code: `public class Employee {
    private final String name;
    private final long baseSalary;

    public Employee(String name, long baseSalary) {
        this.name = name;
        this.baseSalary = baseSalary;
    }

    public String getName() { return name; }
    public long monthlyPay() { return baseSalary; }
}

public class Manager extends Employee {
    private final long bonus;

    public Manager(String name, long baseSalary, long bonus) {
        super(name, baseSalary); // reuse parent initialization
        this.bonus = bonus;
    }

    @Override
    public long monthlyPay() {
        return super.monthlyPay() + bonus; // extend parent behavior
    }
}`,
      },

      { type: 'heading', id: 'types-of-inheritance', text: 'All 5 types of inheritance in Java (interactive diagram)' },
      {
        type: 'paragraph',
        text: 'Textbooks and technical interviews classify OOP inheritance into **five structural patterns** — plus the **Diamond Problem** that explains why Java rejects multiple *class* inheritance. Click every tab below to inspect the UML diagram and exact Java syntax:',
      },
      {
        type: 'diagram',
        variant: 'inheritance-types',
        title: 'The 5 types of inheritance in Java (+ the Diamond Trap)',
        caption: 'Solid arrows represent class extends class; dashed arrows represent class implements interface. Switch tabs to compare every pattern.',
      },
      {
        type: 'table',
        headers: ['Type', 'Shape', 'Allowed with classes?', 'Allowed with interfaces?', 'Typical Java example'],
        rows: [
          ['**1. Single**', 'Parent → Child (A → B)', 'Yes (`extends`)', 'Yes (`extends`)', '`class Dog extends Animal`'],
          ['**2. Multilevel**', 'Chain (A → B → C)', 'Yes (`extends`)', 'Yes (`extends`)', '`ArrayList → AbstractList → AbstractCollection`'],
          ['**3. Hierarchical**', '1 Parent → Many Children', 'Yes (`extends`)', 'Yes (`extends`)', '`IOException` & `SQLException` extend `Exception`'],
          ['**4. Multiple**', 'Many Parents → 1 Child', '**NO** (Diamond Problem!)', '**Yes** (`implements A, B`)', '`class String implements Serializable, Comparable, CharSequence`'],
          ['**5. Hybrid**', 'Mix of any above patterns', 'Single class + multiple interfaces', 'Yes (`interface C extends A, B`)', '`class Car extends Vehicle implements Electric, Autonomous`'],
        ],
      },
      {
        type: 'code',
        title: 'All 5 inheritance patterns written in valid Java',
        language: 'java',
        code: `// 1. SINGLE INHERITANCE: Animal -> Dog
class Animal {
    void eat() { System.out.println("eating"); }
}
class Dog extends Animal {
    void bark() { System.out.println("barking"); }
}

// 2. MULTILEVEL INHERITANCE: Animal -> Mammal -> GuideDog
class Mammal extends Animal {
    void breathe() { System.out.println("breathing air"); }
}
class GuideDog extends Mammal {
    void leadOwner() { System.out.println("leading safely"); }
}

// 3. HIERARCHICAL INHERITANCE: Cat & Bird also extend Animal
class Cat extends Animal {
    void meow() { System.out.println("meowing"); }
}
class Bird extends Animal {
    void chirp() { System.out.println("chirping"); }
}

// 4. MULTIPLE INHERITANCE (via interfaces ONLY!)
interface Swimmer { void swim(); }
interface Runner  { void run(); }

class Duck implements Swimmer, Runner {
    @Override public void swim() { System.out.println("swimming"); }
    @Override public void run()  { System.out.println("waddling fast"); }
}

// 5. HYBRID INHERITANCE: Single class hierarchy + multiple interfaces
class Vehicle {
    void move() { System.out.println("moving"); }
}
interface Electric   { void charge(); }
interface Autonomous { void steer(); }

class SelfDrivingEV extends Vehicle implements Electric, Autonomous {
    @Override public void charge() { System.out.println("charging battery"); }
    @Override public void steer()  { System.out.println("auto-steering"); }
}`,
      },

      { type: 'heading', id: 'single-inheritance', text: 'Why Java bans multiple class inheritance & cyclic inheritance' },
      {
        type: 'paragraph',
        text: 'A Java class can `extends` **at most one** superclass (no `class D extends B, C`). This eliminates the **Diamond Problem** for classes: if both `B` and `C` extended `A` and carried different versions of field `x`, constructor call order, or method `speak()`, `D` would face fatal ambiguity. To share multiple independent *capabilities*, Java lets a class `implements` **any number of interfaces** (and resolves conflicting `default` methods explicitly via `B.super.fn()` — Lesson 22).',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Cyclic inheritance & private/constructor non-inheritance',
        body: 'Writing `class A extends B {}` and `class B extends A {}` (or `class A extends A {}`) is an immediate compile error: **`cyclic inheritance involving A`**. Also, a subclass holds memory for parent `private` fields (initialized via `super(...)`) yet cannot access them by name, and **constructors are never inherited**.',
      },

      { type: 'heading', id: 'this-vs-super', text: 'The 3 uses of `super` vs `this`' },
      {
        type: 'table',
        headers: ['Use case', '`this` (current class)', '`super` (direct parent class)'],
        rows: [
          ['Access shadowed field', '`this.name` reads current class’s field', '`super.name` reads parent class’s shadowed field'],
          ['Invoke method', '`this.validate()` calls current class method', '`super.monthlyPay()` reuses parent’s overridden method'],
          ['Chain constructor', '`this(arg)` calls another ctor in **same** class', '`super(arg)` calls parent class constructor'],
        ],
      },
      {
        type: 'code',
        title: 'Using super to read a shadowed field and extend parent behavior',
        language: 'java',
        code: `class BaseRate {
    protected double rate = 0.05;
    double calculate(double amount) { return amount * rate; }
}

class PremiumRate extends BaseRate {
    private final double rate = 0.08; // shadows BaseRate.rate!

    @Override
    double calculate(double amount) {
        double baseFee = super.calculate(amount); // calls parent using BaseRate.rate (0.05)
        double extra = amount * (this.rate - super.rate); // 0.08 - 0.05
        return baseFee + extra;
    }
}`,
      },

      { type: 'heading', id: 'association-aggregation-composition', text: 'Association vs Aggregation vs Composition vs Inheritance' },
      {
        type: 'paragraph',
        text: 'Real-world OOP interviews test whether you can distinguish all four UML class relationships by **ownership** and **object lifetime**:',
      },
      {
        type: 'table',
        headers: ['Relationship', 'Meaning', 'Lifetime dependency', 'Java example'],
        rows: [
          ['**Association**', 'USES-A / knows-a', 'Independent — both exist separately', '`Doctor` treats `Patient` (passed as method param)'],
          ['**Aggregation**', 'Weak HAS-A (shared part)', 'Independent — child survives if parent is destroyed', '`Department` holds `List<Professor>` injected from outside'],
          ['**Composition**', 'Strong HAS-A (owns part)', '**Dependent** — child is created & destroyed with parent', '`House` creates & owns its `private final List<Room>`'],
          ['**Inheritance**', 'IS-A (true subtype)', 'Compile-time hierarchy lock', '`Dog extends Animal`'],
        ],
      },
      {
        type: 'code',
        title: 'Aggregation (weak HAS-A) vs Composition (strong HAS-A) in Java',
        language: 'java',
        code: `import java.util.List;

// AGGREGATION (weak): Professor exists even if Department closes!
class Department {
    private final List<String> professors;
    Department(List<String> existingProfessors) {
        this.professors = existingProfessors; // passed in — external lifecycle
    }
}

// COMPOSITION (strong): Engine is created inside Car and lives/dies with it!
class Engine {
    void start() { System.out.println("Engine running"); }
}

class Car {
    private final Engine engine = new Engine(); // owned internally!
    void drive() { engine.start(); }
}`,
      },

      { type: 'heading', id: 'composition-over-inheritance', text: 'Favor composition (HAS-A) over inheritance (IS-A)' },
      {
        type: 'paragraph',
        text: 'Inheritance creates the **tightest coupling** in OOP: changing a parent class method can silently break subclasses across the codebase (the *fragile base class problem*). Classic example: `Stack extends Vector` in JDK 1.0 accidentally exposed `stack.insertElementAt(x, 0)`, breaking LIFO guarantees! **Composition** wraps a collaborator inside a `private final` field and delegates only the exact methods you want.',
      },
      {
        type: 'code',
        title: 'Composition gives you full control without leaking parent APIs',
        language: 'java',
        code: `import java.util.ArrayDeque;
import java.util.Deque;

// HAS-A: SafeStack wraps a Deque instead of extending ArrayList/Vector
public final class SafeStack<T> {
    private final Deque<T> storage = new ArrayDeque<>();

    public void push(T item) {
        storage.push(item);
    }

    public T pop() {
        return storage.pop();
    }

    public boolean isEmpty() {
        return storage.isEmpty();
    }

    // Callers CANNOT insert in the middle or clear internals unexpectedly!
}`,
      },
      {
        type: 'table',
        headers: ['Question', 'Inheritance (`extends`)', 'Composition (`private final`)'],
        rows: [
          ['Relationship', 'IS-A (true behavioral subtype)', 'HAS-A (uses a collaborator)'],
          ['Coupling', 'Tight (depends on parent internals)', 'Loose (depends only on public interface)'],
          ['Runtime swap?', 'Fixed forever at compile time', 'Swappable via constructor injection'],
          ['Liskov check', 'Must safely substitute everywhere parent is used', 'Exposes only what you explicitly delegate'],
        ],
      },

      { type: 'heading', id: 'lsp-rule', text: 'The Liskov Substitution litmus test' },
      {
        type: 'paragraph',
        text: 'Before writing `class B extends A`, ask: **if a method expects an `A`, can I pass a `B` without breaking any caller expectation?** That is why `Square extends Rectangle` famously fails: calling `r.setWidth(5); r.setHeight(4);` expects area `20`, which a `Square` violates! When in doubt, use **composition** or an **interface**.',
      },

      {
        type: 'subheading',
        text: 'SOLID design principles (1-line backend cheat sheet)',
      },
      {
        type: 'table',
        headers: ['Principle', 'Core rule', 'Backend example'],
        rows: [
          ['**S** — Single Responsibility', 'One reason to change per class', 'Split `OrderService` from `InvoicePdfGenerator`'],
          ['**O** — Open/Closed', 'Extend via new classes, not editing huge `if/else`', 'Add `UpiPayment implements PaymentMethod`'],
          ['**L** — Liskov Substitution', 'Subtypes honor parent contracts', 'Don’t throw `UnsupportedOperationException` on inherited methods'],
          ['**I** — Interface Segregation', 'Small focused interfaces over fat ones', '`Reader` + `Writer` instead of one giant `Storage`'],
          ['**D** — Dependency Inversion', 'Depend on interfaces, inject implementations', 'Inject `PaymentGateway` interface → easy `FakeGateway` in tests'],
        ],
      },

      { type: 'heading', id: 'qa-ch17', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Does a subclass object occupy space for the superclass’s `private` fields?',
            answer: 'Yes. The Heap object contains all parent fields plus all child fields. `private` is strictly a compile-time visibility rule preventing direct access by name in the subclass.',
          },
          {
            question: 'When is `extends` actually better than composition?',
            answer: 'When modeling a genuine, stable IS-A taxonomy with tight domain ownership (for example, `sealed` algebraic hierarchies, framework base classes like `AbstractList`, or small template-method families).',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch17', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '5 types of inheritance: **Single**, **Multilevel**, **Hierarchical**, **Multiple** (interfaces only!), and **Hybrid**.',
          'Multiple **class** inheritance is banned to avoid the **Diamond Problem**; cyclic inheritance is a compile error.',
          '`super` accesses parent fields/methods/constructors; `this` accesses the current class instance.',
          'Distinguish **Association** (uses), **Aggregation** (weak HAS-A, independent life), **Composition** (strong HAS-A, owned life), and **Inheritance** (IS-A).',
          'Default to **composition** unless the subtype truly passes the Liskov IS-A substitution test.',
        ],
      },
    ],
  },

  'ch-18-flexible-constructors': {
    chapterId: 'ch-18-flexible-constructors',
    summary:
      'Explore Java 25’s finalized Flexible Constructor Bodies feature: writing validation, computation, and safe field assignments in the prologue BEFORE calling super() or this(), eliminating awkward static helper hacks.',
    readTime: '11 min read',
    javaVersions: 'Java 25 LTS (finalized JEP 513)',
    blocks: [
      { type: 'heading', id: 'old-limitation', text: 'Why classic Java forced `super()` to be line 1' },
      {
        type: 'paragraph',
        text: 'From Java 1.0 through Java 21, `super(...)` or `this(...)` had to be the **very first statement** of a constructor. That meant you could *never* validate arguments or compute a shared intermediate value before passing it to `super(...)` without writing awkward `private static` helper methods.',
      },
      {
        type: 'code',
        title: 'The old Java 8–21 workaround (awkward static helper)',
        language: 'java',
        code: `public class PositiveAccount extends BankAccount {
    public PositiveAccount(String owner, long initialCents) {
        // Had to wrap validation in a static method just to stay on line 1!
        super(owner, verifyPositive(initialCents));
    }

    private static long verifyPositive(long cents) {
        if (cents <= 0) throw new IllegalArgumentException("Must be positive");
        return cents;
    }
}`,
      },

      { type: 'heading', id: 'prologue-epilogue', text: 'Prologue vs epilogue in Java 25 constructors' },
      {
        type: 'paragraph',
        text: '**Simple idea:** Before Java 25, `super()` had to be line 1 of a constructor. Now Java 25 lets you **check inputs first** right before calling `super(...)` — just like checking someone’s ticket before opening the door!',
      },
      {
        type: 'code',
        title: 'Clean Java 25 Flexible Constructor Body',
        language: 'java',
        code: `public class PositiveAccount extends BankAccount {
    private final String tier;

    public PositiveAccount(String owner, long initialCents) {
        // --- PROLOGUE (runs BEFORE super()) ---
        if (initialCents <= 0) {
            throw new IllegalArgumentException("Initial deposit must be > 0");
        }
        // Can even assign this class's own uninitialized fields safely!
        this.tier = initialCents >= 100_000 ? "PREMIUM" : "STANDARD";

        // Now delegate to parent only with verified inputs
        super(owner.trim(), initialCents);

        // --- EPILOGUE (runs AFTER super()) ---
        System.out.println("Opened " + tier + " account for " + getOwner());
    }
}`,
      },

      { type: 'heading', id: 'safety-rules', text: 'Safety rules inside the constructor prologue' },
      {
        type: 'paragraph',
        text: 'Because the superclass has not finished constructing yet, the compiler strictly forbids any prologue code that could observe a half-baked object:',
      },
      {
        type: 'table',
        headers: ['Action in prologue (before `super()`)', 'Allowed?', 'Why'],
        rows: [
          ['Validate/transform constructor parameters', 'Yes', 'Uses only local variables on the stack'],
          ['Throw an exception (`IllegalArgumentException`)', 'Yes', 'Fails fast without wasting parent initialization'],
          ['Assign an uninitialized field declared in *this* class', 'Yes', 'Prevents parent constructor from seeing `0`/`null` via overridden method!'],
          ['Read `this.field` or call `this.method()`', '**No**', 'Object is not fully initialized yet'],
          ['Pass `this` to another method / `super.method()`', '**No**', 'Prevents leaking an incomplete `this` reference'],
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Bonus safety: closing the classic constructor-override bug',
        body: 'In Java 25, assigning `this.tier = ...` *before* `super(...)` guarantees that even if the parent constructor calls an overridden method that reads `tier`, it already sees the initialized value instead of `null`!',
      },

      {
        type: 'table',
        headers: ['Aspect', 'Java 8–21', 'Java 25 LTS (JEP 513)'],
        rows: [
          ['First statement requirement', '`super(...)` or `this(...)` must be line 1', 'Statements allowed in **prologue** before delegation'],
          ['Pre-super validation', 'Needs awkward `private static` helper', 'Normal `if (...) throw ...` directly in ctor'],
          ['Pre-super field writes', 'Impossible', 'Allowed for uninitialized **same-class** fields'],
          ['Inner / anonymous classes in prologue', 'N/A', 'Allowed only if they do NOT capture enclosing `this`'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Contrast with Record compact constructors (Java 16+)',
        body: 'In a Java `record`, compact constructors validate/normalize parameters before fields are automatically assigned. Flexible Constructor Bodies bring that same fail-fast ergonomics to **regular class hierarchies**!',
      },

      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: cleaner domain subclasses & exception hierarchies',
        body: 'Prologue validation shines in custom **exception hierarchies** (formatting context/error codes before `super(message)`), **audit/command subclasses**, and **security wrappers** (validating `tenantId` / non-blank tokens before constructing parent state) — zero `private static` helper clutter.',
      },

      { type: 'heading', id: 'qa-ch18', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Which Java LTS release finalized Flexible Constructor Bodies?',
            answer: 'Java 25 LTS (JEP 513), after preview rounds in Java 22, 23, and 24.',
          },
          {
            question: 'Can you return a value or call `this.helper()` before `super()` in Java 25?',
            answer: 'No. Calling instance methods or reading `this` fields before `super()` is forbidden because the superclass portion of the object is not initialized yet.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch18', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Java 25 lets you place safe validation, computation, and field assignments **before** `super()` / `this()`.',
          'Fail fast in the prologue so invalid calls never even trigger expensive superclass setup.',
          'Never read `this`, call instance methods, or escape `this` before delegation finishes.',
        ],
      },
    ],
  },
};
