import type { ChapterLesson } from '../../types/notes';

export const LESSONS_81_82: Record<string, ChapterLesson> = {
  'ch-81-stream-gatherers': {
    chapterId: 'ch-81-stream-gatherers',
    summary:
      'Finalized in Java 24 (JEP 485), Stream Gatherers let you write custom intermediate stream operations via stream.gather(Gatherer). Master built-in windowFixed, windowSliding, fold, scan, and mapConcurrent — plus the Integrator/combiner/finisher model.',
    readTime: '13 min read',
    javaVersions: 'Java 24–25 (Preview 22–23)',
    blocks: [
      { type: 'heading', id: 'why-gatherers', text: 'Why Stream Gatherers exist (Java 24, JEP 485)' },
      {
        type: 'paragraph',
        text: '**Simple idea (Java 24+):** Collectors let you customize the *end* of a stream. **Gatherers** (`stream.gather(...)`) let you customize the *middle* — giving you built-in batching (`windowFixed`), rolling windows (`windowSliding`), running totals (`scan`), and bounded parallel calls (`mapConcurrent`)!',
      },
      {
        type: 'diagram',
        variant: 'gatherer-windows',
        title: 'Interactive Stream Gatherers: windowFixed, windowSliding & scan',
        caption: 'Toggle between built-in Gatherers over [1, 2, 3, 4, 5] to inspect exact emitted chunks.',
      },
      { type: 'heading', id: 'builtin-gatherers', text: 'Built-in Gatherers: windowFixed, windowSliding, fold, scan & mapConcurrent' },
      {
        type: 'code',
        title: 'StreamGatherersDemo.java',
        language: 'java',
        code: `import java.util.List;
import java.util.stream.Gatherers;
import java.util.stream.Stream;

public class StreamGatherersDemo {
    public static void main(String[] args) {
        // 1. Non-overlapping batches (great for bulk DB inserts / chunked API calls!)
        List<List<Integer>> batches = Stream.of(1, 2, 3, 4, 5)
            .gather(Gatherers.windowFixed(2))
            .toList(); // [[1, 2], [3, 4], [5]]

        // 2. Overlapping rolling windows (great for moving averages!)
        List<List<Integer>> sliding = Stream.of(1, 2, 3, 4, 5)
            .gather(Gatherers.windowSliding(3))
            .toList(); // [[1, 2, 3], [2, 3, 4], [3, 4, 5]]

        // 3. scan: emits EVERY running intermediate state (unlike terminal reduce!)
        List<Integer> runningSum = Stream.of(1, 2, 3, 4)
            .gather(Gatherers.scan(() -> 0, Integer::sum))
            .toList(); // [1, 3, 6, 10]

        // 4. fold: intermediate many-to-1 reduction (emits 1 final value downstream!)
        List<String> folded = Stream.of("a", "b", "c")
            .gather(Gatherers.fold(() -> "", (acc, s) -> acc + s))
            .toList(); // ["abc"]

        // 5. mapConcurrent(maxConcurrency, mapper): runs I/O tasks on VIRTUAL THREADS in order!
        List<String> concurrent = Stream.of("u1", "u2", "u3")
            .gather(Gatherers.mapConcurrent(2, id -> id.toUpperCase()))
            .toList(); // ["U1", "U2", "U3"]

        System.out.println(batches + " | " + sliding + " | " + runningSum + " | " + folded + " | " + concurrent);
    }
}`,
      },
      { type: 'heading', id: 'integrator-model', text: 'The 4-part Gatherer model (initializer, integrator, combiner, finisher)' },
      {
        type: 'table',
        headers: ['Component', 'Role', 'Key rule'],
        rows: [
          ['`initializer()`', 'Creates private mutable state `A`', 'Optional (omit for stateless gatherers)'],
          ['`integrator()`', 'Processes `(state, element, downstream)` → `boolean`', 'Returns `false` to **short-circuit** immediately! Push 0..N items via `downstream.push(r)`'],
          ['`combiner()`', 'Merges two states `(A, A) → A`', 'Enables **parallel** evaluation (optional — if omitted, runs sequentially!)'],
          ['`finisher()`', 'Flushes remaining buffered state when upstream ends', 'Essential for emitting partial last batch in `windowFixed`!'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Gatherer composition, fold() parallelism & mapConcurrent() cancellation',
        body: 'Two `Gatherer`s compose with **`g1.andThen(g2)`**. Built-in `Gatherers.fold()` is **sequential-only** (it provides no combiner). For `Gatherers.mapConcurrent(max, fn)`, if a task throws or downstream short-circuits (e.g., `limit(1)`), remaining in-flight virtual-thread tasks are **interrupted/cancelled** and awaited before the exception or result propagates.',
      },
      { type: 'heading', id: 'custom-gatherer', text: 'Writing a custom Gatherer (distinctBy key!)' },
      {
        type: 'code',
        title: 'CustomDistinctByGatherer.java',
        language: 'java',
        code: `import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Gatherer;

public class CustomDistinctByGatherer {
    record User(int id, String email) {}

    static <T, K> Gatherer<T, Set<K>, T> distinctBy(Function<T, K> keyExtractor) {
        return Gatherer.ofSequential(
            HashSet::new,
            (seen, element, downstream) -> {
                if (seen.add(keyExtractor.apply(element))) {
                    return downstream.push(element); // respects downstream short-circuiting!
                }
                return true;
            }
        );
    }

    public static void main(String[] args) {
        List<User> unique = List.of(
            new User(1, "a@x.com"),
            new User(2, "b@x.com"),
            new User(3, "a@x.com")
        ).stream().gather(distinctBy(User::email)).toList();

        System.out.println(unique); // [User[id=1, email=a@x.com], User[id=2, email=b@x.com]]
    }
}`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: batching DB writes & bounded HTTP fan-out',
        body: 'Stream Gatherers eliminate hand-written chunking loops: **`Gatherers.windowFixed(500)`** splits large imports into JDBC/Kafka batches; **`windowSliding(5)`** computes rolling error rates; **`mapConcurrent(8, id -> client.fetch(id))`** fans out up to 8 concurrent virtual-thread HTTP calls while preserving order!',
      },
      {
        type: 'qa',
        title: 'Self-check: Stream Gatherers (Java 24+)',
        items: [
          {
            question: 'How does Gatherer differ from Collector?',
            answer: 'Collector customizes terminal operations (ending a stream pipeline). Gatherer customizes intermediate operations (transforming a stream into another stream, composable with filter/map/limit).',
          },
          {
            question: 'What is the difference between Gatherers.windowFixed(3) and Gatherers.windowSliding(3)?',
            answer: 'windowFixed(3) emits non-overlapping batches ([1,2,3], [4,5]). windowSliding(3) emits overlapping windows advancing by 1 ([1,2,3], [2,3,4], [3,4,5]).',
          },
          {
            question: 'How does an Integrator signal short-circuiting (like limit())?',
            answer: 'By returning false from integrate(...) (or forwarding the boolean returned by downstream.push(elem)).',
          },
          {
            question: 'What does Gatherers.mapConcurrent(maxConcurrency, fn) use under the hood?',
            answer: 'Bounded virtual threads, preserving encounter order while executing mapper calls concurrently.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`Stream.gather()` (finalized **Java 24, JEP 485**) adds custom **intermediate** stream operations.',
          'Built-ins: `windowFixed`, `windowSliding`, `fold`, `scan`, and `mapConcurrent` (bounded virtual threads).',
          '4 components: `initializer`, `integrator` (returns `false` to short-circuit), `combiner` (parallel), `finisher` (flush).',
          'Use `Gatherer.ofSequential(...)` when your stateful op (like `distinctBy`) is inherently sequential.',
        ],
      },
    ],
  },

  'ch-82-parallel-spliterators': {
    chapterId: 'ch-82-parallel-spliterators',
    summary:
      'Adding .parallel() is NOT a free speed boost — parallel streams share the single global ForkJoinPool.commonPool(), suffer splitting/boxing overhead, and break badly on blocking I/O or stateful lambdas. Learn when parallel helps, safety rules, and Spliterator characteristics.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'common-pool-sharing', text: 'ForkJoinPool.commonPool() sharing & why blocking hurts' },
      {
        type: 'paragraph',
        text: '**Warning:** `.parallel()` shares **one small worker pool** across your entire app. Use it **only for heavy CPU math** on large lists — **never** for HTTP calls, database queries, or `Thread.sleep()`, which block everyone else!',
      },
      { type: 'heading', id: 'when-parallel-hurts', text: 'When parallel streams help vs hurt latency' },
      {
        type: 'table',
        headers: ['Factor', 'Good fit for `.parallel()`', 'Bad fit (often SLOWER than sequential!)'],
        rows: [
          ['Data size × work/element', 'Large `N × Q` (e.g., 100k+ CPU-heavy items)', 'Small lists (< 10k items) or trivial `x * 2`'],
          ['Source splittability', '`ArrayList`, `int[]`, `IntStream.range` (O(1) split!)', '`LinkedList`, `Stream.iterate`, `BufferedReader.lines()` (O(n) sequential split!)'],
          ['Operation type', 'Pure CPU-bound, stateless, associative', 'Blocking I/O, DB/HTTP calls, locks'],
          ['Ordering constraints', '`unordered()` / `forEach()` / `findAny()`', '`limit()`, `findFirst()`, `skip()` on ordered streams (heavy coordination!)'],
        ],
      },
      { type: 'heading', id: 'stateless-associative', text: 'Stateless, non-interfering & associative rules' },
      {
        type: 'code',
        title: 'ParallelStreamPitfalls.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;
import java.util.Spliterator;
import java.util.stream.IntStream;

public class ParallelStreamPitfalls {
    public static void main(String[] args) {
        // SAFE: pure CPU-bound associative reduction on splittable primitive range!
        long sum = IntStream.rangeClosed(1, 100_000)
            .parallel()
            .asLongStream()
            .sum();
        System.out.println("safe sum=" + sum); // 5000050000

        // NEVER mutate a shared non-thread-safe List from parallel forEach()!
        // List<Integer> broken = new ArrayList<>();
        // IntStream.range(0, 1000).parallel().forEach(broken::add); // RACE / LOST / AIOOBE!

        // GOOD: let collect() create thread-local containers and combine safely!
        List<Integer> safe = IntStream.range(0, 1000).parallel().boxed().toList();
        System.out.println("safe size=" + safe.size());

        // Inspect Spliterator characteristics:
        Spliterator<Integer> sp = new ArrayList<>(List.of(1, 2, 3)).spliterator();
        System.out.println("SIZED=" + sp.hasCharacteristics(Spliterator.SIZED)
            + ", SUBSIZED=" + sp.hasCharacteristics(Spliterator.SUBSIZED)
            + ", ORDERED=" + sp.hasCharacteristics(Spliterator.ORDERED));
    }
}`,
      },
      { type: 'heading', id: 'spliterator-characteristics', text: 'Spliterator characteristics & splitting efficiency' },
      {
        type: 'list',
        items: [
          '**`SIZED` / `SUBSIZED`**: Exact size known upfront (and after every `trySplit()`!) — lets `ArrayList` and `Arrays` split in O(1) with balanced halves and pre-allocate exact output arrays!',
          '**`ORDERED`**: Encounter order matters (can add coordination cost in parallel unless `.unordered()` is called).',
          '**`DISTINCT` / `SORTED` / `NONNULL` / `IMMUTABLE`**: Lets intermediate ops skip redundant work (e.g., `sorted()` on a `SORTED` `TreeSet` is skipped!).',
          '**`CONCURRENT`**: Source can be safely modified by multiple threads during traversal without external synchronization (e.g., `ConcurrentHashMap`).',
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Custom Spliterators & StreamSupport.stream()',
        body: 'A `Spliterator<T>` exposes four core methods: **`tryAdvance(Consumer)`**, **`trySplit()`**, **`estimateSize()`**, and **`characteristics()`**. Wrap any custom `Spliterator` into a stream with **`StreamSupport.stream(spliterator, parallel)`**. While you *can* tune the common pool via `-Djava.util.concurrent.ForkJoinPool.common.parallelism=N`, prefer virtual threads or a dedicated `ExecutorService` for blocking I/O.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Always benchmark parallel streams with JMH!',
        body: 'Because thread scheduling, GC, and split cost depend heavily on exact data size and CPU count, **never assume `.parallel()` is faster** — measure with **JMH** before shipping!',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Backend rule: avoid `.parallel()` in web request threads',
        body: 'Web servers already run hundreds of concurrent requests across threads. Calling `.parallel()` inside a controller competes for the shared `ForkJoinPool.commonPool()` and hurts tail latency (p99). Reserve `.parallel()` for isolated offline batch CPU jobs — use **`Gatherers.mapConcurrent`** or a dedicated `ExecutorService` for I/O fan-out.',
      },
      {
        type: 'qa',
        title: 'Self-check: Parallel streams & Spliterators',
        items: [
          {
            question: 'Why should you NEVER perform blocking HTTP or JDBC calls inside parallelStream()?',
            answer: 'All parallel streams share the single JVM-wide ForkJoinPool.commonPool() (sized to CPU cores - 1). Blocking calls tie up those few worker threads and starve the entire JVM (including CompletableFuture.supplyAsync).',
          },
          {
            question: 'Why does ArrayList split much better in parallel than LinkedList or Stream.iterate()?',
            answer: 'ArrayList’s Spliterator is SIZED and SUBSIZED, allowing O(1) midpoint splitting via array indices. LinkedList and Stream.iterate must walk elements sequentially, killing parallel speedup.',
          },
          {
            question: 'Why is list.parallelStream().forEach(otherArrayList::add) a severe bug?',
            answer: 'ArrayList is not thread-safe. Concurrent add() calls corrupt internal size/array state, causing lost elements, null slots, or ArrayIndexOutOfBoundsException. Use .toList() or .collect() instead.',
          },
          {
            question: 'What does Spliterator.SUBSIZED mean?',
            answer: 'Not only does the current Spliterator know its exact remaining element count, every Spliterator returned by trySplit() is also SIZED.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Parallel streams share `ForkJoinPool.commonPool()` — **CPU-bound work only**, never blocking I/O.',
          'Always keep lambdas **stateless, non-interfering, and associative**; never mutate shared collections in `forEach()`.',
          'Best sources are `SIZED`/`SUBSIZED` (`ArrayList`, arrays, `IntStream.range`); avoid `LinkedList`/`Stream.iterate` and always benchmark with JMH.',
        ],
      },
    ],
  },
};
