import type { ChapterLesson } from '../../types/notes';

export const LESSONS_98_100: Record<string, ChapterLesson> = {
  'ch-98-reentrant-locks': {
    chapterId: 'ch-98-reentrant-locks',
    summary:
      'ReentrantLock extends synchronized with timed tryLock(), interruptible lockInterruptibly(), optional fairness, and multiple independent Condition queues. Always unlock inside a finally block.',
    readTime: '12 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'lock-vs-sync', text: 'ReentrantLock vs synchronized' },
      {
        type: 'table',
        headers: ['Feature', '`synchronized`', '`ReentrantLock`'],
        rows: [
          ['Unlocking', 'Automatic (block exit / exception)', 'Manual — **MUST** call `lock.unlock()` in `finally`!'],
          ['Timed / non-blocking acquire', 'No (blocks forever)', '`tryLock()` / `tryLock(timeout, unit)`'],
          ['Interruptible wait', 'No', '`lockInterruptibly()`'],
          ['Fairness (FIFO order)', 'Unfair only', 'Optional `new ReentrantLock(true)` (lower throughput)'],
          ['Condition queues', 'Single wait-set (`wait`/`notifyAll`)', '**Multiple** `lock.newCondition()` queues (e.g., `notFull`, `notEmpty`)!'],
        ],
      },
      { type: 'heading', id: 'condition-queues-demo', text: 'Bounded queue with separate notFull / notEmpty Conditions' },
      {
        type: 'code',
        title: 'ReentrantLockConditionDemo.java',
        language: 'java',
        code: `import java.util.ArrayDeque;
import java.util.Queue;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

public class ReentrantLockConditionDemo<T> {
    private final Queue<T> queue = new ArrayDeque<>();
    private final int capacity;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public ReentrantLockConditionDemo(int capacity) { this.capacity = capacity; }

    public void put(T item) throws InterruptedException {
        lock.lock();
        try {
            while (queue.size() == capacity) notFull.await();
            queue.add(item);
            notEmpty.signal(); // wakes ONLY a waiting consumer (not producers)!
        } finally {
            lock.unlock();
        }
    }

    public T take() throws InterruptedException {
        lock.lock();
        try {
            while (queue.isEmpty()) notEmpty.await();
            T item = queue.remove();
            notFull.signal(); // wakes ONLY a waiting producer!
            return item;
        } finally {
            lock.unlock();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        ReentrantLockConditionDemo<String> buf = new ReentrantLockConditionDemo<>(2);
        buf.put("job-1");
        System.out.println("took=" + buf.take());
    }
}`,
      },
      { type: 'heading', id: 'fair-vs-unfair', text: 'Fair vs unfair locks & throughput trade-off' },
      {
        type: 'paragraph',
        text: 'Default **`new ReentrantLock()`** is **unfair**: a newly arriving thread may barge ahead of queued threads while the CPU cache is hot, giving dramatically higher throughput. Passing **`true`** enforces FIFO fairness (preventing starvation) at the cost of extra context switches and queue management overhead.',
      },
      { type: 'heading', id: 'try-finally-rule', text: 'Always call lock() BEFORE try { ... } finally { unlock(); }' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Do NOT put lock.lock() inside the try block!',
        body: 'If `tryLock()` returns `false` or `lockInterruptibly()` throws `InterruptedException`, entering `finally { lock.unlock(); }` throws **`IllegalMonitorStateException`**! Always acquire **before** `try`, or guard with `if (lock.tryLock(...)) { try { ... } finally { lock.unlock(); } }`.',
      },
      {
        type: 'subheading',
        text: 'Most-used `ReentrantLock` & `Condition` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Usage'],
        rows: [
          ['`lock()` / `unlock()`', 'Acquires / releases (always in `finally`!)', 'Critical sections'],
          ['`tryLock()` / `tryLock(timeout, unit)`', 'Non-blocking / timed acquire', 'Deadlock avoidance & fast-fail contention'],
          ['`lockInterruptibly()`', 'Waits while remaining cancellable', 'Long waits needing shutdown responsiveness'],
          ['`newCondition()` → `await()` / `signal()` / `signalAll()`', 'Dedicated wait queues', 'Bounded buffers & custom coordinators'],
          ['`isHeldByCurrentThread()`', 'Assert ownership in invariants', 'Debugging / defensive checks'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: ReentrantLock & Condition queues',
        items: [
          {
            question: 'Why do multiple Condition objects beat Object.wait()/notifyAll() for a bounded buffer?',
            answer: 'Separate notFull and notEmpty queues let producers signal ONLY waiting consumers and consumers signal ONLY waiting producers — avoiding wasted wakeups.',
          },
          {
            question: 'What happens if you forget to call lock.unlock() inside a finally block?',
            answer: 'If an exception is thrown inside the critical section, the lock stays held forever, deadlocking every other thread that tries to acquire it.',
          },
          {
            question: 'Why is an unfair ReentrantLock usually faster than a fair one?',
            answer: 'Barging avoids waking a parked thread and waiting for an OS context switch when the lock becomes free while an active thread is already running on a core.',
          },
          {
            question: 'Which method lets a thread give up waiting for a lock if interrupted?',
            answer: 'lock.lockInterruptibly() (or timed lock.tryLock(timeout, unit), which is also interruptible).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `ReentrantLock` when you need `tryLock()`, `lockInterruptibly()`, fairness, or multiple `Condition` queues.',
          'Always acquire **before** `try` and release in `finally`.',
          'Use `await()`/`signal()` (NOT `wait()`/`notify()`) on `Condition` objects, always inside a `while` loop.',
        ],
      },
    ],
  },

  'ch-99-readwrite-stamped-locks': {
    chapterId: 'ch-99-readwrite-stamped-locks',
    summary:
      'For read-heavy caches, ReadWriteLock allows concurrent readers while StampedLock (Java 8+) adds lock-free optimistic reads. Master lock downgrading rules, StampedLock validation, and critical non-reentrant caveats.',
    readTime: '12 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'read-write-contention', text: 'ReadWriteLock vs StampedLock' },
      {
        type: 'paragraph',
        text: '`ReentrantReadWriteLock` splits access into a **shared read lock** (many readers concurrently) and an **exclusive write lock** (one writer, zero readers). Under extreme read concurrency, maintaining the reader count itself causes cache-line bouncing — **`StampedLock`** (Java 8+) solves this with **optimistic reads** that touch **zero locks** unless a writer intervenes!',
      },
      { type: 'heading', id: 'stampedlock-demo', text: 'StampedLock optimistic read pattern' },
      {
        type: 'code',
        title: 'StampedLockOptimisticDemo.java',
        language: 'java',
        code: `import java.util.concurrent.locks.StampedLock;

public class StampedLockOptimisticDemo {
    private double x = 3.0, y = 4.0;
    private final StampedLock sl = new StampedLock();

    public void move(double dx, double dy) {
        long stamp = sl.writeLock();
        try {
            x += dx;
            y += dy;
        } finally {
            sl.unlockWrite(stamp);
        }
    }

    public double distance() {
        // 1. Optimistic read: NO lock acquired!
        long stamp = sl.tryOptimisticRead();
        double cx = x, cy = y; // read into locals!

        // 2. Check if a writer ran concurrently; if so, fall back to a real readLock!
        if (!sl.validate(stamp)) {
            stamp = sl.readLock();
            try {
                cx = x;
                cy = y;
            } finally {
                sl.unlockRead(stamp);
            }
        }
        return Math.hypot(cx, cy);
    }

    public static void main(String[] args) {
        StampedLockOptimisticDemo pt = new StampedLockOptimisticDemo();
        pt.move(0, 0);
        System.out.println("distance=" + pt.distance()); // 5.0
    }
}`,
      },
      { type: 'heading', id: 'downgrading-vs-upgrading', text: 'Lock downgrading vs upgrading rules' },
      {
        type: 'table',
        headers: ['Transition', '`ReentrantReadWriteLock`', '`StampedLock`'],
        rows: [
          ['**Downgrade** (write → read)', '**Allowed**: acquire `readLock()` while holding `writeLock()`, then release `writeLock()`', '`tryConvertToReadLock(stamp)`'],
          ['**Upgrade** (read → write)', '**DEADLOCKS!** Never attempt while holding `readLock()`', '`tryConvertToWriteLock(stamp)` (returns `0L` if contended)'],
          ['**Reentrancy**', '**Reentrant**', '**NOT reentrant!** Self-deadlocks if acquired twice!'],
          ['**Condition support**', 'Write lock supports `newCondition()`', '**None** (no `Condition` support)'],
        ],
      },
      { type: 'heading', id: 'stampedlock-caveats', text: 'Critical StampedLock caveats' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'StampedLock is NOT reentrant — and calling interrupt() can spike CPU in old JDKs!',
        body: 'Because `StampedLock` is **not reentrant**, calling another method that acquires `writeLock()` on the same thread **self-deadlocks instantly**. Always check `sl.validate(stamp)` after copying fields into **local variables**, and keep optimistic reads strictly free of side effects (they may observe torn values before `validate()` catches it!).',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: read-heavy in-memory routing / feature-flag tables',
        body: 'If data refreshes rarely (e.g. every 60s) and serves 100k reads/sec, prefer an **immutable `volatile` snapshot swap** first (simplest!). Reach for `ReadWriteLock` or `StampedLock` only when mutating multi-field state in place without allocating a new snapshot.',
      },
      {
        type: 'qa',
        title: 'Self-check: ReadWriteLock & StampedLock',
        items: [
          {
            question: 'What happens if a thread holding a ReentrantReadWriteLock readLock calls writeLock().lock()?',
            answer: 'It deadlocks permanently because ReentrantReadWriteLock does not support lock upgrading.',
          },
          {
            question: 'How does StampedLock.tryOptimisticRead() avoid contention?',
            answer: 'It returns a version stamp without modifying any lock state. You read fields into locals and call validate(stamp); only if a writer interfered do you fall back to a full readLock().',
          },
          {
            question: 'Why must you copy shared fields into local variables before calling validate(stamp)?',
            answer: 'If you validate first and read fields afterward, a writer can sneak in between validate() and the field reads, causing inconsistent (torn) reads.',
          },
          {
            question: 'Is StampedLock reentrant?',
            answer: 'No. Acquiring the write lock twice on the same thread without unlocking will self-deadlock.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`ReentrantReadWriteLock`: allows write→read **downgrading**, **forbids** read→write upgrading.',
          '`StampedLock`: lock-free optimistic reads (`tryOptimisticRead` → copy to locals → `validate(stamp)` → fallback).',
          '`StampedLock` is **NOT reentrant** and has **no `Condition`** support.',
        ],
      },
    ],
  },

  'ch-100-atomics-cas': {
    chapterId: 'ch-100-atomics-cas',
    summary:
      'Atomic classes use hardware Compare-And-Swap (CAS) instructions for lock-free thread safety. Master CAS loops, AtomicInteger/Reference, the ABA problem (AtomicStampedReference), LongAdder/Striped64 under high contention, and cache-line false sharing.',
    readTime: '13 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'cas-loops', text: 'Compare-And-Swap (CAS) & lock-free loops' },
      {
        type: 'paragraph',
        text: '**Simple idea:** **CAS (Compare-And-Swap)** updates a number in one indivisible step: "if it’s still `5`, change it to `6`." **`AtomicInteger`** and **`LongAdder`** use this so multiple threads count safely **without blocking on locks**!',
      },
      { type: 'heading', id: 'atomics-demo', text: 'AtomicInteger, AtomicStampedReference & LongAdder' },
      {
        type: 'code',
        title: 'AtomicsAndAdderDemo.java',
        language: 'java',
        code: `import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicStampedReference;
import java.util.concurrent.atomic.LongAdder;

public class AtomicsAndAdderDemo {
    public static void main(String[] args) {
        // 1. AtomicInteger lock-free update
        AtomicInteger count = new AtomicInteger(0);
        int updated = count.updateAndGet(x -> x + 5);
        System.out.println("count=" + updated);

        // 2. AtomicStampedReference defeats the ABA problem using a monotonic version stamp!
        var stamped = new AtomicStampedReference<>("A", 1);
        int stamp = stamped.getStamp();
        boolean swapped = stamped.compareAndSet("A", "B", stamp, stamp + 1);
        System.out.println("swapped=" + swapped + " val=" + stamped.getReference() + " stamp=" + stamped.getStamp());

        // 3. LongAdder (Java 8+): striped cells eliminate single-cache-line contention!
        LongAdder hits = new LongAdder();
        hits.increment();
        hits.add(9);
        System.out.println("hits=" + hits.sum()); // 10
    }
}`,
      },
      { type: 'heading', id: 'aba-and-longadder', text: 'ABA problem vs LongAdder (Striped64)' },
      {
        type: 'table',
        headers: ['Class', 'How it works', 'Best use case'],
        rows: [
          ['`AtomicLong` / `AtomicInteger`', 'Single value with CAS spin', 'Low-to-medium contention, exact `incrementAndGet()`'],
          ['`LongAdder` / `LongAccumulator` (Java 8+)', 'Extend `Striped64` — spread updates across a `Cell[]` array (`LongAccumulator` supports arbitrary associative ops like `Long::max`)', 'High-contention metrics/counters (far faster than `AtomicLong`!)'],
          ['`AtomicStampedReference<V>`', 'Pairs reference with an **`int` version stamp**', 'Defeats **ABA problem** (A → B → A looks unchanged to raw CAS!)'],
          ['`AtomicMarkableReference<V>`', 'Pairs reference with a `boolean` mark bit', 'Lock-free linked lists (logical deletion marker)'],
        ],
      },
      { type: 'heading', id: 'false-sharing', text: 'CPU cache lines, false sharing & @Contended' },
      {
        type: 'callout',
        variant: 'note',
        title: 'False sharing silently destroys multi-core scaling!',
        body: 'CPUs fetch memory in **64-byte cache lines**. If two unrelated hot `volatile` variables sit adjacent in the same 64-byte line, Core 1 writing variable X **invalidates Core 2’s cached copy of variable Y** (cache-line ping-ponging!). `Striped64` (`LongAdder`) prevents this using **`@jdk.internal.vm.annotation.Contended`** padding (for user code on Java 9+, requires both `-XX:-RestrictContended` and `--add-exports java.base/jdk.internal.vm.annotation=ALL-UNNAMED`, or manual padding fields in low-latency libraries).',
      },
      {
        type: 'subheading',
        text: 'Most-used `Atomic*` & `LongAdder` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend usage'],
        rows: [
          ['`get()` / `set(v)`', 'Volatile read / write', 'Shared status & sequence values'],
          ['`incrementAndGet()` / `getAndIncrement()` / `addAndGet(n)`', 'Atomic counter update', 'Unique in-memory IDs & request counters'],
          ['`compareAndSet(expect, update)`', 'Single atomic CAS attempt', 'One-time init flags & lock-free transitions'],
          ['`updateAndGet(fn)` / `accumulateAndGet(x, fn)`', 'CAS retry loop (pure `fn`!)', 'Atomic max/min/state update (Java 8+)'],
          ['`LongAdder.increment()` / `add(n)` / `sum()` / `sumThenReset()`', 'Striped contention-free counter', 'High-throughput metrics & RPS flush'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Atomics, CAS, LongAdder & false sharing',
        items: [
          {
            question: 'What is the ABA problem in lock-free CAS programming?',
            answer: 'Thread 1 reads A, gets preempted while Thread 2 changes A -> B -> A, and Thread 1’s CAS succeeds thinking nothing changed. AtomicStampedReference solves this by pairing the value with a monotonic version stamp.',
          },
          {
            question: 'Why is LongAdder dramatically faster than AtomicLong under heavy write contention?',
            answer: 'AtomicLong hammers a single shared memory address (causing CAS retries and cache-line bouncing). LongAdder stripes increments across per-thread Cell entries and sums them only when sum() is called.',
          },
          {
            question: 'What is the trade-off of LongAdder.sum() vs AtomicLong.get()?',
            answer: 'LongAdder.sum() is NOT an atomic snapshot across concurrent writes (it sums cells sequentially), whereas AtomicLong.get() reads a single exact atomic value.',
          },
          {
            question: 'What is false sharing on modern CPUs?',
            answer: 'Two threads updating completely independent variables that happen to share the same 64-byte CPU cache line continuously invalidate each other’s L1/L2 cache line, tanking throughput.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'CAS powers lock-free `Atomic*` classes; use `AtomicStampedReference` to defeat the **ABA** problem.',
          'Prefer **`LongAdder`** over `AtomicLong` for high-contention write-heavy counters/metrics.',
          'Keep independent hot fields on separate 64-byte cache lines to avoid **false sharing**.',
        ],
      },
    ],
  },
};
