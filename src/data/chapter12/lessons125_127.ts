import type { ChapterLesson } from '../../types/notes';

export const LESSONS_125_127: Record<string, ChapterLesson> = {
  'ch-125-method-var-handles': {
    chapterId: 'ch-125-method-var-handles',
    summary:
      'MethodHandles (Java 7+) and VarHandles (Java 9+) provide strongly-typed, JIT-optimizable invocation and fine-grained memory ordering — officially replacing slow Reflection and dangerous sun.misc.Unsafe.',
    readTime: '12 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'methodhandles-basics', text: 'MethodHandles.Lookup, MethodType & invokeExact' },
      {
        type: 'paragraph',
        text: 'If normal Reflection is like looking up a phone number every single time you call someone, a **`MethodHandle`** is like saving it to speed dial. Java checks access permission **once** during lookup (`MethodHandles.lookup()`), not on every call — and if you save the handle in a `static final` field, the JIT compiler turns it into code nearly as fast as a normal method call.',
      },
      { type: 'heading', id: 'handles-demo', text: 'MethodHandle invokeExact & VarHandle acquire/release demo' },
      {
        type: 'code',
        title: 'MethodAndVarHandleDemo.java',
        language: 'java',
        code: `import java.lang.invoke.MethodHandle;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.MethodType;
import java.lang.invoke.VarHandle;

public class MethodAndVarHandleDemo {
    static class Counter {
        private int count = 0;
    }

    private static final VarHandle COUNT_VH;
    static {
        try {
            COUNT_VH = MethodHandles.lookup()
                .findVarHandle(Counter.class, "count", int.class);
        } catch (ReflectiveOperationException e) {
            throw new ExceptionInInitializerError(e);
        }
    }

    public static void main(String[] args) throws Throwable {
        // 1. MethodHandle: typed lookup + invokeExact (signature must match EXACTLY!)
        MethodHandle len = MethodHandles.publicLookup()
            .findVirtual(String.class, "length", MethodType.methodType(int.class));
        int n = (int) len.invokeExact("handles");
        System.out.println("length=" + n);

        // 2. VarHandle: atomic CAS + acquire/release memory ordering (replaces sun.misc.Unsafe!)
        Counter c = new Counter();
        COUNT_VH.setRelease(c, 10);
        boolean swapped = COUNT_VH.compareAndSet(c, 10, 42);
        System.out.println("swapped=" + swapped + " val=" + (int) COUNT_VH.getAcquire(c));
    }
}`,
      },
      { type: 'heading', id: 'varhandle-modes', text: 'VarHandle memory ordering modes (Java 9+)' },
      {
        type: 'table',
        headers: ['Access mode', 'Guarantee', 'Typical use'],
        rows: [
          ['**Plain** (`get` / `set`)', 'No cross-thread ordering guarantees', 'Thread-confined fields only'],
          ['**Opaque** (`getOpaque` / `setOpaque`)', 'Atomicity & coherence (no tearing), no cross-variable reordering fence', 'Low-cost progress flags/counters'],
          ['**Acquire / Release** (`getAcquire` / `setRelease`)', 'One-way fence: prevents prior writes moving after `setRelease` / later reads before `getAcquire`', 'Lock-free queues, SPSC ring buffers (**cheaper than `volatile`!**)'],
          ['**Volatile** (`getVolatile` / `setVolatile`)', 'Full sequential consistency (includes expensive `StoreLoad` fence)', 'Exact `volatile` field semantics'],
          ['**Atomic** (`compareAndSet`, `getAndAdd`)', 'Hardware CAS / atomic RMW', 'Replacing `Atomic*FieldUpdater` & `Unsafe`'],
        ],
      },
      { type: 'heading', id: 'callsite-invokedynamic', text: 'CallSite, invokedynamic & privateLookupIn' },
      {
        type: 'paragraph',
        text: 'Under the hood, Java uses **`invokedynamic`** to link things like lambdas and string concatenation on their very first run — it asks a setup method for a **`CallSite`** (like a phone redirect) and reuses that target afterwards. Need private-member access inside an open module without `setAccessible(true)`? Use `MethodHandles.privateLookupIn(Target.class, MethodHandles.lookup())`.',
      },
      { type: 'heading', id: 'unsafe-replacement', text: 'Why VarHandle + FFM officially replace sun.misc.Unsafe' },
      {
        type: 'callout',
        variant: 'modern',
        title: 'sun.misc.Unsafe memory-access methods are deprecated for removal (JEP 471/498)!',
        body: 'The memory-access methods of `sun.misc.Unsafe` were **deprecated for removal at compile time in Java 23 (JEP 471)** and emit **runtime warnings by default in Java 24 (JEP 498)**! Migrate **on-heap atomic/ordering ops** to **`VarHandle`** and **off-heap memory** to the **FFM API (`MemorySegment`)**.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: where handles live under the hood',
        body: 'You rarely write raw `VarHandle` in CRUD controllers — they power **Netty**, **Aeron**, **Jackson**, **JUnit**, and **java.util.concurrent** internals for ultra-fast field reads and lock-free ring buffers without `sun.misc.Unsafe`.',
      },
      {
        type: 'qa',
        title: 'Self-check: MethodHandles & VarHandles',
        items: [
          {
            question: 'What happens if the return or argument types do not match EXACTLY when calling MethodHandle.invokeExact()?',
            answer: 'It throws WrongMethodTypeException at runtime (even for a missing cast like ignoring an int return value!). Use invoke() if you want automatic conversions/boxing.',
          },
          {
            question: 'How does VarHandle.setRelease() / getAcquire() differ from volatile?',
            answer: 'volatile enforces full sequential consistency (requiring an expensive StoreLoad fence on writes). Release/Acquire enforces only the one-way ordering needed for producer-consumer publication — faster on modern CPUs.',
          },
          {
            question: 'Which two standard APIs replace sun.misc.Unsafe memory access methods in modern Java?',
            answer: 'VarHandle for on-heap field/array atomics & memory ordering, and the Foreign Function & Memory (FFM) API (MemorySegment) for off-heap memory.',
          },
          {
            question: 'Why do frameworks store MethodHandle / VarHandle instances in static final fields?',
            answer: 'HotSpot C2 constant-folds static final handles and inlines the target call or CAS instruction cleanly — achieving near-direct bytecode speed.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`MethodHandle` checks access **once** at lookup; `static final` handles inline cleanly in C2.',
          '`invokeExact()` requires **exact** parameter + return types (throws `WrongMethodTypeException` otherwise).',
          '`VarHandle` provides **Plain, Opaque, Acquire/Release, Volatile, and CAS** modes — replacing `sun.misc.Unsafe`!',
        ],
      },
    ],
  },

  'ch-127-ffm-api': {
    chapterId: 'ch-127-ffm-api',
    summary:
      'Finalized in Java 22 (JEP 454), the Foreign Function & Memory (FFM) API replaces brittle C/JNI boilerplate with pure-Java MemorySegments, deterministic Arenas, and Linker downcalls/upcalls — plus Java Agents & Vector/SIMD overview.',
    readTime: '13 min read',
    javaVersions: 'Java 22–25',
    blocks: [
      { type: 'heading', id: 'arena-lifetimes', text: 'Arena lifetimes & MemorySegment safety' },
      {
        type: 'paragraph',
        text: 'Calling C libraries from Java used to require **JNI** — lots of C glue code where one bad pointer could crash the entire JVM. The modern **FFM API** (final in Java 22) lets you talk to native memory and C functions right from pure Java. Think of an **`Arena`** as renting a storage locker off-heap: every **`MemorySegment`** you allocate inside it is bounds-checked, and when the `try (Arena ...)` block closes, Java automatically returns the locker so you cannot leak or crash on freed memory.',
      },
      {
        type: 'diagram',
        variant: 'ffm-arena-lifecycle',
        title: 'Interactive FFM API Arena Lifetime Scopes',
        caption: 'Compare Arena.ofConfined(), ofShared(), ofAuto(), and global() thread-safety and deallocation.',
      },
      { type: 'heading', id: 'ffm-demo', text: 'Allocating off-heap MemorySegment & calling C strlen()' },
      {
        type: 'code',
        title: 'FfmMemoryAndLinkerDemo.java',
        language: 'java',
        code: `import java.lang.foreign.Arena;
import java.lang.foreign.FunctionDescriptor;
import java.lang.foreign.Linker;
import java.lang.foreign.MemorySegment;
import java.lang.foreign.SymbolLookup;
import java.lang.foreign.ValueLayout;
import java.lang.invoke.MethodHandle;

public class FfmMemoryAndLinkerDemo {
    public static void main(String[] args) throws Throwable {
        // 1. Bounds-checked, deterministically freed off-heap memory (NO Unsafe, NO leaks!)
        try (Arena arena = Arena.ofConfined()) {
            MemorySegment seg = arena.allocate(ValueLayout.JAVA_INT, 4);
            seg.setAtIndex(ValueLayout.JAVA_INT, 0, 100);
            seg.setAtIndex(ValueLayout.JAVA_INT, 1, 200);
            System.out.println("off-heap ints=" + seg.getAtIndex(ValueLayout.JAVA_INT, 0)
                + ", " + seg.getAtIndex(ValueLayout.JAVA_INT, 1));

            // 2. Pure-Java C downcall to stdlib strlen (requires --enable-native-access=ALL-UNNAMED in 24+!)
            Linker linker = Linker.nativeLinker();
            SymbolLookup stdlib = linker.defaultLookup();
            MemorySegment strlenAddr = stdlib.find("strlen").orElseThrow();
            MethodHandle strlen = linker.downcallHandle(
                strlenAddr,
                FunctionDescriptor.of(ValueLayout.JAVA_LONG, ValueLayout.ADDRESS) // 64-bit size_t
            );
            MemorySegment cStr = arena.allocateFrom("Project D3V");
            long len = (long) strlen.invokeExact(cStr);
            System.out.println("C strlen=" + len); // 11

            // 3. Declarative C struct layout + VarHandle field access (no manual byte offsets!)
            var pointLayout = java.lang.foreign.MemoryLayout.structLayout(
                ValueLayout.JAVA_INT.withName("x"),
                ValueLayout.JAVA_INT.withName("y")
            );
            var yHandle = pointLayout.varHandle(
                java.lang.foreign.MemoryLayout.PathElement.groupElement("y")
            );
            MemorySegment pt = arena.allocate(pointLayout);
            yHandle.set(pt, 0L, 99);
            System.out.println("struct Point.y=" + yHandle.get(pt, 0L)); // 99
        } // deterministic free() happens RIGHT HERE!
    }
}`,
      },
      { type: 'heading', id: 'agents-and-vector', text: 'Restricted native access, Java Agents & Vector/SIMD API' },
      {
        type: 'table',
        headers: ['Topic', 'Key API / Flag', 'Why it matters'],
        rows: [
          ['**Native access restriction**', '`--enable-native-access=ALL-UNNAMED`', 'Emits **warnings by default** in **Java 24+ (JEP 472)** when omitted (future releases will deny by default!)'],
          ['**Native upcalls**', '`Linker.upcallStub(methodHandle, desc, arena)`', 'Passes a Java callback function pointer into C libraries (e.g., `qsort` comparator)'],
          ['**Java Agents** (`-javaagent:`)', '`premain(String args, Instrumentation inst)`', 'Powers APM tracers (OpenTelemetry, Datadog), profilers, and bytecode rewriting via **Class-File API**'],
          ['**Vector API** (`jdk.incubator.vector`)', 'Incubator (Java 16–25)', 'Explicit portable **SIMD** math (`FloatVector`, `IntVector`) compiling to AVX-512 / NEON instructions'],
        ],
      },
      { type: 'heading', id: 'ffm-gotcha', text: 'Use-after-close & WrongThreadException safety' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'FFM turns silent C segfaults into clean Java exceptions!',
        body: 'Accessing a `MemorySegment` **after** its `Arena` closes throws **`IllegalStateException`**; accessing a `confined` arena from another thread throws **`WrongThreadException`**; out-of-bounds indexing throws **`IndexOutOfBoundsException`**. Also use **`MemoryLayout.structLayout(...)`** to describe C structs declaratively instead of manual byte offsets!',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: native bindings & zero-code OpenTelemetry tracing',
        body: 'FFM enables safe, fast bindings to C/Rust libraries (RocksDB, DuckDB, SIMD vector search, compression). And in production microservices, **`java -javaagent:opentelemetry-javaagent.jar -jar app.jar`** instruments HTTP, JDBC, and Kafka traces automatically without touching application code!',
      },
      {
        type: 'qa',
        title: 'Self-check: FFM API, native interop & agents',
        items: [
          {
            question: 'How does the FFM API (Java 22, JEP 454) prevent use-after-free bugs compared to raw pointers or Unsafe?',
            answer: 'Every MemorySegment belongs to an Arena. Closing the Arena invalidates all its segments immediately, so any subsequent read/write throws IllegalStateException instead of corrupting native memory.',
          },
          {
            question: 'What is the difference between a native downcall and an upcall in Linker?',
            answer: 'A downcall invokes a native C function from Java (downcallHandle). An upcall exposes a Java MethodHandle as a C function pointer so native code can call back into Java (upcallStub).',
          },
          {
            question: 'What CLI flag silences the restricted native-access warnings in Java 24+ (JEP 472)?',
            answer: '--enable-native-access=<module-name> (or ALL-UNNAMED for the classpath). JEP 472 warns by default in Java 24+ ahead of future default denial.',
          },
          {
            question: 'What is the entry-point method signature for a startup Java Agent attached with -javaagent?',
            answer: 'public static void premain(String agentArgs, Instrumentation inst). (Dynamic attach after startup uses agentmain.)',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'FFM API (**final Java 22, JEP 454**): `Arena` + `MemorySegment` + `MemoryLayout` + `Linker` (no C glue!).',
          'Use `Arena.ofConfined()` by default for fast deterministic `try-with-resources` off-heap cleanup.',
          'Java Agents hook startup via **`premain(..., Instrumentation)`**; `jdk.incubator.vector` unlocks explicit SIMD.',
        ],
      },
    ],
  },
};
