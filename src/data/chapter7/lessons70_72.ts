import type { ChapterLesson } from '../../types/notes';

export const LESSONS_70_72: Record<string, ChapterLesson> = {
  'ch-70-treemap-special-maps': {
    chapterId: 'ch-70-treemap-special-maps',
    summary:
      'Beyond HashMap, Java provides specialized maps tailored to exact problems: TreeMap (sorted O(log n) NavigableMap range queries), EnumMap (array-backed enum speed), WeakHashMap (GC-reclaimable keys), and IdentityHashMap (== semantics).',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'special-maps-matrix', text: 'Specialized Map implementations compared' },
      {
        type: 'table',
        headers: ['Map', 'Backing structure', 'Key equality', 'Null keys?', 'Best use case'],
        rows: [
          ['`TreeMap`', 'Red-Black Tree', '`compareTo()/compare() == 0`', 'No (natural order)', 'Sorted keys, nearest-match (`floorEntry`), range queries (`subMap`)'],
          ['`EnumMap`', 'Plain `Object[]` indexed by `ordinal()`', 'Enum constant (`==`)', 'No (null *values* OK)', 'Fastest enum map (zero hashing, weakly consistent iterators)'],
          ['`WeakHashMap`', '`WeakReference<K>` keys', '`equals`/`hashCode`', 'Yes (1)', 'Metadata caches tied to key object lifecycle (unsafe even under read lock!)'],
          ['`IdentityHashMap`', 'Flat alternating `[k0, v0, ...]` open-addressing array', '**`==` (`System.identityHashCode`)**', 'Yes (1)', 'Object-graph serialization, cycle detection, topology traversal'],
        ],
      },
      { type: 'heading', id: 'navigablemap-enummap', text: 'TreeMap range queries & EnumMap in practice' },
      {
        type: 'code',
        title: 'SpecialMapsDemo.java',
        language: 'java',
        code: `import java.util.EnumMap;
import java.util.IdentityHashMap;
import java.util.Map;
import java.util.NavigableMap;
import java.util.TreeMap;

public class SpecialMapsDemo {
    enum Tier { FREE, PRO, ENTERPRISE }

    public static void main(String[] args) {
        // 1. TreeMap NavigableMap queries (e.g., tax brackets / time buckets!)
        NavigableMap<Integer, String> tiers = new TreeMap<>();
        tiers.put(0, "small");
        tiers.put(100, "medium");
        tiers.put(1000, "large");
        System.out.println("floorEntry(250)=" + tiers.floorEntry(250)); // 100=medium

        // 2. EnumMap: array-speed O(1) lookups indexed directly by ordinal()
        Map<Tier, Integer> limits = new EnumMap<>(Tier.class);
        limits.put(Tier.FREE, 100);
        limits.put(Tier.PRO, 10_000);
        System.out.println("PRO limit=" + limits.get(Tier.PRO));

        // 3. IdentityHashMap: compares keys with ==, NOT equals()!
        Map<String, Integer> idMap = new IdentityHashMap<>();
        String s1 = new String("key");
        String s2 = new String("key");
        idMap.put(s1, 1);
        idMap.put(s2, 2);
        System.out.println("IdentityHashMap size=" + idMap.size()); // 2 (different refs!)
    }
}`,
      },
      { type: 'heading', id: 'weakhashmap-gc', text: 'WeakHashMap GC behavior & classic value-reference leak' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Three classic WeakHashMap & IdentityHashMap traps',
        body: '(1) **`WeakHashMap` keys are weak, VALUES are strong**, and it has *no* background GC thread — even read calls (`get()`, `size()`, `isEmpty()`) invoke `expungeStaleEntries()` and **mutate** the table (unsafe even under a `ReadWriteLock` read lock!). (2) Never use pooled `String` literals or cached `Integer` (`-128..127`) as `WeakHashMap` keys — they stay strongly referenced forever. (3) `IdentityHashMap` intentionally **violates the `Map` contract** by using `==` instead of `equals()` — ideal for cycle detection, dangerous as a general-purpose map.',
      },
      { type: 'heading', id: 'choosing-map', text: 'Quick map selection checklist' },
      {
        type: 'list',
        items: [
          'General key-value lookup → **`HashMap`** (or **`ConcurrentHashMap`** across threads).',
          'Predictable insertion order or small single-threaded LRU → **`LinkedHashMap`**.',
          'Range queries / sorted keys (`floorEntry`, `subMap`) → **`TreeMap`**.',
          'Keys are all from one `enum` → **`EnumMap`** (always beats `HashMap`).',
          'Graph cycle detection / object identity tracking → **`IdentityHashMap`**.',
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: `TreeMap` range lookups & `EnumMap` dispatch',
        body: '**`TreeMap.floorEntry(x)`** solves tiered pricing, tax brackets, feature-rollout buckets, and IP-range lookups in O(log n) — zero linear `if/else` chains! **`EnumMap<OrderStatus, Handler>`** is the fastest, cleanest state-handler registry.',
      },
      {
        type: 'qa',
        title: 'Self-check: TreeMap, EnumMap & WeakHashMap',
        items: [
          {
            question: 'Why does IdentityHashMap store both new String("a") and new String("a") as two distinct entries?',
            answer: 'IdentityHashMap uses reference equality (==) and System.identityHashCode() instead of equals() and hashCode().',
          },
          {
            question: 'Why can a WeakHashMap leak memory if the value strongly references its key?',
            answer: 'Only the key is wrapped in a WeakReference. If the map keeps a strong reference to a value that points back to the key, the key stays strongly reachable and is never reclaimed.',
          },
          {
            question: 'Why is EnumMap faster than HashMap<MyEnum, V>?',
            answer: 'EnumMap stores values in a plain Object[] indexed directly by enum.ordinal(), requiring no hash computation or collision handling.',
          },
          {
            question: 'What does tiers.floorEntry(250) return for keys {0, 100, 1000}?',
            answer: '100=medium (the entry with the greatest key <= 250).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`TreeMap`: O(log n) Red-Black Tree with `floorEntry`/`ceilingEntry`/`subMap`.',
          '`EnumMap`: array-backed O(1) enum map with zero hashing.',
          '`WeakHashMap`: weak keys only (values stay strong!); avoid pooled literals as keys.',
          '`IdentityHashMap`: `==` reference equality, ideal for object-graph cycle tracking.',
        ],
      },
    ],
  },

  'ch-71-sorting-comparators': {
    chapterId: 'ch-71-sorting-comparators',
    summary:
      'Choose Comparable for a single natural order and Comparator for flexible custom sorting. Master Comparator.comparing, thenComparing, nullsFirst/nullsLast, avoiding subtraction overflow, and TimSort stability & complexity.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'comparable-vs-comparator', text: 'Comparable (natural) vs Comparator (custom)' },
      {
        type: 'table',
        headers: ['Aspect', '`Comparable<T>` (`java.lang`)', '`Comparator<T>` (`java.util`)'],
        rows: [
          ['Method', '`int compareTo(T other)`', '`int compare(T a, T b)`'],
          ['Where defined', 'Inside the domain class itself (1 natural order)', 'Outside (unlimited custom strategies / lambdas)'],
          ['Null handling', 'Typically throws NPE on `null`', 'Wrap with `Comparator.nullsFirst(...)` / `nullsLast(...)`'],
          ['Best fit', 'Value types with obvious order (`LocalDate`, `String`, `Money`)', 'Multi-field table sorting, descending, case-insensitive'],
        ],
      },
      { type: 'heading', id: 'comparator-composition', text: 'Fluent Comparator composition (Java 8+)' },
      {
        type: 'code',
        title: 'ComparatorComposition.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class ComparatorComposition {
    record Employee(String dept, String name, int salary) {}

    public static void main(String[] args) {
        List<Employee> staff = new ArrayList<>(List.of(
            new Employee("eng", "Zoe", 120),
            new Employee("eng", "Asha", 150),
            new Employee("ops", "Ben", 110),
            new Employee("eng", null, 150)
        ));

        // Sort by dept ASC, salary DESC (primitive comparingInt avoids boxing!), name ASC (nulls last)
        Comparator<Employee> order = Comparator
            .comparing(Employee::dept)
            .thenComparing(Comparator.comparingInt(Employee::salary).reversed())
            .thenComparing(Employee::name, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));

        staff.sort(order);
        staff.forEach(System.out::println);
    }
}`,
      },
      { type: 'heading', id: 'comparator-traps', text: 'Subtraction overflow & transitivity contract violations' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'NEVER write (a, b) -> a.id - b.id!',
        body: 'Subtraction **silently overflows** when comparing negative and large positive `int`s (`Integer.MIN_VALUE - 1` wraps to positive `2147483647`!). Always use **`Integer.compare(a, b)`** or **`Comparator.comparingInt(...)`**. Also obey reflexivity, antisymmetry, and transitivity — violating them causes **`TimSort` to throw `IllegalArgumentException: Comparison method violates its general contract!`**.',
      },
      { type: 'heading', id: 'timsort-properties', text: 'TimSort (objects) vs Dual-Pivot Quicksort (primitives)' },
      {
        type: 'list',
        items: [
          '**Object sorting (`Arrays.sort(Object[])`, `List.sort()`) uses TimSort**: Hybrid merge + insertion sort. **Stable** (preserves relative order of equal keys!), **O(n)** best case on nearly-sorted data, **O(n log n)** worst case, **O(n)** temporary space.',
          '**Primitive sorting (`Arrays.sort(int[])`) uses Dual-Pivot Quicksort**: In-place (**O(log n)** stack), average **O(n log n)**, not stable (equal primitives are indistinguishable!).',
          '**`Collections.sort(list)`** delegates to `list.sort(comparator)` (`ArrayList.sort()` sorts `elementData` in place; `List.sort()`’s *default* implementation still copies to an array and back!).',
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: allowlist dynamic `?sort=` keys & add tie-breakers',
        body: 'Never pass user query params straight into reflection or SQL `ORDER BY`! Map allowed sort keys via **`Map<String, Comparator<Dto>>`** (or SQL allowlist), and always append a deterministic tie-breaker (`.thenComparingLong(Dto::id)`) so pagination never duplicates or skips rows.',
      },
      {
        type: 'qa',
        title: 'Self-check: Sorting & comparators',
        items: [
          {
            question: 'Why does (a, b) -> a - b break sorting and sometimes throw TimSort IllegalArgumentException?',
            answer: 'Integer subtraction overflows for extreme values (e.g., MIN_VALUE - 1 wraps to MAX_VALUE), violating antisymmetry/transitivity. Always use Integer.compare(a, b) or Comparator.comparingInt.',
          },
          {
            question: 'Why is TimSort preferred over Quicksort for sorting Java objects?',
            answer: 'TimSort is stable (preserves relative order of equal keys, crucial for multi-column sorting), guarantees O(n log n) worst-case time, and runs in O(n) on already- or nearly-sorted input.',
          },
          {
            question: 'Why prefer comparingInt / comparingLong / comparingDouble over comparing for numeric fields?',
            answer: 'The primitive specializations avoid autoboxing every compared key into Integer/Long/Double inside the hot O(n log n) sort loop.',
          },
          {
            question: 'How do you safely sort a list that may contain null elements?',
            answer: 'Wrap the inner comparator with Comparator.nullsFirst(cmp) or Comparator.nullsLast(cmp).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `Comparable` for a single natural order and `Comparator` (`comparingInt`, `thenComparing`, `nullsLast`) for custom sorting.',
          'Never use `a - b` comparators — use `Integer.compare(a, b)` to avoid overflow and `TimSort` contract crashes.',
          'Object sorting uses **stable TimSort** (`O(n log n)` worst, `O(n)` nearly sorted); primitive arrays use Dual-Pivot Quicksort.',
        ],
      },
    ],
  },

  'ch-72-sequenced-immutable': {
    chapterId: 'ch-72-sequenced-immutable',
    summary:
      'Java 21’s Sequenced Collections (JEP 431) unify first/last and reversed() views across List, Deque, LinkedHashSet, TreeSet, LinkedHashMap, and TreeMap. Pair them with immutable List.of/Set.of/Map.of, copyOf() vs unmodifiable wrappers, and Collections utilities.',
    readTime: '13 min read',
    javaVersions: 'Java 9–25',
    blocks: [
      { type: 'heading', id: 'sequenced-collections', text: 'SequencedCollection, SequencedSet & SequencedMap (Java 21, JEP 431)' },
      {
        type: 'paragraph',
        text: '**Simple idea (Java 21+):** Before Java 21, every collection had a *different* way to grab the first or last item. **`SequencedCollection`**, **`SequencedSet`**, and **`SequencedMap`** give them all the same clean methods: **`getFirst()`**, **`getLast()`**, and **`reversed()`**!',
      },
      {
        type: 'code',
        title: 'SequencedAndImmutable.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.SequencedMap;

public class SequencedAndImmutable {
    public static void main(String[] args) {
        // 1. Java 21+: SequencedCollection on List
        List<String> list = new ArrayList<>(List.of("first", "mid", "last"));
        System.out.println(list.getFirst() + " .. " + list.getLast()); // first .. last
        System.out.println("reversed=" + list.reversed());             // live view: [last, mid, first]

        // 2. Java 21+: SequencedMap on LinkedHashMap
        SequencedMap<String, Integer> map = new LinkedHashMap<>();
        map.put("a", 1);
        map.put("b", 2);
        map.putFirst("z", 0); // inserts at head! (UnsupportedOperationException on TreeMap!)
        System.out.println(map.firstEntry() + " | rev=" + map.reversed());

        // 3. Java 9+: compact truly immutable factory methods (NO nulls, NO duplicate keys!)
        List<String> immList = List.of("x", "y");
        Map<String, Integer> immMap = Map.of("k1", 1, "k2", 2); // up to 10 pairs; use Map.ofEntries() for >10

        // 4. Collections.binarySearch: list MUST be sorted first!
        List<Integer> sorted = List.of(10, 20, 30, 40);
        System.out.println("found@=" + Collections.binarySearch(sorted, 30)); // 2
        System.out.println("absent@=" + Collections.binarySearch(sorted, 25)); // -3 => -(insertionPoint) - 1!
        System.out.println(immList + " | " + immMap);
    }
}`,
      },
      { type: 'heading', id: 'of-factories', text: 'List.of() / Set.of() / Map.of() rules & randomization' },
      {
        type: 'list',
        items: [
          '**Zero `null` tolerance (even on lookup!)**: Passing `null` element/key/value throws `NullPointerException` — and **`List.of().contains(null)` / `Map.of().get(null)` also throw `NPE`!** (Contrast: `Collections.emptyList().contains(null)` returns `false`!) `Set.of`/`Map.of` reject duplicates with `IllegalArgumentException`.',
          '**`Map.ofEntries(...)` for > 10 entries**: `Map.of(k1, v1, ...)` has overloads up to 10 pairs; use `Map.ofEntries(Map.entry("a", 1), ...)` beyond that.',
          '**Randomized iteration order**: `Set.of()` and `Map.of()` randomize iteration order per JVM run to prevent callers from depending on accidental hash order.',
          '**Ultra-compact memory**: Internal field-based classes (`List12`, `ListN`) avoid extra `ArrayList` wrapper overhead.',
        ],
      },
      { type: 'heading', id: 'copyof-vs-unmodifiable', text: 'List.copyOf() vs Collections.unmodifiableList()' },
      {
        type: 'table',
        headers: ['Aspect', '`Collections.unmodifiableList(src)`', '`List.copyOf(src)` (Java 10+)'],
        rows: [
          ['Mutability via caller', 'Throws `UnsupportedOperationException`', 'Throws `UnsupportedOperationException`'],
          ['Changes to original `src` visible?', '**YES (live wrapper view!)**', '**NO (independent immutable snapshot!)**'],
          ['`null` elements allowed?', 'Yes (if `src` has them)', 'No (throws `NullPointerException`)'],
          ['Copy cost if `src` is already immutable (`List.of`)', 'Allocates wrapper', '**Zero copy** (returns `src` itself!)'],
        ],
      },
      { type: 'heading', id: 'collections-utils', text: 'Useful Collections utilities & binarySearch formula' },
      {
        type: 'callout',
        variant: 'note',
        title: 'Decoding negative Collections.binarySearch() return values',
        body: 'If the key is missing, `binarySearch()` returns **`-(insertionPoint) - 1`** (always negative — so `0` unambiguously means *found at index 0*!). Recover the insertion point via `int insertAt = -res - 1;` (or `~res`). Also keep handy: `Collections.disjoint(a, b)`, `Collections.frequency(c, o)`, `Collections.nCopies(n, val)`, and `Collections.singletonList(x)` (allows `null`, unlike `List.of(x)`).',
      },
      {
        type: 'subheading',
        text: 'Most-used `java.util.Collections` utility methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Note / Usage'],
        rows: [
          ['`sort(list[, cmp])` / `reverse(list)` / `shuffle(list[, rng])`', 'In-place ordering / randomizing', 'Java 21+ `shuffle` accepts `RandomGenerator`'],
          ['`swap(list, i, j)` / `rotate(list, d)` / `fill(list, v)`', 'Positional list helpers', 'Cleaner & safer than manual index loops'],
          ['`min(c[, cmp])` / `max(c[, cmp])`', 'Single-pass extreme element', 'Throws `NoSuchElementException` if empty'],
          ['`frequency(c, o)` / `disjoint(a, b)`', 'Counts occurrences / checks zero overlap', 'Fast overlap check for role/tag sets'],
          ['`binarySearch(sorted, key[, cmp])`', 'O(log n) lookup', 'Miss = `-(insertionPoint) - 1` (`~res`)'],
          ['`emptyList/Set/Map()` / `singletonList/Map()` / `nCopies(n, v)`', 'Lightweight immutable helpers', 'Zero/minimal allocation defaults'],
          ['`unmodifiable*` / `synchronized*` / `checked*`', 'Live views / mutex / runtime type guard', 'Prefer `List.copyOf()` for defensive snapshots'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Sequenced & immutable collections',
        items: [
          {
            question: 'What is the crucial difference between Collections.unmodifiableList(src) and List.copyOf(src)?',
            answer: 'unmodifiableList returns a read-only view backed by src — mutations to src still show through. List.copyOf returns a genuinely immutable snapshot (and zero-copies if src is already immutable via List.of).',
          },
          {
            question: 'What happens if you call map.putFirst("k", 1) on a TreeMap?',
            answer: 'It throws UnsupportedOperationException because TreeMap orders entries strictly by Comparator/natural ordering, not manual positioning.',
          },
          {
            question: 'If Collections.binarySearch(sorted, key) returns -4, where should key be inserted?',
            answer: 'At index 3 (-(-4) - 1 = 3, or bitwise ~(-4) = 3).',
          },
          {
            question: 'Why does Set.of("a", "b", "c") iterate in a different order across JVM restarts?',
            answer: 'OpenJDK deliberately salts iteration order per JVM process so applications cannot accidentally depend on an unspecified order.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use **Java 21+ `SequencedCollection`/`Set`/`Map`** for `getFirst()`, `getLast()`, and live `reversed()` views.',
          'Prefer `List.of`/`Set.of`/`Map.of` (`Map.ofEntries` for > 10) for compact, truly immutable, null-free collections.',
          'Use **`List.copyOf()`** (snapshot) instead of `Collections.unmodifiableList()` (live view) when protecting defensive boundaries.',
          'Remember `binarySearch()` miss = `-(insertionPoint) - 1` (`~res`).',
        ],
      },
    ],
  },
};
