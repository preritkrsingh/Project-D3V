import type { ChapterLesson } from '../../types/notes';

export const LESSONS_118_119: Record<string, ChapterLesson> = {
  'ch-118-references-leaks': {
    chapterId: 'ch-118-references-leaks',
    summary:
      'Java gives you 4 reference strengths (Strong, Soft, Weak, Phantom) plus Cleaner (replacing finalize()). Master ReferenceQueue cleanup, Shallow vs Retained heap sizes, and diagnosing every OutOfMemoryError variant.',
    readTime: '12 min read',
    javaVersions: 'Java 1.2–25',
    blocks: [
      { type: 'heading', id: 'four-reference-types', text: 'Strong, Soft, Weak & Phantom references' },
      {
        type: 'table',
        headers: ['Type', 'When GC collects it', 'Classic use case'],
        rows: [
          ['**Strong** (`Object x = ...`)', 'Never while reachable from GC roots', 'Normal objects'],
          ['**`SoftReference<T>`**', 'Only when memory pressure is high (before OOM)', 'Memory-sensitive caches (though Caffeine/bounded LRU is usually more predictable!)'],
          ['**`WeakReference<T>`**', 'On the **next** GC cycle with no strong refs', '`WeakHashMap` keys (WARNING: if a **value** holds a strong ref back to its key, the entry leaks!), canonicalizing maps'],
          ['**`PhantomReference<T>`**', '`get()` **always returns `null`**; enqueued *after* object is unreachable', 'Safe post-mortem native resource cleanup via **`ReferenceQueue`** (`poll()`/`remove()`) or **`java.lang.ref.Cleaner`** (Java 9+!)'],
        ],
      },
      { type: 'heading', id: 'cleaner-and-weak-demo', text: 'WeakReference & Java 9+ Cleaner demo' },
      {
        type: 'code',
        title: 'ReferencesCleanerDemo.java',
        language: 'java',
        code: `import java.lang.ref.Cleaner;
import java.lang.ref.WeakReference;

public class ReferencesCleanerDemo {
    private static final Cleaner CLEANER = Cleaner.create();

    static final class NativeResource implements AutoCloseable {
        // State MUST NOT hold a reference to NativeResource (would prevent GC!)
        private static final class CleanupAction implements Runnable {
            private final String id;
            CleanupAction(String id) { this.id = id; }
            @Override public void run() { System.out.println("cleaned " + id); }
        }

        private final Cleaner.Cleanable cleanable;
        NativeResource(String id) {
            this.cleanable = CLEANER.register(this, new CleanupAction(id));
        }

        @Override public void close() { cleanable.clean(); } // deterministic cleanup!
    }

    public static void main(String[] args) {
        WeakReference<StringBuilder> weak = new WeakReference<>(new StringBuilder("temp"));
        System.out.println("weak alive=" + (weak.get() != null));

        try (var res = new NativeResource("handle-1")) {
            System.out.println("using resource");
        } // prints "cleaned handle-1" deterministically!
    }
}`,
      },
      { type: 'heading', id: 'shallow-vs-retained', text: 'Heap dumps: Shallow vs Retained Size' },
      {
        type: 'paragraph',
        text: 'When you open a `.hprof` heap dump in **Eclipse MAT** or **VisualVM**, focus on two numbers: **Shallow Size** is just the size of the box itself (one object’s header + fields). **Retained Size** is the total weight freed if you throw that box out *along with everything trapped inside it*. Always sort by **Retained Size** to spot the real memory leak fast.',
      },
      { type: 'heading', id: 'oom-variants', text: 'Diagnosing every OutOfMemoryError variant' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Not every OutOfMemoryError means your Java heap is full!',
        body: '**`Java heap space`**: leak or undersized `-Xmx` (capture with `-XX:+HeapDumpOnOutOfMemoryError`). **`GC overhead limit exceeded`**: >98% time in GC freeing <2% heap (classic **Serial/Parallel** safeguard; disable with `-XX:-UseGCOverheadLimit` — G1/ZGC rely on pause/stall metrics instead). **`Metaspace`**: classloader leak (dynamic proxies/Groovy/hot-redeploy!). **`Direct buffer memory`**: leaked off-heap ByteBuffers. **`unable to create native thread`**: hit OS thread/ulimit or `-Xss` exhaustion (often fixable with **virtual threads**!).',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Top 4 backend memory leak suspects to check first',
        body: '1. Unbounded **`static` `Map`/cache** (replace with bounded **Caffeine** or **Redis**). 2. Forgotten **`ThreadLocal.remove()`** on pooled Tomcat/worker threads. 3. Unclosed **`Files.lines()` / JDBC / HTTP response streams**. 4. **Non-static inner classes** registered as event listeners outliving their outer object.',
      },
      {
        type: 'qa',
        title: 'Self-check: Reference types & OOM diagnosis',
        items: [
          {
            question: 'What does PhantomReference.get() always return?',
            answer: 'null — PhantomReference prevents resurrecting the object and is strictly used with a ReferenceQueue (or java.lang.ref.Cleaner) to trigger post-mortem cleanup.',
          },
          {
            question: 'Why must a Cleaner cleanup Runnable (e.g., static nested class) NEVER hold a reference to the enclosing object?',
            answer: 'If the cleanup action references the object being cleaned, the object stays strongly reachable from the Cleaner and will never be garbage-collected (memory leak!).',
          },
          {
            question: 'What is the difference between Shallow Size and Retained Size in a heap dump?',
            answer: 'Shallow Size is the object’s own header + fields. Retained Size is the total memory freed if that object and everything exclusively reachable from it were reclaimed.',
          },
          {
            question: 'What usually causes java.lang.OutOfMemoryError: unable to create native thread?',
            answer: 'The JVM hit an OS limit on threads/processes/virtual memory (e.g., unbounded platform thread pools) — paradoxically, lowering -Xmx sometimes leaves more room for native thread stacks!',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '4 strengths: **Strong → Soft (memory pressure) → Weak (next GC) → Phantom (`get() == null`)**.',
          'Replace deprecated `finalize()` with **`try-with-resources` + `java.lang.ref.Cleaner`** (static action class!).',
          'Sort heap dumps by **Retained Size**; match the exact `OutOfMemoryError` message to the right region.',
        ],
      },
    ],
  },

  'ch-119-jfr-profiling': {
    chapterId: 'ch-119-jfr-profiling',
    summary:
      'Measure first, optimize second. Master always-on Java Flight Recorder (JFR, <1% overhead!), jcmd/jstat/jmap CLI diagnostics, flame graphs, JMH microbenchmarking, and fast startup with CDS, AppCDS, and Project Leyden AOT.',
    readTime: '13 min read',
    javaVersions: 'Java 11–25',
    blocks: [
      { type: 'heading', id: 'jfr-and-diagnostics', text: 'Java Flight Recorder (JFR) & JDK CLI toolkit' },
      {
        type: 'table',
        headers: ['Tool / Command', 'What it captures', 'Production overhead'],
        rows: [
          ['**JFR** (`-XX:StartFlightRecording=...` or `jcmd <pid> JFR.start`)', 'CPU, allocations, locks, GC pauses, socket/file I/O, class loading', '**< 1%** (safe always-on in production! Open in **JMC** / IntelliJ!)'],
          ['**`jcmd <pid> ...`**', 'Swiss-army knife: `Thread.print`, `GC.heap_info`, `VM.flags`, `JFR.dump`, `GC.class_histogram`', 'Low (`class_histogram` pauses briefly)'],
          ['**`jstat -gc <pid> 1000`**', 'Live Eden/Survivor/Old/Metaspace/GC time every 1 s', 'Negligible'],
          ['**`jmap -dump:live,format=b,file=heap.hprof <pid>`**', 'Full binary heap dump for Eclipse MAT', '**High STW pause** (use `-XX:+HeapDumpOnOutOfMemoryError` proactively!)'],
        ],
      },
      { type: 'heading', id: 'custom-jfr-event-demo', text: 'Recording a custom JFR Event (zero extra dependencies!)' },
      {
        type: 'code',
        title: 'CustomJfrEventDemo.java',
        language: 'java',
        code: `import jdk.jfr.Event;
import jdk.jfr.Label;
import jdk.jfr.Name;

public class CustomJfrEventDemo {
    @Name("com.folio.Checkout")
    @Label("Checkout Operation")
    static class CheckoutEvent extends Event {
        @Label("Order ID")
        String orderId;
        @Label("Amount Cents")
        long amountCents;
    }

    public static void main(String[] args) {
        CheckoutEvent event = new CheckoutEvent();
        event.begin();
        event.orderId = "ORD-42";
        event.amountCents = 1999;
        event.commit(); // <1% overhead; captured when JFR is recording!
        System.out.println("Recorded custom JFR event for " + event.orderId);
    }
}`,
      },
      { type: 'heading', id: 'flame-graphs-jmh', text: 'Flame graphs & JMH microbenchmarking' },
      {
        type: 'paragraph',
        text: 'Think of **Java Flight Recorder (JFR)** as an airplane’s black box — it quietly records CPU usage, slow locks, memory allocations, and GC pauses in the background with **less than 1% overhead**, so you can leave it on in production. **Flame graphs** turn those recordings into a picture where **wider bar = more time spent** — look for wide flat tops to find your slowest code. And when timing tiny snippets yourself, use **JMH** so JIT warm-up tricks do not fool your numbers.',
      },
      { type: 'heading', id: 'cds-leyden-aot', text: 'Fast startup: CDS, AppCDS & Project Leyden AOT (Java 24/25)' },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Cut JVM startup time 30–60% with Project Leyden AOT Cache!',
        body: 'Doing all class loading and setup from scratch on every restart is slow. **CDS / AppCDS** saves pre-parsed class data so the next startup skips that work. Modern Java (24–25) goes even further with **AOT Cache** (`-XX:AOTCacheOutput=app.aot`), recording your app’s warm-up once so future containers start much faster.',
      },
      {
        type: 'subheading',
        text: 'Production JVM incident playbook (copy-paste commands)',
      },
      {
        type: 'table',
        headers: ['Symptom', 'Command / Endpoint', 'What you see'],
        rows: [
          ['Service hanging / slow requests', '`jcmd <pid> Thread.print`', 'Blocked threads, lock owners, deadlocks'],
          ['High CPU or allocation spike', '`jcmd <pid> JFR.start duration=60s filename=/tmp/cap.jfr`', 'Flame graph of exact hot methods & allocators'],
          ['Gradual memory creep', '`jcmd <pid> GC.class_histogram` (or MAT `.hprof`)', 'Top retained classes growing over time'],
          ['Continuous dashboards', 'Micrometer / `/actuator/metrics/jvm.*`', 'Heap, GC pause rate, threads, buffer usage'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: JFR, profiling, JMH & CDS/AOT',
        items: [
          {
            question: 'Why is Java Flight Recorder (JFR) safe to leave running continuously in production?',
            answer: 'JFR writes compact binary events into lock-free thread-local buffers using low-overhead JVM hooks, keeping overhead typically below 1%.',
          },
          {
            question: 'How do you read a CPU flame graph?',
            answer: 'The horizontal width of each bar represents the fraction of samples spent in that method (and its callees). Look for wide flat "plateaus" at the top of stacks — those are the true hotspots.',
          },
          {
            question: 'Why should you use async-profiler over pure safepoint-based sampling?',
            answer: 'Traditional safepoint-based samplers suffer from safepoint bias (only sampling threads when they stop at safepoints). async-profiler uses OS perf events / AsyncGetCallTrace to sample accurately anywhere.',
          },
          {
            question: 'What did Java 24 (JEP 483) and Java 25 (JEP 514/515) add for JVM startup?',
            answer: 'Project Leyden AOT caches: pre-loading and linking classes (JEP 483), storing AOT method profiles (JEP 515), and single-step training via -XX:AOTCacheOutput (JEP 514).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always-on production profiling: **JFR (`< 1%`) + `jcmd` + `jstat`**; avoid ad-hoc `jmap` dumps under load.',
          'Read **flame graphs** by **width** (hotspots); benchmark with **JMH** + `Blackhole`.',
          'Speed up startup with **AppCDS** and **Project Leyden AOT Cache** (`-XX:AOTCacheOutput`, Java 25).',
        ],
      },
    ],
  },
};
