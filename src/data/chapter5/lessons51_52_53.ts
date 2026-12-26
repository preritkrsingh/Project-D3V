import type { ChapterLesson } from '../../types/notes';

export const LESSONS_51_52_53: Record<string, ChapterLesson> = {
  'ch-51-assertions-stackwalker': {
    chapterId: 'ch-51-assertions-stackwalker',
    summary:
      'Java’s assert keyword documents internal invariants during testing (disabled by default in production!), while the Java 9+ StackWalker API replaces expensive getStackTrace() arrays with lazy, batched frame streams, direct caller lookup, and Java 22+ DROP_METHOD_INFO.',
    readTime: '14 min read',
    javaVersions: 'Java 9–25',
    blocks: [
      { type: 'heading', id: 'assert-keyword', text: 'The assert keyword, -ea flags & ClassLoader API' },
      {
        type: 'paragraph',
        text: '`assert` has two forms: `assert condition;` and `assert condition : expr;` (where `expr` can be **any non-`void` expression**, not just a `String`, converted via `AssertionError` constructor). When `-ea` is off, **neither** `condition` nor `expr` evaluates! When `-ea` is on, `expr` evaluates **only if `condition` is `false`**, then throws **`AssertionError`** (unchecked `Error`). Enable selectively via `-ea:com.acme...`, `-ea:com.acme.MyClass`, `-ea:...` (unnamed package), `-da:...`, or `-esa`/`-dsa` (system JDK classes) — or programmatically via `ClassLoader.setDefaultAssertionStatus` / `setPackageAssertionStatus` / `setClassAssertionStatus` / `clearAssertionStatus` (affecting only classes initialized *after* the call!).',
      },
      {
        type: 'code',
        title: 'AssertionsDemo.java',
        language: 'java',
        code: `public class AssertionsDemo {
    // GOOD: internal invariant (private helper assumption)
    private static int binarySearchInvariant(int[] sorted, int low, int high) {
        assert sorted != null : "internal caller must pass non-null array";
        assert low <= high : "broken bounds: low=" + low + ", high=" + high;
        return low + ((high - low) >>> 1);
    }

    // BAD: NEVER validate public method arguments with assert!
    // In production (without -ea), this check disappears completely!
    static void withdrawSafe(long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amountCents);
        }
        System.out.println("Withdrew " + amountCents + " cents");
    }

    public static void main(String[] args) {
        int mid = binarySearchInvariant(new int[] { 1, 3, 5 }, 0, 2);
        withdrawSafe(500);
        System.out.println("mid=" + mid);

        // BAD side-effect trap: never put state-changing calls inside assert!
        // assert list.remove(item); -> REMOVED completely when -ea is off!
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never use assert for public checks, side effects, or class-init order traps!',
        body: 'Because production JVMs run without `-ea`, **never** guard public inputs (`assert user != null`), authorization checks, or mutating calls (`assert queue.offer(x)`). Note **JLS §14.10 quirk**: assertion status is frozen at class **initialization** (via synthetic `$assertionsDisabled = !cls.desiredAssertionStatus()`), and an `assert` executed *before* its own class finishes `<clinit>` is treated as **enabled**!',
      },
      { type: 'heading', id: 'internal-invariants', text: 'Where assert shines vs JUnit & exhaustive switch' },
      {
        type: 'table',
        headers: ['Use case', 'Use `assert`?', 'Better alternative'],
        rows: [
          ['Private helper invariants', '✅ Yes (dev/CI catch + documentation)', 'Clear precondition contract'],
          ['Impossible `default` branch in non-`void` method', '❌ Fails definite-return (`assert false;`!)', '`throw new AssertionError(...)` — or exhaustive `switch` (enum: Java 14+, sealed patterns: **Java 21+**)'],
          ['Public method argument / null checks', '❌ No (disabled in prod!)', '`Objects.requireNonNull` / `IllegalArgumentException`'],
          ['Unit tests', '❌ No (runs only with `-ea`!)', 'JUnit `assertEquals` / AssertJ (always active)'],
          ['Runtime business rules / authz', '❌ No (security bypass without `-ea`!)', 'Explicit `if (...) throw new ...`'],
        ],
      },
      { type: 'heading', id: 'stackwalker-api', text: 'Lazy StackWalker API (Java 9+, JEP 259)' },
      {
        type: 'paragraph',
        text: 'Historically, inspecting callers meant `new Throwable().getStackTrace()` or `Thread.currentThread().getStackTrace()` — eagerly allocating every frame on the entire stack. **Java 9’s `java.lang.StackWalker`** fetches frames lazily in small internal batches inside `walk(Function<Stream<StackFrame>, T>)` (or `forEach(Consumer<StackFrame>)`), so `limit(3)` stops immediately with minimal allocation! Pass an initial batch hint with `getInstance(options, estimateDepth)` (note: there is no `maxDepth` option — only `estimateDepth`).',
      },
      {
        type: 'code',
        title: 'StackWalkerDemo.java',
        language: 'java',
        code: `import java.lang.StackWalker.Option;
import java.lang.StackWalker.StackFrame;
import java.util.List;
import java.util.Set;

public class StackWalkerDemo {
    // Reusable, immutable, thread-safe!
    private static final StackWalker CALLER_WALKER =
        StackWalker.getInstance(Option.RETAIN_CLASS_REFERENCE);

    private static final StackWalker FRAME_WALKER =
        StackWalker.getInstance(Set.of(Option.SHOW_HIDDEN_FRAMES));

    static void logFromLibrary() {
        // Replaces the unsupported internal sun.reflect.Reflection.getCallerClass()
        // (encapsulated/moved to jdk.internal.reflect in Java 9, unavailable since Java 11+)!
        Class<?> caller = CALLER_WALKER.getCallerClass();
        System.out.println("Direct caller: " + caller.getName());

        // Lazy walk: use direct accessors (avoids allocating StackTraceElement!)
        List<String> top3 = FRAME_WALKER.walk(stream ->
            stream
                .limit(3)
                .map(f -> f.getClassName() + "#" + f.getMethodName() + ":" + f.getLineNumber())
                .toList() // Java 16+
        );
        System.out.println("Top 3 frames: " + top3);
    }

    public static void main(String[] args) {
        logFromLibrary();
    }
}`,
      },
      { type: 'heading', id: 'caller-lookup-options', text: 'StackWalker Options, SecurityManager permanently disabled (JEP 486) & limits' },
      {
        type: 'list',
        items: [
          '**`Option.RETAIN_CLASS_REFERENCE`**: Required for `getCallerClass()`, `StackFrame.getDeclaringClass()`, **AND `StackFrame.getMethodType()`** (otherwise throws `UnsupportedOperationException`). *Security note:* historically checked `RuntimePermission("getStackWalkerWithClassReference")`, until **Java 24 (JEP 486)** permanently disabled `SecurityManager`!',
          '**`Option.DROP_METHOD_INFO` (Java 22+)**: Skips capturing method metadata for ultra-fast class-only walks — calling `getMethodName()`, `getMethodType()`, `getDescriptor()`, `getByteCodeIndex()`, `getLineNumber()`, `getFileName()`, `isNativeMethod()`, or `toStackTraceElement()` throws `UnsupportedOperationException`!',
          '**`Option.SHOW_HIDDEN_FRAMES` & `SHOW_REFLECT_FRAMES`**: `SHOW_HIDDEN_FRAMES` **implies `SHOW_REFLECT_FRAMES`** and reveals lambda synthetic frames / hidden classes (`Lookup.defineHiddenClass`). Note `getCallerClass()` *always* skips reflection and hidden frames regardless of these options.',
          '**Stream confinement & current-thread only**: Never return `Stream<StackFrame>` from `walk(...)` or read it from another thread — throws `IllegalStateException`! Also `StackWalker` only walks the *current* thread’s stack.',
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'getCallerClass() restriction',
        body: 'Calling `walker.getCallerClass()` directly from `main()` (with zero caller frame below `main`) throws `IllegalCallerException`. Always ensure there is a caller frame above your helper (e.g., `LoggerFactory.getLogger()`).',
      },
      {
        type: 'subheading',
        text: 'Most-used `StackWalker` & `StackFrame` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Usage'],
        rows: [
          ['`StackWalker.getInstance([options])`', 'Creates reusable thread-safe walker', 'Cache as `private static final`'],
          ['`walker.getCallerClass()`', 'Returns direct caller `Class<?>`', 'Requires `RETAIN_CLASS_REFERENCE`; skips hidden/reflect frames'],
          ['`walker.walk(stream -> result)`', 'Lazily streams frames in batches', 'Short-circuit with `.limit(n)` / `.findFirst()`'],
          ['`frame.getClassName()` / `getMethodName()` / `getLineNumber()`', 'Direct metadata without allocating `StackTraceElement`', 'Fast diagnostics & library logging'],
          ['`frame.getDeclaringClass()` / `toStackTraceElement()`', 'Class ref / legacy element conversion', 'Avoid `DROP_METHOD_INFO` if calling method accessors'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Assertions & StackWalker',
        items: [
          {
            question: 'Why does assert false; fail to compile in an unreachable default branch of a method returning int?',
            answer: 'Because assertions can be disabled at runtime, javac does not treat assert false; as guaranteeing abnormal termination — definite-return analysis rejects the method. Use throw new AssertionError(...) instead.',
          },
          {
            question: 'Which StackWalker options affect StackFrame.getMethodType()?',
            answer: 'getMethodType() requires Option.RETAIN_CLASS_REFERENCE (throws UnsupportedOperationException without it) and also throws UnsupportedOperationException if Option.DROP_METHOD_INFO (Java 22+) is enabled.',
          },
          {
            question: 'What happens if you return Stream<StackFrame> from StackWalker.walk() or pass it to another thread?',
            answer: 'The stream is strictly confined to the walk() callback and current thread. Accessing it after walk() returns or from another thread throws IllegalStateException.',
          },
          {
            question: 'Does Option.SHOW_HIDDEN_FRAMES cause getCallerClass() to return a lambda or reflection frame?',
            answer: 'No. getCallerClass() always skips reflection and hidden frames even when SHOW_REFLECT_FRAMES or SHOW_HIDDEN_FRAMES are set.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`assert cond : nonVoidExpr;` is disabled unless `-ea` is active (or via `ClassLoader` before `<clinit>`); never use for public checks, side effects, or non-`void` returns.',
          'Reuse `static final StackWalker` (Java 9+); prefer direct `StackFrame` accessors over `toStackTraceElement()` and `Option.DROP_METHOD_INFO` (Java 22+) for class-only walks.',
          '`RETAIN_CLASS_REFERENCE` is required for `getCallerClass()`, `getDeclaringClass()`, and `getMethodType()`; `SecurityManager` was permanently disabled in Java 24 (JEP 486).',
          'Consume `Stream<StackFrame>` inside `walk(...)` on the same thread; never leak it out.',
        ],
      },
    ],
  },

  'ch-52-slf4j-logging': {
    chapterId: 'ch-52-slf4j-logging',
    summary:
      'Production Java separates the logging facade (SLF4J) from the backend (Logback or Log4j2), pairing ServiceLoader bindings cleanly (SLF4J 2.x vs 1.7). Master levels, parameterized {}, SLF4J 2.x Fluent API, Throwable rules, rolling appenders, and Log4Shell CVEs.',
    readTime: '17 min read',
    javaVersions: 'SLF4J 1.7–2.x · Logback · Log4j2',
    blocks: [
      { type: 'heading', id: 'facade-vs-backend', text: 'Logging facade (SLF4J 2.x vs 1.7) & backends' },
      {
        type: 'paragraph',
        text: '**Simple rule:** In real apps, **never use `System.out.println`**. Code against **SLF4J** (a standard logging interface) and pick **Logback** (Spring Boot default) or **Log4j2** to actually write the logs — that way you can swap backends without changing your code!',
      },
      {
        type: 'table',
        headers: ['Layer / Artifact', 'Role & SLF4J version pairing', 'Note'],
        rows: [
          ['`slf4j-api`', 'Facade (`Logger`, `MDC`, `Marker`)', 'Libraries depend **only** on this — never bundle a binding!'],
          ['`logback-classic`', '`1.2.x` → SLF4J 1.7 · `1.3+`/`1.4+`/`1.5+` → SLF4J 2.x', 'Native SLF4J impl; Spring Boot default (`logback.xml`)'],
          ['`log4j-core` + `log4j-api` + impl', '`log4j-slf4j-impl` → SLF4J 1.7 · `log4j-slf4j2-impl` → SLF4J 2.x (split in Log4j 2.19)', 'Disruptor async loggers; keep on **`2.25.x` LTS / `2.26.x`**'],
          ['Bridges (`jcl-over-slf4j`, `log4j-over-slf4j`, `log4j-to-slf4j`, `jul-to-slf4j`)', 'Redirect legacy commons-logging / Log4j 1.x / Log4j 2 API / JUL → SLF4J', 'Exclude `commons-logging` with `jcl-over-slf4j`; for JUL call `SLF4JBridgeHandler.removeHandlersForRootLogger(); install();` (+ `LevelChangePropagator`). **Cycle trap:** pairing a bridge with its matching binding (e.g., `log4j-over-slf4j` + `slf4j-reload4j`) triggers infinite recursion (`StackOverflowError`)!'],
          ['`slf4j-jdk-platform-logging`', 'Java 9+ `System.Logger` (JEP 264) → SLF4J 2.x', 'Routes JDK internal platform logs straight into your backend'],
        ],
      },
      { type: 'heading', id: 'levels-parameterized', text: 'Log levels, parameterized {} & SLF4J 2.x Fluent API' },
      {
        type: 'paragraph',
        text: 'Standard SLF4J severity order: **`TRACE` < `DEBUG` < `INFO` < `WARN` < `ERROR`** (Log4j2 also has `FATAL`; SLF4J uses `ERROR` + `Marker`). Always use `{}` placeholders instead of `+` concatenation — *caveat:* passing primitive `long`/`int` still **autoboxes** even when `DEBUG` is off, and 3+ arguments allocate a varargs `Object[]` (1- and 2-arg overloads avoid the array!).',
      },
      {
        type: 'code',
        title: 'Slf4jUsage.java (requires org.slf4j:slf4j-api 2.0+)',
        language: 'java',
        code: `import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.Marker;
import org.slf4j.MarkerFactory;

public class Slf4jUsage {
    private static final Logger log = LoggerFactory.getLogger(Slf4jUsage.class);
    private static final Marker AUDIT = MarkerFactory.getMarker("AUDIT");

    void charge(String orderId, long amountCents) {
        // BAD: concatenates strings & evaluates calls EVEN when DEBUG is OFF!
        log.debug("Charging order " + orderId + " for " + amountCents);

        // GOOD: parameterized {} (note: 3+ args allocate Object[], primitives autobox)
        log.debug("Charging order {} for {} cents", orderId, amountCents);

        // Guard expensive argument evaluation (or use SLF4J 2.x fluent Supplier!)
        if (log.isDebugEnabled()) {
            log.debug("Full payload: {}", buildExpensiveSnapshot(orderId));
        }

        // SLF4J 2.x Fluent API: Marker, lazy Supplier, structured key-values & setCause()!
        log.atInfo()
            .addMarker(AUDIT)
            .addKeyValue("orderId", orderId)
            .addKeyValue("amountCents", () -> amountCents)
            .log("Order charged");

        log.atDebug()
            .addArgument(() -> buildExpensiveSnapshot(orderId))
            .log("Lazy debug payload: {}");

        try {
            callGateway(orderId);
        } catch (RuntimeException ex) {
            // Pass Throwable last (NO '{}' for it!); Fluent API uses setCause(ex) (NOT withThrowable!)
            log.error("Payment gateway failed for order {}", orderId, ex);
            throw ex;
        }
    }

    private String buildExpensiveSnapshot(String id) { return "snapshot:" + id; }
    private void callGateway(String id) { throw new IllegalStateException("timeout"); }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'SLF4J Throwable + {} nuance & %kvp in Logback',
        body: 'In **SLF4J 1.6.0+, 1.7.x, and 2.x**, `MessageFormatter.arrayFormat()` still detects a **trailing `Throwable`** at runtime and prints its full stack trace even if you accidentally add an extra `{}` — leaving a **literal unreplaced `{}`** in the message (`"Failed for 123: {}"`)! You only *lose* the stack trace when passing `ex.getMessage()`, `ex.toString()`, or putting `ex` in a **non-final** argument slot (`log.error("Failed {} for {}", ex, orderId)`). Also, SLF4J 2.x `addKeyValue()` pairs are **omitted** by Logback’s default `PatternLayout` unless `%kvp` is present (or a JSON encoder like `logstash-logback-encoder` `7.3+`/`8.x` with `KeyValuePairsJsonProvider` is configured).',
      },
      { type: 'heading', id: 'appenders-rolling', text: 'Appenders, rolling policies & container best practices' },
      {
        type: 'paragraph',
        text: 'An **Appender** defines *where* logs go, an **Encoder/Layout** formats bytes, and a **RollingPolicy** prevents disk-full outages. In Docker / Kubernetes, log directly to **`stdout` / `stderr`** (12-Factor App) and let the platform agent ship/rotate logs! On VMs writing files, always set **all three** of `maxFileSize`, `maxHistory`, **and `totalSizeCap`** (`totalSizeCap` **requires** `maxHistory`, and cleanup runs only on rollover unless `<cleanHistoryOnStart>true</cleanHistoryOnStart>` is set! Also add `additivity="false"` on named `<logger>` elements when attaching a separate appender so events do not duplicate to `<root>`).',
      },
      {
        type: 'code',
        title: 'logback.xml (Console + SizeAndTimeBasedRollingPolicy)',
        language: 'xml',
        code: `<configuration>
  <!-- Preferred in containers (Docker / K8s): stdout with strict RFC 3339 UTC timestamp -->
  <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%d{yyyy-MM-dd'T'HH:mm:ss.SSSXXX,UTC} %-5level [%thread] %logger{36} trace=%X{traceId} %kvp - %msg%n</pattern>
    </encoder>
  </appender>

  <!-- For VM disk logs: always set maxFileSize + maxHistory + totalSizeCap! -->
  <appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">
    <file>logs/app.log</file>
    <rollingPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy">
      <fileNamePattern>logs/app.%d{yyyy-MM-dd}.%i.log.gz</fileNamePattern>
      <maxFileSize>100MB</maxFileSize>
      <maxHistory>14</maxHistory>
      <totalSizeCap>5GB</totalSizeCap>
      <cleanHistoryOnStart>true</cleanHistoryOnStart>
    </rollingPolicy>
    <encoder>
      <pattern>%d{yyyy-MM-dd'T'HH:mm:ss.SSSXXX,UTC} %-5level [%thread] %logger{36} trace=%X{traceId} %kvp - %msg%n</pattern>
    </encoder>
  </appender>

  <root level="INFO">
    <appender-ref ref="CONSOLE" />
  </root>
</configuration>`,
      },
      { type: 'heading', id: 'security-log-injection', text: 'Log4Shell CVEs & CRLF log injection' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Log4Shell CVE chain (why 2.17.1 is the minimum floor!) & CRLF forging',
        body: '`CVE-2021-44228` (**Log4Shell**, Log4j `2.0-beta9`–`2.14.1`) executed JNDI lookups like `${jndi:ldap://...}` embedded in logged user input. Follow-up CVEs pushed the safe floor to **`2.17.1`**: `CVE-2021-45046` (CVSS 9.0, RCE via ThreadContext/MDC patterns in `2.15.0`, fixed `2.16.0`), `CVE-2021-45105` (DoS self-referential lookups, fixed `2.17.0`), and `CVE-2021-44832` (JDBC Appender JNDI if config is attacker-modifiable, fixed **`2.17.1`** / `2.12.4` / `2.3.2`). Stay on maintained **`2.25.x` LTS / `2.26.x`**. Also watch **CRLF log forging**: raw `\\r\\n` in user input injects fake lines into plain-text logs — JSON structured logging escapes newlines automatically!',
      },
      {
        type: 'subheading',
        text: 'Most-used SLF4J `Logger` & `MDC` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend idiom'],
        rows: [
          ['`log.trace` / `debug` / `info` / `warn` / `error(msg, args...)`', 'Parameterized `{}` logging', 'Trailing `Throwable` with no `{}` prints stack trace'],
          ['`log.isDebugEnabled()` / `log.atDebug()`', 'Guards expensive formatting', 'Use fluent `.addArgument(() -> ...)` in SLF4J 2.x'],
          ['`log.atInfo().addKeyValue(k, v).setCause(ex).log(msg)`', 'Structured key-value log event (SLF4J 2.x)', 'Machine-queryable JSON fields in prod'],
          ['`MDC.put(k, v)` / `get(k)` / `remove(k)` / `clear()`', 'Per-thread diagnostic map', 'Clear in `finally` to prevent pool leaks'],
          ['`MDC.putCloseable(k, v)`', 'Auto-removing `try-with-resources` scope', 'Does NOT restore overwritten prior value!'],
          ['`MDC.getCopyOfContextMap()` / `setContextMap(m)`', 'Snapshot & restore across threads', 'Wrap `Runnable`/`Callable` sent to executors'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: SLF4J, Logback & Log4j2',
        items: [
          {
            question: 'What changed in how SLF4J discovers logging backends between SLF4J 1.7 and SLF4J 2.0?',
            answer: 'SLF4J 1.7 used a static class org.slf4j.impl.StaticLoggerBinder. SLF4J 2.0 switched to java.util.ServiceLoader with SLF4JServiceProvider (requiring matching bindings like logback-classic 1.3+/1.4+/1.5+ or log4j-slf4j2-impl).',
          },
          {
            question: 'What actually happens when you write log.error("Order {} failed: {}", orderId, ex) in SLF4J 2.x?',
            answer: 'SLF4J still detects the trailing Throwable at runtime and prints the full stack trace, leaving a literal unreplaced "{}" in the message string ("Order 123 failed: {}"). You only lose the stack trace if you pass ex.getMessage(), ex.toString(), or place ex in a non-final argument slot.',
          },
          {
            question: 'Why was Log4j 2.15.0 NOT enough to fully mitigate the December 2021 Log4Shell vulnerabilities?',
            answer: 'Follow-up fixes were needed for CVE-2021-45046 (2.16.0, RCE via MDC/ThreadContext lookups), CVE-2021-45105 (2.17.0, DoS lookup recursion), and CVE-2021-44832 (2.17.1, JDBC Appender JNDI).',
          },
          {
            question: 'Why does RollingFileAppender still need totalSizeCap AND cleanHistoryOnStart?',
            answer: 'Traffic spikes can produce many rolled chunks within a single day before maxHistory prunes old days. totalSizeCap enforces a hard ceiling (requires maxHistory!), and cleanHistoryOnStart cleans leftover archives on restart.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Depend only on `slf4j-api` in libraries; pair SLF4J 2.x (`ServiceLoader`) with matching `logback-classic 1.3+`/`1.5+` or `log4j-slf4j2-impl` (and `slf4j-jdk-platform-logging` for `System.Logger`).',
          'Use `{}` placeholders, `isDebugEnabled()` / SLF4J 2.x fluent suppliers (`setCause(ex)`, `addKeyValue`, `%kvp`), and pass `Throwable` last with no `{}`.',
          'Prefer `ConsoleAppender` with strict `%d{yyyy-MM-dd\'T\'HH:mm:ss.SSSXXX,UTC}` in containers; set all three (`maxFileSize`, `maxHistory`, `totalSizeCap`) on file appenders.',
          'Stay on Log4j2 `2.25.x` / `2.26.x` (past `2.17.1` CVE floor) and use JSON logging to stop CRLF forging.',
        ],
      },
    ],
  },

  'ch-53-structured-logging': {
    chapterId: 'ch-53-structured-logging',
    summary:
      'Plain-text logs break down across microservices and high concurrency. JSON structured logging, MDC correlation IDs (with save/restore propagation, Virtual Threads & Java 25 ScopedValue!), bounded async queues, and PII scrubbing make distributed systems fast and safe to debug.',
    readTime: '16 min read',
    javaVersions: 'SLF4J 2.x · Logback · Log4j2 · Java 21–25 · OpenTelemetry',
    blocks: [
      { type: 'heading', id: 'structured-json', text: 'Why JSON structured logging beats plain text' },
      {
        type: 'paragraph',
        text: 'Regex-parsing free-form lines like `"User 42 paid $19.99 in 180ms"` is brittle and fails on multi-line stack traces. **Structured logging** emits one **single-line JSON object per event** (NDJSON) where every field (`ts`, `level`, `traceId`, `orderId`, `durationMs`, `error.stack`) is strongly typed, indexed cleanly, and automatically escapes embedded newlines — neutralizing CRLF log forging!',
      },
      {
        type: 'diagram',
        variant: 'logging-mdc-pipeline',
        title: 'Interactive Structured Logging, MDC & PII Scrubbing Pipeline',
        caption: 'Toggle PII scrubbing and MDC cleanup to watch how uncleaned pooled threads leak traceId/requestId/userId across requests.',
      },
      { type: 'heading', id: 'mdc-correlation', text: 'MDC correlation IDs, overwrite trap & Virtual Threads / ScopedValue' },
      {
        type: 'paragraph',
        text: '**Definition:** **MDC** attaches a request ID (`traceId`) to the current thread so *every* log line during that request shares the same ID automatically — like writing a **ticket number** on every note about one customer’s order! **Always clear MDC in `finally`** so the next request on the same thread doesn’t inherit the wrong ID.',
      },
      {
        type: 'code',
        title: 'MdcFilterAndPropagation.java (requires org.slf4j:slf4j-api 2.0+)',
        language: 'java',
        code: `import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;

public class MdcFilterAndPropagation {
    private static final Logger log = LoggerFactory.getLogger(MdcFilterAndPropagation.class);

    // Pattern 1: HTTP filter / boundary using try-with-resources MDCCloseable!
    // (In Java 22+ / JEP 456, unnamed variable '_' replaces 'ignored': try (var _ = ...))
    void handleRequest(String incomingTraceId, Runnable handler) {
        String traceId = (incomingTraceId != null && !incomingTraceId.isBlank())
            ? incomingTraceId
            : UUID.randomUUID().toString();

        // Only safe when NO outer scope already set "traceId" (close() calls MDC.remove!)
        try (MDC.MDCCloseable ignored = MDC.putCloseable("traceId", traceId)) {
            log.info("Request started");
            handler.run();
            log.info("Request finished");
        }
    }

    // Pattern 2: Propagate MDC safely across ExecutorService / async worker threads!
    static Runnable wrapWithMdc(Runnable task) {
        Map<String, String> captured = MDC.getCopyOfContextMap();
        return () -> {
            Map<String, String> previous = MDC.getCopyOfContextMap();
            try {
                if (captured != null) MDC.setContextMap(captured);
                else MDC.clear();
                task.run();
            } finally {
                // Guard != null for safety with older SLF4J 1.7 bindings (2.0+ accepts null)
                if (previous != null) MDC.setContextMap(previous);
                else MDC.clear();
            }
        };
    }
}`,
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'OTel key mismatch (traceId vs trace_id), Virtual Threads & Java 25 ScopedValue (JEP 506)',
        body: '**Key-name mismatch trap:** Micrometer Tracing writes **`traceId`** / **`spanId`** (camelCase), while the **OpenTelemetry Java agent** injects W3C **`trace_id`**, **`span_id`**, and **`trace_flags`** (snake_case) — printing `%X{traceId}` with the OTel agent silently outputs blanks! Never use `InheritableThreadLocal` with thread pools (stalls/leaks context!), and note `ThreadLocal` `MDC` breaks silently across **Project Reactor / WebFlux** operator hops unless bridged via Reactor `Context` + Micrometer `Hooks.enableAutomaticContextPropagation()`. With **Java 21+ unpooled virtual threads**, sequential leak risk drops, yet `ThreadLocal` `MDC` adds per-thread memory overhead and still lacks child-scope inheritance — **Java 25 finalized `ScopedValue` (JEP 506)** as the immutable, auto-unbinding, structured-concurrency-friendly replacement (bridge explicitly when calling legacy `MDC`-based loggers).',
      },
      { type: 'heading', id: 'async-logging', text: 'Async logging trade-offs (Logback AsyncAppender vs Log4j2)' },
      {
        type: 'table',
        headers: ['Aspect', 'Synchronous logging', 'Logback `AsyncAppender`', 'Log4j2 Async Loggers (`com.lmax:disruptor`)'],
        rows: [
          ['Setup / Latency', 'Blocks request thread on I/O', 'Bounded queue (`queueSize=256`, `neverBlock=false`, `maxFlushTime=1000` ms)', 'Lowest latency; requires `disruptor` + `-Dlog4j2.contextSelector=...AsyncLoggerContextSelector`'],
          ['Backpressure / drop trap', 'Never drops silently (slows app)', '**`discardingThreshold` is an absolute remaining count** (default `-1` → `queueSize/5 = 51`), *NOT a percentage*! Drops `TRACE`/`DEBUG`/`INFO`. Set `0` to block (only when `neverBlock=false`)', 'Configurable `AsyncQueueFullPolicy` (`Default` blocks app threads except background thread to avoid deadlock; or `Discard`)'],
          ['Crash durability / GC', 'Written before returning', 'Buffered RAM events **lost on `kill -9`**; add `DefaultShutdownHook` / `LoggerContext.stop()` for graceful `SIGTERM` drain', 'RAM buffers lost on crash; supports GC-free mode (`log4j2.enableThreadlocals`, `Unbox.box()`), **never mutate logged objects after calling log!**'],
          ['Caller location (`%L`, `%M`, `%C`, `%F`)', 'Accurate (slow stack walk)', '**Disabled by default** (`includeCallerData=true` kills async gain!)', 'Disabled by default (avoid caller location in prod!)'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Logstash Encoder, Log4j2 JsonTemplateLayout & Spring Boot 3.4+ native JSON',
        body: 'Never concatenate JSON manually! Use **`logstash-logback-encoder`** (`7.3+`/`8.x`), Log4j2 **`log4j-layout-template-json`** (`JsonTemplateLayout`), or **Spring Boot 3.4+** native structured logging (`logging.structured.format.console=ecs|logstash|gelf`, `logging.structured.format.file`, `logging.structured.json.{add,exclude,rename}`, or custom `StructuredLogFormatter`).',
      },
      { type: 'heading', id: 'pii-scrubbing', text: 'PII scrubbing, high-cardinality traps & log hygiene' },
      {
        type: 'list',
        items: [
          '**Never log secrets or raw PII**: Passwords, `Authorization` headers, API keys, JWTs, SSNs, full PAN card numbers (`4111-...`), raw request/response bodies containing personal data, and session cookies must never hit logs (GDPR / PCI-DSS / SOC 2!).',
          '**Mask at the source (and backstop in encoder)**: Implement safe `toString()` overrides (e.g., `User[id=42, email=[REDACTED]]`) — watch out for **both** Lombok `@Data` **and Java `record` auto-generated `toString()`**, which dump every field verbatim! Backstop with regex masking in the encoder/converter.',
          '**Constant templates & low-cardinality labels**: Log constant message templates (`"Payment declined"`) with typed structured fields (`reason`, `provider`). Put high-cardinality values (`traceId`, `requestId`, `userId`) strictly in **JSON event fields / structured metadata**, *never* as Loki/Prometheus stream/metric labels (causes index explosions!).',
          '**Log volume & sampling**: Log `INFO` for state transitions/boundaries (not every item in a 1M-row loop!), keep `DEBUG` off by default, and rate-limit noisy retry storms.',
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend production request-log template (1 line per HTTP request)',
        body: 'Emit one structured `INFO` line at request exit containing: **`http.method`**, **`http.route`** (template `/orders/{id}`, not raw ID!), **`http.status`**, **`durationMs`**, **`trace_id` / `span_id`** (propagated via W3C `traceparent` header), and **`tenantId` / `userId`** — never passwords, tokens, cookies, or full bodies.',
      },
      {
        type: 'qa',
        title: 'Self-check: Structured logging & MDC',
        items: [
          {
            question: 'What subtle bug exists if you wrap an inner scope with MDC.putCloseable("traceId", childId) when an outer filter already set traceId?',
            answer: 'MDCCloseable.close() unconditionally calls MDC.remove("traceId") — it does NOT restore the previous value. Save and restore the previous map/value manually if nested scopes overwrite existing keys.',
          },
          {
            question: 'If you set <discardingThreshold>20</discardingThreshold> on a Logback AsyncAppender (queueSize=256), does it discard at 20% free?',
            answer: 'No! discardingThreshold is an absolute remaining event count (20 slots left), NOT a percentage. Default -1 computes queueSize / 5 (51). Set 0 to never drop (which blocks only when neverBlock is false).',
          },
          {
            question: 'Why might %X{traceId} print empty when running the OpenTelemetry Java agent?',
            answer: 'The OpenTelemetry Java agent populates snake_case W3C keys (trace_id, span_id, trace_flags) rather than Micrometer’s camelCase traceId/spanId.',
          },
          {
            question: 'Why are Java records and Lombok @Data classes common sources of accidental PII leaks in logs?',
            answer: 'Both auto-generate toString() including every single component/field verbatim. Logging a record User(id, email, passwordHash) dumps sensitive fields unless you override toString() or avoid logging raw DTOs.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Emit single-line JSON via `logstash-logback-encoder`, `log4j-layout-template-json`, or Spring Boot 3.4+ `logging.structured.*`.',
          'Save/restore `MDC` across async threads (and overwritten keys — `putCloseable()` removes, does not restore!); watch `traceId` vs OTel `trace_id` and Java 25 `ScopedValue` (JEP 506).',
          'Know Logback `discardingThreshold` is a **count** (not `%`), enable `DefaultShutdownHook`, avoid `%L`/`%M`/`%C`/`%F`, and never mutate objects passed to async loggers.',
          'Override `toString()` on DTOs/records/Lombok `@Data` to mask PII, and keep `traceId`/`userId` out of high-cardinality labels.',
        ],
      },
    ],
  },
};
