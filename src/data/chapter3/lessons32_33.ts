import type { ChapterLesson } from '../../types/notes';

export const LESSONS_32_33: Record<string, ChapterLesson> = {
  'ch-32-record-deconstruction': {
    chapterId: 'ch-32-record-deconstruction',
    summary:
      'Record patterns (Java 21, JEP 440) and unnamed patterns (Java 22, JEP 456) let you declaratively unpack nested immutable data structures right inside instanceof and switch — replacing verbose getter chains and the boilerplate-heavy Visitor pattern.',
    readTime: '13 min read',
    javaVersions: 'Java 21–25',
    blocks: [
      { type: 'heading', id: 'destructuring-basics', text: 'Destructuring records & nested graphs' },
      {
        type: 'paragraph',
        text: '**Definition:** A **record pattern** lets you **unpack a record’s fields right inside `if` or `switch`** — just like opening a package and taking out the items you need in one step!',
      },
      {
        type: 'code',
        title: 'NestedRecordDeconstruction.java',
        language: 'java',
        code: `public class NestedRecordDeconstruction {
    record Point(int x, int y) {}
    enum Color { RED, GREEN, BLUE }
    record ColoredPoint(Point point, Color color) {}
    record Line(ColoredPoint start, ColoredPoint end) {}

    static String describeLine(Object obj) {
        return switch (obj) {
            // Deep nested deconstruction in one declarative line!
            case Line(ColoredPoint(Point(int x1, int y1), Color.RED),
                      ColoredPoint(Point(int x2, int y2), _)) ->
                "Red-started segment (%d,%d) -> (%d,%d)".formatted(x1, y1, x2, y2);

            // Using var for inferred component types
            case Line(ColoredPoint(var p1, var c1), ColoredPoint(var p2, var c2))
                    when p1.equals(p2) ->
                "Zero-length point %s (%s/%s)".formatted(p1, c1, c2);

            case Line(var s, var e) -> "Line from " + s.point() + " to " + e.point();
            default -> "Not a line";
        };
    }
}`,
      },
      { type: 'heading', id: 'unnamed-patterns', text: 'Unnamed patterns & variables (_) — Java 22 (JEP 456)' },
      {
        type: 'paragraph',
        text: 'Often you only care about one component inside a record. Before Java 22, you had to invent unused variable names (`ignored1`, `ignored2`). With JEP 456 finalized in Java 22, `_` acts as a wildcard unnamed pattern (usable multiple times in the same pattern!) and also as an unnamed variable in `catch`, lambdas, and enhanced `for` loops.',
      },
      {
        type: 'code',
        title: 'UnnamedPatternsDemo.java',
        language: 'java',
        code: `record Address(String street, String city, String zip, String country) {}
record Customer(String name, Address address, boolean vip) {}

public class UnnamedPatternsDemo {
    static String shippingTier(Customer c) {
        return switch (c) {
            // _ matches ANY value including null! Multiple _ allowed.
            case Customer(_, Address(_, _, _, String country), true)
                    when "US".equals(country) -> "VIP Domestic Free";
            case Customer(_, _, true)         -> "VIP International Express";
            case Customer(_, Address(_, var city, _, _), false)
                    -> "Standard to " + city;
        };
    }

    // Bonus Java 22 unnamed variable uses:
    static void otherUses() {
        try { Integer.parseInt("oops"); } catch (NumberFormatException _) { }
        java.util.List.of(1, 2, 3).forEach(_ -> System.out.print("."));
    }
}`,
      },
      { type: 'heading', id: 'null-component-trap', text: 'Critical trap: null components inside record patterns' },
      {
        type: 'paragraph',
        text: 'Record pattern matching treats a `null` top-level target differently from a `null` *component* inside a non-null record! A concrete type pattern like `Box(String s)` **fails to match** `new Box(null)` because `null` is not an instance of `String`. By contrast, `Box(var x)` or `Box(_)` **DOES match** `new Box(null)`.',
      },
      {
        type: 'code',
        title: 'RecordNullComponentTrap.java',
        language: 'java',
        code: `record Box<T>(T value) {}

public class RecordNullComponentTrap {
    public static void main(String[] args) {
        Box<String> empty = new Box<>(null);

        // 1. Typed component pattern does NOT match null component!
        System.out.println(empty instanceof Box(String s)); // FALSE!

        // 2. var / unnamed pattern DOES match null component!
        System.out.println(empty instanceof Box(var v));    // TRUE (v == null)
        System.out.println(empty instanceof Box(_));        // TRUE

        // 3. Exhaustiveness in switch:
        String msg = switch (empty) {
            case Box(String s) -> "contains: " + s;
            case Box(var _)    -> "contains null"; // REQUIRED for exhaustiveness!
        };
        System.out.println(msg);

        // 4. Accessor exception trap:
        // If a record overrides its accessor x() and throws an exception during
        // switch deconstruction, the switch wraps it in java.lang.MatchException!
    }
}`,
      },
      { type: 'heading', id: 'visitor-alternative', text: 'Pattern matching vs Visitor pattern' },
      {
        type: 'table',
        headers: ['Dimension', 'Classic Visitor Pattern (GoF)', 'Sealed + Records + Pattern Matching'],
        rows: [
          ['Boilerplate', 'Very high (`accept`, `Visitor` interface, double dispatch)', 'Minimal (one `switch` function per operation)'],
          ['Adding a new **operation**', 'Painful — touch `Visitor` and EVERY impl class', 'Trivial — add one new method with a `switch`'],
          ['Adding a new **data subtype**', 'Easy (compiler forces adding `visitNewType`)', 'Easy (compiler flags every exhaustive `switch`)'],
          ['Nested structure matching', 'Extremely awkward (state flags / nested visitors)', 'Native & readable (`Add(Num(0), var r)`)'],
          ['Data vs behavior separation', 'Behavior scattered across `accept()` overrides', 'Pure data carriers (`record`); operations grouped cleanly'],
          ['Open-world extensibility', 'Hard (closed `Visitor` interface)', 'Use normal polymorphic interface methods for open-world plugins'],
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Generic inference, removed enhanced-for & Expression Problem',
        body: 'Java 21 (JEP 440) infers generic type arguments on record patterns automatically — write `case Box(String s)` instead of `case Box<String>(String s)`. Note two common misconceptions: enhanced `for (Point(int x, int y) : pts)` (previewed in Java 20) was **removed** in Java 21, and Java does not yet support array deconstruction patterns (`case int[] {a, b}`). Choose normal OOP interfaces for open plugin points where external teams add subtypes; choose `sealed` + `record` + pattern `switch` when your team owns the data model and adds many operations.',
      },
      {
        type: 'code',
        title: 'Backend usage: unpacking event envelopes in message consumers',
        language: 'java',
        code: `record Meta(String eventId, String traceId) {}
sealed interface EventPayload {}
record OrderCreated(long orderId, long amountCents) implements EventPayload {}
record OrderCancelled(long orderId, String reason) implements EventPayload {}
record EventEnvelope(Meta meta, EventPayload payload) {}

static String handle(EventEnvelope env) {
    return switch (env) {
        case EventEnvelope(Meta(_, var trace), OrderCreated(var id, var cents))
            -> "[%s] reserve %d cents for order %d".formatted(trace, cents, id);
        case EventEnvelope(Meta(_, var trace), OrderCancelled(var id, var why))
            -> "[%s] release order %d (%s)".formatted(trace, id, why);
    };
}`,
      },
      {
        type: 'qa',
        title: 'Self-check: Record deconstruction',
        items: [
          {
            question: 'Does new Box<String>(null) match instanceof Box(String s)?',
            answer: 'No. Because null is not an instance of String, the nested type pattern fails to match. Use Box(var v) or Box(_) if you want to match a record whose component may be null.',
          },
          {
            question: 'What happens if a record overrides an accessor method and throws IllegalStateException during a pattern switch?',
            answer: 'Pattern matching invokes the record accessor to extract the component. When that accessor throws any exception, the switch wraps the original cause in java.lang.MatchException.',
          },
          {
            question: 'When is a normal OOP interface better than a sealed hierarchy + record patterns?',
            answer: 'When your API is an open plugin boundary where unknown external modules must be able to define new implementations without modifying your source code.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Record patterns deconstruct nested records declaratively inside both `instanceof` and `switch`.',
          'Use `_` (Java 22+) for ignored components — multiple `_` patterns are allowed in one match.',
          'Remember: `Box(String s)` rejects `new Box(null)`, while `Box(var v)` and `Box(_)` match it.',
          'Prefer `sealed` + `record` + pattern `switch` over GoF Visitor for closed domain models and ASTs.',
        ],
      },
    ],
  },

  'ch-33-immutability': {
    chapterId: 'ch-33-immutability',
    summary:
      'Immutable objects cannot change state after construction — eliminating aliasing bugs, corrupt map keys, and most multithreading race conditions. Master the 5 rules of immutable classes, defensive boundary copies, unmodifiable views vs true snapshots, and safe publication.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'five-rules', text: 'The 5 rules for designing a truly immutable class' },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Prevent subclassing**: Mark the class `final` (or make constructors `private` with static factory methods like `BigInteger` / `List.of`). Otherwise a subclass could override getters to return changing values.',
          '**Make all fields `private final`**: Guarantees safe publication across threads under the Java Memory Model (JMM) once the constructor returns without leaking `this`.',
          '**Provide no mutator methods**: No setters; operations like `plus()` or `withTag()` return a **new** instance.',
          '**Defensively copy mutable inputs in the constructor**: If a caller passes a `Date`, `int[]`, or `ArrayList`, copy it *before* validating it (prevents TOCTOU race attacks by another thread mutating the input after validation!).',
          '**Never expose references to mutable internal state**: Return immutable snapshots (`List.copyOf`) or fresh copies from getters.',
        ],
      },
      {
        type: 'code',
        title: 'ImmutablePeriod.java',
        language: 'java',
        code: `import java.time.Instant;
import java.util.Date;
import java.util.List;

// Modern best practice: prefer java.time.Instant (immutable!) over legacy Date!
public final class Booking {
    private final Date legacyStart;     // mutable legacy field example
    private final Instant checkIn;      // inherently immutable (preferred!)
    private final List<String> guests;  // unmodifiable snapshot

    public Booking(Date start, Instant checkIn, List<String> guests) {
        // Copy FIRST, then validate the copy (avoids TOCTOU race!)
        Date copy = new Date(start.getTime());
        if (copy.after(Date.from(checkIn))) {
            throw new IllegalArgumentException("start must be <= checkIn");
        }
        this.legacyStart = copy;
        this.checkIn = checkIn;
        this.guests = List.copyOf(guests); // copies if mutable, rejects nulls, O(1) no-op if already List.of!
    }

    public Date legacyStart()    { return new Date(legacyStart.getTime()); } // defensive copy OUT
    public Instant checkIn()     { return checkIn; }                         // already immutable
    public List<String> guests() { return guests; }                          // already immutable snapshot
}`,
      },
      { type: 'heading', id: 'view-vs-snapshot', text: 'Unmodifiable view vs truly immutable snapshot' },
      {
        type: 'paragraph',
        text: '**Key difference:** `Collections.unmodifiableList(src)` is a **read-only window** — if someone edits `src`, you still see the change! **`List.copyOf(src)`** makes a **separate locked copy**, so nobody can change it behind your back.',
      },
      {
        type: 'table',
        headers: ['Factory / API', 'Copies data?', 'Reflects backing changes?', 'Allows `null`?', 'Thread-safe?'],
        rows: [
          ['`Collections.unmodifiableList(src)`', 'No (thin wrapper)', '**YES — DANGER!**', 'Yes', 'Only if `src` is never mutated'],
          ['`Arrays.asList(a, b)`', 'No (wraps array)', 'YES (`set()` mutates array!)', 'Yes', 'No (fixed size, still mutable)'],
          ['`List.of(a, b)` (Java 9+)', 'N/A (fresh immutable)', 'No', '**No** (throws NPE)', 'Yes (JMM immutable)'],
          ['`List.copyOf(src)` (Java 10+)', 'Yes (unless already `List.of`)', 'No (independent snapshot)', '**No** (throws NPE)', 'Yes'],
          ['`stream.toList()` (Java 16+)', 'Yes (fresh unmodifiable)', 'No', 'Yes', 'Yes (effectively immutable)'],
          ['`Collectors.toUnmodifiableList()` (Java 10+)', 'Yes', 'No', '**No** (throws NPE)', 'Yes'],
        ],
      },
      {
        type: 'code',
        title: 'ViewVsSnapshotTrap.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class ViewVsSnapshotTrap {
    public static void main(String[] args) {
        List<String> backing = new ArrayList<>(List.of("A", "B"));

        List<String> view     = Collections.unmodifiableList(backing);
        List<String> snapshot = List.copyOf(backing);

        backing.add("C"); // mutating the original reference!

        System.out.println("view     = " + view);     // [A, B, C]  <-- CHANGED!
        System.out.println("snapshot = " + snapshot); // [A, B]     <-- SAFE!
    }
}`,
      },
      { type: 'heading', id: 'thread-safety-jmm', text: 'Thread-safety, Map keys & JMM safe publication' },
      {
        type: 'paragraph',
        text: 'Because an immutable object never transitions between states, any number of threads can read it simultaneously with zero locks, zero `volatile` flags, and zero risk of torn reads or deadlocks. Moreover, the Java Memory Model guarantees **freeze semantics** for `final` fields: any thread seeing a reference to a properly constructed immutable object is guaranteed to see the initialized values of its `final` fields.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Mutating a HashMap/HashSet key breaks lookup permanently',
        body: 'If you place a mutable object into a `HashMap` or `HashSet` and then mutate a field used in `hashCode()` / `equals()`, the entry stays stranded in the old bucket forever. `map.get(key)` and `map.remove(key)` return `null`/`false` even though the object is physically inside the map! Always use immutable types (`String`, `UUID`, `record`, `enum`) as map keys.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Shallow immutability, discarded return values & `this` escape',
        body: 'Three frequent bugs: (1) A `final List<StringBuilder>` is only **shallowly** immutable — callers can still call `.get(0).append("x")`. True **deep** immutability requires every nested element type to be immutable too. (2) Calling `bigDecimal.add(tax)` or `localDate.plusDays(1)` without assigning the returned object silently drops the change. (3) Never publish `this` (start a thread or register a listener) inside a constructor — it breaks the JMM `final`-field safe-publication freeze guarantee.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Map.of vs Map.ofEntries & immutable factory facts',
        body: '`List.of()` and `Map.of()` reject `null` keys/values and throw `IllegalArgumentException` on duplicate keys in `Map.of(...)`. `Map.of` provides overloads up to 10 entries; use `Map.ofEntries(Map.entry(k, v), ...)` for larger maps. Calling `List.copyOf` on a list already created by `List.of` is an O(1) no-op returning the same instance.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Why not copy-on-write withers?',
        body: 'When building an immutable object with many optional fields, use the **Builder pattern** (mutable builder -> immutable product via `.build()`). For small records needing one changed field, write clean wither methods (`order.withStatus(SHIPPED)`).',
      },
      {
        type: 'subheading',
        text: 'Most-used immutable collection factories (Java 9–10+)',
      },
      {
        type: 'table',
        headers: ['Factory method', 'Allows `null`?', 'Backend usage'],
        rows: [
          ['`List.of(a, b)` / `Set.of(a, b)`', 'No (NPE)', 'Constants, roles, allowlists (`Set.of("ADMIN", "OPS")`)'],
          ['`Map.of(k1, v1, ...)` (up to 10 pairs)', 'No (NPE)', 'Small static lookup tables / HTTP code maps'],
          ['`Map.ofEntries(Map.entry(k, v), ...)`', 'No (NPE)', 'Immutable maps with 11+ entries'],
          ['`List.copyOf(c)` / `Set.copyOf(c)` / `Map.copyOf(m)`', 'No (NPE)', 'Defensive immutable snapshot of caller inputs'],
          ['`Collections.emptyList()` / `emptyMap()`', 'N/A (empty)', 'Zero-allocation empty return values (same as `List.of()`)'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Immutability',
        items: [
          {
            question: 'Why must you defensively copy a mutable constructor parameter BEFORE validating it?',
            answer: 'To prevent a Time-of-Check to Time-of-Use (TOCTOU) race: if another thread modifies the caller-owned object during the tiny window between validation and assignment, your immutable class stores an invalid value.',
          },
          {
            question: 'What is the difference between Collections.unmodifiableList(list) and List.copyOf(list)?',
            answer: 'Collections.unmodifiableList returns a live read-only view backed by list — mutations to list remain visible through the view. List.copyOf creates an independent immutable snapshot (and rejects null elements) unless list is already an immutable JDK collection.',
          },
          {
            question: 'How does stream.toList() (Java 16+) differ from Collectors.toUnmodifiableList()?',
            answer: 'stream.toList() permits null elements and is shorter to write; Collectors.toUnmodifiableList() rejects null elements with NullPointerException just like List.of/List.copyOf.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Five rules: `final` class (or private ctor), `private final` fields, no mutators, defensive copy IN (before validate), defensive copy OUT.',
          'Prefer inherently immutable JDK types (`java.time.*`, `String`, `BigDecimal`, `List.of`, `record`).',
          'Never confuse `Collections.unmodifiableList` (live view) with `List.copyOf` (independent snapshot).',
          'Immutable objects are inherently thread-safe and ideal as `HashMap`/`HashSet` keys.',
        ],
      },
    ],
  },
};
