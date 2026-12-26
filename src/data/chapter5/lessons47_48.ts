import type { ChapterLesson } from '../../types/notes';

export const LESSONS_47_48: Record<string, ChapterLesson> = {
  'ch-47-exception-hierarchy': {
    chapterId: 'ch-47-exception-hierarchy',
    summary:
      'Every error and exception in Java descends from java.lang.Throwable. Mastering Error vs Exception, checked vs unchecked trade-offs, common RuntimeExceptions, HotSpot stack-trace capture cost, and -XX:-OmitStackTraceInFastThrow prevents swallowed outages and slow hot paths.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'throwable-tree', text: 'The Throwable hierarchy: Error vs Exception vs RuntimeException' },
      {
        type: 'paragraph',
        text: '**Simple mental model:** Everything Java can `throw` comes from `Throwable`, split into two branches: **`Error`** = serious JVM problems (out of memory, don’t catch!). **`Exception`** = problems your app can handle — **checked** (Java forces you to catch or declare, like `IOException`) vs **unchecked / `RuntimeException`** (bugs & domain rules, like `NullPointerException`).',
      },
      {
        type: 'diagram',
        variant: 'exception-hierarchy-tree',
        title: 'Interactive Throwable Hierarchy & Catch Policy',
        caption: 'Select any branch of java.lang.Throwable to inspect its compiler rule, catch policy, and canonical JDK examples.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Raw Throwable and Exception are checked — never swallow Error!',
        body: 'In interviews, people often forget that `java.lang.Throwable` and `java.lang.Exception` themselves are **checked**! Never catch raw `Throwable` in business code: you risk swallowing `OutOfMemoryError`, `StackOverflowError`, or legacy `ThreadDeath` (`@Deprecated(since="20", forRemoval=true)`; `Thread.stop()` throws `UnsupportedOperationException` since Java 20, and `Thread.stop(Throwable)` was removed in Java 11!). Also know common `OutOfMemoryError` variants: `Java heap space`, `Metaspace`, `GC overhead limit exceeded`, `unable to create native thread`, `Direct buffer memory`, and `Requested array size exceeds VM limit`.',
      },
      { type: 'heading', id: 'checked-vs-unchecked', text: 'Checked vs Unchecked: Effective Java & modern reality' },
      {
        type: 'table',
        headers: ['Aspect', 'Checked Exception', 'Unchecked (`RuntimeException`)', 'Error (`java.lang.Error`)'],
        rows: [
          ['Compiler rule', '**Handle-or-declare** (`catch` or `throws`)', 'Optional (no `throws` required)', 'Optional (do not catch)'],
          ['Represents', 'Recoverable boundary/external failures (`IOException`, `SQLException`)', 'Programming bugs, bad args, domain invariant violations', 'Fatal JVM / classloading / resource failures'],
          ['Lambdas & Streams', 'Clunky — `java.util.function` interfaces cannot declare checked throws', 'Composes naturally in streams and pipelines', 'Not expected to be caught'],
          ['API evolution risk', 'Adding a new checked exception is **source-incompatible** (breaks callers at compile time), though binary-compatible', 'Non-breaking to callers (document in Javadoc `@throws`)', 'Internal JVM concern (test harnesses catch `AssertionError`)'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Effective Java Item 70 & Spring/JPA conventions',
        body: 'Use **checked** exceptions only when the caller can *reasonably recover* and keep them rare. Use **unchecked** exceptions for programming errors and unrecoverable domain/infrastructure errors (Spring translates checked `SQLException` into unchecked `DataAccessException`!). Note the infamous **sneaky throws** erasure hack (`<E extends Throwable> void sneaky(Throwable t) throws E { throw (E) t; }`, also behind Lombok `@SneakyThrows`) bypasses the compiler’s checked check — use extreme caution because callers can no longer rely on declared `throws` contracts.',
      },
      { type: 'heading', id: 'common-runtime-exceptions', text: 'Common RuntimeExceptions & Errors to recognize immediately' },
      {
        type: 'table',
        headers: ['Exception / Error', 'Typical trigger', 'Fix / prevention'],
        rows: [
          ['`NullPointerException`', 'Dereferencing or unboxing `null`', 'JSpecify `@Nullable`, `Objects.requireNonNull`, Helpful NPEs (opt-in Java 14, default **Java 15+**)'],
          ['`IllegalArgumentException`', 'Invalid caller argument (`age < 0`)', 'Fail-fast validation at public API boundaries'],
          ['`IllegalStateException`', 'Valid argument, wrong *object state* (e.g., reading a closed stream)', 'Guard lifecycle transitions explicitly'],
          ['`IndexOutOfBoundsException`', 'Array/List/String index `< 0` or `>= size`', 'Use enhanced `for-each`, `Objects.checkIndex` (Java 9+)'],
          ['`ClassCastException`', 'Invalid downcast (or generic heap pollution)', 'Pattern matching `if (x instanceof String s)` (**Java 16+**)'],
          ['`ConcurrentModificationException`', 'Mutating a `List`/`Map` while iterating (fail-fast)', 'Use `Iterator.remove()`, `removeIf()`, or concurrent collections'],
          ['`UnsupportedOperationException`', '`.add()` / `.set()` on `List.of()` (Java 9+, fully unmodifiable) or `.add()` / `.remove()` on `Arrays.asList()` (fixed-size; `.set()` succeeds!)', 'Copy into `new ArrayList<>(...)` if mutation is intended'],
          ['`NoClassDefFoundError` vs `ClassNotFoundException`', '`ClassNotFoundException` (checked): `Class.forName` / `ClassLoader.loadClass` fails; `NoClassDefFoundError` (`Error`): present at compile time, missing or failed `<clinit>` at runtime', 'Note: **first** ref to a class whose `<clinit>` throws a non-`Error` wraps it in `ExceptionInInitializerError` (an `Error` propagates directly); **subsequent** refs throw `NoClassDefFoundError`!'],
        ],
      },
      { type: 'heading', id: 'stack-trace-cost', text: 'Stack-trace capture cost & JVM optimizations' },
      {
        type: 'paragraph',
        text: 'Exceptions are **not** free control flow! Constructing an exception calls native **`Throwable.fillInStackTrace()`**, walking the live call stack up to HotSpot’s default cap (`-XX:MaxJavaStackTraceDepth=1024` frames) — easily **10×–100× slower** than returning a value or `Optional`. (Legacy formatting idiom: `ex.printStackTrace(new PrintWriter(stringWriter))` captures the trace as a `String`.)',
      },
      {
        type: 'code',
        title: 'StackTraceCostAndControl.java',
        language: 'java',
        code: `public class StackTraceCostAndControl {
    // Rare advanced pattern (e.g., high-rate rejection sentinel):
    // Disable writable stack trace via protected 4-arg constructor (Java 7+)!
    // Trade-off: cause is frozen to null (initCause throws IllegalStateException),
    // and enableSuppression=false silently drops try-with-resources suppressed errors!
    static final class FastDomainSignal extends RuntimeException {
        FastDomainSignal(String msg) {
            super(msg, null, /* enableSuppression */ false, /* writableStackTrace */ false);
        }
    }

    public static void main(String[] args) {
        FastDomainSignal fast = new FastDomainSignal("Rate limit exceeded");
        System.out.println("frames=" + fast.getStackTrace().length); // 0 (zero walk cost!)

        // Normal exceptions capture full stack frames:
        IllegalArgumentException normal = new IllegalArgumentException("Bad input");
        System.out.println("normalFrames=" + (normal.getStackTrace().length > 0)); // true

        // Global safety net for uncaught raw Thread / ExecutorService.execute() exceptions.
        // Note: does NOT fire for ExecutorService.submit() (captured inside Future -> ExecutionException)
        // or CompletableFuture (.join() -> CompletionException, .get() -> ExecutionException)!
        Thread.setDefaultUncaughtExceptionHandler((t, ex) ->
            System.err.println("Uncaught on " + t.getName() + ": " + ex)
        );
    }
}`,
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'HotSpot trap: -XX:+OmitStackTraceInFastThrow (missing stack traces!)',
        body: 'HotSpot C2 enables **`-XX:+OmitStackTraceInFastThrow`** by default: when one of **5 implicit JVM exceptions** (`NullPointerException`, `ArithmeticException`, `ArrayIndexOutOfBoundsException`, `ArrayStoreException`, `ClassCastException`) fires repeatedly at the same JIT-compiled site (not explicit `throw new`), HotSpot throws a pre-allocated instance with **no stack trace AND no Helpful NPE message**! Pass **`-XX:-OmitStackTraceInFastThrow`** when debugging mysterious empty traces — or search earlier logs for the *first* occurrence.',
      },
      {
        type: 'subheading',
        text: 'Most-used `Throwable` methods cheat sheet',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / debugging usage'],
        rows: [
          ['`getMessage()` / `toString()`', 'Detail text / `ClassName: message`', 'Structured error responses & log context'],
          ['`getCause()` / `initCause(t)`', 'Underlying root exception / sets once', 'Unwrapping `SQLException` / `InvocationTargetException`'],
          ['`getSuppressed()` / `addSuppressed(t)`', 'Close/secondary exceptions (TWR)', 'Preventing lost cleanup errors'],
          ['`getStackTrace()` / `printStackTrace(pw)`', '`StackTraceElement[]` / formatted trace', 'Capturing trace safely in tests/adapters (use SLF4J in prod!)'],
          ['`fillInStackTrace()`', 'Recaptures stack frames (expensive!)', 'Avoid calling on rethrow — destroys original throw site'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Throwable & exception hierarchy',
        items: [
          {
            question: 'What is the sequence of errors if a class static initializer fails and another caller references that class again?',
            answer: 'The first thread triggering initialization receives ExceptionInInitializerError (wrapping non-Error causes; an Error propagates directly). Every subsequent reference to that broken class throws NoClassDefFoundError (an Error).',
          },
          {
            question: 'Why does a NullPointerException sometimes appear in production logs with zero stack trace lines and no Helpful NPE message?',
            answer: 'HotSpot C2 enables -XX:+OmitStackTraceInFastThrow by default. Repeated implicit throws of NPE, ArithmeticException, ArrayIndexOutOfBoundsException, ArrayStoreException, or ClassCastException reuse a cached stackless singleton.',
          },
          {
            question: 'Does Thread.setDefaultUncaughtExceptionHandler catch exceptions thrown inside ExecutorService.submit()?',
            answer: 'No. submit() traps exceptions inside the returned Future (surfaced later as ExecutionException from future.get()). Only raw threads and ExecutorService.execute() propagate uncaught exceptions to the handler.',
          },
          {
            question: 'What is the subtle trap with Arrays.asList() vs List.of() regarding UnsupportedOperationException?',
            answer: 'List.of() is fully unmodifiable (add, remove, and set all throw UnsupportedOperationException). Arrays.asList() is fixed-size: add/remove throw, but set() mutates the backing array.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`Error` and `RuntimeException` (and subclasses) are unchecked; `Throwable`, `Exception`, and remaining subclasses are checked.',
          'Never catch raw `Throwable` or rely on sneaky throws / exceptions for normal control flow; know the 6 common `OutOfMemoryError` variants.',
          'Remember `ExceptionInInitializerError` → subsequent `NoClassDefFoundError`, and `ExecutorService.submit()` swallowing exceptions into `Future`.',
          'Watch `-XX:+OmitStackTraceInFastThrow` (5 implicit C2 exceptions) and avoid sharing mutable static exception singletons across threads.',
        ],
      },
    ],
  },

  'ch-48-try-catch-finally': {
    chapterId: 'ch-48-try-catch-finally',
    summary:
      'try / catch / finally governs control transfer when errors occur. Master catch specificity ordering, Java 7+ multi-catch rules, finally execution guarantees (including virtual-thread daemon exit!), return/throw traps, throw vs throws, and precise rethrow edge cases.',
    readTime: '15 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'execution-flow', text: 'try / catch / finally execution guarantees & traps' },
      {
        type: 'paragraph',
        text: '**Definition:** **`try`** runs risky code, **`catch`** handles the error (most specific error first!), and **`finally`** *always* runs afterward for cleanup — whether things succeeded or failed.',
      },
      {
        type: 'diagram',
        variant: 'try-catch-finally-flow',
        title: 'Interactive try / catch / finally Execution Trace',
        caption: 'Toggle scenarios to trace exact execution order and see why return or throw inside finally swallows pending results.',
      },
      {
        type: 'code',
        title: 'FinallyReturnTrap.java',
        language: 'java',
        code: `public class FinallyReturnTrap {
    // TRAP 1: return in finally DISCARDS both try's return value AND any thrown exception!
    // (javac -Xlint:finally warns "finally clause cannot complete normally".)
    @SuppressWarnings("finally")
    static int swallowAll() {
        try {
            throw new IllegalStateException("CRITICAL FAILURE");
        } finally {
            return 99; // Silently wipes out IllegalStateException!!
        }
    }

    // TRAP 2: primitives returned from try are COPIED before finally mutates local var!
    static int primitiveCopy() {
        int x = 10;
        try {
            return x; // saves 10 on stack BEFORE entering finally!
        } finally {
            x = 20;   // mutating local x does NOT change the saved return value!
        }
    }

    // TRAP 3: mutating an OBJECT via the saved ref is visible,
    // while REASSIGNING the local ref (sb = new StringBuilder("other")) is NOT!
    static StringBuilder objectMutation() {
        StringBuilder sb = new StringBuilder("start");
        try {
            return sb; // saves reference to sb
        } finally {
            sb.append("-finally");           // caller sees "start-finally"!
            sb = new StringBuilder("other"); // ignored — saved return ref already captured!
        }
    }

    public static void main(String[] args) {
        System.out.println("swallowAll: " + swallowAll());         // 99 (exception LOST!)
        System.out.println("primitiveCopy: " + primitiveCopy());   // 10 (NOT 20!)
        System.out.println("objectMutation: " + objectMutation()); // start-finally
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'When does finally NOT execute (including virtual threads!)?',
        body: 'In normal Java code, `finally` almost always runs — **except**: (1) `System.exit(code)` (runs shutdown hooks, skips `finally`) or `Runtime.getRuntime().halt(code)` (skips shutdown hooks too), (2) JVM fatal crash (`SIGKILL` / `kill -9`, power loss), (3) infinite loop or deadlock in `try`/`catch`, (4) a **daemon thread** exiting when all non-daemon platform threads terminate — **crucial in Java 21+: virtual threads are always daemon threads**, so unjoined virtual threads lose their `finally` blocks on JVM shutdown! — or (5) any uncaught `Throwable` inside `finally` aborting the *remaining* statements of `finally`.',
      },
      { type: 'heading', id: 'catch-order-multicatch', text: 'Catch specificity ordering & multi-catch (Java 7+)' },
      {
        type: 'paragraph',
        text: 'Putting a broader exception (like `IOException` or `Exception`) *above* a subclass (like `FileNotFoundException`) is a **compile-time error** (*exception has already been caught*). Since **Java 7**, combine unrelated sibling exceptions sharing identical recovery logic using **multi-catch** (`catch (IOException | SQLException e)`).',
      },
      {
        type: 'code',
        title: 'MultiCatchAndOrdering.java',
        language: 'java',
        code: `import java.io.FileNotFoundException;
import java.io.IOException;
import java.sql.SQLException;

public class MultiCatchAndOrdering {
    static void read(boolean missing, boolean dbDown) throws IOException, SQLException {
        if (missing) throw new FileNotFoundException("config.yml");
        if (dbDown) throw new SQLException("connection reset");
    }

    public static void main(String[] args) {
        try {
            read(true, false);
        } catch (FileNotFoundException e) {
            // Specific subclass FIRST (before IOException!)
            System.out.println("Fallback to defaults: " + e.getMessage());
        } catch (IOException | SQLException e) {
            // Multi-catch rules (JLS 14.20):
            // 1. Types MUST be disjoint (cannot write IOException | FileNotFoundException!)
            // 2. Variable 'e' is implicitly FINAL (static type is lub(IOException, SQLException))
            System.out.println("Transient boundary failure: " + e.getClass().getSimpleName());
        }
    }
}`,
      },
      { type: 'heading', id: 'precise-rethrow-interrupt', text: 'Precise rethrow & InterruptedException discipline' },
      {
        type: 'callout',
        variant: 'note',
        title: 'Precise rethrow edge cases (JLS §11.2.2) & throw null',
        body: 'With `catch (Exception e) { log(e); throw e; }` (effectively final suffices — explicit `final` optional), `javac` analyzes the `try` block (and subtracts any earlier `catch` clauses!) so your method only declares the remaining checked subtypes. **Traps:** assigning `e = ...` OR copying `Exception copy = e; throw copy;` **disables** precise rethrow! Also, rethrowing `e` keeps its original stack trace (unlike `e.fillInStackTrace()`), and `throw null;` compiles and throws `NullPointerException` at runtime. **InterruptedException rule:** never swallow `InterruptedException` — always rethrow it or restore the interrupt flag via `Thread.currentThread().interrupt();` so cancellation propagates! For manual cleanup without `try-with-resources`, attach close errors via `primary.addSuppressed(closeEx)` inside `finally`.',
      },
      { type: 'heading', id: 'throw-vs-throws', text: 'throw vs throws & anti-patterns to avoid' },
      {
        type: 'table',
        headers: ['Keyword', 'Placement', 'Purpose', 'Example'],
        rows: [
          ['`throw`', 'Inside method/block body', 'Actually throws a single `Throwable` **instance**', '`throw new IllegalArgumentException("bad id");`'],
          ['`throws`', 'Method/constructor signature', 'Declares exception **types** that may propagate to caller', '`void read() throws IOException, SQLException`'],
        ],
      },
      {
        type: 'list',
        items: [
          '**Empty catch block (`catch (Exception e) {}`)**: Hides real outages silently ("Pokémon exception handling"). Always recover, translate, or log + rethrow.',
          '**Log-and-rethrow at every layer**: Produces duplicate stack traces for one failure. Log once at the boundary where you handle it.',
          '**Catching `NullPointerException` instead of checking**: Fix the bug or validate inputs upfront.',
          '**`e.printStackTrace()` in production**: Writes raw unsynchronized text straight to `stderr` with no timestamps, levels, or trace IDs — always use a logger (`SLF4J`).',
          '**Unreachable `catch` for checked exceptions**: Declaring `catch (IOException e)` when nothing inside `try` can throw `IOException` is a **compile error** (except `Exception`, `Throwable`, and unchecked types — JLS §11.2.3).',
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Backend Spring trap: `@Transactional` rollback rules!',
        body: 'By default, Spring **`@Transactional`** rolls back **only on unchecked exceptions** (`RuntimeException` and `Error`). If a method throws a **checked exception** (`IOException`, custom checked `PaymentException`), Spring **COMMITS** the partial DB writes unless you specify **`@Transactional(rollbackFor = Exception.class)`** — and remember, catching an exception inside the method without rethrowing also prevents rollback!',
      },
      {
        type: 'qa',
        title: 'Self-check: try / catch / finally',
        items: [
          {
            question: 'What happens if try returns StringBuilder sb ("start") and finally runs sb.append("-finally"); sb = new StringBuilder("other");?',
            answer: 'The caller receives "start-finally". The returned reference is copied before finally executes, so mutating the object via that reference is visible, while reassigning the local variable sb has no effect on the caller.',
          },
          {
            question: 'Why does JLS §14.20 require multi-catch parameters (catch (A | B e)) to be implicitly final?',
            answer: 'The parameter’s union type uses lub(A, B) (which can be an intersection type like Exception & Retryable). Requiring e to be final preserves the precise-rethrow guarantee that only A or B can actually be rethrown.',
          },
          {
            question: 'Why does Exception copy = e; throw copy; break Java 7+ precise rethrow?',
            answer: 'Precise rethrow analysis applies strictly when throwing the effectively final catch parameter e itself. Assigning it to another variable copy widens its thrown type back to Exception.',
          },
          {
            question: 'Why can virtual threads skip their finally blocks during JVM shutdown?',
            answer: 'Java 21+ virtual threads are always daemon threads. When all non-daemon platform threads exit, the JVM shuts down immediately without waiting for daemon virtual threads to finish their finally blocks.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Order `catch` blocks most-specific to most-general; multi-catch requires disjoint types and implicitly `final` `e` (`lub(A, B)`).',
          'Never `return`, `break`, `continue`, or throw a new exception from `finally` (`javac -Xlint:finally`).',
          'Watch virtual threads (always daemon!) losing `finally` on shutdown, `System.exit` vs `Runtime.halt`, and `throw null;` → NPE.',
          'Keep `throw e;` direct for precise rethrow, and avoid empty catches, log-and-rethrow spam, and `e.printStackTrace()`.',
        ],
      },
    ],
  },
};
