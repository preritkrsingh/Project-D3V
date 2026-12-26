import type { ChapterLesson } from '../../types/notes';

export const LESSONS_105_108: Record<string, ChapterLesson> = {
  'ch-105-concurrent-collections': {
    chapterId: 'ch-105-concurrent-collections',
    summary:
      'java.util.concurrent collections replace coarse global locks with CAS, fine-grained bin locking, and wait-free reads. Master ConcurrentHashMap atomic compute methods, BlockingQueue backpressure, and CopyOnWriteArrayList.',
    readTime: '12 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'concurrenthashmap-internals', text: 'ConcurrentHashMap: bin locking & CAS resizing' },
      {
        type: 'paragraph',
        text: '**Simple rule:** **`ConcurrentHashMap`** is the thread-safe `HashMap` — reads don’t lock at all, and writes only lock one small bucket at a time! Note: **no `null` keys or values allowed.**',
      },
      { type: 'heading', id: 'atomic-compute-demo', text: 'Atomic compute methods & BlockingQueue backpressure' },
      {
        type: 'code',
        title: 'ConcurrentCollectionsDemo.java',
        language: 'java',
        code: `import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentHashMap;

public class ConcurrentCollectionsDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();

        // Atomic frequency count (NO check-then-act race!)
        counts.merge("java", 1, Integer::sum);
        counts.merge("java", 1, Integer::sum);
        counts.computeIfAbsent("loom", k -> k.length());
        System.out.println("counts=" + counts); // {java=2, loom=4}

        // Bounded ArrayBlockingQueue enforces producer-consumer backpressure!
        BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
        queue.put("msg-1"); // blocks if full
        queue.put("msg-2");
        System.out.println("offer when full=" + queue.offer("msg-3")); // false (non-blocking)
        System.out.println("take=" + queue.take()); // msg-1 (blocks if empty)
    }
}`,
      },
      { type: 'heading', id: 'blocking-queues', text: 'BlockingQueue & concurrent collection chooser' },
      {
        type: 'table',
        headers: ['Collection', 'Key property', 'Best fit'],
        rows: [
          ['`ArrayBlockingQueue`', 'Fixed bounded capacity, single lock', 'Bounded producer-consumer with backpressure'],
          ['`LinkedBlockingQueue`', 'Optional capacity (**unbounded by default!**), split head/tail locks', 'Always pass explicit capacity!'],
          ['`SynchronousQueue`', 'Zero capacity — direct handoff (`put` waits for `take`)', 'Cached thread pools & direct rendezvous'],
          ['`PriorityBlockingQueue`', '**Unbounded** priority heap', 'Scheduled/prioritized task dispatch'],
          ['`CopyOnWriteArrayList`', 'Copies entire array on every write; lock-free snapshot reads', 'Rarely mutated, heavily read listener/observer lists'],
        ],
      },
      { type: 'heading', id: 'chm-reentry-gotcha', text: 'ConcurrentHashMap computeIfAbsent() recursive trap!' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never call map.computeIfAbsent() recursively on the same key — or do slow I/O inside it!',
        body: 'In Java 8+, **`computeIfAbsent()` holds the bin lock** while running your mapping function! Doing slow HTTP/DB calls inside blocks unrelated keys hashing to the same bucket, and calling `computeIfAbsent()` again on the same map can throw **`IllegalStateException: Recursive update`** (or deadlock!). Note also that `ConcurrentHashMap` iterators are **weakly consistent** (never throw `ConcurrentModificationException`), and `size()` / `mappingCount()` are concurrent estimates — prefer **`mappingCount()`** (Java 8+, returns `long`) over `size()` (capped at `Integer.MAX_VALUE`).',
      },
      {
        type: 'subheading',
        text: 'Most-used `ConcurrentHashMap` & `BlockingQueue` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend usage'],
        rows: [
          ['`putIfAbsent` / `computeIfAbsent` / `merge`', 'Atomic single-key updates', 'In-memory counters, rate buckets, dedup maps'],
          ['`replace(k, old, new)` / `remove(k, v)`', 'Atomic conditional update/delete', 'Safe compare-and-swap on map entries'],
          ['`mappingCount()` (J8+)', 'Approximate `long` entry count', 'Prefer over `int`-capped `size()`'],
          ['`queue.put(e)` / `take()`', 'Blocking insert / remove', 'Bounded worker pipelines'],
          ['`queue.offer(e, t, unit)` / `poll(t, unit)`', 'Timed wait (returns `false`/`null`)', 'Graceful backpressure & shutdown polling'],
          ['`queue.drainTo(list, max)`', 'Bulk-drains up to `max` items', 'Batch-flushing metrics/logs to DB/Kafka'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: ConcurrentHashMap & BlockingQueues',
        items: [
          {
            question: 'Why does ConcurrentHashMap forbid null keys and null values?',
            answer: 'In concurrent code, you cannot safely distinguish "key absent" from "key mapped to null" using containsKey() + get() because another thread can mutate the map between the two calls.',
          },
          {
            question: 'Why is if (!map.containsKey(k)) map.put(k, v) still broken on a ConcurrentHashMap?',
            answer: 'It is a compound check-then-act race! Even though each individual call is thread-safe, two threads can interleave between containsKey and put. Use putIfAbsent(), computeIfAbsent(), or merge().',
          },
          {
            question: 'What is unique about SynchronousQueue?',
            answer: 'It has zero internal capacity: every put() blocks until another thread calls take() for a direct handoff.',
          },
          {
            question: 'When should you NOT use CopyOnWriteArrayList?',
            answer: 'Whenever writes are frequent or the list is large, because every add/remove/set allocates and copies the entire backing array.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`ConcurrentHashMap`: lock-free `get()`, bin-level locking on writes, **no `null` keys/values**, weakly consistent iterators.',
          'Use atomic `merge()` / `computeIfAbsent()` / `putIfAbsent()` — never check-then-act.',
          'Use bounded `ArrayBlockingQueue` (or sized `LinkedBlockingQueue`) for producer-consumer backpressure.',
        ],
      },
    ],
  },

  'ch-106-synchronizers': {
    chapterId: 'ch-106-synchronizers',
    summary:
      'Coordinate multi-thread workflows cleanly without raw wait()/notify(): CountDownLatch (one-shot), CyclicBarrier (reusable phase), Semaphore (permit throttling), Phaser (dynamic parties), and Exchanger (pairwise swap).',
    readTime: '11 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'synchronizer-map', text: 'Choosing the right synchronizer' },
      {
        type: 'table',
        headers: ['Synchronizer', 'Reusable?', 'Coordination pattern'],
        rows: [
          ['`CountDownLatch`', '**No** (one-shot)', 'Wait for `N` events/workers to finish (`await()` until count hits `0`)'],
          ['`CyclicBarrier`', '**Yes** (resets automatically)', '`N` threads wait for **each other** at a common barrier point (+ optional barrier action)'],
          ['`Semaphore`', '**Yes**', 'Bound concurrent access via `acquire()` / `tryAcquire()` / `release()` / `drainPermits()`; supports optional FIFO fairness `new Semaphore(n, true)`'],
          ['`Phaser` (Java 7+)', '**Yes**', 'Like `CyclicBarrier`, but supports **dynamic** registration/deregistration across phases'],
          ['`Exchanger<V>`', '**Yes**', 'Pairwise rendezvous: two threads atomically swap `V` objects'],
        ],
      },
      { type: 'heading', id: 'synchronizers-demo', text: 'CountDownLatch & Semaphore in action' },
      {
        type: 'code',
        title: 'SynchronizersDemo.java',
        language: 'java',
        code: `import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Semaphore;

public class SynchronizersDemo {
    public static void main(String[] args) throws InterruptedException {
        int workers = 3;
        CountDownLatch done = new CountDownLatch(workers);
        Semaphore rateLimit = new Semaphore(2); // max 2 concurrent workers!

        for (int i = 0; i < workers; i++) {
            int id = i;
            new Thread(() -> {
                try {
                    rateLimit.acquire();
                    try {
                        System.out.println("worker " + id + " running");
                    } finally {
                        rateLimit.release(); // ALWAYS release in finally!
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            }).start();
        }

        done.await(); // main thread waits until all 3 workers call countDown()
        System.out.println("all workers finished!");
    }
}`,
      },
      { type: 'heading', id: 'latch-vs-barrier', text: 'CountDownLatch vs CyclicBarrier' },
      {
        type: 'paragraph',
        text: 'With **`CountDownLatch`**, threads calling `countDown()` do **not** block — typically one main thread calls `await()` until workers finish (or workers wait on a starting-gun latch of count `1`). With **`CyclicBarrier`**, all `N` threads call `await()` and wait for **each other**; once the Nth arrives, the barrier action runs and the barrier resets for the next phase!',
      },
      { type: 'heading', id: 'semaphore-gotcha', text: 'Semaphore ownership & release() trap' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Semaphore has no thread ownership — extra release() increases permits forever!',
        body: 'Unlike a lock, **any** thread can call `semaphore.release()` even if it never called `acquire()` — accidentally raising the permit count above its initial max! Always call `release()` in a `finally` block *strictly* paired with a successful `acquire()` (outside `catch (InterruptedException)`!).',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: `Semaphore` bulkheads & `CountDownLatch` in tests',
        body: 'With virtual threads, wrap outbound calls to a fragile API/DB in a **`Semaphore(maxConcurrent)`** (bulkhead pattern) so one slow service cannot exhaust connections! In integration tests, use **`CountDownLatch.await(5, SECONDS)`** to wait deterministically for async Kafka/webhook events instead of flaky `Thread.sleep()`.',
      },
      {
        type: 'qa',
        title: 'Self-check: Synchronizers',
        items: [
          {
            question: 'Can you reset a CountDownLatch back to its initial count after it reaches zero?',
            answer: 'No. CountDownLatch is strictly one-shot; use CyclicBarrier or Phaser when you need reusable phases.',
          },
          {
            question: 'How do you throttle concurrent HTTP calls to at most 10 at a time across virtual threads?',
            answer: 'Acquire a permit from a Semaphore(10) before each call and release it in a finally block.',
          },
          {
            question: 'What happens to waiting threads on a CyclicBarrier if one participant times out or is interrupted?',
            answer: 'The barrier enters a broken state and all other waiting threads immediately throw BrokenBarrierException (avoiding an infinite hang).',
          },
          {
            question: 'When would you choose Phaser over CyclicBarrier?',
            answer: 'When the number of participating threads changes dynamically between phases (register() / arriveAndDeregister()).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`CountDownLatch`: one-shot countdown; `CyclicBarrier`: reusable N-thread meetup.',
          '`Semaphore`: permit throttling (always `release()` strictly after a successful `acquire()` in `finally`).',
          '`Phaser` adds dynamic parties across phases; `Exchanger` swaps objects between two threads.',
        ],
      },
    ],
  },

  'ch-107-liveness-hazards': {
    chapterId: 'ch-107-liveness-hazards',
    summary:
      'Liveness failures stall progress without crashing: deadlocks (circular lock waits), livelocks (busy retries with no progress), and starvation. Learn the 4 Coffman conditions, lock ordering fixes, and how to diagnose hangs with jstack.',
    readTime: '11 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'coffman-conditions', text: 'The 4 Coffman conditions for deadlock' },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Mutual exclusion**: Resources/locks cannot be shared simultaneously.',
          '**Hold and wait**: A thread holds one lock while waiting to acquire another.',
          '**No preemption**: Locks cannot be forcibly taken away from the owning thread.',
          '**Circular wait**: Thread A holds Lock 1 & waits for Lock 2; Thread B holds Lock 2 & waits for Lock 1.',
        ],
      },
      { type: 'heading', id: 'lock-ordering-demo', text: 'Breaking circular wait with consistent lock ordering' },
      {
        type: 'code',
        title: 'LockOrderingDemo.java',
        language: 'java',
        code: `public class LockOrderingDemo {
    static final class Account {
        final int id;
        int balance;
        Account(int id, int balance) { this.id = id; this.balance = balance; }
    }

    // ALWAYS lock accounts in ascending id order -> IMPOSSIBLE to form a circular wait!
    static void transfer(Account from, Account to, int amount) {
        Account first = from.id < to.id ? from : to;
        Account second = from.id < to.id ? to : from;

        synchronized (first) {
            synchronized (second) {
                if (from.balance >= amount) {
                    from.balance -= amount;
                    to.balance += amount;
                }
            }
        }
    }

    public static void main(String[] args) {
        Account a = new Account(1, 100);
        Account b = new Account(2, 50);
        transfer(a, b, 30);
        System.out.println("a=" + a.balance + ", b=" + b.balance); // 70, 80
    }
}`,
      },
      { type: 'heading', id: 'deadlock-livelock-starvation', text: 'Deadlock vs livelock vs starvation' },
      {
        type: 'table',
        headers: ['Hazard', 'CPU usage', 'Cause & fix'],
        rows: [
          ['**Deadlock**', '0% (frozen `BLOCKED`/`WAITING`)', 'Circular lock wait → enforce **global lock ordering** or `tryLock(timeout)`'],
          ['**Livelock**', 'High (busy spinning)', 'Threads politely retry/back off in lockstep → add **randomized exponential backoff**'],
          ['**Starvation**', 'Others busy, victim never runs', 'Unfair lock/priority skew → use fair `ReentrantLock(true)` or bounded queues'],
        ],
      },
      { type: 'heading', id: 'thread-dump-diagnosis', text: 'Diagnosing deadlocks with jstack & jcmd' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Catch deadlocks in seconds with jcmd <pid> Thread.print or jstack <pid>',
        body: 'Both `jstack <pid>` and `jcmd <pid> Thread.print` print every thread’s state and stack trace, and **automatically report `Found one Java-level deadlock:`** showing the exact lock owners and waiters! Programmatically, **`findMonitorDeadlockedThreads()`** (Java 5+) detects **only** `synchronized` monitor deadlocks, while **`findDeadlockedThreads()`** (Java 6+) detects **both** monitors and ownable synchronizers (`ReentrantLock`, etc.).',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend tip: the same lock-ordering rule prevents SQL deadlocks!',
        body: 'Two concurrent transactions running `UPDATE accounts SET ... WHERE id = 1` then `id = 2` vs `2` then `1` deadlock inside PostgreSQL/MySQL just like Java monitors. Always lock/update rows in **ascending primary-key order** (and retry transient deadlock errors `40P01` / `1213`)!',
      },
      {
        type: 'qa',
        title: 'Self-check: Liveness hazards & thread dumps',
        items: [
          {
            question: 'Which Coffman condition does consistent global lock ordering break?',
            answer: 'Circular wait — if every thread acquires locks in strictly increasing order (e.g., by unique account ID or System.identityHashCode with tie-breaker), no cycle can form.',
          },
          {
            question: 'How does livelock differ from deadlock?',
            answer: 'Deadlocked threads are blocked and consume 0% CPU. Livelocked threads remain RUNNABLE and consume CPU continuously retrying operations without making progress.',
          },
          {
            question: 'Which CLI command captures a live JVM thread dump and flags deadlocks automatically?',
            answer: 'jcmd <pid> Thread.print (or jstack <pid>).',
          },
          {
            question: 'How does ReentrantLock.tryLock(timeout) help prevent permanent deadlocks?',
            answer: 'It breaks hold-and-wait: if the second lock cannot be acquired before the deadline, the thread releases the first lock, backs off, and retries.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Break deadlocks via **consistent global lock ordering** or **timed `tryLock()`** with backoff.',
          'Deadlock = frozen (`0%` CPU); livelock = busy retry; starvation = perpetually bypassed.',
          'Inspect live hangs immediately with **`jcmd <pid> Thread.print`** / **`jstack <pid>`**.',
        ],
      },
    ],
  },

  'ch-108-virtual-threads-loom': {
    chapterId: 'ch-108-virtual-threads-loom',
    summary:
      'Virtual Threads (Java 21, JEP 444) unlock million-scale blocking I/O on a handful of OS carrier threads. Master mounting/unmounting, pinning (and the Java 24 JEP 491 fix!), ScopedValue vs ThreadLocal, Structured Concurrency, and Flow API backpressure.',
    readTime: '14 min read',
    javaVersions: 'Java 21–25',
    blocks: [
      { type: 'heading', id: 'carrier-mounting', text: 'Carrier threads, mounting & pinning (Java 21 vs 24+)' },
      {
        type: 'paragraph',
        text: '**Simple analogy (Virtual Threads, Java 21+):** Old threads are like **heavy trucks** (1 MB each, only a few thousand fit). **Virtual threads** are like **tiny bicycles** (a few KB each, run *millions* at once!). When one waits on an API or database, Java parks it and lets another run on the same CPU thread.',
      },
      {
        type: 'diagram',
        variant: 'virtual-threads-mounting',
        title: 'Interactive Virtual Thread Carrier Mounting & Pinning',
        caption: 'Compare normal I/O unmounting, synchronized pinning in Java 21–23, and the Java 24+ JEP 491 fix.',
      },
      { type: 'heading', id: 'virtual-threads-demo', text: 'Launching virtual threads safely (Java 21+)' },
      {
        type: 'code',
        title: 'VirtualThreadsDemo.java',
        language: 'java',
        code: `import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class VirtualThreadsDemo {
    public static void main(String[] args) throws Exception {
        // NEVER pool virtual threads! Create one per task and close with try-with-resources:
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<String> a = exec.submit(() -> {
                Thread.sleep(10); // unmounts cleanly from carrier!
                return "task-A (virtual=" + Thread.currentThread().isVirtual() + ")";
            });
            Future<String> b = exec.submit(() -> {
                Thread.sleep(10);
                return "task-B (virtual=" + Thread.currentThread().isVirtual() + ")";
            });
            System.out.println(a.get() + " | " + b.get());
        }
    }
}`,
      },
      { type: 'heading', id: 'scopedvalue-structured', text: 'ScopedValue, StructuredTaskScope & ThreadLocal leaks' },
      {
        type: 'table',
        headers: ['Modern API', 'JDK status', 'Why it beats legacy alternative'],
        rows: [
          ['`Executors.newVirtualThreadPerTaskExecutor()`', 'Final **Java 21** (JEP 444)', 'Never pool virtual threads — throttle external resources with `Semaphore` instead!'],
          ['`synchronized` unpinning', 'Final **Java 24** (JEP 491)', 'Virtual threads no longer pin carriers during `synchronized` I/O'],
          ['**`ScopedValue<T>`**', 'Final **Java 25** (JEP 506)', 'Immutable, bounded-lifetime replacement for leaky/mutable `ThreadLocal` across millions of virtual threads!'],
          ['**`StructuredTaskScope`**', 'Fifth Preview (**Java 25**, JEP 505)', 'Redesigned `StructuredTaskScope.open()` API — treats forked subtasks as a single lexical unit (cancel siblings on first failure, zero leaked threads)'],
          ['**`java.util.concurrent.Flow`**', 'Final **Java 9**', 'JDK Reactive Streams interfaces (`Publisher`, `Subscriber`, `Subscription`, `Processor`) — subscribers pull demand explicitly via `subscription.request(n)`'],
        ],
      },
      {
        type: 'code',
        title: 'ScopedValueDemo.java',
        language: 'java',
        code: `public class ScopedValueDemo {
    // Java 25 (JEP 506, Final): immutable, bounded-lifetime replacement for ThreadLocal!
    private static final ScopedValue<String> TRACE_ID = ScopedValue.newInstance();

    static String serviceCall() {
        return "trace=" + TRACE_ID.get();
    }

    public static void main(String[] args) throws Exception {
        String out = ScopedValue.where(TRACE_ID, "req-42").call(ScopedValueDemo::serviceCall);
        System.out.println(out + " | boundAfterExit=" + TRACE_ID.isBound()); // trace=req-42 | boundAfterExit=false
    }
}`,
      },
      { type: 'heading', id: 'virtual-rules', text: '3 golden rules for virtual threads' },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Do NOT pool virtual threads — and use Semaphore to cap downstream load!',
        body: '1. **One virtual thread per task** (never wrap them in a fixed pool!). 2. **Throttle DB/API concurrency** with a `Semaphore` instead of pool size. 3. **Avoid heavy `ThreadLocal` caches** — millions of virtual threads mean millions of copies; use **`ScopedValue`** (final Java 25, JEP 506) for immutable request context (trace IDs, auth principal)!',
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Backend usage: enabling virtual threads in Spring Boot 3.2+',
        body: 'Set **`spring.threads.virtual.enabled=true`** in `application.properties` (on Java 21+; Java 24+ removes `synchronized` pinning!) to run Tomcat HTTP requests and `@Async` tasks on virtual threads automatically — remember to keep DB pool sizes (HikariCP) bounded and watch any remaining `ThreadLocal` usage!',
      },
      {
        type: 'qa',
        title: 'Self-check: Virtual Threads, ScopedValue & Flow',
        items: [
          {
            question: 'Why should you NEVER put virtual threads into a fixed thread pool?',
            answer: 'Virtual threads are cheap and designed to be created one-per-task and discarded. Pooling them wastes the main benefit (cheap concurrency) and invites ThreadLocal leakage.',
          },
          {
            question: 'What changed with virtual-thread pinning in Java 24 (JEP 491)?',
            answer: 'Previously (Java 21–23), blocking I/O inside a synchronized block pinned the virtual thread to its carrier OS thread. Java 24 rewrote object monitors so synchronized no longer pins virtual threads.',
          },
          {
            question: 'Why is ScopedValue (final Java 25) preferred over ThreadLocal for virtual threads?',
            answer: 'ScopedValue is immutable, automatically cleaned up when its lexical scope exits (zero leaks!), and cheaply shared with child threads inside StructuredTaskScope.',
          },
          {
            question: 'Should you use virtual threads for pure CPU-bound matrix multiplication?',
            answer: 'No. Virtual threads only increase throughput when tasks spend significant time blocked waiting on I/O. For pure CPU work, use platform threads sized to CPU cores.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Virtual threads (**Java 21+**) scale blocking I/O via carrier mounting/unmounting; **Java 24 (JEP 491)** fixes `synchronized` pinning.',
          '**Never pool** virtual threads — throttle downstream systems with **`Semaphore`**.',
          'Prefer **`ScopedValue`** (**Java 25, JEP 506**) over `ThreadLocal`; use **`StructuredTaskScope`** (preview) and **`Flow`** for backpressure.',
        ],
      },
    ],
  },
};
