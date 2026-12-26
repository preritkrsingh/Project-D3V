import type { ChapterLesson } from '../../types/notes';

export const LESSONS_67_69: Record<string, ChapterLesson> = {
  'ch-67-hashmap-basics': {
    chapterId: 'ch-67-hashmap-basics',
    summary:
      'HashMap is Java’s workhorse key-value store with O(1) average lookups. Master modern Java 8+ atomic-style helpers (computeIfAbsent, merge, getOrDefault, putIfAbsent), live collection views (entrySet/keySet/values), null semantics, and immutable key design.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'modern-map-methods', text: 'Modern HashMap methods: computeIfAbsent, merge & getOrDefault' },
      {
        type: 'paragraph',
        text: 'Stop writing verbose `if (!map.containsKey(k)) { map.put(k, new ArrayList<>()); } map.get(k).add(v);` boilerplate! Java 8 added clean, single-lookup helpers (`computeIfAbsent`, `merge`, `putIfAbsent`, `getOrDefault`, `replaceAll`) that are both shorter and faster (only one hash probe!).',
      },
      {
        type: 'code',
        title: 'HashMapModernApi.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class HashMapModernApi {
    public static void main(String[] args) {
        // 1. Group into lists: computeIfAbsent (runs lambda ONLY if key absent or mapped to null!)
        Map<String, List<String>> groups = new HashMap<>();
        groups.computeIfAbsent("backend", k -> new ArrayList<>()).add("Java");
        groups.computeIfAbsent("backend", k -> new ArrayList<>()).add("SQL");

        // 2. Frequency / counter aggregation: merge! (cleaner than getOrDefault + put)
        Map<String, Integer> counts = new HashMap<>();
        for (String word : List.of("java", "go", "java", "rust", "java")) {
            counts.merge(word, 1, Integer::sum); // sets 1 if absent, else adds 1!
        }

        // 3. Iterating: ALWAYS prefer entrySet() (or forEach) over keySet() + map.get(k)!
        counts.forEach((k, v) -> System.out.println(k + "=" + v));
        System.out.println("groups=" + groups);

        // 4. Null semantics: HashMap allows ONE null key and unlimited null values!
        //    (Unlike ConcurrentHashMap, Hashtable, and Map.of() — which throw NPE!)
        Map<String, String> withNulls = new HashMap<>();
        withNulls.put(null, "root");
        withNulls.put("empty", null);
        // Subtle: containsKey("empty") is TRUE even though get("empty") is null!
        System.out.println(withNulls.get(null) + " | hasEmpty=" + withNulls.containsKey("empty"));
    }
}`,
      },
      { type: 'heading', id: 'views-and-traps', text: 'Live views: keySet(), values(), entrySet()' },
      {
        type: 'paragraph',
        text: '`keySet()`, `values()`, and `entrySet()` return **live backed views** of the map — calling `map.values().removeIf(v -> v == 0)` deletes matching entries straight out of the `HashMap`! Adding new entries directly to `keySet()`/`entrySet()` throws `UnsupportedOperationException`.',
      },
      { type: 'heading', id: 'putifabsent-vs-compute', text: 'putIfAbsent() vs computeIfAbsent() & merge() null trap' },
      {
        type: 'table',
        headers: ['Method', 'Evaluates value when key present?', 'When remapping returns `null`'],
        rows: [
          ['`putIfAbsent(k, newObj())`', '**YES (eager argument!)**', 'Treats existing `null` value as absent and overwrites'],
          ['`computeIfAbsent(k, key -> newObj())`', '**NO (lazy lambda!)**', 'Does NOT insert if lambda returns `null`. **Java 9+ trap:** modifying the same `HashMap` recursively inside the lambda throws `ConcurrentModificationException`!'],
          ['`compute(k, (key, val) -> ...)`', 'Always runs lambda', '**Removes** the key if lambda returns `null`'],
          ['`merge(k, v, (oldV, newV) -> ...)`', 'Runs combiner only if existing non-null value', '**Removes** the key if combiner returns `null`; throws `NPE` if `v == null`! (`getOrDefault` returns `null` if key is explicitly mapped to `null`!)'],
        ],
      },
      { type: 'heading', id: 'immutable-keys', text: 'Immutable key design & Map.of() / pre-sizing' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Pre-size HashMap correctly (Java 19+ HashMap.newHashMap!)',
        body: 'Calling `new HashMap<>(100)` rounds capacity up to power-of-2 **`128`**, so it **still resizes at `96` entries** (`128 * 0.75`)! In **Java 19+**, use **`HashMap.newHashMap(100)`** (calculates `ceil(100 / 0.75) = 134` → rounds up to power-of-2 `256`). And always use immutable types (`String`, `Integer`, `UUID`, `record`) as keys so `hashCode()` never changes after insertion!',
      },
      {
        type: 'subheading',
        text: 'Most-used `Map<K, V>` methods cheat sheet',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / common usage'],
        rows: [
          ['`get(k)` / `getOrDefault(k, def)`', 'Reads value or fallback (if absent)', 'Counters, config lookups, DTO joins'],
          ['`put(k, v)` / `putAll(m)` / `putIfAbsent(k, v)`', 'Inserts/overwrites (note `putIfAbsent` eager!)', 'Building lookup indexes (`Map<Long, User>`)'],
          ['`computeIfAbsent(k, fn)` / `compute(k, fn)`', 'Lazy create / unconditional update (`null` removes)', 'Grouping into `List`/`Set` buckets'],
          ['`merge(k, v, remapper)`', 'Combines new value with existing', 'Word/metric counters (`merge(k, 1, Integer::sum)`)'],
          ['`replace(k, v)` / `replace(k, old, new)` / `replaceAll`', 'Updates existing entries only', 'Conditional state updates'],
          ['`remove(k)` / `remove(k, v)`', 'Deletes by key (or exact pair)', 'Safe conditional eviction'],
          ['`containsKey(k)` / `containsValue(v)`', 'O(1) key check / O(n) value scan', 'Use `containsKey` to distinguish missing vs `null`'],
          ['`entrySet()` / `keySet()` / `values()` / `forEach`', 'Live views & single-pass iteration', 'Always iterate `entrySet()` / `forEach`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: HashMap basics & views',
        items: [
          {
            question: 'Why should you iterate entrySet() instead of keySet() calling map.get(key)?',
            answer: 'Calling map.get(key) inside a keySet() loop performs an extra hash lookup on every single entry. entrySet() (or map.forEach) gives you both key and value directly in one pass.',
          },
          {
            question: 'What is the difference between putIfAbsent(k, build()) and computeIfAbsent(k, x -> build())?',
            answer: 'putIfAbsent evaluates build() eagerly even if the key is already present. computeIfAbsent calls the mapping lambda lazily only when the key is absent (or mapped to null).',
          },
          {
            question: 'What happens if the remapping function in map.merge() or map.compute() returns null?',
            answer: 'HashMap removes the entry for that key (if present), or leaves it absent.',
          },
          {
            question: 'Why does new HashMap<>(100) still trigger a resize before reaching 100 entries?',
            answer: 'With the default load factor of 0.75, the resize threshold is 100 * 0.75 (or rounded power-of-2 capacity 128 * 0.75 = 96). Use HashMap.newHashMap(100) (Java 19+) to avoid resizing.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `computeIfAbsent` (lazy) for grouping, `merge` for counters/sums, and `entrySet()`/`forEach()` for iteration.',
          '`HashMap` permits one `null` key and unlimited `null` values; `keySet()`/`values()`/`entrySet()` are live backed views.',
          'Always use immutable keys and pre-size via `HashMap.newHashMap(expected)` (Java 19+).',
        ],
      },
    ],
  },

  'ch-68-hashmap-internals': {
    chapterId: 'ch-68-hashmap-internals',
    summary:
      'Go inside OpenJDK’s HashMap: hash() XOR bit perturbation, power-of-2 table masking, Java 8+ Red-Black Tree bucket treeification (8 / 6 / 64 constants), load factor 0.75, and lock-free power-of-2 resize rehashing.',
    readTime: '15 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'hash-perturbation', text: 'hash() bit perturbation & power-of-2 index masking' },
      {
        type: 'paragraph',
        text: '**Simple idea:** **`HashMap`** stores data in numbered **buckets** (like lockers). It uses the key’s `hashCode()` to jump straight to the right locker in one step (`O(1)` average) instead of searching the whole list!',
      },
      { type: 'heading', id: 'bucket-treeification', text: 'Java 8+ bucket treeification (8 / 6 / 64)' },
      {
        type: 'paragraph',
        text: 'If too many keys accidentally land in the **same bucket** (`8` items once the map has `64+` buckets), Java upgrades that bucket from a slow chain into a **sorted tree** — keeping lookups fast even in the worst case!',
      },
      {
        type: 'diagram',
        variant: 'hashmap-bucket-tree',
        title: 'Interactive HashMap Bucket State & Treeification Thresholds',
        caption: 'Toggle bucket sizes and table capacities to see exact OpenJDK constants (8, 6, 64) and worst-case lookup complexity.',
      },
      { type: 'heading', id: 'resize-rehashing', text: 'Load factor 0.75 & clever Java 8+ resize split' },
      {
        type: 'paragraph',
        text: 'When `size > capacity * loadFactor` (default **`0.75f`**, trading ~25% extra memory for low collision rate), `HashMap` doubles `table.length` (`oldCap << 1`). Because capacity doubles as a power of 2, each existing node either **stays at index `i`** (`(e.hash & oldCap) == 0`) or moves to **`i + oldCap`** — no full recomputation of `hashCode()` needed! Java 8 also switched insertion from **head-insertion** (which caused infinite loops in Java 7 concurrent resizing!) to **tail-insertion**.',
      },
      {
        type: 'code',
        title: 'HashMapIndexMath.java',
        language: 'java',
        code: `public class HashMapIndexMath {
    // Exact OpenJDK HashMap.hash() perturbation formula
    static int spread(Object key) {
        int h;
        return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
    }

    public static void main(String[] args) {
        int cap = 16; // power of 2
        int h = spread("Project-D3V");
        int idx = (cap - 1) & h; // fast equivalent of h % cap for positive powers of 2!
        System.out.println("spread=" + h + ", bucket(16)=" + idx);

        // When capacity doubles 16 -> 32, the node only checks ONE bit (h & 16)!
        int nextIdx = ((h & cap) == 0) ? idx : idx + cap;
        System.out.println("bucket(32)=" + nextIdx + " (verify=" + ((32 - 1) & h) + ")");
    }
}`,
      },
      { type: 'heading', id: 'not-thread-safe', text: 'Collision attacks, tie-breaking & thread safety' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Why HashMap is NOT thread-safe (even with tail-insertion!)',
        body: 'Although Java 8 eliminated Java 7’s infamous infinite loop during concurrent resize, **`HashMap` is still completely unsafe across threads** — concurrent puts lose updates, corrupt tree links, or return stale nulls. Use **`ConcurrentHashMap`** for concurrent access (and note: a `TreeNode` bin orders colliding keys by `hash`, then `Comparable` if implemented, then `System.identityHashCode`).',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: pre-sizing bulk indexes & DoS awareness',
        body: 'When indexing a DB query result (`List<User>` of size `n`) into a `Map<Long, User>`, initialize **`HashMap.newHashMap(n)`** (Java 19+) to skip repeated resizing/rehashing! Also bound untrusted JSON/query-parameter map sizes to prevent memory exhaustion.',
      },
      {
        type: 'qa',
        title: 'Self-check: HashMap internals',
        items: [
          {
            question: 'What does HashMap.hash(key) do with (h ^ (h >>> 16)) and why?',
            answer: 'It XORs the upper 16 bits of hashCode() into the lower 16 bits. Because bucket indexing masks with (table.length - 1), small tables would otherwise ignore upper bits and suffer more collisions.',
          },
          {
            question: 'If a single bucket reaches 8 nodes when table.length is 16, does HashMap immediately convert it to a Red-Black Tree?',
            answer: 'No. MIN_TREEIFY_CAPACITY is 64, so HashMap doubles the table (resize) instead of treeifying until table.length >= 64.',
          },
          {
            question: 'Why is UNTREEIFY_THRESHOLD (6) lower than TREEIFY_THRESHOLD (8)?',
            answer: 'The hysteresis gap prevents repeatedly converting a bucket between linked list and Red-Black Tree when inserts and deletes hover around 8.',
          },
          {
            question: 'How does HashMap move entries when doubling capacity from 16 to 32?',
            answer: 'Every entry either stays at index i if (e.hash & 16) == 0, or moves to i + 16 if non-zero — avoiding recomputing hashCode().',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Table length is always a power of 2: index = `(n - 1) & ((h = hashCode()) ^ (h >>> 16))`.',
          'Constants: `DEFAULT_INITIAL_CAPACITY=16`, `LOAD_FACTOR=0.75f`, `TREEIFY=8`, `UNTREEIFY=6`, `MIN_TREEIFY_CAPACITY=64`.',
          'Resize checks a single bit `(hash & oldCap)`; tail-insertion fixed Java 7’s infinite loop, yet `HashMap` is **still not thread-safe**.',
        ],
      },
    ],
  },

  'ch-69-linkedhashmap-lru': {
    chapterId: 'ch-69-linkedhashmap-lru',
    summary:
      'LinkedHashMap adds a doubly-linked list across HashMap entries for predictable insertion order OR access order (LRU caches!). Learn removeEldestEntry(), bounded LRU caveats, and Java 21 SequencedMap integration.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'insertion-vs-access', text: 'Insertion order vs access order (`accessOrder = true`)' },
      {
        type: 'paragraph',
        text: '**Definition:** **`LinkedHashMap`** is a `HashMap` that **remembers order**. By default it keeps **insertion order**. Pass `true` for `accessOrder`, and every `get()` moves that item to the back — giving you an easy **LRU (least-recently-used) cache**!',
      },
      { type: 'heading', id: 'lru-cache-pattern', text: 'Bounded LRU cache via removeEldestEntry()' },
      {
        type: 'code',
        title: 'SimpleLruCache.java',
        language: 'java',
        code: `import java.util.LinkedHashMap;
import java.util.Map;

public class SimpleLruCache {
    static final class LruCache<K, V> extends LinkedHashMap<K, V> {
        private final int maxEntries;

        LruCache(int maxEntries) {
            // accessOrder = true enables LRU reordering on get()/put()!
            super(16, 0.75f, true);
            this.maxEntries = maxEntries;
        }

        @Override
        protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
            return size() > maxEntries;
        }
    }

    public static void main(String[] args) {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.get("a");     // promotes "a" to most-recently-used!
        cache.put("c", 3);  // evicts "b" (least-recently-used)!
        System.out.println("cache=" + cache); // {a=1, c=3}
    }
}`,
      },
      { type: 'heading', id: 'sequenced-map-21', text: 'Java 21+ SequencedMap integration' },
      {
        type: 'paragraph',
        text: 'Since **Java 21 (JEP 431)**, `LinkedHashMap` implements **`SequencedMap<K, V>`**, adding **`firstEntry()`**, **`lastEntry()`**, **`pollFirstEntry()`**, **`pollLastEntry()`**, **`putFirst(k, v)`**, **`putLast(k, v)`**, and **`reversed()`** (note: `putFirst`/`putLast` throw `UnsupportedOperationException` on `TreeMap` because order is determined by comparator!).',
      },
      { type: 'heading', id: 'lru-thread-safety', text: 'Concurrency & production cache caveat' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'In accessOrder=true mode, even get() is a structural mutation!',
        body: 'Because `get()` relinks the doubly-linked list (and increments `modCount`, throwing `CME` even single-threaded if called while iterating!), **concurrent `get()` calls without locking corrupt `LinkedHashMap`!** (A read lock is NOT enough — use an exclusive lock or `Collections.synchronizedMap`.) For real production caches needing TTL, size weights, async refresh, and lock-free concurrency, use **Caffeine** instead of hand-rolling `LinkedHashMap`.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend note: JSON ordering & real production caches',
        body: 'Jackson deserializes generic JSON objects into **`LinkedHashMap`** by default to preserve field order. For real server caches (TTL, size bounds, hit-rate metrics, concurrent reads), always use **Caffeine** (`Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(...).build()`) instead of a synchronized `LinkedHashMap`.',
      },
      {
        type: 'qa',
        title: 'Self-check: LinkedHashMap & LRU caches',
        items: [
          {
            question: 'What does the 3rd boolean argument in new LinkedHashMap<>(16, 0.75f, true) control?',
            answer: 'accessOrder. When false (default), entries stay in insertion order. When true, entries reorder on access (get/put/compute), placing the most recently used entry at the tail.',
          },
          {
            question: 'Why is a ReadWriteLock read lock NOT safe for get() on an access-ordered LinkedHashMap?',
            answer: 'Because accessOrder=true makes get() mutate the internal doubly-linked list pointers — it is a write operation structurally.',
          },
          {
            question: 'What hook method turns LinkedHashMap into a bounded LRU cache?',
            answer: 'Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) to return size() > maxEntries.',
          },
          {
            question: 'What Java 21+ library should you prefer over LinkedHashMap for a high-concurrency production cache?',
            answer: 'Caffeine (supports W-TinyLFU eviction, TTLs, memory-safe sizing, and lock-free high concurrency).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`LinkedHashMap` maintains insertion order (`accessOrder=false`) or LRU access order (`accessOrder=true`).',
          'Override `removeEldestEntry()` for simple single-threaded LRU caches; use **Caffeine** in production.',
          'Remember `get()` mutates pointers when `accessOrder=true`; Java 21+ adds `SequencedMap` (`firstEntry`/`lastEntry`/`reversed`).',
        ],
      },
    ],
  },
};
