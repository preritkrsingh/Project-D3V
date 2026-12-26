import type { ChapterLesson } from '../../types/notes';

export const LESSONS_63_66: Record<string, ChapterLesson> = {
  'ch-63-hashset-linkedhashset': {
    chapterId: 'ch-63-hashset-linkedhashset',
    summary:
      'HashSet and LinkedHashSet are thin wrappers around HashMap and LinkedHashMap using a shared dummy PRESENT value. Learn backing Map mechanics, insertion-order maintenance, mutable element hazards, and clean set algebra operations.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'backing-map', text: 'Backing Map architecture (HashSet wraps HashMap)' },
      {
        type: 'paragraph',
        text: '**Simple definition:** **`HashSet`** is just a **`HashMap` in disguise** — it stores your items as keys (so duplicates are impossible and lookups are instant) and ignores the values. It allows one `null` and has no guaranteed order.',
      },
      { type: 'heading', id: 'linkedhashset-order', text: 'LinkedHashSet: insertion order & Java 21 SequencedSet' },
      {
        type: 'paragraph',
        text: '`LinkedHashSet<E>` extends `HashSet<E>` and backs itself with a **`LinkedHashMap`** maintaining a doubly-linked list of entries in **insertion order**. Re-inserting an already-present element does **NOT** move it to the end! In **Java 21+**, `LinkedHashSet` implements `SequencedSet<E>`, adding `addFirst()`, `addLast()`, `getFirst()`, `getLast()`, and `reversed()` — and **unlike `add()`**, `addFirst(e)`/`addLast(e)` *reposition* an already-present element!',
      },
      { type: 'heading', id: 'mutable-element-hazard', text: 'Mutable element hazards (orphaned hash buckets!)' },
      {
        type: 'code',
        title: 'SetAlgebraAndHazards.java',
        language: 'java',
        code: `import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

public class SetAlgebraAndHazards {
    public static void main(String[] args) {
        // Set algebra: always copy into a new Set before mutating!
        Set<String> a = new LinkedHashSet<>(List.of("java", "sql", "git"));
        Set<String> b = Set.of("sql", "docker", "k8s");

        Set<String> union = new LinkedHashSet<>(a);
        union.addAll(b);        // [java, sql, git, docker, k8s]

        Set<String> intersection = new LinkedHashSet<>(a);
        intersection.retainAll(b); // [sql]

        Set<String> difference = new LinkedHashSet<>(a);
        difference.removeAll(b);   // [java, git]

        System.out.println("U=" + union + " | I=" + intersection + " | D=" + difference);

        // Mutable key/element trap (use immutable records for Set elements!):
        Set<StringBuilder> bad = new HashSet<>();
        StringBuilder sb = new StringBuilder("abc");
        bad.add(sb);
        sb.append("XYZ"); // OK only because StringBuilder inherits identity hashCode;
                          // for custom classes overriding hashCode(), contains() becomes FALSE!
        System.out.println("size=" + bad.size());
    }
}`,
      },
      { type: 'heading', id: 'set-algebra-notes', text: 'Practical Set tips & Set.of() vs HashSet' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Deduplicate a List while preserving order in one line',
        body: '`new ArrayList<>(new LinkedHashSet<>(list))` (or `list.stream().distinct().toList()`) preserves first-seen order in O(n) time! For static lookup sets (`Set.of("GET", "POST")`), prefer `Set.of()` (Java 9+): smaller memory footprint, immutable, and rejects duplicates immediately at creation with `IllegalArgumentException`.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: O(1) allowlists & avoiding N+1 queries',
        body: 'Collect unique foreign-key IDs into a **`Set<Long>`** before firing a single batch SQL query (`WHERE id IN (...)`) instead of querying inside a loop! Keep static role/route allowlists in `Set.of(...)` for O(1) `contains()` checks.',
      },
      {
        type: 'qa',
        title: 'Self-check: HashSet & LinkedHashSet',
        items: [
          {
            question: 'How is HashSet implemented internally in the JDK?',
            answer: 'It wraps a HashMap<E, Object>, storing set elements as keys and a single shared static dummy object (PRESENT) as every value.',
          },
          {
            question: 'In LinkedHashSet, if you add("a"), add("b"), then add("a") again, what is the iteration order?',
            answer: '["a", "b"]. Re-inserting an existing element does not affect insertion order in LinkedHashSet.',
          },
          {
            question: 'Why must elements placed in a HashSet have immutable equals()/hashCode() fields?',
            answer: 'Mutating a field involved in hashCode() leaves the element sitting in the wrong hash bucket, causing contains() and remove() to silently return false forever.',
          },
          {
            question: 'How do you compute union, intersection, and difference without mutating the source Sets?',
            answer: 'Copy the left Set into a new HashSet/LinkedHashSet, then call addAll (union), retainAll (intersection), or removeAll (difference).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`HashSet` wraps `HashMap` with a single `PRESENT` sentinel; `LinkedHashSet` preserves insertion order (`SequencedSet` in Java 21+).',
          'Never mutate fields used in `equals()`/`hashCode()` after inserting into a `HashSet`.',
          'Use `addAll` / `retainAll` / `removeAll` on a copy for union, intersection, and difference.',
        ],
      },
    ],
  },

  'ch-64-treeset-enumset': {
    chapterId: 'ch-64-treeset-enumset',
    summary:
      'TreeSet stores sorted elements in a Red-Black Tree (O(log n)) with NavigableSet range queries (floor, ceiling, subSet). EnumSet packs enum flags into a single long bitmask (O(1) bitwise ops), and BitSet handles compact arbitrary boolean vectors.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'treeset-redblack', text: 'TreeSet & Red-Black Tree ordering' },
      {
        type: 'paragraph',
        text: '**Definition:** **`TreeSet`** keeps items **automatically sorted** (like a tidy bookshelf). Lookups and inserts take `O(log n)` time. Care: it considers two items equal when `compareTo()` returns `0` — not `equals()`!',
      },
      { type: 'heading', id: 'navigableset-queries', text: 'NavigableSet queries & live range views' },
      {
        type: 'code',
        title: 'NavigableAndEnumSet.java',
        language: 'java',
        code: `import java.util.BitSet;
import java.util.EnumSet;
import java.util.NavigableSet;
import java.util.Set;
import java.util.TreeSet;

public class NavigableAndEnumSet {
    enum Flag { READ, WRITE, EXEC, DELETE }

    public static void main(String[] args) {
        NavigableSet<Integer> sorted = new TreeSet<>(Set.of(10, 20, 30, 40, 50));
        System.out.println("floor(25)=" + sorted.floor(25));     // 20 (<= 25)
        System.out.println("ceiling(25)=" + sorted.ceiling(25)); // 30 (>= 25)
        System.out.println("lower(20)=" + sorted.lower(20));     // 10 (strictly < 20)
        System.out.println("higher(20)=" + sorted.higher(20));   // 30 (strictly > 20)

        // Live range view: [20, 40] inclusive!
        NavigableSet<Integer> range = sorted.subSet(20, true, 40, true);
        System.out.println("range=" + range); // [20, 30, 40]

        // EnumSet: RegularEnumSet (<=64 constants: 1 long bitmask!) / JumboEnumSet (long[])
        EnumSet<Flag> rw = EnumSet.of(Flag.READ, Flag.WRITE);
        EnumSet<Flag> missing = EnumSet.complementOf(rw);
        System.out.println("EnumSet missing=" + missing); // [EXEC, DELETE]

        // BitSet: compact arbitrary boolean array (1 bit per flag!)
        BitSet bits = new BitSet();
        bits.set(3); bits.set(100);
        System.out.println("BitSet cardinality=" + bits.cardinality() + ", bit3=" + bits.get(3));
    }
}`,
      },
      { type: 'heading', id: 'enumset-internals', text: 'EnumSet bit-vector internals & BitSet' },
      {
        type: 'table',
        headers: ['Class', 'Backing store', 'Element limit', 'Notes'],
        rows: [
          ['`RegularEnumSet` (package-private)', 'Single `long` (`64` bits)', '≤ 64 enum constants', 'Fastest possible `Set` in Java — single CPU bitwise ops!'],
          ['`JumboEnumSet` (package-private)', '`long[]`', '> 64 enum constants', 'Automatically chosen by `EnumSet` factory methods'],
          ['`BitSet`', 'Growable `long[]`', 'Arbitrary non-negative indices', 'Not a `Set<E>`, great for Bloom filters, sieves, compact masks (not thread-safe)'],
        ],
      },
      { type: 'heading', id: 'treeset-traps', text: 'TreeSet range-view & ClassCastException traps' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Two classic TreeSet surprises',
        body: '(1) Adding an element that does **not** implement `Comparable` (without providing a `Comparator`) throws `ClassCastException` right on `add()`. (2) `subSet()` returns a **live backed view** bound by its range — adding `99` to `subSet(20, true, 40, true)` throws `IllegalArgumentException: key out of range`!',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: sliding time windows & role bitmasks',
        body: '`TreeSet.subSet(start, true, end, true)` supports simple in-memory time-window lookups, while **`EnumSet`** cleanly stores compact user permission/feature flags in a single `long` without fragile integer bitmask constants.',
      },
      {
        type: 'qa',
        title: 'Self-check: TreeSet, NavigableSet & EnumSet',
        items: [
          {
            question: 'What is the difference between floor(x) and lower(x) on NavigableSet?',
            answer: 'floor(x) returns the greatest element <= x (inclusive). lower(x) returns the greatest element strictly < x (exclusive). Similarly, ceiling(x) is >= x while higher(x) is > x.',
          },
          {
            question: 'Why is EnumSet faster and more compact than HashSet<MyEnum>?',
            answer: 'EnumSet represents membership as bits inside a single long (for <= 64 enum constants) or long[] (JumboEnumSet), using bitwise AND/OR/shift instead of hashing or entry objects.',
          },
          {
            question: 'How does TreeSet decide whether two elements are duplicates?',
            answer: 'Using compareTo() == 0 (or comparator.compare() == 0), NOT equals(). If a Comparator disagrees with equals(), TreeSet obeys the Comparator.',
          },
          {
            question: 'What happens if you add an out-of-bounds value to sorted.subSet(10, true, 20, true)?',
            answer: 'It throws IllegalArgumentException: key out of range because subSet() is a range-bounded live view of the parent TreeSet.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`TreeSet` gives O(log n) sorted ops via Red-Black Tree; uses `compareTo()/compare() == 0` for duplicates and rejects `null` under natural order.',
          'Know `floor`/`ceiling` (inclusive) vs `lower`/`higher` (exclusive) and `subSet()` live range views.',
          'Always prefer `EnumSet` over `HashSet<MyEnum>` or manual int bit flags; use `BitSet` for dense integer bitmasks.',
        ],
      },
    ],
  },

  'ch-65-queue-arraydeque': {
    chapterId: 'ch-65-queue-arraydeque',
    summary:
      'ArrayDeque is Java’s fast, cache-friendly circular-array double-ended queue — replacing BOTH legacy Stack and LinkedList. Master throwing vs special-value methods (add/remove/element vs offer/poll/peek) and power-of-2 wraparound math.',
    readTime: '12 min read',
    javaVersions: 'Java 6–25',
    blocks: [
      { type: 'heading', id: 'queue-methods', text: 'Queue method pairs: throwing vs special-value' },
      {
        type: 'table',
        headers: ['Operation', 'Throws exception', 'Returns special value (`false`/`null`)', 'When to use'],
        rows: [
          ['Insert', '`add(e)`', '`offer(e)`', 'Prefer `offer()` on bounded queues where full is normal'],
          ['Remove head', '`remove()`', '`poll()`', 'Prefer `poll()` when empty returns `null` cleanly'],
          ['Inspect head', '`element()`', '`peek()`', 'Prefer `peek()` when empty is expected'],
        ],
      },
      { type: 'heading', id: 'circular-array', text: 'Circular array resizing & head/tail wraparound' },
      {
        type: 'paragraph',
        text: '**Simple definition:** **`ArrayDeque`** is a **fast double-ended line** — you can add or remove from the front or back instantly. Use it as your **default Stack and Queue** (it beats both old `Stack` and `LinkedList`!). Note: `null` values are not allowed.',
      },
      {
        type: 'diagram',
        variant: 'arraydeque-circular',
        title: 'Interactive ArrayDeque Circular Ring Buffer',
        caption: 'Click addFirst(), addLast(), and pollFirst() to watch head (H) and tail (T) wrap around the backing array without shifting elements.',
      },
      { type: 'heading', id: 'stack-queue-replacement', text: 'Replacing BOTH Stack & LinkedList with ArrayDeque' },
      {
        type: 'code',
        title: 'ArrayDequeDemo.java',
        language: 'java',
        code: `import java.util.ArrayDeque;
import java.util.Deque;

public class ArrayDequeDemo {
    public static void main(String[] args) {
        // 1. LIFO Stack (replaces legacy java.util.Stack!)
        Deque<String> stack = new ArrayDeque<>();
        stack.push("first");
        stack.push("second");
        System.out.println("pop=" + stack.pop() + ", peek=" + stack.peek()); // second, first

        // 2. FIFO Queue (BFS, task pipelines — faster than LinkedList!)
        Deque<Integer> queue = new ArrayDeque<>();
        queue.offer(10);
        queue.offer(20);
        System.out.println("poll=" + queue.poll() + ", next=" + queue.peek()); // 10, 20

        // 3. Double-ended ops (sliding window max/min monodeque!)
        queue.addFirst(5);
        queue.addLast(30);
        System.out.println("deque=" + queue); // [5, 20, 30]
    }
}`,
      },
      { type: 'heading', id: 'arraydeque-caveats', text: 'Thread safety & null caveats' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'ArrayDeque is NOT thread-safe and rejects null',
        body: 'For concurrent queues, choose **`ConcurrentLinkedQueue`** / **`ConcurrentLinkedDeque`** (lock-free unbounded) or **`ArrayBlockingQueue`** / **`LinkedBlockingQueue`** (blocking producer-consumer). Also remember `ArrayDeque` does **not** implement `List` (no `get(index)`).',
      },
      {
        type: 'subheading',
        text: 'Complete `Deque<E>` method map (head vs tail)',
      },
      {
        type: 'table',
        headers: ['End', 'Throws exception', 'Returns `false` / `null`', 'Stack alias'],
        rows: [
          ['Head insert', '`addFirst(e)`', '`offerFirst(e)`', '`push(e)`'],
          ['Head remove', '`removeFirst()`', '`pollFirst()`', '`pop()`'],
          ['Head inspect', '`getFirst()`', '`peekFirst()`', '`peek()`'],
          ['Tail insert', '`addLast(e)`', '`offerLast(e)`', '`add(e)` / `offer(e)`'],
          ['Tail remove', '`removeLast()`', '`pollLast()`', '—'],
          ['Tail inspect', '`getLast()`', '`peekLast()`', '—'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Queue, Deque & ArrayDeque',
        items: [
          {
            question: 'Why does ArrayDeque forbid null elements?',
            answer: 'Queue/Deque methods poll() and peek() return null to indicate the queue is empty. Allowing null elements would make an empty queue indistinguishable from a queue holding null.',
          },
          {
            question: 'What is the difference between remove()/element() and poll()/peek()?',
            answer: 'remove() and element() throw NoSuchElementException on an empty queue. poll() and peek() return null instead.',
          },
          {
            question: 'Why is ArrayDeque faster than LinkedList for both stacks and queues?',
            answer: 'ArrayDeque stores elements in a contiguous circular array with zero per-element Node allocations and much better CPU cache locality.',
          },
          {
            question: 'Which methods implement LIFO stack semantics on Deque?',
            answer: 'push(e) (delegates to addFirst), pop() (delegates to removeFirst), and peek() (delegates to peekFirst).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `ArrayDeque` as the default LIFO `Stack` and FIFO `Queue` (replaces `Stack` & `LinkedList`).',
          'Know throwing (`add`/`remove`/`element`) vs special-value (`offer`/`poll`/`peek`) pairs.',
          '`ArrayDeque` forbids `null` and is not thread-safe (use `ConcurrentLinkedQueue` / `BlockingQueue` across threads).',
        ],
      },
    ],
  },

  'ch-66-priorityqueue-heaps': {
    chapterId: 'ch-66-priorityqueue-heaps',
    summary:
      'PriorityQueue implements an array-backed binary min-heap (or max-heap via Comparator) giving O(1) peek and O(log n) offer/poll. Master array index math, O(n) heapify construction, Top-K patterns, and the classic iteration-order trap.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'binary-heap-layout', text: 'Min-heap / max-heap layout inside an Object[]' },
      {
        type: 'paragraph',
        text: '**Simple definition:** **`PriorityQueue`** works like an **ER waiting room**: the most urgent (smallest) item *always* comes out first on `poll()`, no matter when it arrived. Pass `Comparator.reverseOrder()` if you want the **largest** item first.',
      },
      { type: 'heading', id: 'complexity-heapify', text: 'Heapify & sift complexity' },
      {
        type: 'table',
        headers: ['Operation', 'Time complexity', 'Mechanism'],
        rows: [
          ['`peek()`', '**O(1)**', 'Reads `queue[0]`'],
          ['`offer(e)` / `add(e)`', '**O(log n)**', 'Appends at end, **siftUp**'],
          ['`poll()`', '**O(log n)**', 'Removes `queue[0]`, moves last to root, **siftDown**'],
          ['`new PriorityQueue<>(collection)`', '**O(n)** (Floyd’s heapify!)', 'Bottom-up `siftDown` from `n/2 - 1` down to `0`'],
          ['`contains(o)` / `remove(o)`', '**O(n)**', 'Linear scan through array!'],
        ],
      },
      { type: 'heading', id: 'top-k-example', text: 'Max-heap & classic Top-K interview pattern' },
      {
        type: 'code',
        title: 'PriorityQueueTopK.java',
        language: 'java',
        code: `import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public class PriorityQueueTopK {
    // Keep a MIN-HEAP of size K to find the K LARGEST elements in O(n log K)!
    static List<Integer> topK(List<Integer> nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(k);
        for (int n : nums) {
            minHeap.offer(n);
            if (minHeap.size() > k) minHeap.poll(); // evicts smallest!
        }
        return minHeap.stream().sorted(Comparator.reverseOrder()).toList();
    }

    public static void main(String[] args) {
        System.out.println("Top 3: " + topK(List.of(4, 15, 2, 99, 7, 42, 11), 3)); // [99, 42, 15]

        // Max-heap: pass Comparator.reverseOrder()
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
        maxHeap.addAll(List.of(5, 1, 9, 3));
        // Draining via poll() yields sorted descending order: 9, 5, 3, 1
        while (!maxHeap.isEmpty()) System.out.print(maxHeap.poll() + " ");
    }
}`,
      },
      { type: 'heading', id: 'iteration-caveat', text: 'The iteration-order trap & comparator overflow' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Iterating PriorityQueue does NOT yield sorted order!',
        body: '`for (var x : pq)` and `pq.toString()` simply walk the internal heap array `queue[0..n-1]`, which is only *heap-ordered* (parent <= children), **NOT sorted**! Always drain with `while (!pq.isEmpty()) pq.poll()` to read in priority order. Also never use `(a, b) -> b - a` (overflows on `Integer.MIN_VALUE`) — use `Comparator.reverseOrder()` or `Integer.compare(b, a)`!',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: K-way merges vs thread-safe scheduling',
        body: '`PriorityQueue` shines for single-threaded **Top-K analytics**, **Dijkstra/A***, and **K-way merging** sorted log/shard streams. Across threads or for delayed retry scheduling, use **`PriorityBlockingQueue`**, **`DelayQueue`**, or **`ScheduledExecutorService`**.',
      },
      {
        type: 'qa',
        title: 'Self-check: PriorityQueue & binary heaps',
        items: [
          {
            question: 'Why does iterating a PriorityQueue with for-each NOT return elements in sorted order?',
            answer: 'Because the iterator walks the backing heap array sequentially. A binary heap only guarantees parent <= children, not global sorted order. Use poll() repeatedly to dequeue in sorted priority order.',
          },
          {
            question: 'What is the time complexity of building a PriorityQueue from an existing Collection vs inserting n items one by one?',
            answer: 'Building via new PriorityQueue<>(collection) uses bottom-up heapify in O(n) time. Calling offer() n times takes O(n log n).',
          },
          {
            question: 'Why use a MIN-heap (not a max-heap) of size K to find the K largest elements?',
            answer: 'The root holds the smallest among the current top K candidates, so when size exceeds K, poll() evicts the weakest candidate in O(log K) — keeping total memory O(K) and time O(n log K).',
          },
          {
            question: 'What happens if you mutate a field used by PriorityQueue’s Comparator after insertion?',
            answer: 'PriorityQueue does not re-heapify when elements mutate externally, silently corrupting the heap invariant. Keep priority keys immutable.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Default `PriorityQueue` is a **min-heap** (`peek()` O(1), `offer`/`poll` O(log n), `contains`/`remove(o)` O(n), heapify O(n)).',
          'Pass `Comparator.reverseOrder()` for max-heap; never write subtraction comparators `(a, b) -> a - b`.',
          'Iterate in priority order via `poll()`, never `for-each`; forbid `null` and keep priority keys immutable.',
        ],
      },
    ],
  },
};
