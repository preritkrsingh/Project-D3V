import type { ChapterLesson } from '../../types/notes';

export const LESSONS_79_80: Record<string, ChapterLesson> = {
  'ch-79-terminal-ops': {
    chapterId: 'ch-79-terminal-ops',
    summary:
      'Terminal operations consume a stream and produce a final result or side effect. Master the 3 forms of reduce() (identity/associativity rules!), min/max/count/toList, findFirst vs findAny, and vacuous-truth matchers.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'reduce-forms', text: 'The 3 forms of reduce() & identity/associativity rules' },
      {
        type: 'paragraph',
        text: '**Definition:** **`reduce()`** combines a whole stream down into **one single value** (like summing numbers with `0` + `+`). **Rule:** use `reduce()` for simple math/values, and **`collect()`** when building a `List`, `Set`, `Map`, or `String`!',
      },
      { type: 'heading', id: 'reduce-examples', text: '1-arg, 2-arg & 3-arg reduce() in action' },
      {
        type: 'code',
        title: 'TerminalOpsDemo.java',
        language: 'java',
        code: `import java.util.List;
import java.util.Optional;

public class TerminalOpsDemo {
    public static void main(String[] args) {
        List<Integer> nums = List.of(1, 2, 3, 4);

        // 1. 1-arg reduce -> Optional<T> (handles empty stream safely!)
        Optional<Integer> maybeSum = nums.stream().reduce(Integer::sum);

        // 2. 2-arg reduce -> T (identity MUST be a true neutral element: 0 for +, 1 for *!)
        int sum = nums.stream().reduce(0, Integer::sum);

        // 3. 3-arg reduce -> U (allows different accumulator/result type; combiner merges parallel chunks)
        int totalChars = List.of("java", "stream").stream()
            .reduce(0, (acc, s) -> acc + s.length(), Integer::sum);

        // 4. Short-circuiting matchers & vacuous truth on EMPTY streams!
        List<Integer> empty = List.of();
        System.out.println("allMatch(empty)=" + empty.stream().allMatch(x -> x > 0));   // TRUE!
        System.out.println("anyMatch(empty)=" + empty.stream().anyMatch(x -> x > 0));   // FALSE!
        System.out.println("noneMatch(empty)=" + empty.stream().noneMatch(x -> x > 0)); // TRUE!

        System.out.println(maybeSum.orElse(0) + " | " + sum + " | " + totalChars);
    }
}`,
      },
      { type: 'heading', id: 'findfirst-vs-findany', text: 'findFirst() vs findAny() & matchers' },
      {
        type: 'table',
        headers: ['Terminal op', 'Returns', 'Parallel stream nuance'],
        rows: [
          ['`findFirst()`', '`Optional<T>`', 'Strictly respects encounter order (slower coordination in parallel!)'],
          ['`findAny()`', '`Optional<T>`', 'Returns *any* matching element (much faster in parallel!)'],
          ['`anyMatch` / `allMatch` / `noneMatch`', '`boolean`', 'Short-circuits! On empty stream: `allMatch=true`, `noneMatch=true`, `anyMatch=false`'],
          ['`min(cmp)` / `max(cmp)`', '`Optional<T>`', 'Prefer `Comparator.comparingInt(...)` to avoid boxing'],
          ['`toList()` (Java 16+)', 'Unmodifiable `List<T>`', '**Allows `null` elements** (unlike `Collectors.toUnmodifiableList()`)!'],
        ],
      },
      { type: 'heading', id: 'reduce-traps', text: 'Bad identity traps in parallel reduce()' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Using a non-identity seed like 10 in parallel reduce() multiplies the bug!',
        body: 'In `Stream.of(1, 2, 3).parallel().reduce(10, Integer::sum)`, **every parallel chunk/subtask starts with `10`** (e.g., 3 single-element splits produce `10+1 + 10+2 + 10+3 = 36`, though the exact wrong value varies with splitting!) instead of `16`! The identity **must** satisfy `accumulator(identity, x) == x` for all `x` (`0` for `+`, `1` for `*`, `""` for concat). Also note `min`/`max`/`findFirst` throw `NullPointerException` if the winning element is `null`!',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: summing `BigDecimal` & safe `findFirst()`',
        body: 'Exact money total: `items.stream().map(Item::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add)`. Authorization check: `roles.stream().anyMatch(allowed::contains)`. Single lookup returning 404: `.findFirst().orElseThrow(() -> new NotFoundException(...))`.',
      },
      {
        type: 'qa',
        title: 'Self-check: Terminal & reduction ops',
        items: [
          {
            question: 'Why does Stream.of().allMatch(x -> false) return true?',
            answer: 'Vacuous truth (standard predicate logic): there is no element in the empty stream that violates the predicate. noneMatch() also returns true on empty streams, while anyMatch() returns false.',
          },
          {
            question: 'What happens if you pass identity 10 to parallel().reduce(10, Integer::sum)?',
            answer: '10 is not the additive identity (10 + x != x). Each parallel partition adds 10 independently, inflating the final sum.',
          },
          {
            question: 'How does Stream.toList() (Java 16+) differ from Collectors.toUnmodifiableList()?',
            answer: 'Both return unmodifiable Lists, but Stream.toList() allows null elements while Collectors.toUnmodifiableList() throws NullPointerException on null.',
          },
          {
            question: 'When should you prefer findAny() over findFirst()?',
            answer: 'Whenever encounter order does not matter — especially in parallel streams, where findAny() avoids coordinating across threads to find the earliest element.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `reduce()` for immutable associative folding (true identity only!); use `collect()` for mutable containers.',
          'Empty streams: `allMatch=true`, `noneMatch=true`, `anyMatch=false` (vacuous truth).',
          'Prefer `findAny()` over `findFirst()` in parallel streams; `Stream.toList()` (Java 16+) is unmodifiable and null-friendly.',
        ],
      },
    ],
  },

  'ch-80-collectors-grouping': {
    chapterId: 'ch-80-collectors-grouping',
    summary:
      'Collectors turn streams into Maps, grouped reports, partitioned buckets, joined strings, and custom mutable accumulators. Master toMap merge/supplier overloads, groupingBy vs partitioningBy, teeing (Java 12+), and Collector.of().',
    readTime: '14 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'collectors-overview', text: 'Choosing the right Collector' },
      {
        type: 'diagram',
        variant: 'collectors-decision-map',
        title: 'Interactive Collectors Decision Map & Traps',
        caption: 'Select any Collector to inspect its return type, idiomatic call, and null/duplicate pitfalls.',
      },
      { type: 'heading', id: 'tomap-grouping-teeing', text: 'toMap(), groupingBy(), partitioningBy() & teeing()' },
      {
        type: 'code',
        title: 'CollectorsShowcase.java',
        language: 'java',
        code: `import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public class CollectorsShowcase {
    record User(String id, String dept, boolean active, List<String> tags) {}

    public static void main(String[] args) {
        List<User> users = List.of(
            new User("1", "eng", true, List.of("java", "sql")),
            new User("2", "eng", false, List.of("go")),
            new User("3", "ops", true, List.of("k8s", "sql"))
        );

        // 1. Safe toMap: merge function handles duplicate keys + supplier preserves order!
        Map<String, String> deptLatest = users.stream().collect(
            Collectors.toMap(User::dept, User::id, (oldId, newId) -> newId, LinkedHashMap::new)
        );

        // 2. groupingBy + Java 9+ filtering() / flatMapping() downstream collectors
        //    (keeps empty buckets for departments with 0 matching elements!)
        Map<String, Long> activePerDept = users.stream().collect(
            Collectors.groupingBy(User::dept, Collectors.filtering(User::active, Collectors.counting()))
        );
        Map<String, Set<String>> tagsByDept = users.stream().collect(
            Collectors.groupingBy(User::dept, Collectors.flatMapping(u -> u.tags().stream(), Collectors.toSet()))
        );

        // 3. partitioningBy ALWAYS creates BOTH true and false keys!
        Map<Boolean, List<User>> byActive = users.stream()
            .collect(Collectors.partitioningBy(User::active));

        // 4. Java 12+: teeing() computes TWO aggregations in a SINGLE stream pass!
        record Summary(long total, long active) {}
        Summary summary = users.stream().collect(Collectors.teeing(
            Collectors.counting(),
            Collectors.filtering(User::active, Collectors.counting()),
            Summary::new
        ));

        System.out.println(deptLatest + " | " + activePerDept + " | " + tagsByDept.keySet()
            + " | true=" + byActive.get(true).size() + " | " + summary);
    }
}`,
      },
      {
        type: 'list',
        items: [
          '**`Collectors.mapping(fn, downstream)`**: Transform elements *inside* `groupingBy()` before collecting (e.g., `groupingBy(User::dept, mapping(User::id, toList()))`).',
          '**`Collectors.collectingAndThen(downstream, finisher)`**: Post-process a collected result (e.g., wrap a `List` with `Collections::unmodifiableList` or unwrap an `Optional`).',
          '**`toUnmodifiableList()` / `toUnmodifiableSet()` / `toUnmodifiableMap()` (Java 10+)**: Return unmodifiable collections and reject `null` elements/keys/values.',
          '**`toConcurrentMap()` / `groupingByConcurrent()`**: Use `CONCURRENT` + `UNORDERED` reduction into a `ConcurrentHashMap` for parallel streams (no merging step needed!).',
        ],
      },
      { type: 'heading', id: 'custom-collector', text: 'Building a custom Collector via Collector.of()' },
      {
        type: 'paragraph',
        text: 'A `Collector<T, A, R>` has 4 functions: **`supplier`** (creates accumulator `A`), **`accumulator`** (adds `T` into `A`), **`combiner`** (merges two `A`s in parallel), and optional **`finisher`** (converts `A` → final result `R`). Characteristics (`IDENTITY_FINISH`, `UNORDERED`, `CONCURRENT`) let the runtime skip finishing or share one container!',
      },
      {
        type: 'code',
        title: 'CustomCollectorDemo.java',
        language: 'java',
        code: `import java.util.StringJoiner;
import java.util.stream.Collector;
import java.util.stream.Stream;

public class CustomCollectorDemo {
    public static void main(String[] args) {
        Collector<String, StringJoiner, String> csv = Collector.of(
            () -> new StringJoiner(" | ", "{", "}"), // supplier
            StringJoiner::add,                        // accumulator
            StringJoiner::merge,                      // combiner (for parallel!)
            StringJoiner::toString                    // finisher
        );

        String out = Stream.of("alpha", "beta", "gamma").collect(csv);
        System.out.println(out); // {alpha | beta | gamma}
    }
}`,
      },
      { type: 'heading', id: 'null-value-trap', text: 'The Collectors.toMap() null-value NPE trap' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Collectors.toMap() throws NullPointerException on null VALUES!',
        body: 'Even though `HashMap` supports `null` values, `Collectors.toMap()` internally calls `Objects.requireNonNull(value)` inside `map.merge()` — throwing `NullPointerException` on `null`! Also note `groupingBy()` throws `NPE` on `null` keys. If nulls are possible, use `stream.forEach` or `collect(HashMap::new, (m, u) -> m.put(u.id(), u.val()), HashMap::putAll)`.',
      },
      {
        type: 'subheading',
        text: 'Most-used `Collectors` cheat sheet',
      },
      {
        type: 'table',
        headers: ['Collector', 'Return type', 'Backend usage'],
        rows: [
          ['`toList()` / `toSet()` / `toUnmodifiableList()`', '`List` / `Set`', 'Prefer `stream.toList()` (J16+) for immutable null-safe lists'],
          ['`toMap(k, v[, merge, mapFactory])`', '`Map<K, V>`', 'Indexing DB rows by ID (always supply merge on possible dups!)'],
          ['`groupingBy(fn[, downstream])`', '`Map<K, ...>`', 'Aggregating orders by status / user / day'],
          ['`partitioningBy(pred[, downstream])`', '`Map<Boolean, ...>`', 'Splitting valid vs invalid batch items'],
          ['`joining(delim[, pre, suf])`', '`String`', 'CSV lines, log summaries, error lists'],
          ['`counting()` / `summingLong()` / `averagingDouble()`', '`Long` / `Double`', 'Downstream metrics inside `groupingBy`'],
          ['`mapping` / `filtering` / `flatMapping`', 'Downstream adapter', 'Nested projections keeping empty buckets'],
          ['`teeing(c1, c2, merger)` / `collectingAndThen`', 'Combined / transformed', 'Dual-aggregation single pass (e.g. page rows + total)'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Collectors, grouping & custom',
        items: [
          {
            question: 'Why does Collectors.filtering() inside groupingBy() behave differently from calling stream.filter() before collect()?',
            answer: 'Filtering before groupingBy() drops any department with zero matching elements completely. Collectors.filtering() preserves the group key mapped to an empty list (or count 0).',
          },
          {
            question: 'What happens if Collectors.toMap(k, v) encounters a duplicate key OR a null value?',
            answer: 'Duplicate keys throw IllegalStateException (supply a merge function as the 3rd arg!). Null values throw NullPointerException because Collectors.toMap uses Map.merge().',
          },
          {
            question: 'How does Collectors.teeing() (Java 12+) save work?',
            answer: 'It routes every element from one single stream pass into two downstream collectors and combines their results with a BiFunction merger.',
          },
          {
            question: 'What are the 4 building blocks of Collector.of()?',
            answer: 'supplier (creates mutable accumulator), accumulator (folds element into container), combiner (merges two containers in parallel), and optional finisher (transforms container into final result).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always pass a merge function to `Collectors.toMap()` when duplicates are possible (and guard against `null` values!).',
          'Use `Collectors.filtering()` / `flatMapping()` (Java 9+) inside `groupingBy()` to keep empty groups; `partitioningBy()` always has both `true`/`false` keys.',
          'Use `Collectors.teeing()` (Java 12+) for two aggregations in one pass, and `Collector.of()` for custom mutable reductions.',
        ],
      },
    ],
  },
};
