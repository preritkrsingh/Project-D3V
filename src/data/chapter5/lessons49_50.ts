import type { ChapterLesson } from '../../types/notes';

export const LESSONS_49_50: Record<string, ChapterLesson> = {
  'ch-49-try-with-resources': {
    chapterId: 'ch-49-try-with-resources',
    summary:
      'try-with-resources (Java 7+, enhanced in Java 9+) automates deterministic cleanup for AutoCloseable resources in reverse declaration order, preserving root-cause exceptions by attaching close() failures via addSuppressed().',
    readTime: '15 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'autocloseable-vs-closeable', text: 'AutoCloseable vs Closeable & idempotent close()' },
      {
        type: 'paragraph',
        text: '**Simple idea:** Put any resource that needs closing (files, DB connections, streams) inside `try (...)`. Java **closes it automatically** in reverse order — no forgotten `finally { close(); }` leaks! Any class implementing `AutoCloseable` works.',
      },
      {
        type: 'table',
        headers: ['Trait', '`java.lang.AutoCloseable` (Java 7+)', '`java.io.Closeable` (Java 5+)'],
        rows: [
          ['`close()` throws', '`throws Exception` (very broad!)', '`throws IOException` (more specific)'],
          ['Idempotency', '*Recommended* by Javadoc, not strictly required', '**Required** by contract (calling `close()` twice must be a safe no-op)'],
          ['Typical implementors', 'JDBC `Connection`/`Statement`, `ExecutorService` (Java 19+), custom scopes', '`InputStream`, `OutputStream`, `Reader`, `Writer`, `Channel`'],
          ['Subclass design tip', 'Always narrow `throws` (or declare *no* checked throws!) in custom resources', 'Prefer implementing `Closeable` for I/O wrappers'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Do NOT declare throws Exception on your custom AutoCloseable!',
        body: 'If your class implements `AutoCloseable` without overriding `close()` to narrow the signature, callers using `try (var r = new MyRes())` (Java 10+) are forced to catch or declare `Exception`! Override `public void close()` with a specific exception (or no `throws` clause at all) and make `close()` safe to call twice.',
      },
      { type: 'heading', id: 'reverse-close-suppressed', text: 'Reverse closing order & suppressed exceptions' },
      {
        type: 'paragraph',
        text: 'When declaring multiple resources (separated by `;`, trailing `;` allowed: `try (r1; r2;)`), Java opens them left-to-right and closes them **right-to-left (reverse LIFO order)** — so outer wrappers flush and close *before* their inner stream! If the body throws (including `Error` like `OutOfMemoryError`, if memory allows allocating the suppressed entry), `close()` still runs and failures attach via `primary.addSuppressed(closeEx)`. **`addSuppressed()` is thread-safe (`synchronized`)**, `getSuppressed()` returns a **defensive `Throwable[]` copy**, `addSuppressed(null)` throws `NullPointerException`, and **`ex.addSuppressed(ex)` throws `IllegalArgumentException: Self-suppression not permitted`**!',
      },
      {
        type: 'diagram',
        variant: 'twr-suppressed-flow',
        title: 'Interactive try-with-resources Lifecycle & Suppressed Exceptions',
        caption: 'Switch failure modes — including both close() throwing and r2 constructor throwing — to trace primary vs suppressed exceptions.',
      },
      {
        type: 'code',
        title: 'TryWithResourcesDemo.java',
        language: 'java',
        code: `public class TryWithResourcesDemo {
    static final class DemoResource implements AutoCloseable {
        private final String name;
        private final boolean failOnClose;

        DemoResource(String name, boolean failOnClose) {
            this.name = name;
            this.failOnClose = failOnClose;
            System.out.println("open " + name);
        }

        @Override
        public void close() {
            System.out.println("close " + name);
            if (failOnClose) throw new IllegalStateException("close failed: " + name);
        }
    }

    public static void main(String[] args) {
        try (DemoResource r1 = new DemoResource("r1", true);
             DemoResource r2 = new DemoResource("r2", true)) {
            throw new RuntimeException("body failed");
        } catch (RuntimeException primary) {
            System.out.println("Primary: " + primary.getMessage());
            for (Throwable sup : primary.getSuppressed()) {
                System.out.println("Suppressed: " + sup.getMessage());
            }
        }
        // Output order: open r1 -> open r2 -> close r2 -> close r1
        // Primary: body failed | Suppressed: close failed: r2, close failed: r1
    }
}`,
      },
      { type: 'heading', id: 'effectively-final-java9', text: 'Effectively final resources (Java 9+) & constructor failure' },
      {
        type: 'paragraph',
        text: 'In Java 7–8, you had to declare a fresh local variable inside `try (InputStream x = existing)` (variables declared inside the TWR header are implicitly `final`). Since **Java 9**, you can pass an **already-declared `final` or effectively final variable** straight into `try (existing)` — or a `final` field via `try (this.res)` (non-final fields fail to compile!). Remember: passing a caller’s parameter into `try (in)` **transfers ownership** and closes their stream on exit!',
      },
      {
        type: 'code',
        title: 'EffectivelyFinalAndNested.java',
        language: 'java',
        code: `import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class EffectivelyFinalAndNested {
    static String readAll(InputStream in) throws IOException {
        // Java 9+: reuse effectively final parameter directly (must not be reassigned!)
        try (in) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    // Also note: if r1 opens OK and r2's CONSTRUCTOR throws, r1.close() IS called automatically
    // (r2's init error is primary, any r1.close() error is suppressed; r2.close() is NOT called!).
    // If a resource is null (try (InputStream s = null)), Java skips close() — NO NPE!
    public static void main(String[] args) throws IOException {
        InputStream stream = new ByteArrayInputStream("hello twr".getBytes(StandardCharsets.UTF_8));
        System.out.println(readAll(stream));

        try (InputStream nullSafe = null) {
            System.out.println("null resource skipped safely: " + (nullSafe == null));
        }
        // When wrapping streams whose constructors read headers and can throw
        // (ObjectInputStream / GZIPInputStream — note ZipInputStream reads lazily in getNextEntry()!),
        // declare the inner stream separately:
        // try (var in = Files.newInputStream(path); var gz = new GZIPInputStream(in)) { ... }
    }
}`,
      },
      { type: 'heading', id: 'subtle-twr-traps', text: 'Subtle traps: self-suppression, Streams, ExecutorService & wrappers' },
      {
        type: 'list',
        items: [
          '**Wrapper constructor failure**: In `try (var ois = new ObjectInputStream(new FileInputStream(path)))` (or `GZIPInputStream`), if the outer constructor throws on a corrupt header, the inner `FileInputStream` is **never closed** and leaks a file descriptor! Declare the inner stream as its own resource first.',
          '**Self-suppression crash**: If the `try` body and `close()` throw the **exact same exception instance** (e.g., a cached singleton or mock stub), `javac` emits `primary.addSuppressed(primary)`, throwing `IllegalArgumentException: Self-suppression not permitted`!',
          '**Lazy NIO Streams MUST be closed**: `Files.lines(path)`, `Files.walk(dir)`, `Files.find(dir, ...)`, and `Files.list(dir)` hold OS file descriptors! Wrap them in `try (var lines = Files.lines(path)) { ... }` (regular collection streams like `list.stream()` do NOT need closing).',
          '**`InterruptedException` & timing**: `AutoCloseable` Javadoc cautions against throwing `InterruptedException` from `close()` (suppression can hide cancellation). And all resources are **already closed** *before* any explicit `catch` or `finally` block attached to the `try-with-resources` statement runs!',
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'ExecutorService is AutoCloseable (Java 19+) — watch close() blocking!',
        body: 'In **Java 19+**, `ExecutorService` extends `AutoCloseable`, and **Java 21 (JEP 444)** standardized `Executors.newVirtualThreadPerTaskExecutor()` (preview in 19–20): `try (var exec = Executors.newVirtualThreadPerTaskExecutor()) { ... }`. **Operational traps:** `ExecutorService.close()` loops `awaitTermination(1L, TimeUnit.DAYS)` **indefinitely** (one stuck task hangs exit forever!); if the caller is interrupted during `close()`, it triggers `shutdownNow()` and restores the interrupt flag (does not throw `InterruptedException`); and `ForkJoinPool.commonPool().close()` is a **no-op**.',
      },
      {
        type: 'subheading',
        text: 'Common backend `AutoCloseable` types to ALWAYS close with TWR',
      },
      {
        type: 'table',
        headers: ['Resource', 'Release / leak risk', 'Since'],
        rows: [
          ['JDBC `Connection`, `PreparedStatement`, `ResultSet`', 'Returns pooled conn / frees DB cursor (pool exhaustion!)', 'Java 7'],
          ['`InputStream`, `OutputStream`, `Reader`, `Writer`', 'Releases OS file descriptor / socket', 'Java 7'],
          ['`Files.lines`, `walk`, `find`, `list`', 'Closes directory/file handle inside stream', 'Java 8'],
          ['`ExecutorService` / `HttpClient`', 'Shuts down pools & HTTP selectors gracefully', 'Java 19 / 21'],
          ['`MDC.MDCCloseable` (`MDC.putCloseable`)', 'Removes request key before thread returns to pool', 'SLF4J 1.7+'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: try-with-resources',
        items: [
          {
            question: 'When the try body finishes normally, r2.close() throws, and r1.close() also throws — what escapes?',
            answer: 'r2.close() runs first and becomes the PRIMARY exception. r1.close() still runs and its exception is attached via addSuppressed() onto r2’s exception.',
          },
          {
            question: 'Why should you declare FileInputStream separately before wrapping it in GZIPInputStream or ObjectInputStream?',
            answer: 'If the outer wrapper constructor throws (e.g., invalid header), the outer variable is never assigned so try-with-resources cannot close the inner FileInputStream, leaking the file descriptor.',
          },
          {
            question: 'What happens if the try body and close() throw the exact same exception instance?',
            answer: 'The generated bytecode calls primaryExc.addSuppressed(primaryExc), which throws IllegalArgumentException: Self-suppression not permitted (JLS §14.20.3).',
          },
          {
            question: 'What happens if a task hangs inside try (var exec = Executors.newVirtualThreadPerTaskExecutor())?',
            answer: 'ExecutorService.close() loops awaitTermination(1, DAYS) indefinitely until all tasks finish or the closing thread is interrupted (which triggers shutdownNow() and restores the interrupt flag).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`try-with-resources` closes in **reverse order**, skips `null`, supports trailing `;`, and closes *before* attached `catch`/`finally`.',
          'Body (or `r2` init) exceptions stay primary; `close()` failures attach to `getSuppressed()` (watch self-suppression with shared instances!).',
          'Java 9+ allows `try (effectivelyFinal)` and `try (this.finalField)`; Java 19+ `ExecutorService` is `AutoCloseable` (blocks indefinitely!).',
          'Separate inner streams for throwing wrappers (`ObjectInputStream`/`GZIPInputStream`), and always close `Files.lines`/`walk`/`find`/`list`.',
        ],
      },
    ],
  },

  'ch-50-custom-exceptions': {
    chapterId: 'ch-50-custom-exceptions',
    summary:
      'Well-designed domain exceptions separate business failures from infrastructure crashes, wrap root causes cleanly, obey overriding & interface-intersection rules, stay serialization-safe, and map neatly to RFC 9457 ProblemDetail HTTP responses.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'domain-taxonomy', text: 'Designing a clean domain exception taxonomy (with sealed)' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Don’t throw vague `new RuntimeException("failed")` everywhere. Create a **small set of clear domain exceptions** (like `InsufficientFundsException`) with an error code and helpful message — then map them to HTTP status codes in **one central handler**!',
      },
      {
        type: 'code',
        title: 'DomainExceptionHierarchy.java (Java 21+)',
        language: 'java',
        code: `import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Objects;

public class DomainExceptionHierarchy {
    // Base unchecked exception for a bounded domain module (sealed: Java 17+)
    public static abstract sealed class BillingException extends RuntimeException
            permits InsufficientFundsException {
        private static final long serialVersionUID = 1L;
        private final String errorCode;

        protected BillingException(String errorCode, String message, Throwable cause) {
            super(Objects.requireNonNull(message, "message required"), cause);
            this.errorCode = Objects.requireNonNull(errorCode, "errorCode required");
        }

        public String errorCode() { return errorCode; }
    }

    public static final class InsufficientFundsException extends BillingException {
        private static final long serialVersionUID = 1L;
        private final String accountId;
        private final long balanceCents;
        private final long requestedCents;

        public InsufficientFundsException(String accountId, long balanceCents, long requestedCents) {
            this(accountId, balanceCents, requestedCents, null);
        }

        public InsufficientFundsException(String accountId, long balanceCents, long requestedCents, Throwable cause) {
            super(
                "INSUFFICIENT_FUNDS",
                String.format("Account %s has %d cents, needs %d cents", accountId, balanceCents, requestedCents),
                cause
            );
            this.accountId = Objects.requireNonNull(accountId, "accountId required");
            this.balanceCents = balanceCents;
            this.requestedCents = requestedCents;
        }

        public String accountId()    { return accountId; }
        public long balanceCents()   { return balanceCents; }
        public long requestedCents() { return requestedCents; }
    }

    public static void main(String[] args) {
        try {
            throw new InsufficientFundsException("acct-42", 500, 1200);
        } catch (BillingException ex) {
            // Exhaustive switch over sealed BillingException (Java 21+)
            int httpStatus = switch (ex) {
                case InsufficientFundsException e -> 422;
            };
            System.out.println(httpStatus + " " + ex.errorCode() + " -> " + ex.getMessage());
        }

        // Standard JDK wrapper for checked IOException inside streams/lambdas (Java 8+):
        IOException io = new IOException("disk full");
        UncheckedIOException wrapped = new UncheckedIOException("Save failed", io);
        System.out.println("Cause preserved: " + wrapped.getCause().getMessage());
    }
}`,
      },
      { type: 'heading', id: 'wrapping-root-causes', text: 'Exception chaining, initCause() & preserving root causes' },
      {
        type: 'paragraph',
        text: 'When translating a low-level exception (`SQLException`, `IOException`) into a domain exception, **ALWAYS pass `cause` to the constructor** (or call `initCause(cause)` for legacy exception types lacking a cause constructor). **Gotcha:** `initCause()` can only be called **once** — it throws `IllegalStateException` if a cause was *already* passed to the constructor (**even `super(msg, null)`!**), and `ex.initCause(ex)` throws `IllegalArgumentException: Self-causation not permitted`!',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Standard constructors & Effective Java Items 72 / 75',
        body: 'Reuse standard JDK exceptions (`IllegalArgumentException`, `IllegalStateException`, `NullPointerException`, `IndexOutOfBoundsException`, `UnsupportedOperationException`) before inventing custom wrappers. When you *do* write one, include `(String message, Throwable cause)` and fail-fast details (contributing IDs/bounds — **never** secrets or PII!). For `IOException` inside lambdas, reuse **`java.io.UncheckedIOException`** (Java 8+).',
      },
      { type: 'heading', id: 'overriding-rules', text: 'Overriding & interface-intersection exception rules (LSP)' },
      {
        type: 'table',
        headers: ['Scenario on override', 'Legal?', 'Why'],
        rows: [
          ['Declares **fewer** or **no** checked exceptions', '✅ Yes', 'Caller’s existing `catch` stays safe'],
          ['Declares a **narrower subclass** checked exception (`FileNotFoundException` vs `IOException`)', '✅ Yes', 'Existing `catch (IOException)` catches it'],
          ['Declares a **new** or **broader** checked exception (`Exception` vs `IOException`)', '❌ Compile error', 'Breaks Liskov Substitution for base-typed callers'],
          ['Declares any **unchecked** `RuntimeException`', '✅ Yes', 'Exempt from `throws` compatibility (stylistically document via Javadoc `@throws` per *Effective Java* Item 74)'],
          ['Implements **two interfaces** with disjoint `throws` (`IOException` vs `SQLException`)', 'Intersection only!', 'Override may throw only a common subtype — or **no** checked exceptions (*Java Puzzlers* #37)!'],
          ['Constructors calling `super()`', 'Opposite rule!', 'Subclass constructor may declare *broader* or *additional* checked exceptions (must still cover `super()`)'],
        ],
      },
      {
        type: 'code',
        title: 'OverrideExceptionRules.java',
        language: 'java',
        code: `import java.io.FileNotFoundException;
import java.io.IOException;

public class OverrideExceptionRules {
    interface Store {
        String load(String key) throws IOException;
    }

    // Valid: narrows IOException -> FileNotFoundException
    static class FileStore implements Store {
        @Override
        public String load(String key) throws FileNotFoundException {
            if (key.isBlank()) throw new IllegalArgumentException("blank key");
            throw new FileNotFoundException(key);
        }
    }

    // Valid: drops checked throws completely!
    static class MemoryStore implements Store {
        @Override
        public String load(String key) {
            return "cached:" + key;
        }
    }

    // INVALID (compile error): broader checked Exception!
    // static class BadStore implements Store {
    //     @Override public String load(String key) throws Exception { return ""; }
    // }

    public static void main(String[] args) {
        System.out.println(new MemoryStore().load("k1")); // NO try/catch needed when typed as MemoryStore!
    }
}`,
      },
      { type: 'heading', id: 'fail-fast-context', text: 'Serialization, cause-chain traversal & RFC 9457 API mapping' },
      {
        type: 'list',
        items: [
          '**Serialization (`Throwable implements Serializable`)**: Define `private static final long serialVersionUID = 1L;` on custom exceptions, and **never** store non-serializable fields (e.g., `Connection`, `Socket`, `Optional<T>`) without marking them `transient` — otherwise Java serialization throws `NotSerializableException`!',
          '**Centralized API mapping (RFC 9457 `ProblemDetail`)**: Map domain exceptions at one boundary (e.g., Spring `@RestControllerAdvice` / `@ExceptionHandler`) to structured **RFC 9457 Problem Details** JSON (`type`, `title`, `status`, `detail`, `errorCode`) — never leak raw SQL messages, internal hostnames, or stack traces to external HTTP clients!',
          '**Walk both `getCause()` AND `getSuppressed()` safely**: Guard against cycles using `Collections.newSetFromMap(new IdentityHashMap<>())` (safe even if a custom exception overrides `equals`/`hashCode`).',
          '**Don’t wrap needlessly**: Adding `"Error occurred"` with zero extra context bloats traces — wrap only when crossing abstraction layers or attaching context.',
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Custom exceptions cannot be generic (JLS §8.1.2)!',
        body: 'A class extending `Throwable` **cannot be generic** (`class ApiException<T> extends RuntimeException` is a compile error), AND even a *non-generic* non-static inner, local, or anonymous class inside a generic outer class cannot extend `Throwable` — only a `static` nested class can! (Note: `throws T` *is* legal on methods/functional interfaces, while `catch (T e)` is forbidden.)',
      },
      {
        type: 'subheading',
        text: 'Standard backend exception → HTTP status mapping (RFC 9457)',
      },
      {
        type: 'table',
        headers: ['Exception category', 'HTTP status', 'Client message rule'],
        rows: [
          ['Validation / bad query / malformed JSON', '`400 Bad Request`', 'Field-level safe error messages'],
          ['Missing/invalid token or credentials', '`401 Unauthorized`', 'Generic auth error (never leak if email exists)'],
          ['Authenticated, lacks role/permission', '`403 Forbidden`', 'Permission denied'],
          ['Entity not found (`findById` empty)', '`404 Not Found`', 'Resource type + ID'],
          ['Duplicate key / optimistic lock conflict', '`409 Conflict`', 'Conflict code (safe to retry / refresh)'],
          ['Domain invariant violation (e.g. low funds)', '`422 Unprocessable`', 'Machine-readable `errorCode`'],
          ['Rate limit / quota exceeded', '`429 Too Many Requests`', 'Include `Retry-After` header'],
          ['Unexpected `Exception`', '`500 Internal Server Error`', 'Generic message + `traceId` (**never stack trace!**)'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Custom exceptions & chaining',
        items: [
          {
            question: 'Why does ex.initCause(ioEx) throw IllegalStateException if the constructor called super(msg, null)?',
            answer: 'Passing any argument (even null) to the 2-arg Throwable(message, cause) constructor initializes the cause slot. initCause() only works when the cause was never set by the constructor.',
          },
          {
            question: 'If class C implements both interface A (void run() throws IOException) and B (void run() throws SQLException), what checked exceptions may C.run() declare?',
            answer: 'Only the intersection of both throws clauses (a common subclass of both IOException and SQLException). Since they are disjoint, C.run() cannot declare any checked exception.',
          },
          {
            question: 'Why should custom exceptions mark non-serializable fields transient and avoid storing Optional<T>?',
            answer: 'Throwable implements Serializable. Storing non-serializable context objects (Socket, Connection, Optional) causes NotSerializableException if the exception is ever serialized across RPC/RMI boundaries.',
          },
          {
            question: 'Can a non-static inner class inside class Box<T> extend RuntimeException?',
            answer: 'No. Per JLS §8.1.2, any class extending Throwable must neither be generic nor be an inner class of a generic class (make it static nested instead).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Reuse JDK exceptions first; design a shallow `sealed` domain hierarchy (Java 17+) mapped cleanly to **RFC 9457 `ProblemDetail`** at API boundaries.',
          'Always pass `cause` to constructors (note `initCause()` fails after `super(msg, null)`!); traverse both `getCause()` and `getSuppressed()` with an `IdentityHashMap` cycle guard.',
          'Overrides may narrow/drop checked exceptions (interfaces intersect); constructors may broaden; `Throwable` subclasses cannot be generic or non-static inside generic classes.',
          'Declare `serialVersionUID` and keep custom exception fields `Serializable` (or `transient`) and PII-free.',
        ],
      },
    ],
  },
};
