import type { ChapterLesson } from '../../types/notes';

export const LESSONS_94_97: Record<string, ChapterLesson> = {
  'ch-94-threads-lifecycle': {
    chapterId: 'ch-94-threads-lifecycle',
    summary:
      'Every Java program runs on OS-backed platform threads or lightweight virtual threads. Master Thread vs Runnable vs Callable, the 6 Thread.State transitions, join()/sleep()/yield(), and daemon thread JVM shutdown rules.',
    readTime: '12 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'thread-runnable-callable', text: 'Thread vs Runnable vs Callable<V>' },
      {
        type: 'paragraph',
        text: 'Prefer passing a **`Runnable`** (`() -> void`, no checked exceptions) or **`Callable<V>`** (`() -> V`, may throw checked `Exception`) to an executor instead of subclassing `Thread`! Subclassing `Thread` couples task logic to execution mechanics and wastes your single class inheritance slot.',
      },
      {
        type: 'diagram',
        variant: 'thread-lifecycle-states',
        title: 'Interactive Java 6-State Thread Lifecycle',
        caption: 'Select any Thread.State to inspect how threads enter and leave it.',
      },
      { type: 'heading', id: 'lifecycle-demo', text: 'Starting, joining & daemon thread demo' },
      {
        type: 'code',
        title: 'ThreadLifecycleDemo.java',
        language: 'java',
        code: `public class ThreadLifecycleDemo {
    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            try {
                Thread.sleep(20);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "worker-1");

        System.out.println("before start: " + worker.getState()); // NEW
        worker.start(); // ALWAYS start(), NEVER run() directly!
        System.out.println("after start: " + worker.getState());  // RUNNABLE (or TIMED_WAITING)
        worker.join();
        System.out.println("after join: " + worker.getState());   // TERMINATED

        Thread daemon = new Thread(() -> {
            while (true) Thread.onSpinWait();
        }, "bg-daemon");
        daemon.setDaemon(true); // MUST call before start()! JVM exits when only daemons remain.
        daemon.start();
        System.out.println("isDaemon=" + daemon.isDaemon());
    }
}`,
      },
      { type: 'heading', id: 'join-sleep-yield', text: 'join(), sleep(), yield() & onSpinWait()' },
      {
        type: 'table',
        headers: ['Method', 'Effect', 'Releases monitor locks?'],
        rows: [
          ['`Thread.sleep(ms)`', 'Pauses current thread (`TIMED_WAITING`)', '**NO** — keeps all held `synchronized` locks!'],
          ['`t.join()` / `t.join(ms)`', 'Waits until `t` terminates (`WAITING`/`TIMED_WAITING`)', '**NO** for caller-held locks (only releases `t`’s own internal monitor!)'],
          ['`Thread.yield()`', 'Advisory hint to OS scheduler to let peers run', '**NO** (rarely needed; JVM/OS may ignore it)'],
          ['`Thread.onSpinWait()` (Java 9+)', 'CPU hint (`PAUSE` on x86) inside busy-wait spin loops', 'N/A (reduces pipeline stall & power)'],
        ],
      },
      { type: 'heading', id: 'daemon-threads', text: 'Daemon threads & JVM exit' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Calling run() directly runs on the caller thread — and finally may NOT run on daemons!',
        body: 'Calling `t.run()` executes synchronously on the **current** thread with no new OS thread! Always call `t.start()`. For **daemon** threads (`setDaemon(true)` before `start()`), the JVM terminates immediately once all non-daemon (user) threads finish — **without executing daemon `finally` blocks**! Never hold open DB/file writes solely inside daemon threads.',
      },
      {
        type: 'subheading',
        text: 'Most-used `Thread` methods (Java 8–25)',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Usage'],
        rows: [
          ['`Thread.ofVirtual().name("vt-").start(r)`', 'Creates & starts virtual thread (Java 21+)', 'Lightweight blocking I/O tasks'],
          ['`Thread.ofPlatform().daemon().start(r)`', 'Creates named OS thread (Java 21+)', 'Dedicated background workers'],
          ['`Thread.currentThread()` / `getName()`', 'Active thread ref & name', 'Logging, diagnostics, MDC'],
          ['`start()` / `join([ms])` / `isAlive()`', 'Starts thread / waits for completion', 'Always `start()`, never `run()`'],
          ['`Thread.sleep(Duration)` (J19+)', 'Sleeps cleanly with `Duration`', 'Readable retry backoff'],
          ['`getState()` / `isVirtual()` (J21+)', 'Inspects lifecycle / thread kind', 'Health checks & thread dumps'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Threads, lifecycle & daemons',
        items: [
          {
            question: 'What happens if you call t.start() twice on the same Thread object?',
            answer: 'It throws IllegalThreadStateException. A Thread instance can transition out of NEW only once.',
          },
          {
            question: 'Does Thread.sleep(1000) release a synchronized monitor lock held by the sleeping thread?',
            answer: 'No. Only Object.wait() releases the monitor lock; sleep() holds every lock it owns while sleeping.',
          },
          {
            question: 'Why does the JVM exit immediately if only daemon threads are still running?',
            answer: 'Daemon threads are background helpers (like GC). Once all non-daemon user threads finish, the JVM shuts down without waiting for daemons (and without running their finally blocks).',
          },
          {
            question: 'How does Callable<V> differ from Runnable?',
            answer: 'Callable<V>.call() returns a typed value V and can throw checked exceptions, whereas Runnable.run() returns void and cannot throw checked exceptions.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Prefer `Runnable`/`Callable<V>` with executors over extending `Thread`.',
          '6 states: `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, `TERMINATED`.',
          'Always call `start()` (never `run()`); `sleep()` keeps locks; `setDaemon(true)` must happen before `start()`.',
        ],
      },
    ],
  },

  'ch-95-interruption': {
    chapterId: 'ch-95-interruption',
    summary:
      'Java thread cancellation is cooperative, never preemptive (zero-arg Thread.stop() throws UnsupportedOperationException in Java 20+). Master interrupt() flag semantics, InterruptedException clearing rules, restoring interrupt status, and clean cancellation design.',
    readTime: '11 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'cooperative-model', text: 'Cooperative interruption vs unsafe Thread.stop()' },
      {
        type: 'paragraph',
        text: 'Killing a thread mid-execution corrupts locks and leaves objects half-mutated (`Thread.stop(Throwable)` was removed in Java 11; zero-arg `Thread.stop()` was deprecated for removal in Java 18 and throws `UnsupportedOperationException` in **Java 20+**!). Java uses **cooperative interruption**: calling `t.interrupt()` sets `t`’s boolean **interrupt flag** — it is up to `t` to check that flag or respond to `InterruptedException` and exit gracefully.',
      },
      { type: 'heading', id: 'flag-semantics', text: 'isInterrupted() vs Thread.interrupted() & flag clearing' },
      {
        type: 'table',
        headers: ['Call', 'Checks flag?', 'Clears flag?'],
        rows: [
          ['`t.interrupt()`', 'N/A (sets `t`’s flag to `true`, or wakes blocked `sleep`/`wait`/`join`/`park`)', 'Sets to `true`'],
          ['`t.isInterrupted()` (instance)', 'Yes', '**NO** — read-only'],
          ['`Thread.interrupted()` (static)', 'Yes (current thread)', '**YES** — resets to `false`!'],
          ['Throwing `InterruptedException`', 'Triggered while blocked', '**YES** — JVM clears the flag automatically!'],
        ],
      },
      { type: 'heading', id: 'restoring-interrupt', text: 'Handling InterruptedException & restoring status' },
      {
        type: 'code',
        title: 'CooperativeCancelDemo.java',
        language: 'java',
        code: `public class CooperativeCancelDemo {
    static void doWork() {
        while (!Thread.currentThread().isInterrupted()) {
            try {
                Thread.sleep(50);
            } catch (InterruptedException ex) {
                // JVM cleared the flag when throwing! Restore it so callers know!
                Thread.currentThread().interrupt();
                System.out.println("Cancelled cleanly, flag=" + Thread.currentThread().isInterrupted());
                return;
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(CooperativeCancelDemo::doWork, "cancellable");
        worker.start();
        Thread.sleep(15);
        worker.interrupt();
        worker.join();
    }
}`,
      },
      { type: 'heading', id: 'swallow-trap', text: 'Never swallow InterruptedException!' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'The #1 concurrency bug: catch (InterruptedException e) {}',
        body: 'Catching `InterruptedException` and doing nothing **destroys** the cancellation signal because the JVM already reset the flag to `false`! Either **(1) propagate** `InterruptedException` to your caller, or **(2) restore** the flag with `Thread.currentThread().interrupt()` and exit promptly.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: graceful Kubernetes `SIGTERM` shutdown',
        body: 'In Kafka consumers, background pollers, and retry workers, always check `!Thread.currentThread().isInterrupted()` in the loop condition and restore the interrupt flag on `InterruptedException` so container shutdowns finish cleanly without hanging until `SIGKILL`.',
      },
      {
        type: 'qa',
        title: 'Self-check: Cooperative interruption',
        items: [
          {
            question: 'What is the difference between Thread.interrupted() and currentThread().isInterrupted()?',
            answer: 'Thread.interrupted() is static, checks the current thread, and CLEARS the interrupt flag back to false. isInterrupted() is an instance method that reads the flag without clearing it.',
          },
          {
            question: 'Why must you call Thread.currentThread().interrupt() inside a catch (InterruptedException) block if you cannot rethrow it?',
            answer: 'Because throwing InterruptedException clears the interrupt flag. Restoring it preserves the cancellation signal for code higher up the call stack.',
          },
          {
            question: 'Does calling t.interrupt() immediately stop a CPU-bound loop that never calls sleep() or wait()?',
            answer: 'No. It only sets the interrupt flag. The loop must explicitly poll Thread.currentThread().isInterrupted() to exit cooperatively.',
          },
          {
            question: 'Why does Thread.stop() throw UnsupportedOperationException in modern Java?',
            answer: 'Forcibly aborting a thread releases all monitor locks immediately, leaving shared invariants half-updated and corrupted.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Java cancellation is **cooperative**: poll `isInterrupted()` or handle `InterruptedException`.',
          'Throwing `InterruptedException` **clears** the flag — always either rethrow or call `Thread.currentThread().interrupt()`.',
          '`Thread.interrupted()` reads **and clears**; `isInterrupted()` only reads.',
        ],
      },
    ],
  },

  'ch-96-synchronized-monitors': {
    chapterId: 'ch-96-synchronized-monitors',
    summary:
      'Race conditions happen when multiple threads interleave check-then-act or read-modify-write steps. Master intrinsic monitor locks (synchronized), reentrancy, lock granularity, and the wait()/notifyAll() guarded-block protocol.',
    readTime: '13 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'race-conditions', text: 'Check-then-act & read-modify-write race conditions' },
      {
        type: 'paragraph',
        text: '**Simple definition:** **`count++` is NOT one step** — it is **3 steps**: read `count`, add `1`, write it back. If two threads do that at the same time, one update gets lost! That’s a **race condition**.',
      },
      { type: 'heading', id: 'intrinsic-monitors', text: 'Intrinsic monitor locks & reentrancy' },
      {
        type: 'paragraph',
        text: '**Simple analogy:** **`synchronized`** is a **bathroom door lock** — only one thread enters at a time, and when it leaves, the next thread sees everything updated inside.',
      },
      { type: 'heading', id: 'wait-notify-demo', text: 'Guarded wait() / notifyAll() protocol' },
      {
        type: 'code',
        title: 'GuardedWaitNotify.java',
        language: 'java',
        code: `public class GuardedWaitNotify {
    private boolean ready = false;
    private String message = "";

    public synchronized void publish(String msg) {
        this.message = msg;
        this.ready = true;
        notifyAll(); // prefer notifyAll() over notify() to avoid lost wakeups!
    }

    public synchronized String awaitMessage() throws InterruptedException {
        // ALWAYS use a while loop — NEVER an if! (protects against spurious wakeups!)
        while (!ready) {
            wait(); // releases monitor lock atomically & sleeps until notified!
        }
        return message;
    }

    public static void main(String[] args) throws InterruptedException {
        GuardedWaitNotify box = new GuardedWaitNotify();
        Thread consumer = new Thread(() -> {
            try {
                System.out.println("received=" + box.awaitMessage());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        consumer.start();
        Thread.sleep(10);
        box.publish("hello monitor");
        consumer.join();
    }
}`,
      },
      { type: 'heading', id: 'lock-target-gotcha', text: 'What monitor lock does synchronized acquire?' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never synchronize on String literals, boxed Integers, or mutable fields!',
        body: 'An instance `synchronized` method locks **`this`**; a `static synchronized` method locks **`MyClass.class`**. Never lock on `"LOCK"` (interned globally across the JVM!), `Integer` (cached `-128..127`!), or a reassigned field! Always use a **`private final Object lock = new Object();`** so external code cannot accidentally acquire your lock and cause deadlocks.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend rule: JVM locks only protect ONE server pod!',
        body: 'In horizontally scaled microservices (multiple pods/containers), `synchronized` only serializes threads inside **one single JVM**! For shared inventory, payments, or rate limits across replicas, use **DB row locks / optimistic locking (`@Version`)** or **distributed locks (Redis)**. Always prefer `java.util.concurrent` over raw `wait()`/`notify()`.',
      },
      {
        type: 'qa',
        title: 'Self-check: Race conditions & synchronized',
        items: [
          {
            question: 'Why must Object.wait() always be called inside a while (!condition) loop instead of an if?',
            answer: 'Threads can experience spurious wakeups (waking with no notify) or another thread may consume the condition before this thread reacquires the lock. A while loop safely re-checks the predicate.',
          },
          {
            question: 'What happens if you call wait(), notify(), or notifyAll() without holding the object’s monitor lock?',
            answer: 'The JVM throws IllegalMonitorStateException immediately.',
          },
          {
            question: 'Why is synchronized on a String literal or Integer dangerous?',
            answer: 'String literals are interned globally and small Integers are cached, so unrelated code can accidentally lock the exact same object instance, causing contention or deadlocks.',
          },
          {
            question: 'What does reentrancy mean for synchronized?',
            answer: 'A thread that already owns a monitor lock can re-enter synchronized methods/blocks guarded by that same monitor without blocking or deadlocking itself.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`count++` is read-modify-write (3 steps, NOT atomic!).',
          '`synchronized` provides both **mutual exclusion** and **memory visibility**, and is **reentrant**.',
          'Lock on a `private final Object`; always call `wait()` inside `while (!condition)` and prefer `notifyAll()`.',
        ],
      },
    ],
  },

  'ch-97-jmm-volatile': {
    chapterId: 'ch-97-jmm-volatile',
    summary:
      'Without synchronization, the JIT compiler and CPU can reorder instructions and cache values in registers indefinitely. Master the Java Memory Model (JMM) happens-before partial order, volatile visibility fences, and safe publication of final fields.',
    readTime: '13 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'happens-before', text: 'The happens-before partial order' },
      {
        type: 'paragraph',
        text: '**Simple rule:** **Happens-before** is Java’s guarantee of *who sees whose changes*. Think of `volatile` as writing on a **shared whiteboard** instead of your private notepad — everyone immediately sees the latest update (great for stop flags, **not** enough for `count++`!).',
      },
      {
        type: 'diagram',
        variant: 'jmm-happens-before',
        title: 'Interactive JMM Happens-Before & volatile Fence',
        caption: 'Compare volatile write/read publication against a plain-boolean data race.',
      },
      { type: 'heading', id: 'volatile-demo', text: 'volatile guarantees visibility, NOT atomicity!' },
      {
        type: 'code',
        title: 'VolatileVisibilityDemo.java',
        language: 'java',
        code: `public class VolatileVisibilityDemo {
    private static volatile boolean stopRequested = false;
    private static int data = 0; // piggybacks on volatile write/read happens-before!

    public static void main(String[] args) throws InterruptedException {
        Thread reader = new Thread(() -> {
            while (!stopRequested) {
                Thread.onSpinWait();
            }
            System.out.println("saw data=" + data); // guaranteed 42!
        });
        reader.start();

        Thread.sleep(15);
        data = 42;             // happens-before volatile write below
        stopRequested = true;  // volatile write publishes data=42 AND stopRequested=true!
        reader.join();
    }
}`,
      },
      { type: 'heading', id: 'safe-publication', text: 'Safe publication & final field guarantees' },
      {
        type: 'table',
        headers: ['Publication idiom', 'Thread-safe?', 'Why'],
        rows: [
          ['`static final` initializer', '**Yes**', 'JVM class initialization holds an internal lock'],
          ['`final` fields (no `this` escape!)', '**Yes**', 'JMM guarantees `final` fields are visible fully initialized after constructor returns'],
          ['Assigned to a `volatile` field', '**Yes**', 'Volatile write establishes happens-before to every later volatile read'],
          ['Escaping `this` from constructor', '**NO (broken!)**', 'Another thread may observe default `0`/`null` even for `final` fields!'],
        ],
      },
      { type: 'heading', id: 'volatile-myth', text: 'Common myth: volatile count++ is NOT thread-safe!' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'volatile fixes visibility & reordering — NOT compound atomicity!',
        body: 'Declaring `volatile int count` guarantees every thread sees the latest write, **but `count++` is still read-modify-write** and loses updates under contention! Use **`AtomicInteger`** or **`LongAdder`** for lock-free atomic counters, and **`synchronized`**/`ReentrantLock` for multi-field invariants. Also know **Double-Checked Locking (DCL)** requires **`volatile`** on the singleton field to prevent observing a partially constructed object!',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: hot immutable config swap via `volatile`',
        body: 'One super clean pattern: hold an immutable `record AppConfig(...)` in a **`private volatile AppConfig current;`** field. A background refresher builds a brand-new `AppConfig` and swaps `this.current = next;` atomically — every request thread reads a consistent snapshot with **zero locks**!',
      },
      {
        type: 'qa',
        title: 'Self-check: Java Memory Model & volatile',
        items: [
          {
            question: 'Why does making a counter volatile NOT make count++ thread-safe?',
            answer: 'volatile guarantees visibility and ordering of individual reads and writes, not atomicity of compound read-modify-write sequences (read -> increment -> write).',
          },
          {
            question: 'Why does Double-Checked Locking require the instance field to be volatile?',
            answer: 'Without volatile, the JVM/CPU can reorder object allocation, reference assignment, and constructor execution — letting another thread read a non-null but half-initialized object.',
          },
          {
            question: 'What special JMM guarantee do properly constructed final fields have?',
            answer: 'As long as "this" does not escape during construction, all threads are guaranteed to see the initialized values of final fields without any external synchronization.',
          },
          {
            question: 'If Thread A writes x = 1 then volatile flag = true, and Thread B sees flag == true, what value must Thread B read for x?',
            answer: '1 — because x = 1 happens-before the volatile write, which happens-before the volatile read, which happens-before reading x (transitivity).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'JMM **happens-before** rules guarantee visibility and forbid harmful reordering across threads.',
          '`volatile` gives **visibility + ordering** (perfect for flags & DCL), **NOT** compound atomicity.',
          'Never let `this` escape from a constructor — breaks `final` field safe-publication guarantees.',
        ],
      },
    ],
  },
};
