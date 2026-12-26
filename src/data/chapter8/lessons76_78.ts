import type { ChapterLesson } from '../../types/notes';

export const LESSONS_76_78: Record<string, ChapterLesson> = {
  'ch-76-stream-pipeline': {
    chapterId: 'ch-76-stream-pipeline',
    summary:
      'Streams describe declarative, lazy data pipelines: Source → Intermediate Ops → Terminal Op. Master the single-use rule, vertical loop fusion, short-circuiting, and why nothing executes until a terminal operation runs.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'pipeline-anatomy', text: 'Source → Intermediate → Terminal anatomy' },
      {
        type: 'paragraph',
        text: '**Definition:** A **`Stream`** is a **conveyor belt** for processing items step-by-step: **Source** (a list) → **Middle steps** (`filter`, `map`) → **End step** (`toList`, `count`). It **doesn’t store data** and **doesn’t change** the original list — and nothing runs until you add the end step!',
      },
      {
        type: 'diagram',
        variant: 'stream-pipeline-fusion',
        title: 'Interactive Stream Laziness & Vertical Loop Fusion',
        caption: 'Compare actual per-element vertical execution (with short-circuiting!) against the naive horizontal-pass misconception.',
      },
      { type: 'heading', id: 'single-use-rule', text: 'Single-use stream rule & IllegalStateException' },
      {
        type: 'code',
        title: 'StreamPipelineRules.java',
        language: 'java',
        code: `import java.util.List;
import java.util.stream.Stream;

public class StreamPipelineRules {
    public static void main(String[] args) {
        // 1. Laziness: NO terminal op -> NOTHING runs!
        Stream<String> lazy = List.of("a", "b").stream()
            .filter(s -> { System.out.println("filtering " + s); return true; });
        System.out.println("Nothing printed yet!");

        // 2. Terminal op runs the fused pipeline once:
        long count = lazy.count();
        System.out.println("count=" + count);

        // 3. Reusing a consumed stream throws IllegalStateException!
        try {
            lazy.count(); // stream has already been operated upon or closed!
        } catch (IllegalStateException ex) {
            System.out.println("Single-use error: " + ex.getMessage());
        }

        // 4. Short-circuiting works even on INFINITE streams!
        List<Integer> first3 = Stream.iterate(1, n -> n * 2)
            .filter(n -> n > 10)
            .limit(3)
            .toList();
        System.out.println("first3=" + first3); // [16, 32, 64]
    }
}`,
      },
      { type: 'heading', id: 'stateful-vs-stateless', text: 'Stateless vs stateful intermediate ops' },
      {
        type: 'table',
        headers: ['Category', 'Operations', 'Effect on fusion / infinite streams'],
        rows: [
          ['**Stateless**', '`filter`, `map`, `flatMap`, `mapMulti`, `peek`', 'Each element processed independently; fuses vertically cleanly'],
          ['**Stateful (short-circuiting)**', '`limit`, `takeWhile`', 'Can stop early and terminate infinite streams (e.g., `limit(3)`)'],
          ['**Stateful (non-short-circuiting)**', '`skip`, `dropWhile`', 'Tracks prefix state; **cannot** terminate an infinite stream on its own'],
          ['**Stateful (barrier!)**', '`sorted`, `distinct`', 'Must buffer elements before passing downstream (`sorted()` hangs on infinite streams!)'],
        ],
      },
      { type: 'heading', id: 'closing-streams', text: 'Closing I/O-backed streams & Java 9+ count() optimization' },
      {
        type: 'callout',
        variant: 'note',
        title: 'Only close streams backed by OS resources!',
        body: 'In **Java 9+**, `list.stream().count()` can compute the size **directly from the `Spliterator` in O(1)** (skipping intermediate `peek`/`map` completely if no `filter` exists!). For I/O streams (`Files.lines`, `Files.walk`, `Files.list`), always wrap in `try (var s = Files.lines(path)) { ... }` so the file descriptor closes deterministically.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Backend rule: filter/sort/paginate in SQL, NOT Java Streams!',
        body: 'A classic backend performance bug is calling `repo.findAll().stream().filter(...).limit(20)` — loading 500,000 rows over the network just to discard 499,980 in memory! Push filtering, sorting, counting, and pagination to the database (`WHERE` / `ORDER BY` / `LIMIT`), and use Streams for small in-memory DTO mapping and aggregation.',
      },
      {
        type: 'qa',
        title: 'Self-check: Stream pipelines & laziness',
        items: [
          {
            question: 'What happens if you call two terminal operations on the same Stream instance?',
            answer: 'The second call throws IllegalStateException: stream has already been operated upon or closed. Streams are strictly single-use.',
          },
          {
            question: 'Why does Stream.of("a", "bb", "ccc").filter(s -> s.length() >= 2).map(String::toUpperCase).findFirst() never touch "ccc"?',
            answer: 'Streams use lazy vertical loop fusion: elements flow through the whole pipeline one by one, and short-circuiting findFirst() stops the moment "bb" matches.',
          },
          {
            question: 'Why can Stream.iterate(0, n -> n + 1).sorted().limit(5).toList() hang forever (or OOM)?',
            answer: 'sorted() is a stateful barrier operation that must consume ALL upstream elements before emitting any output — on an infinite stream it never finishes.',
          },
          {
            question: 'Does list.stream() need to be closed with try-with-resources?',
            answer: 'No. Only streams backed by OS resources (like Files.lines, Files.walk, Files.list) need closing.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Streams are **lazy, single-use, non-mutating** pipelines: `Source → Intermediate → Terminal`.',
          'Vertical loop fusion + short-circuiting (`findFirst`, `limit`, `anyMatch`) avoid wasted work.',
          'Watch stateful barriers (`sorted()`, `distinct()`) and always close I/O-backed `Files.*` streams.',
        ],
      },
    ],
  },

  'ch-77-primitive-streams': {
    chapterId: 'ch-77-primitive-streams',
    summary:
      'IntStream, LongStream, and DoubleStream eliminate autoboxing overhead and unlock sum(), average(), range(), rangeClosed(), and single-pass SummaryStatistics. Learn every stream creation idiom including iterate, generate, and concat.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'primitive-streams', text: 'IntStream, LongStream & DoubleStream' },
      {
        type: 'paragraph',
        text: 'Using `Stream<Integer>` for numeric math allocates wrapper objects for every number. **`IntStream`**, **`LongStream`**, and **`DoubleStream`** operate directly on raw primitives and add specialized terminals: **`sum()`**, **`average()`** (returns `OptionalDouble`), **`min()`/`max()`** (`OptionalInt`), and **`summaryStatistics()`** (computes count, sum, min, max, and average in **one single pass**!).',
      },
      {
        type: 'code',
        title: 'PrimitiveStreamsDemo.java',
        language: 'java',
        code: `import java.util.IntSummaryStatistics;
import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;

public class PrimitiveStreamsDemo {
    public static void main(String[] args) {
        // range (exclusive end) vs rangeClosed (inclusive end!)
        int sum1To5 = IntStream.rangeClosed(1, 5).sum(); // 15
        IntSummaryStatistics stats = IntStream.of(10, 20, 30, 40).summaryStatistics();
        System.out.println("sum=" + sum1To5 + ", avg=" + stats.getAverage() + ", max=" + stats.getMax());

        // Boxing & mapToObj (converting back to Stream<T>)
        List<String> labels = IntStream.range(0, 3)
            .mapToObj(i -> "item-" + i)
            .toList();

        // Java 9+: 3-arg Stream.iterate (hasNext predicate — like a classic for loop!)
        List<Integer> powers = Stream.iterate(1, n -> n <= 16, n -> n * 2).toList();

        // Java 9+: Stream.ofNullable (avoids NPE on single nullable item!)
        String maybeNull = null;
        long safe = Stream.ofNullable(maybeNull).count(); // 0!

        System.out.println(labels + " | " + powers + " | safe=" + safe);
    }
}`,
      },
      { type: 'heading', id: 'creation-idioms', text: 'Stream creation factories compared' },
      {
        type: 'table',
        headers: ['Factory', 'Bounded?', 'Key nuance'],
        rows: [
          ['`Stream.of(a, b)` / `Arrays.stream(arr)`', 'Yes', 'Untyped `Stream.of(null)` (or `(Object[]) null`) throws `NPE`; `Stream.of((Object) null)` yields 1 `null` element. Use `Stream.ofNullable(x)` (Java 9+)'],
          ['`IntStream.range(0, n)` / `rangeClosed(1, n)`', 'Yes', '`range` is `[0, n)`; `rangeClosed` is `[1, n]`'],
          ['`Stream.iterate(seed, hasNext, next)`', 'Yes (Java 9+)', '2-arg `iterate` is infinite — always pair with `limit()`!'],
          ['`Stream.generate(supplier)`', 'Infinite', 'Stateless factory (e.g., `UUID::randomUUID`); always bound with `limit()`'],
          ['`Stream.builder()`', 'Yes', 'Imperative construction before calling `.build()`'],
          ['`Stream.concat(s1, s2)`', 'Matches inputs', 'Do NOT nest `concat()` thousands deep (stack overflow — use `Stream.of(...).flatMap(s -> s)`)'],
        ],
      },
      { type: 'heading', id: 'boxing-cost', text: 'Moving between Stream<T> and primitive streams' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'mapToInt() down, boxed() or mapToObj() back up',
        body: 'From `Stream<Order>` → `DoubleStream`: use `.mapToDouble(Order::total)`. To return to `Stream<Double>`, call `.boxed()` — or skip boxing into wrappers directly with `.mapToObj(val -> "$%.2f".formatted(val))` (Java 15+ `String.formatted()`). Note there is no `ByteStream`, `ShortStream`, `FloatStream`, or `CharStream` (`String.chars()` returns `IntStream` of UTF-16 code units; prefer **`String.codePoints()`** (Java 9+) to handle surrogate pairs and emoji correctly!).',
      },
      { type: 'heading', id: 'null-safe-creation', text: 'Null-safe stream creation & Stream.concat() traps' },
      {
        type: 'paragraph',
        text: 'Passing an **untyped** `null` literal to `Stream.of(null)` (or `Stream.of((Object[]) null)`) passes a `null` varargs array and throws **`NullPointerException`**. In contrast, `Stream.of((Object) null)` creates a **1-element stream containing `null`**. For 0-or-1 semantics on a nullable variable, always use **`Stream.ofNullable(x)`** (Java 9+).',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: metrics stats & fixture generation',
        body: 'Use `DoubleStream.summaryStatistics()` / `LongStream.summaryStatistics()` for quick in-memory latency/size rollups (min/max/avg/count in one pass), and `IntStream.range(0, n).mapToObj(...)` to generate clean unit-test fixtures.',
      },
      {
        type: 'qa',
        title: 'Self-check: Primitive streams & creation',
        items: [
          {
            question: 'What is the difference between IntStream.range(1, 5) and IntStream.rangeClosed(1, 5)?',
            answer: 'range(1, 5) produces [1, 2, 3, 4] (exclusive upper bound). rangeClosed(1, 5) produces [1, 2, 3, 4, 5] (inclusive).',
          },
          {
            question: 'How do you compute count, sum, min, max, and average of an IntStream in one pass?',
            answer: 'Call summaryStatistics(), which returns an IntSummaryStatistics object containing all five values.',
          },
          {
            question: 'Why should you use Stream.ofNullable(x) instead of Stream.of(x) for a possibly null variable?',
            answer: 'Stream.of(null) throws NullPointerException (null varargs array), whereas Stream.of((Object) null) creates a 1-element stream containing null. Stream.ofNullable(null) (Java 9+) safely returns Stream.empty().',
          },
          {
            question: 'What happens if you chain Stream.concat() 10,000 times in a loop?',
            answer: 'It creates a deep binary tree of concatenated streams that can trigger StackOverflowError during traversal. Use Stream.of(streams).flatMap(s -> s) instead.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `IntStream`/`LongStream`/`DoubleStream` for zero-boxing math (`sum`, `average`, `summaryStatistics`).',
          'Use `range` (exclusive), `rangeClosed` (inclusive), 3-arg `iterate` (Java 9+), and `ofNullable` (Java 9+).',
          'Never nest `Stream.concat()` deeply — flatten with `flatMap(s -> s)`.',
        ],
      },
    ],
  },

  'ch-78-intermediate-ops': {
    chapterId: 'ch-78-intermediate-ops',
    summary:
      'Master every core intermediate stream transformation: filter, map, flatMap (1-to-many), Java 16+ mapMulti (allocation-free flatMap!), distinct, sorted, peek (debugging only!), and Java 9+ takeWhile/dropWhile.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'map-vs-flatmap', text: 'map vs flatMap vs mapMulti (Java 16+)' },
      {
        type: 'paragraph',
        text: '**Easy rule:** **`map()`** turns **1 item → 1 item** (like uppercasing a name). **`flatMap()`** turns **1 item → many items** and flattens them into one list (like turning orders into all their line items). Need less allocation? Use **`mapMulti()`** (Java 16+).',
      },
      { type: 'heading', id: 'intermediate-ops-demo', text: 'flatMap, mapMulti & prefix slicing in action' },
      {
        type: 'code',
        title: 'IntermediateOpsDemo.java',
        language: 'java',
        code: `import java.util.List;

public class IntermediateOpsDemo {
    public static void main(String[] args) {
        List<List<String>> nested = List.of(List.of("a", "b"), List.of("b", "c"));

        // 1. flatMap + distinct + sorted
        List<String> flat = nested.stream()
            .flatMap(List::stream)
            .distinct()
            .sorted()
            .toList(); // [a, b, c]

        // 2. Java 16+: mapMulti avoids creating a new Stream per element (great for 0/1/few emits!)
        List<Integer> evensDoubled = List.of(1, 2, 3, 4).stream()
            .<Integer>mapMulti((n, consumer) -> {
                if (n % 2 == 0) consumer.accept(n * 2);
            })
            .toList(); // [4, 8]

        // 3. Java 9+: takeWhile & dropWhile (order-sensitive prefix slicing — NOT filter!)
        List<Integer> nums = List.of(1, 2, 5, 2, 1);
        List<Integer> taken   = nums.stream().takeWhile(n -> n < 4).toList(); // [1, 2] (stops at 5!)
        List<Integer> dropped = nums.stream().dropWhile(n -> n < 4).toList(); // [5, 2, 1]

        System.out.println(flat + " | " + evensDoubled + " | " + taken + " | " + dropped);
    }
}`,
      },
      { type: 'heading', id: 'takewhile-vs-filter', text: 'takeWhile / dropWhile vs filter' },
      {
        type: 'table',
        headers: ['Operation', 'Stops at first `false`?', 'Use case'],
        rows: [
          ['`filter(pred)`', 'No — tests **every** element', 'Keep all matching elements anywhere in the stream'],
          ['`takeWhile(pred)` (Java 9+)', '**Yes** — truncates at first `false`', 'Prefix of sorted/time-ordered stream (or infinite stream!)'],
          ['`dropWhile(pred)` (Java 9+)', 'Yes — stops dropping at first `false`, emits the **rest**', 'Skip leading header/noise in ordered data'],
        ],
      },
      { type: 'heading', id: 'peek-warning', text: 'Why peek() is for debugging ONLY' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Do NOT rely on peek() for side effects — Java 9+ can skip it entirely!',
        body: 'In **Java 9+**, `Stream.of(1, 2, 3).peek(System.out::println).count()` **prints NOTHING**, because `count()` optimizes straight from the source `Spliterator` size! Always put side effects in a **terminal** `forEach()`, never in `peek()`. Also remember `distinct()` uses `equals()`/`hashCode()` (and preserves encounter order on ordered streams).',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: avoid O(n²) `contains()` inside `.filter()`',
        body: 'Before filtering a large stream against another list (`items.stream().filter(allowList::contains)`), convert `allowList` into a **`Set`** first (`Set.copyOf(allowList)`) — turning O(n × m) into O(n)!',
      },
      {
        type: 'qa',
        title: 'Self-check: Intermediate stream operations',
        items: [
          {
            question: 'When should you prefer mapMulti() (Java 16+) over flatMap()?',
            answer: 'When each input produces 0, 1, or a few outputs and allocating a tiny Stream object per element adds measurable GC overhead (or when using an imperative consumer API is cleaner).',
          },
          {
            question: 'What does List.of(1, 2, 5, 2, 1).stream().takeWhile(n -> n < 4).toList() return?',
            answer: '[1, 2] — takeWhile stops permanently at the first element that fails the predicate (5), unlike filter which would return [1, 2, 2, 1].',
          },
          {
            question: 'Why does Stream.of(1, 2, 3).peek(System.out::println).count() print nothing in Java 9+?',
            answer: 'Because the stream knows its exact size from the source Spliterator and has no size-changing op (like filter), count() skips traversing elements and never invokes peek().',
          },
          {
            question: 'How does flatMap differ from map?',
            answer: 'map transforms 1 element into 1 element (T -> R). flatMap transforms 1 element into a Stream of 0..N elements and flattens all inner streams into one continuous stream.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `map` (1→1), `flatMap` (1→N), or Java 16+ `mapMulti` (allocation-free imperative 1→N).',
          'Use `takeWhile`/`dropWhile` (Java 9+) for prefix slicing on ordered streams — not as a substitute for `filter`.',
          'Never put required side effects inside `peek()` (Java 9+ `count()` can elide it!).',
        ],
      },
    ],
  },
};
