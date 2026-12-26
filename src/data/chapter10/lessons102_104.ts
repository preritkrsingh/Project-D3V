import type { ChapterLesson } from '../../types/notes';

export const LESSONS_102_104: Record<string, ChapterLesson> = {
  'ch-102-executors-pools': {
    chapterId: 'ch-102-executors-pools',
    summary:
      'Never spawn raw threads per request in production. Master ThreadPoolExecutor core/max sizing, bounded vs unbounded queues, rejection policies, ScheduledExecutorService, and the two-step graceful shutdown sequence.',
    readTime: '13 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'pool-routing', text: 'ThreadPoolExecutor sizing & queue routing rules' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Don’t spawn a brand-new `Thread` for every task — reuse a **thread pool** (`ExecutorService`), **always use a bounded queue** (so memory can’t blow up), and shut it down cleanly when your app stops.',
      },
      {
        type: 'diagram',
        variant: 'threadpool-execution-flow',
        title: 'Interactive ThreadPoolExecutor Task Routing Flow',
        caption: 'Trace corePoolSize → workQueue → maximumPoolSize → RejectedExecutionHandler.',
      },
      { type: 'heading', id: 'custom-pool-demo', text: 'Bounded ThreadPoolExecutor & graceful shutdown' },
      {
        type: 'code',
        title: 'ExecutorPoolDemo.java',
        language: 'java',
        code: `import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

public class ExecutorPoolDemo {
    public static void main(String[] args) throws Exception {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
            2,                               // corePoolSize
            4,                               // maximumPoolSize
            30, TimeUnit.SECONDS,            // keepAliveTime for non-core threads
            new ArrayBlockingQueue<>(10),    // BOUNDED queue!
            new ThreadPoolExecutor.CallerRunsPolicy() // natural backpressure!
        );

        try {
            Future<Integer> future = pool.submit(() -> 21 * 2);
            System.out.println("result=" + future.get());
        } finally {
            // Two-step graceful shutdown sequence:
            pool.shutdown(); // reject new tasks, finish running + queued
            if (!pool.awaitTermination(5, TimeUnit.SECONDS)) {
                pool.shutdownNow(); // interrupt active tasks as last resort
            }
        }
    }
}`,
      },
      { type: 'heading', id: 'executors-factories', text: 'Why Executors factory methods can bite in production' },
      {
        type: 'table',
        headers: ['Factory method', 'Underlying risk', 'Safer alternative'],
        rows: [
          ['`Executors.newFixedThreadPool(n)`', 'Uses **unbounded** `LinkedBlockingQueue` → OOM under traffic spikes!', 'Explicit `ThreadPoolExecutor` with `ArrayBlockingQueue`'],
          ['`Executors.newCachedThreadPool()`', '`maxPoolSize = Integer.MAX_VALUE` → thread explosion OOM!', 'Bounded pool or **Java 21+ Virtual Threads** for I/O'],
          ['`Executors.newSingleThreadExecutor()`', 'Unbounded queue', 'Bounded 1-thread `ThreadPoolExecutor`'],
          ['`ScheduledExecutorService`', '`scheduleAtFixedRate` vs `scheduleWithFixedDelay`', 'Uncaught exception **silently stops** future runs — wrap body in `try/catch`!'],
        ],
      },
      { type: 'heading', id: 'try-with-resources-exec', text: 'Java 19+ AutoCloseable ExecutorService' },
      {
        type: 'callout',
        variant: 'modern',
        title: 'ExecutorService extends AutoCloseable in Java 19+!',
        body: 'In **Java 19+**, you can write `try (var exec = Executors.newVirtualThreadPerTaskExecutor()) { ... }` — exiting the block calls `shutdown()` and waits until all submitted tasks complete. Always pass a custom **`ThreadFactory`** to give workers meaningful names and attach an **`UncaughtExceptionHandler`** (note: uncaught exceptions in `execute()` hit `UncaughtExceptionHandler`, while `submit()` captures them inside the `Future` until `get()` is called!). For **CPU-bound** pools, size around `availableProcessors()`; for **blocking I/O**, prefer virtual threads!',
      },
      {
        type: 'subheading',
        text: 'Most-used `ExecutorService` & `Future` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend usage'],
        rows: [
          ['`execute(Runnable)` / `submit(Callable|Runnable)`', 'Fire-and-forget vs returns `Future<V>`', 'Async jobs & parallel calls'],
          ['`invokeAll(tasks[, timeout, unit])`', 'Runs all and waits for completion', 'Parallel batch fan-out'],
          ['`invokeAny(tasks[, timeout, unit])`', 'Returns first successful result & cancels rest', 'Hedged replica queries'],
          ['`shutdown()` / `awaitTermination` / `shutdownNow()`', 'Two-step graceful stop', 'Spring bean `@PreDestroy` cleanup'],
          ['`future.get([timeout, unit])` / `cancel(true)`', 'Blocks for result / cancels task', 'Always pass a timeout in prod!'],
          ['`future.state()` / `resultNow()` (Java 19+)', 'Non-blocking status & value', 'Clean inspection after `allOf` / `join`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: ExecutorService & ThreadPoolExecutor',
        items: [
          {
            question: 'In ThreadPoolExecutor, when are threads beyond corePoolSize created?',
            answer: 'ONLY after the workQueue is completely full! If you pass an unbounded LinkedBlockingQueue, maximumPoolSize is never reached.',
          },
          {
            question: 'What is the difference between shutdown() and shutdownNow()?',
            answer: 'shutdown() stops accepting new tasks but lets running and queued tasks finish. shutdownNow() attempts to interrupt active workers immediately and returns the list of unstarted queued tasks.',
          },
          {
            question: 'How does scheduleAtFixedRate differ from scheduleWithFixedDelay?',
            answer: 'scheduleAtFixedRate measures delay from the start of the previous execution (can run back-to-back if slow). scheduleWithFixedDelay waits the full delay after the previous execution FINISHES.',
          },
          {
            question: 'What happens if a task inside ScheduledExecutorService.scheduleAtFixedRate throws an uncaught exception?',
            answer: 'All subsequent scheduled executions of that task are silently suppressed (cancelled)! Always catch and log exceptions inside periodic tasks.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always use a **bounded queue** and explicit **rejection policy** (`CallerRunsPolicy` for backpressure).',
          'Graceful shutdown: `shutdown()` → `awaitTermination()` → fallback `shutdownNow()`.',
          'In Java 19+, `ExecutorService` implements `AutoCloseable` for `try-with-resources`.',
        ],
      },
    ],
  },

  'ch-103-forkjoin': {
    chapterId: 'ch-103-forkjoin',
    summary:
      'ForkJoinPool powers parallel streams and CompletableFuture.supplyAsync() using divide-and-conquer tasks and per-worker deque work stealing. Master RecursiveTask, RecursiveAction, granularity thresholds, and commonPool() hazards.',
    readTime: '11 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'work-stealing', text: 'How ForkJoinPool deque work stealing works' },
      {
        type: 'paragraph',
        text: 'Unlike a normal `ThreadPoolExecutor` where all threads contend on **one shared queue**, every `ForkJoinPool` worker owns its own **double-ended queue (deque)**: it pushes/pops its own subtasks from the **head (LIFO)** for hot CPU cache locality, while idle workers **steal** larger older subtasks from the **tail (FIFO)** of busy workers — slashing queue contention dramatically!',
      },
      { type: 'heading', id: 'recursivetask-demo', text: 'RecursiveTask divide-and-conquer sum' },
      {
        type: 'code',
        title: 'ForkJoinSumDemo.java',
        language: 'java',
        code: `import java.util.concurrent.ForkJoinPool;
import java.util.concurrent.RecursiveTask;

public class ForkJoinSumDemo {
    static class SumTask extends RecursiveTask<Long> {
        private static final int THRESHOLD = 1_000;
        private final long[] arr;
        private final int lo, hi;

        SumTask(long[] arr, int lo, int hi) { this.arr = arr; this.lo = lo; this.hi = hi; }

        @Override
        protected Long compute() {
            if (hi - lo <= THRESHOLD) {
                long sum = 0;
                for (int i = lo; i < hi; i++) sum += arr[i];
                return sum;
            }
            int mid = (lo + hi) >>> 1;
            SumTask left = new SumTask(arr, lo, mid);
            SumTask right = new SumTask(arr, mid, hi);
            left.fork();               // push left half for another worker to steal
            long rightRes = right.compute(); // compute right half directly (saves a fork!)
            return left.join() + rightRes;   // join AFTER compute()!
        }
    }

    public static void main(String[] args) {
        long[] data = new long[10_000];
        for (int i = 0; i < data.length; i++) data[i] = i + 1;
        long total = ForkJoinPool.commonPool().invoke(new SumTask(data, 0, data.length));
        System.out.println("total=" + total); // 50005000
    }
}`,
      },
      { type: 'heading', id: 'fork-join-order', text: 'RecursiveTask vs RecursiveAction & optimal fork/join order' },
      {
        type: 'table',
        headers: ['Concept', 'Rule / Guidance'],
        rows: [
          ['`RecursiveTask<V>`', 'Returns a result (e.g., sum, search, merge sort)'],
          ['`RecursiveAction`', 'Returns `void` (in-place array transforms, side-effect free partitioning)'],
          ['Optimal ordering', '`left.fork(); rightRes = right.compute(); return rightRes + left.join();` (NOT `left.fork(); right.fork(); left.join(); right.join();`)'],
          ['Granularity threshold', 'Tune `THRESHOLD` so leaf work outweighs fork overhead (avoid splitting down to 1 element!)'],
        ],
      },
      { type: 'heading', id: 'common-pool-pitfall', text: 'Common pool pitfalls' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never block ForkJoinPool.commonPool() with I/O!',
        body: 'The shared `ForkJoinPool.commonPool()` defaults to **`Runtime.getRuntime().availableProcessors() - 1`** threads (minimum 1). Running JDBC, HTTP, or `Thread.sleep()` inside `RecursiveTask` or `parallelStream()` starves the entire JVM. If you *must* block inside `commonPool()`, wrap the call with the public **`ForkJoinPool.ManagedBlocker`** API (lets the pool spawn compensation threads) — though a dedicated `ExecutorService` or **virtual threads** is usually cleaner. To wait for async common-pool tasks without shutting it down, call **`ForkJoinPool.commonPool().awaitQuiescence(timeout, unit)`**.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: isolate heavy CPU jobs',
        body: 'Reserve `ForkJoinPool` for offline/batch CPU-heavy workloads (image resizing, large numeric rollups). Avoid saturating `commonPool()` from web controllers — keep request threads fast and isolated.',
      },
      {
        type: 'qa',
        title: 'Self-check: ForkJoinPool & work stealing',
        items: [
          {
            question: 'Why does a ForkJoin worker pop its own tasks from the head (LIFO) while thieves steal from the tail (FIFO)?',
            answer: 'LIFO gives the worker the smallest, hottest task in its CPU cache. FIFO lets thieves steal the largest oldest subtask, minimizing future steal attempts and contention.',
          },
          {
            question: 'Why is left.fork(); r = right.compute(); r + left.join() faster than forking both halves?',
            answer: 'It reuses the current worker thread for the right half instead of paying task-queueing and scheduling overhead for both halves.',
          },
          {
            question: 'How does RecursiveTask differ from RecursiveAction?',
            answer: 'RecursiveTask<V> returns a computed value from compute(); RecursiveAction returns void.',
          },
          {
            question: 'What happens if you set the ForkJoin split threshold too small (e.g., 1 element)?',
            answer: 'Task creation, queuing, and stealing overhead completely dominate the actual computation, making parallel execution much slower than sequential.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Per-worker deques: owner pops **LIFO**, thieves steal **FIFO**.',
          'Always do **`left.fork(); right.compute(); left.join();`** with a sensible base `THRESHOLD`.',
          'Keep `ForkJoinPool.commonPool()` strictly **CPU-bound** — never block it with I/O.',
        ],
      },
    ],
  },

  'ch-104-completable-future': {
    chapterId: 'ch-104-completable-future',
    summary:
      'CompletableFuture replaces blocking Future.get() with composable, non-blocking async pipelines. Master supplyAsync executors, thenApply vs thenCompose, thenCombine/allOf/anyOf, error recovery, and Java 9+ timeouts.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'async-executors', text: 'supplyAsync() & choosing the right executor' },
      {
        type: 'paragraph',
        text: '**Simple rule:** **`CompletableFuture`** lets you run tasks in the background and **chain what happens next** (no waiting with blocking `.get()`!). Always pass your own `Executor` for HTTP/DB calls — the default pool is tiny and shared across the whole JVM!',
      },
      { type: 'heading', id: 'composition-demo', text: 'thenApply vs thenCompose, thenCombine, allOf & orTimeout' },
      {
        type: 'code',
        title: 'CompletableFutureDemo.java',
        language: 'java',
        code: `import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

public class CompletableFutureDemo {
    public static void main(String[] args) {
        CompletableFuture<String> userF = CompletableFuture.supplyAsync(() -> "alice");

        // thenApply (map: T -> U) vs thenCompose (flatMap: T -> CompletableFuture<U>)
        CompletableFuture<Integer> scoreF = userF
            .thenApply(String::toUpperCase)
            .thenCompose(name -> CompletableFuture.supplyAsync(() -> name.length() * 10));

        CompletableFuture<String> roleF = CompletableFuture.supplyAsync(() -> "admin");

        // allOf waits for all independent futures (returns CompletableFuture<Void>)
        CompletableFuture.allOf(scoreF, roleF).join();
        System.out.println("allOf done: " + scoreF.join() + ", " + roleF.join());

        // thenCombine: merge results of two independent futures
        String combined = scoreF
            .thenCombine(roleF, (score, role) -> role + ":" + score)
            .orTimeout(2, TimeUnit.SECONDS)         // Java 9+! Fails with TimeoutException
            .exceptionally(ex -> "fallback")        // recover from any failure
            .join();

        System.out.println("combined=" + combined); // admin:50
    }
}`,
      },
      { type: 'heading', id: 'error-recovery', text: 'exceptionally() vs handle() vs whenComplete()' },
      {
        type: 'table',
        headers: ['Method', 'Receives', 'Can transform / recover value?'],
        rows: [
          ['`exceptionally(ex -> fallback)`', 'Only exception (skipped on success)', '**Yes** (returns fallback `T`)'],
          ['`handle((val, ex) -> ...)`', 'Both `val` and `ex` (one is `null`)', '**Yes** (returns new type `U`)'],
          ['`whenComplete((val, ex) -> ...)`', 'Both `val` and `ex`', '**NO** — side-effect peek only (passes original result/exception downstream!)'],
          ['`completeOnTimeout(val, t, unit)` (9+)', 'Timer fallback', '**Yes** — resolves to default value on timeout instead of throwing'],
        ],
      },
      { type: 'heading', id: 'async-gotcha', text: 'allOf() returns Void & exceptions stay wrapped' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Always attach a timeout & remember join() wraps exceptions in CompletionException!',
        body: 'In Java 8–25, **`allOf(f1, f2)` returns `CompletableFuture<Void>`** — collect results individually via `f1.join()`, `f2.join()` *after* `allOf.join()`. Calling `cf.get()` throws checked `ExecutionException`; calling `cf.join()` throws unchecked `CompletionException`. Also note in **Java 21+**, simple fan-out/fan-in I/O is often much cleaner with **Virtual Threads / Structured Concurrency**!',
      },
      {
        type: 'subheading',
        text: 'Most-used `CompletableFuture` methods cheat sheet',
      },
      {
        type: 'table',
        headers: ['Method', 'Role', 'Note'],
        rows: [
          ['`supplyAsync(fn, exec)` / `runAsync(r, exec)`', 'Starts async task', 'Always pass custom `Executor` for I/O!'],
          ['`completedFuture(val)` / `failedFuture(ex)` (J9+)', 'Already-completed future', 'Unit tests & cached fast paths'],
          ['`thenApply` / `thenAccept` / `thenRun`', 'Map / consume / run after', 'Use `*Async(..., exec)` if switching thread'],
          ['`thenCompose` / `thenCombine`', 'Chain dependent / merge 2 independent', '`flatMap` vs parallel pair merge'],
          ['`allOf(f1, f2)` / `anyOf(f1, f2)`', 'Wait all / race first', '`allOf` returns `Void` — read each `f.join()`'],
          ['`exceptionally` / `handle` / `whenComplete`', 'Recover / transform / observe', '`whenComplete` never alters result'],
          ['`orTimeout(t, unit)` / `completeOnTimeout(v, t, unit)`', 'Bound wait time (Java 9+)', 'Mandatory on external HTTP/RPC calls'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: CompletableFuture pipelines',
        items: [
          {
            question: 'What is the difference between thenApply and thenCompose?',
            answer: 'thenApply transforms a value (T -> U), like Stream.map. thenCompose chains another asynchronous CompletableFuture (T -> CompletableFuture<U>), flattening nested futures like Stream.flatMap.',
          },
          {
            question: 'How does handle() differ from whenComplete()?',
            answer: 'handle() returns a new value (recovering from exceptions or changing result type). whenComplete() only inspects the result/exception for logging or cleanup and forwards the original outcome unchanged.',
          },
          {
            question: 'Which executor does CompletableFuture.supplyAsync(fn) use if you omit the second argument?',
            answer: 'ForkJoinPool.commonPool(). Always supply a custom Executor for blocking I/O.',
          },
          {
            question: 'What does CompletableFuture.anyOf(f1, f2) return?',
            answer: 'A CompletableFuture<Object> that completes as soon as ANY of the given futures completes (with its value or exception).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always pass a custom `Executor` to `supplyAsync()` for blocking I/O.',
          '`thenApply` = `map`; `thenCompose` = `flatMap`; `thenCombine` = join 2 independent futures.',
          'Recover with `exceptionally()`/`handle()`, observe with `whenComplete()`, bound with `orTimeout()`/`completeOnTimeout()` (Java 9+).',
        ],
      },
    ],
  },
};
