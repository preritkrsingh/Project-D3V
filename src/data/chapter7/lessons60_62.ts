import type { ChapterLesson } from '../../types/notes';

export const LESSONS_60_62: Record<string, ChapterLesson> = {
  'ch-60-collection-hierarchy': {
    chapterId: 'ch-60-collection-hierarchy',
    summary:
      'Java’s Collections Framework splits into two distinct roots: Collection (List, Set, Queue, Deque) and Map (key-value pairs). Master Iterable, Iterator, bidirectional ListIterator, modCount fail-fast ConcurrentModificationException, and safe removal patterns.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'collection-vs-map', text: 'Two separate roots: Collection vs Map' },
      {
        type: 'paragraph',
        text: 'One of the first Java interview questions: **does `Map` extend `Collection`?** **No!** `Map<K, V>` stores key-value *entries* rather than standalone elements, so it forms its own hierarchy alongside `Collection<E>` (which extends `Iterable<E>`). To iterate a `Map`, you ask for one of its three Collection views: `entrySet()`, `keySet()`, or `values()`.',
      },
      {
        type: 'diagram',
        variant: 'collections-hierarchy-map',
        title: 'Interactive Collections vs Map Hierarchy Explorer',
        caption: 'Select each core interface to inspect its parent chain, key implementations, null/duplicate rules, and default choice.',
      },
      { type: 'heading', id: 'iterable-iterator', text: 'Iterable, Iterator & bidirectional ListIterator' },
      {
        type: 'paragraph',
        text: 'Any type implementing **`Iterable<T>`** works with the enhanced `for-each` loop (which `javac` lowers to calling `iterator()`, `hasNext()`, and `next()`). **`ListIterator<E>`** extends `Iterator<E>` strictly for `List` implementations, adding backward traversal (`hasPrevious()`, `previous()`), cursor indices, and in-place `set(e)` / `add(e)`.',
      },
      {
        type: 'code',
        title: 'IteratorsDemo.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.ListIterator;

public class IteratorsDemo {
    public static void main(String[] args) {
        List<String> items = new ArrayList<>(List.of("a", "b", "c", "d"));

        // 1. Safe removal via Iterator.remove() (NEVER call items.remove() inside for-each!)
        Iterator<String> it = items.iterator();
        while (it.hasNext()) {
            if ("b".equals(it.next())) it.remove(); // removes last element returned by next()
        }

        // 2. Cleaner modern equivalent (Java 8+): removeIf() runs in O(n) on ArrayList!
        items.removeIf("d"::equals);

        // 3. Bidirectional ListIterator (only on List)
        ListIterator<String> lit = items.listIterator(items.size());
        while (lit.hasPrevious()) {
            System.out.print(lit.previous() + " "); // "c a "
        }
        System.out.println("| remaining=" + items);
    }
}`,
      },
      { type: 'heading', id: 'fail-fast-cme', text: 'Fail-fast iterators & ConcurrentModificationException (CME)' },
      {
        type: 'paragraph',
        text: 'Non-concurrent collections (`ArrayList`, `HashMap`, `HashSet`, `LinkedList`) maintain an internal structural counter **`modCount`**. When an iterator is created, it snapshots `expectedModCount = modCount`. If the collection is structurally modified (add/remove/clear) *except through the iterator itself*, the next `next()`/`remove()` call throws **`ConcurrentModificationException`**! **Crucial:** fail-fast is **best-effort for bug detection**, NOT a thread-safety guarantee.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'CME happens even on a single thread — and remove() can appear to "skip" throwing!',
        body: 'In `ArrayList`, removing the *second-to-last* element inside a `for-each` loop makes `cursor == size`, so `hasNext()` returns `false` before `next()` checks `modCount` — silently skipping the last element instead of throwing CME! Never rely on that quirk: use **`removeIf()`**, **`Iterator.remove()`**, or a snapshot collection like `CopyOnWriteArrayList`.',
      },
      { type: 'heading', id: 'fail-fast-vs-fail-safe', text: 'Fail-fast vs weakly consistent vs snapshot iterators' },
      {
        type: 'table',
        headers: ['Iterator model', 'Examples', 'Behavior on concurrent mutation'],
        rows: [
          ['**Fail-fast**', '`ArrayList`, `HashSet`, `HashMap`, `TreeMap`', 'Best-effort `ConcurrentModificationException` on `modCount` mismatch'],
          ['**Weakly consistent**', '`ConcurrentHashMap`, `ConcurrentLinkedQueue`', 'Never throws CME; reflects state at or since iterator creation'],
          ['**Snapshot**', '`CopyOnWriteArrayList`, `CopyOnWriteArraySet`', 'Iterates immutable array snapshot; never throws CME, cannot call `it.remove()`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Hierarchy & iterators',
        items: [
          {
            question: 'Why does Map not extend Collection?',
            answer: 'Collection models a group of single elements (E). Map stores key-value associations (K -> V) with distinct operations (get, put, keySet, entrySet), so it lives at its own root.',
          },
          {
            question: 'Why is list.removeIf(pred) better than Iterator.remove() on an ArrayList?',
            answer: 'Calling Iterator.remove() repeatedly shifts the trailing array left on each deletion (O(n^2) total!). ArrayList.removeIf() compacts matching elements in a single O(n) pass.',
          },
          {
            question: 'Does a fail-fast iterator guarantee thread safety?',
            answer: 'No. modCount is not synchronized or volatile. Fail-fast iterators detect accidental structural modification bugs on a best-effort basis only.',
          },
          {
            question: 'What is the difference between Iterator and ListIterator?',
            answer: 'Iterator works on any Iterable and traverses forward only with remove(). ListIterator works only on Lists and adds backward traversal, indices, set(), and add().',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`Map` does not extend `Collection` or `Iterable` — iterate via `entrySet()`, `keySet()`, or `values()`.',
          'Never mutate a collection directly inside `for-each`; use `removeIf()` (O(n) on `ArrayList`) or `Iterator.remove()`.',
          'Fail-fast `modCount` checks are best-effort bug detectors; use weakly consistent (`ConcurrentHashMap`) or snapshot (`CopyOnWriteArrayList`) collections for concurrency.',
        ],
      },
    ],
  },

  'ch-61-arraylist-linkedlist': {
    chapterId: 'ch-61-arraylist-linkedlist',
    summary:
      'ArrayList dominates almost every Java workload thanks to contiguous Object[] memory and CPU cache locality. Learn exact 1.5x growth math, LinkedList node overhead, why LinkedList rarely beats ArrayList or ArrayDeque, and live subList view traps.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'arraylist-internals', text: 'ArrayList internals & 1.5× resizing math' },
      {
        type: 'paragraph',
        text: '`ArrayList<E>` wraps a contiguous **`Object[] elementData`** array. Calling `new ArrayList<>()` creates a lazy empty shared array (`DEFAULTCAPACITY_EMPTY_ELEMENTDATA`) with **0 allocation** until the first `add()`, which jumps to capacity **10** (contrast: `new ArrayList<>(0)` uses `EMPTY_ELEMENTDATA` and grows `0 → 1`!). On overflow, `grow()` expands capacity by **1.5×** (`oldCapacity + (oldCapacity >> 1)`), yielding **amortized O(1)** appends. Note that `remove()`/`clear()` **never shrink** `elementData` — call `trimToSize()` explicitly if needed.',
      },
      {
        type: 'diagram',
        variant: 'arraylist-vs-linkedlist',
        title: 'Interactive ArrayList vs LinkedList Memory & Cache Locality',
        caption: 'Compare contiguous Object[] storage (CPU prefetcher friendly) against doubly-linked Node objects (pointer chasing + 24B overhead per element).',
      },
      { type: 'heading', id: 'complexity-reality', text: 'Big-O complexity vs real-world CPU cache locality' },
      {
        type: 'table',
        headers: ['Operation', '`ArrayList`', '`LinkedList`', 'Real-world winner'],
        rows: [
          ['`get(index)` / `set(index)`', '**O(1)**', 'O(n) (walks from head/tail)', '`ArrayList` by 100×+'],
          ['`add(e)` (append)', '**O(1) amortized**', 'O(1) (allocates 24 B `Node`!)', '`ArrayList` (fewer allocations & GC)'],
          ['`add(0, e)` / `remove(0)`', 'O(n) (`System.arraycopy`)', 'O(1) relink', '**Use `ArrayDeque`** instead of either!'],
          ['Insert/remove in middle (known pos)', 'O(n) fast SIMD `arraycopy`', 'O(1) *only if iterator already there*, O(n) to find!', '`ArrayList` often wins up to tens of thousands of elements!'],
          ['Memory per element (CompressedOops)', '~4 B (+ spare capacity)', '**~24 B total** (12 B header + 3×4 B refs; 40 B uncompressed)', '`ArrayList` (~5–6× denser!)'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Even the author of LinkedList rarely uses it!',
        body: 'Joshua Bloch (who wrote `java.util.LinkedList`) famously noted: *"Does anyone actually use LinkedList? I wrote it, and I never use it!"* Use **`ArrayList`** for lists and **`ArrayDeque`** for queues/stacks/deques.',
      },
      { type: 'heading', id: 'sublist-view-semantics', text: 'subList() live view semantics & memory-leak trap' },
      {
        type: 'paragraph',
        text: '`list.subList(from, to)` returns a **live backed view**, NOT an independent copy! Mutations through the `subList` modify the original list directly (and vice versa). Calling `list.subList(2, 5).clear()` is an idiomatic O(n) range delete! **Two traps:** (1) structurally modifying the parent directly invalidates the `subList` (next access throws `ConcurrentModificationException`); (2) returning a tiny `subList` from a giant 1M-element list **pins the entire backing array in memory** until copied (`new ArrayList<>(list.subList(...))`).',
      },
      {
        type: 'code',
        title: 'ArrayListAndSubList.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class ArrayListAndSubList {
    public static void main(String[] args) {
        List<String> base = new ArrayList<>(List.of("a", "b", "c", "d", "e"));

        // Live view: clearing the subList removes "c" and "d" from base!
        base.subList(2, 4).clear();
        System.out.println("after range clear: " + base); // [a, b, e]

        // Independent copy (avoids CME & memory retention of huge backing arrays):
        List<String> detached = new ArrayList<>(base.subList(0, 2));
        base.add("z"); // safe because detached is a copy!
        System.out.println("detached=" + detached + ", base=" + base);

        // Remember: ArrayList.ensureCapacity(n) pre-grows; trimToSize() shrinks excess capacity!
        ArrayList<Integer> nums = new ArrayList<>();
        nums.ensureCapacity(100);
        nums.add(1);
        nums.trimToSize();
        System.out.println("size=" + nums.size());
    }
}`,
      },
      { type: 'heading', id: 'remove-overload', text: 'Classic ArrayList<Integer>.remove() overload trap' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'nums.remove(1) removes INDEX 1, not value 1!',
        body: '`List<Integer>` inherits both `remove(int index)` and `remove(Object o)`. Passing a primitive `int` always selects **index removal**; wrap with `nums.remove(Integer.valueOf(1))` to remove the matching element value.',
      },
      {
        type: 'qa',
        title: 'Self-check: ArrayList & LinkedList',
        items: [
          {
            question: 'How does ArrayList grow its internal array when capacity is exceeded?',
            answer: 'It allocates a new array of size oldCapacity + (oldCapacity >> 1) (1.5x growth) and copies elements via Arrays.copyOf. A default ArrayList starts at 0 and jumps to 10 on the first add.',
          },
          {
            question: 'Why does ArrayList usually beat LinkedList even for insertions and deletions?',
            answer: 'ArrayList keeps references contiguous in memory, exploiting CPU cache lines and SIMD arraycopy. LinkedList allocates a 24-byte Node per element scattered on the Heap, causing frequent cache misses and extra GC work.',
          },
          {
            question: 'What happens if you keep a tiny subList(0, 2) of a 1-million-element ArrayList?',
            answer: 'subList() is a live view holding a reference to the parent ArrayList, keeping all 1 million elements alive. Wrap it in new ArrayList<>(...) or List.copyOf(...) to detach.',
          },
          {
            question: 'Which collection should you use instead of LinkedList when you need O(1) addFirst/removeFirst?',
            answer: 'ArrayDeque (circular resizable array, zero per-node allocation, better cache locality).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`ArrayList` grows lazily `0 → 10 → 15 → 22 → ...` (`1.5×`); pre-size when count is known.',
          'Prefer `ArrayList` for lists and `ArrayDeque` for queues/stacks — avoid `LinkedList` in almost all code.',
          '`subList()` is a **live view**: great for `.subList(i, j).clear()`, dangerous for retention and parent mutations.',
          'On `List<Integer>`, use `remove(Integer.valueOf(x))` to delete by value instead of index.',
        ],
      },
    ],
  },

  'ch-62-legacy-cow-lists': {
    chapterId: 'ch-62-legacy-cow-lists',
    summary:
      'CopyOnWriteArrayList trades expensive O(n) write copies for lock-free, CME-free snapshot reads — ideal for listener registries. Also know why legacy Vector/Stack should be avoided and every trap of Arrays.asList().',
    readTime: '12 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'copyonwrite-arraylist', text: 'CopyOnWriteArrayList: lock-free snapshot iteration' },
      {
        type: 'paragraph',
        text: '`CopyOnWriteArrayList<E>` (in `java.util.concurrent`) holds a **`volatile Object[]`** array. Every mutating operation (`add`, `set`, `remove`, `clear`) acquires an internal lock, **copies the entire array**, modifies the copy, and swaps the `volatile` reference atomically. Readers and iterators read the immutable snapshot array with **zero locks** and **never throw `ConcurrentModificationException`**!',
      },
      {
        type: 'code',
        title: 'CopyOnWriteDemo.java',
        language: 'java',
        code: `import java.util.Arrays;
import java.util.Iterator;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

public class CopyOnWriteDemo {
    public static void main(String[] args) {
        CopyOnWriteArrayList<String> listeners = new CopyOnWriteArrayList<>(List.of("L1", "L2"));

        // Snapshot iterator sees ["L1", "L2"] even while list mutates!
        Iterator<String> it = listeners.iterator();
        listeners.add("L3"); // copies entire backing array under lock!
        // it.remove(); // UnsupportedOperationException on snapshot iterators!

        System.out.print("snapshot: ");
        it.forEachRemaining(s -> System.out.print(s + " ")); // L1 L2
        System.out.println("| live=" + listeners);          // [L1, L2, L3]

        // Arrays.asList pitfalls:
        String[] backing = { "x", "y" };
        List<String> fixedView = Arrays.asList(backing);
        fixedView.set(0, "X");       // ALLOWED! Mutates backing[0] too!
        // fixedView.add("z");       // throws UnsupportedOperationException (fixed-size!)
        System.out.println("backing=" + Arrays.toString(backing)); // [X, y]
    }
}`,
      },
      { type: 'heading', id: 'write-amplification', text: 'When CopyOnWriteArrayList shines (and kills performance)' },
      {
        type: 'list',
        items: [
          '**Ideal fit**: Small collections with **99%+ reads and rare writes** — event listeners, observer registries, small routing/filter chains.',
          '**Write amplification trap**: Calling `cowList.add(item)` inside a loop of 10,000 items copies `1 + 2 + ... + 10,000` ≈ **50 million references** (`O(n²)`)! Batch updates via **`addAll()`** (single copy) or build in an `ArrayList` first.',
          '**Compound actions are NOT atomic**: Check-then-act (`if (!list.contains(x)) list.add(x)`) still races — use **`addIfAbsent(x)`** or **`addAllAbsent()`**! Also remember long-lived snapshot iterators pin old backing arrays in memory until finished, and never see writes from other threads.',
        ],
      },
      { type: 'heading', id: 'legacy-vector-stack', text: 'Legacy Vector, Stack & Collections.synchronizedList' },
      {
        type: 'table',
        headers: ['Legacy class', 'Why to avoid', 'Modern replacement'],
        rows: [
          ['`Vector<E>`', 'Every method `synchronized` (slow), grows `2×` (when `capacityIncrement <= 0`), compound check-then-act still unsafe!', '`ArrayList` (single-threaded) or `CopyOnWriteArrayList` / `ConcurrentLinkedQueue`'],
          ['`Stack<E>`', 'Extends `Vector` (exposes `get(i)`/`add(i, e)` breaking LIFO!), synchronized overhead', '`ArrayDeque<E>` (`push`, `pop`, `peek`)'],
          ['`Collections.synchronizedList`', 'Iterating (and iterating a `subList()`!) STILL requires manual `synchronized (wrapper) { ... }`!', '`CopyOnWriteArrayList` (read-heavy) or explicit lock'],
        ],
      },
      { type: 'heading', id: 'arrays-aslist-traps', text: 'Arrays.asList() pitfalls vs List.of()' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Arrays.asList(new int[]{1, 2, 3}) creates List<int[]> of size 1!',
        body: 'Because generics don’t accept primitive `int`, `Arrays.asList(new int[]{1, 2, 3})` treats the whole array as a **single element** (`List<int[]>`, `size() == 1`)! Use `Integer[]` or `IntStream.of(arr).boxed().toList()`. Also contrast `Arrays.asList()` (fixed-size view, **allows `null` and `.set()`**, reflects array changes) with `List.of()` (Java 9+, **fully immutable**, rejects `null` and `.set()`).',
      },
      {
        type: 'qa',
        title: 'Self-check: CopyOnWriteArrayList & legacy lists',
        items: [
          {
            question: 'Why does CopyOnWriteArrayList iterator never throw ConcurrentModificationException?',
            answer: 'It iterates over an immutable snapshot reference of the backing Object[] captured when iterator() was called. Later writes create a new copy rather than mutating the snapshot.',
          },
          {
            question: 'Why should you replace java.util.Stack with ArrayDeque?',
            answer: 'Stack extends synchronized Vector, incurring unnecessary locking and violating LIFO encapsulation by exposing random-access list methods. ArrayDeque is faster and cleaner.',
          },
          {
            question: 'What is the size of Arrays.asList(new int[]{10, 20, 30})?',
            answer: 'Size 1! Because int[] is a single Object reference (not Object[]), Java wraps it as List<int[]> with one element.',
          },
          {
            question: 'How do you safely perform "add only if not already present" on a CopyOnWriteArrayList?',
            answer: 'Use addIfAbsent(element) (atomic under the internal lock) instead of separate contains() + add() calls.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `CopyOnWriteArrayList` only for small, read-heavy listener lists; use `addAll()`/`addIfAbsent()`, never loop single `add()` calls.',
          'Avoid legacy `Vector` and `Stack` — use `ArrayList` and `ArrayDeque`.',
          '`Arrays.asList()` is a fixed-size backed view (allows `null` & `.set()`); `List.of()` is fully immutable and null-hostile.',
        ],
      },
    ],
  },
};
