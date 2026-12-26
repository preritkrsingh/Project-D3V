import type { ChapterLesson } from '../../types/notes';

export const LESSONS_19_20: Record<string, ChapterLesson> = {
  'ch-19-polymorphism-dispatch': {
    chapterId: 'ch-19-polymorphism-dispatch',
    summary:
      'Master how Java resolves method calls: runtime dynamic dispatch (vtable) for instance methods vs compile-time binding for static methods and fields, safe upcasting and downcasting, and covariant return types.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'dynamic-dispatch-model', text: 'Compile-time type vs runtime object (dynamic dispatch)' },
      {
        type: 'paragraph',
        text: '**Definition:** **Polymorphism** means **one command, different behavior depending on the actual object**. Think of pressing **Play** on a remote: it plays a song on a speaker, a movie on a TV, or a game on a console! In Java, the variable type (`Shape`) is checked at compile time, while the **real object** (`Circle` vs `Rectangle`) decides which `area()` runs.',
      },
      {
        type: 'diagram',
        variant: 'dynamic-dispatch',
        title: 'Dynamic method dispatch (vtable lookup)',
        caption: 'Switch the runtime object allocated on the Heap and watch the same call s.area() dispatch to a different implementation.',
      },
      {
        type: 'code',
        title: 'Polymorphic loop calling the right override automatically',
        language: 'java',
        code: `interface Shape {
    double area();
}

class Circle implements Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override public double area() { return Math.PI * r * r; }
}

class Rectangle implements Shape {
    private final double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    @Override public double area() { return w * h; }
}

// Works with ANY future Shape without modifying this method!
double totalArea(Shape[] shapes) {
    double sum = 0.0;
    for (Shape s : shapes) {
        sum += s.area(); // JVM dispatches dynamically based on actual object!
    }
    return sum;
}`,
      },

      { type: 'heading', id: 'binding-table', text: 'What uses dynamic binding vs static binding?' },
      {
        type: 'paragraph',
        text: 'A common interview trap is assuming *everything* in Java is dynamically dispatched. In fact, **only non-private, non-static, non-final instance methods** participate in dynamic dispatch:',
      },
      {
        type: 'table',
        headers: ['Member kind', 'Resolved using', 'When resolved'],
        rows: [
          ['Overridden instance method', 'Actual **runtime object** class', 'Runtime (dynamic dispatch)'],
          ['Overloaded method choice', 'Declared **compile-time** argument types', 'Compile time (static)'],
          ['`static` method', 'Declared **reference variable** type', 'Compile time (method hiding)'],
          ['Field access (`ref.x`)', 'Declared **reference variable** type', 'Compile time (field shadowing)'],
          ['`private` / `final` method', 'Declaring class directly', 'Compile time (devirtualized)'],
        ],
      },

      {
        type: 'table',
        headers: ['Type of polymorphism', 'Also called', 'Java example', 'Resolved when?'],
        rows: [
          ['**Compile-time**', 'Static / early binding / ad-hoc', 'Method overloading (`print(int)`, `print(String)`)', 'Compile time (`javac`)'],
          ['**Runtime**', 'Dynamic / late binding / subtype', 'Method overriding (`Shape s = new Circle(); s.area()`)', 'Runtime (JVM vtable)'],
          ['**Parametric**', 'Generics', '`List<T>`, `Optional<T>` (Part 3–5)', 'Compile time (erased to bounds)'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Performance myth busted: HotSpot JIT devirtualizes hot calls',
        body: 'Beginners worry dynamic dispatch is slow. In practice, HotSpot tracks which concrete classes actually hit a call site (**inline caches**). When only one subtype appears (**monomorphic call site**), C2 inlines the method body directly with **zero virtual-call overhead**!',
      },

      { type: 'heading', id: 'upcasting-downcasting', text: 'Upcasting, downcasting & `ClassCastException`' },
      {
        type: 'paragraph',
        text: '**Upcasting** (`Animal a = new Dog();`) widens to a supertype and is always implicit and safe. **Downcasting** (`Dog d = (Dog) a;`) narrows back to a subtype — it compiles if the types share a hierarchy, yet throws **`ClassCastException`** at runtime if the Heap object is not actually a `Dog`. Always guard downcasts with **pattern matching `instanceof`** (Java 16+).',
      },
      {
        type: 'code',
        title: 'Unsafe cast vs modern pattern-matching instanceof (Java 16+)',
        language: 'java',
        code: `Object obj = "hello";

// BAD: throws ClassCastException at runtime if obj is not a String!
// Integer bad = (Integer) obj;

// GOOD (Java 16+): type check + cast + scoped binding in one step
if (obj instanceof String text) {
    System.out.println(text.toUpperCase()); // no manual cast needed!
}`,
      },

      {
        type: 'code',
        title: 'instanceof rules & the array covariance trap (ArrayStoreException)',
        language: 'java',
        code: `// instanceof rules:
System.out.println(null instanceof String); // ALWAYS false (never throws NPE!)

// Unrelated class types fail to compile:
String s = "hi";
// boolean impossible = s instanceof Integer; // COMPILE ERROR!

// Array covariance trap: compiles cleanly, crashes at runtime!
Object[] box = new String[2];   // allowed because String[] IS-A Object[]
box[0] = "ok";                  // succeeds
// box[1] = 42;                 // runtime ArrayStoreException! (Generic List<String> prevents this!)`,
      },

      { type: 'heading', id: 'covariant-returns', text: 'Covariant return types' },
      {
        type: 'paragraph',
        text: 'When overriding a method, Java allows you to return a **more specific subtype** of the parent’s return type (known as a **covariant return type**). For example, `Animal create()` can be overridden as `Dog create()` so callers holding a `DogFactory` avoid manual casts.',
      },
      {
        type: 'code',
        title: 'Covariant return type eliminates caller casts',
        language: 'java',
        code: `class Animal {}
class Dog extends Animal {}

class Shelter {
    Animal adopt() { return new Animal(); }
}

class DogShelter extends Shelter {
    @Override
    Dog adopt() { return new Dog(); } // Dog IS-A Animal -> valid covariant return!
}

Dog myDog = new DogShelter().adopt(); // no cast required`,
      },

      {
        type: 'subheading',
        text: 'Most-used runtime type methods (`Class<?>` & Strategy registry)',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / framework usage'],
        rows: [
          ['`obj.getClass()`', 'Exact runtime `Class<?>` of object', 'Logging, serialization, exact-type checks'],
          ['`cls.isInstance(obj)`', 'Dynamic `instanceof` (returns `false` for `null`)', 'Plugin/validator registries matching types at runtime'],
          ['`Parent.class.isAssignableFrom(cls)`', 'Checks if `cls` extends/implements `Parent`', 'Scanning Spring beans or SPI implementations'],
          ['`cls.cast(obj)`', 'Casts dynamically (throws `ClassCastException` on mismatch)', 'Generic helper pipelines returning `T`'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend pattern: `Map<String, Handler>` beats giant `if/else`',
        body: 'In Spring Boot, inject `List<PaymentProcessor>` into a service constructor and index them into a `Map<String, PaymentProcessor>` by type key — dispatching `handlers.get(method).charge(req)` uses polymorphism with **zero `switch`/edit churn** when adding a new gateway!',
      },

      { type: 'heading', id: 'qa-ch19', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'If `Parent p = new Child();` and both declare field `int x`, which `x` does `p.x` read?',
            answer: '`Parent.x`. Fields are **never** polymorphic — they are bound statically using the declared reference type (`Parent`) at compile time.',
          },
          {
            question: 'Which decides overloaded method selection: compile-time reference type or runtime object type?',
            answer: 'Compile-time reference type! Overloading is static dispatch; overriding is dynamic dispatch.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch19', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Instance method overrides dispatch at **runtime** based on the actual Heap object.',
          'Overloads, `static` methods, and fields bind at **compile time** based on the declared variable type.',
          'Guard every downcast with `if (x instanceof Sub s)` to prevent `ClassCastException`.',
          'Overriding methods may narrow their return type to a subtype (covariant return).',
        ],
      },
    ],
  },

  'ch-20-overriding-hiding': {
    chapterId: 'ch-20-overriding-hiding',
    summary:
      'Keep overriding contracts airtight with @Override, learn exact visibility and checked-exception rules, distinguish overriding from static method hiding, and use final classes and methods deliberately.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'override-contract', text: 'The `@Override` annotation & exact signature rules' },
      {
        type: 'paragraph',
        text: '**Definition:** **`@Override`** is a safety label telling Java: *"I mean to replace the parent’s method."* If you accidentally mistype the name or parameter type, Java catches the bug right away instead of silently creating a brand-new method.',
      },
      {
        type: 'code',
        title: 'How @Override catches subtle signature bugs',
        language: 'java',
        code: `class User {
    private final String id;
    User(String id) { this.id = id; }

    // BUG without @Override: parameter is User instead of Object — OVERLOADS instead of overriding!
    // public boolean equals(User other) { return this.id.equals(other.id); }

    @Override // Compiler forces the exact signature from Object!
    public boolean equals(Object other) {
        return other instanceof User u && this.id.equals(u.id);
    }
}`,
      },

      { type: 'heading', id: 'visibility-exceptions', text: 'Visibility & checked-exception rules for overriding' },
      {
        type: 'paragraph',
        text: 'Because a subclass must stay substitutable wherever the parent is expected (Liskov), an override **cannot break callers’ promises**:',
      },
      {
        type: 'table',
        headers: ['Rule dimension', 'Subclass override may...', 'Subclass override may NOT...'],
        rows: [
          ['Access modifier', 'Keep same or **widen** (`protected` → `public`)', '**Narrow** visibility (`public` → `protected` / `private`)'],
          ['Return type', 'Keep same or return a **subtype** (covariant)', 'Return an unrelated type or supertype'],
          ['Checked exceptions', 'Throw **fewer**, **none**, or **subclasses**', 'Throw **new** or **broader** checked exceptions'],
          ['Unchecked exceptions', 'Throw any `RuntimeException`', '(Allowed by compiler, though keep contracts clear)'],
          ['Parameter types', 'Match **identically**', 'Change param types (that becomes an *overload*)'],
        ],
      },

      { type: 'heading', id: 'overloading-vs-overriding', text: 'Method overloading vs overriding — complete comparison' },
      {
        type: 'table',
        headers: ['Dimension', 'Method Overloading', 'Method Overriding'],
        rows: [
          ['Where declared', 'Same class (or subclass with new params)', 'Subclass replacing an inherited parent method'],
          ['Method name', 'Must be identical', 'Must be identical'],
          ['Parameter list', '**Must differ** (count, type, or order)', '**Must match** identically'],
          ['Return type', 'May be anything (cannot differ *alone*)', 'Same or **subtype** (covariant)'],
          ['Access modifier', 'No restriction', 'Same or **wider** (never narrower)'],
          ['Checked exceptions', 'No restriction', 'Same, fewer, narrower, or none'],
          ['Binding time', '**Compile time** (static polymorphism)', '**Runtime** (dynamic polymorphism)'],
          ['`static` / `private` / `final`', 'All can be overloaded', '**Cannot** be overridden (`static` is *hidden*)'],
          ['`@Override` annotation', 'Compile error if used', 'Strongly recommended'],
          ['Goal', 'Same verb for different input shapes', 'Specialize inherited behavior per subtype'],
        ],
      },

      { type: 'heading', id: 'overriding-vs-hiding', text: 'Overriding vs `static` method hiding' },
      {
        type: 'paragraph',
        text: 'Declaring a `static` method in a subclass with the same signature as a `static` method in the parent does **not** override it — it **hides** it. Which version runs depends solely on the **reference variable’s declared type**, never the runtime object!',
      },
      {
        type: 'code',
        title: 'Static method hiding surprise',
        language: 'java',
        code: `class Base {
    static String kind() { return "Base"; }
    String label() { return "Base instance"; }
}

class Sub extends Base {
    static String kind() { return "Sub"; } // HIDES Base.kind(), does NOT override!
    @Override
    String label() { return "Sub instance"; } // OVERRIDES Base.label()
}

Base ref = new Sub();
System.out.println(ref.kind());  // Prints "Base" (compile-time type!)
System.out.println(ref.label()); // Prints "Sub instance" (runtime object!)`,
      },

      { type: 'heading', id: 'final-classes-methods', text: '`final` classes, `final` methods & `private` methods' },
      {
        type: 'list',
        items: [
          '**`final` method**: prevents subclasses from overriding it — useful for locking down security checks or template algorithms whose invariants must not change.',
          '**`final` class** (like `String`, `Integer`, `Math`): cannot be extended at all. Note that Java **records** are implicitly `final`, and **enums** are effectively closed.',
          '**`private` methods** are never inherited and cannot be overridden. Writing a method with the same name in a subclass defines a completely unrelated method (putting `@Override` on it will fail to compile).',
        ],
      },

      {
        type: 'callout',
        variant: 'note',
        title: 'Synthetic bridge methods & field hiding',
        body: 'When you override a method with a **covariant return type** or implement a generic interface, `javac` secretly emits a synthetic **bridge method** in bytecode to keep JVM signatures compatible. Also remember: **fields are hidden, never overridden** — `((Base) new Sub()).x` always reads `Base.x`.',
      },

      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Huge Spring Boot gotcha: `final`, `private` & self-calls break proxies!',
        body: 'Spring implements **`@Transactional`**, **`@Cacheable`**, and **`@Async`** by wrapping your bean in a **subclass/interface proxy that overrides methods**! If a method is **`private`**, **`static`**, **`final`**, or called internally as **`this.saveOrder()`**, the call **bypasses the proxy completely** and annotations silently do NOTHING. Put annotated methods on `public` non-final beans invoked from another bean.',
      },

      { type: 'heading', id: 'qa-ch20', text: 'Self-check questions' },
      {
        type: 'qa',
        items: [
          {
            question: 'Can a subclass override a `public` parent method and make it `protected`?',
            answer: 'No. Callers holding a parent reference expect `public` access; reducing visibility violates substitutability and causes a compile error.',
          },
          {
            question: 'Can a `static` method in a subclass replace an instance method with the same signature in the parent?',
            answer: 'No — and vice versa. `static` cannot override instance, and instance cannot hide `static`. Both are compile errors.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch20', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always annotate overrides with `@Override` so `javac` catches accidental overloads.',
          'Overrides may widen visibility, narrow return types (covariant), and narrow/drop checked exceptions.',
          '`static` methods are **hidden** (compile-time binding), never overridden.',
          'Mark methods or classes `final` when subclassing would compromise invariants.',
        ],
      },
    ],
  },
};
