import type { ChapterLesson } from '../../types/notes';

export const LESSONS_09_10: Record<string, ChapterLesson> = {
  'ch-9-loops-jumps': {
    chapterId: 'ch-9-loops-jumps',
    summary:
      'Master every repetition structure in Java before moving to arrays: for loop execution order, while vs do-while, break vs continue, labeled jumps for breaking nested loops cleanly, infinite-loop and off-by-one invariants, and floating-point loop counter traps.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'three-core-loops', text: 'The three core loops & exact execution order' },
      {
        type: 'paragraph',
        text: 'Loops repeat a block of statements while a boolean condition stays `true`. Pick the loop that communicates your intent clearly to the next reader. *(Note: Java also has an enhanced `for-each` loop for iterating collections and arrays — we introduce it right alongside arrays in **Lesson 10** so nothing is used before you learn it.)*',
      },
      {
        type: 'table',
        headers: ['Loop', 'Condition checked', 'Minimum runs', 'Best used when'],
        rows: [
          ['`for (init; cond; update)`', 'Before each iteration', '0', 'You know the iteration count, index range, or step size upfront'],
          ['`while (cond)`', 'Before each iteration', '0', 'You repeat until an external state or condition flips'],
          ['`do { ... } while (cond);`', 'After each iteration', '**1**', 'The body MUST execute at least once (retry loops, menu prompts)'],
        ],
      },
      {
        type: 'diagram',
        variant: 'for-loop-flow',
        title: 'Exact execution order of a for loop',
        caption: 'Click "Next step" or any stage box to trace how a for loop runs init → cond → body → update → cond.',
      },
      {
        type: 'code',
        title: 'for, while, and do-while side by side',
        language: 'java',
        code: `// 1. Standard for loop (multiple init/update vars allowed via commas!)
for (int i = 0, j = 10; i < j; i++, j--) {
    System.out.println(i + " <-> " + j);
}

// 2. while loop (check FIRST -> runs 0 times if condition starts false)
int n = 100;
while (n > 1) {
    n /= 2;
}
System.out.println("Final n: " + n); // 1

// 3. do-while loop (runs body FIRST -> trailing semicolon required!)
int attempt = 0;
do {
    attempt++;
    System.out.println("Attempt " + attempt);
} while (attempt < 1); // condition is false, yet body STILL ran once!`,
      },

      { type: 'heading', id: 'break-and-continue', text: '`break`, `continue` & the `while` trap' },
      {
        type: 'paragraph',
        text: 'Inside a loop:',
      },
      {
        type: 'list',
        items: [
          '**`break;`** exits the **innermost enclosing loop** (or classic `switch`) immediately and resumes at the first statement after it.',
          '**`continue;`** skips the *rest of the current iteration* and jumps straight to the next cycle — in a `for` loop, it **does** run the `update` step (`i++`); in a `while` loop, it jumps directly back to checking the condition!',
        ],
      },
      {
        type: 'code',
        title: 'The infinite-loop bug with continue inside a while loop',
        language: 'java',
        code: `// BUG: when i == 2, continue jumps over i++, spinning FOREVER at i == 2!
/*
int i = 0;
while (i < 5) {
    if (i == 2) continue;  // INFINITE LOOP!
    System.out.println(i);
    i++;
}
*/

// SAFE in a for loop because i++ runs right after continue:
for (int i = 0; i < 5; i++) {
    if (i == 2) continue;
    System.out.print(i + " "); // 0 1 3 4
}

// SAFE in while loop: increment BEFORE continue
int k = 0;
while (k < 5) {
    k++;
    if (k == 3) continue;
    System.out.print(k + " "); // 1 2 4 5
}`,
      },

      { type: 'heading', id: 'labeled-jumps', text: 'Labeled `break` & `continue` for nested loops' },
      {
        type: 'paragraph',
        text: 'An unlabeled `break` only leaves the **inner** loop. Instead of inventing clumsy `boolean found = false;` flags checked on every level, Java lets you attach a **label** (`outer:`) before an outer loop and break/continue directly to it — or even cleaner, extract the nested loop into a **method** and use `return`.',
      },
      {
        type: 'code',
        title: 'Labeled break vs extracting a method (preferred)',
        language: 'java',
        code: `// Option A: labeled break exits BOTH loops instantly
outer:
for (int row = 0; row < 4; row++) {
    for (int col = 0; col < 4; col++) {
        if (row == 2 && col == 1) {
            System.out.println("Found target at " + row + "," + col);
            break outer; // jumps straight past the outer loop!
        }
    }
}

// Option B (even cleaner in real code): put loops in a helper method and return early!
// See Lesson 11 · Methods.

// Labeled continue skips to the next iteration of the OUTER loop:
outer:
for (int r = 1; r <= 3; r++) {
    for (int c = 1; c <= 3; c++) {
        if (c == r) {
            System.out.println();
            continue outer; // jumps directly to r++
        }
        System.out.print(r + "," + c + " ");
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Unreachable loop code & accidental semicolons',
        body: 'Watch out for **`for (int i = 0; i < 5; i++); { ... }`** — that stray semicolon ends the loop with an **empty body**! The `{ ... }` block runs just once afterward, and `i` isn’t even in scope there.',
      },

      { type: 'heading', id: 'loop-traps', text: 'Common loop pitfalls & off-by-one invariants' },
      {
        type: 'list',
        items: [
          '**Half-open intervals `[0, n)`**: prefer `for (int i = 0; i < n; i++)` over `i <= n - 1`. The loop runs exactly **`n`** times and aligns seamlessly with 0-based indexing in Lesson 10.',
          '**Never control loops with `float` / `double`**: `for (double d = 0.0; d != 1.0; d += 0.1)` **loops forever** because IEEE 754 `0.1` accumulates rounding drift (`0.9999999999999999 != 1.0`)! Always loop with an `int` counter.',
          '**Infinite loops intentionally**: `while (true)` (or `for (;;)`) is idiomatic for server accept loops or REPLs — make sure there is a guaranteed `break`, `return`, or exception exit.',
          '**Integer overflow loop**: `for (byte b = 0; b <= 127; b++)` **NEVER terminates**! After `127`, `b++` wraps to `-128`, which is still `<= 127`!',
        ],
      },
      {
        type: 'code',
        title: 'Safe integer counter replacing broken double loop',
        language: 'java',
        code: `// WRONG: floating-point accumulation drift
// for (double x = 0.0; x <= 1.0; x += 0.1) { ... }  // may stop at 0.9!

// RIGHT: integer counter scaled on read
for (int step = 0; step <= 10; step++) {
    double x = step / 10.0;
    System.out.printf("%.1f ", x);
}
// Output: 0.0 0.1 0.2 0.3 0.4 0.5 0.6 0.7 0.8 0.9 1.0`,
      },

      {
        type: 'callout',
        variant: 'note',
        title: 'Unreachable statement rule: `while (false)` vs `if (false)`',
        body: 'Writing **`while (false) { ... }`** is a **compile error** (`unreachable statement`) because the compiler proves the body can never run. By contrast, **`if (false) { ... }`** intentionally *does* compile to support conditional debug flags.',
      },

      {
        type: 'code',
        title: 'Backend usage: bounded retry & batch-chunking loops',
        language: 'java',
        code: `// 1. Always bound retries (never while(true) on network calls!)
int maxAttempts = 3;
long delayMs = 100;
for (int attempt = 1; attempt <= maxAttempts; attempt++) {
    boolean ok = (attempt == 3); // simulate remote call
    if (ok) {
        System.out.println("Succeeded on attempt " + attempt);
        break;
    }
    // Exponential backoff before retry: 100ms, 200ms (add jitter in prod!)
    delayMs *= 2;
}

// 2. Processing large ID arrays/lists in fixed DB batch sizes
int total = 250;
int batchSize = 100;
for (int start = 0; start < total; start += batchSize) {
    int end = Math.min(start + batchSize, total); // [0,100), [100,200), [200,250)
    System.out.println("Batch [" + start + ", " + end + ")");
}`,
      },

      { type: 'heading', id: 'self-check-ch9', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 9)',
        items: [
          {
            question: 'Why does `for (byte b = 0; b <= Byte.MAX_VALUE; b++)` run forever?',
            answer: 'Because `Byte.MAX_VALUE` is `127`. Every possible `byte` value (`-128..127`) satisfies `b <= 127`! After `b = 127`, `b++` silently wraps to `-128` via two’s complement.',
          },
          {
            question: 'Inside a `for` loop, does `continue` skip the update expression (`i++`)?',
            answer: 'No. **`continue`** skips the remaining body statements and **still executes `i++`**, then re-evaluates the condition. Only in `while`/`do-while` can `continue` accidentally skip your manual increment.',
          },
          {
            question: 'What does `for (;;) { break; }` do?',
            answer: 'It is a valid infinite-loop form equivalent to `while (true)` — omitting init, condition (defaults to `true`), and update. The `break;` immediately exits on the first pass.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch9', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`for` order: **init → check → body → update → check ...**; prefer half-open `[0, n)` bounds.',
          '`while` checks before running (0+ times); `do-while` checks after running (1+ times, needs trailing `;`).',
          '`break` exits the innermost loop; `continue` skips to next iteration (beware skipping `i++` inside `while`).',
          'Use labeled `break outer;` or extract a helper method with `return` for clean nested exits.',
          'Never loop with `double` equality or `byte` `<= 127` conditions.',
        ],
      },
    ],
  },

  'ch-10-arrays': {
    chapterId: 'ch-10-arrays',
    summary:
      'Learn how Java stores ordered fixed-length data in memory: 1D & multidimensional arrays, Heap vs Stack reference layout, the enhanced for-each loop (and when NOT to use it), jagged arrays, runtime bounds checking, shallow vs deep copying, and essential java.util.Arrays utilities.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'array-mental-model', text: 'What an array is in memory (reference + contiguous heap)' },
      {
        type: 'paragraph',
        text: '**Definition:** An **array** is a row of **fixed-size lockers** in memory, all holding the same type. Once created, you cannot grow or shrink it. Read its size with **`.length`** (no parentheses!).',
      },
      {
        type: 'diagram',
        variant: 'array-heap-layout',
        title: 'Stack reference pointing to a contiguous Heap array object',
        caption: 'Click any cell [0]–[3] to inspect nums[i] and its byte offset inside the contiguous Heap block.',
      },
      {
        type: 'code',
        title: 'Declaring, allocating, and initializing arrays',
        language: 'java',
        code: `// 1. Allocate with fixed size -> auto-filled with default values (0, false, null)
int[] zeros = new int[4];              // [0, 0, 0, 0]

// 2. Shorthand literal initializer (ONLY allowed on the declaration line!)
int[] primes = {2, 3, 5, 7, 11};

// 3. Anonymous array expression (works anywhere: reassignment, method args)
primes = new int[] {13, 17, 19};
System.out.println("Length: " + primes.length); // 3 (field, NOT method!)
System.out.println("First:  " + primes[0]);     // 13
System.out.println("Last:   " + primes[primes.length - 1]); // 19

// Note: C-style 'int scores[];' compiles, but idiomatic Java puts [] on the TYPE:
int[] scores = new int[10]; // PREFERRED`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Bounds checking & `ArrayIndexOutOfBoundsException`',
        body: 'Valid indexes run from **`0`** to **`arr.length - 1`**. Accessing `arr[-1]` or `arr[arr.length]` is checked at runtime by the JVM and throws **`ArrayIndexOutOfBoundsException`** (preventing C-style buffer-overflow memory corruption). Negative sizes (`new int[-1]`) throw **`NegativeArraySizeException`**.',
      },

      { type: 'heading', id: 'enhanced-for-each', text: 'The enhanced `for-each` loop (Java 5+)' },
      {
        type: 'paragraph',
        text: 'Now that you have an array, Java’s **enhanced `for-each` loop** gives you a crisp, off-by-one-proof way to visit every element in order from index `0` to `length - 1`.',
      },
      {
        type: 'code',
        title: 'for-each reads every element — but CANNOT reassign primitive slots!',
        language: 'java',
        code: `int[] prices = {10, 20, 30};

// Clean read-only traversal
int sum = 0;
for (int price : prices) {
    sum += price;
}
System.out.println("Sum = " + sum); // 60

// CLASSIC TRAP: modifying 'price' only modifies the LOCAL COPY, NOT the array!
for (int price : prices) {
    price = price * 2; // DOES NOT CHANGE prices[]!
}
System.out.println(java.util.Arrays.toString(prices)); // Still [10, 20, 30]!

// To overwrite array elements, use a classic indexed for loop:
for (int i = 0; i < prices.length; i++) {
    prices[i] *= 2;
}
System.out.println(java.util.Arrays.toString(prices)); // Now [20, 40, 60]`,
      },
      {
        type: 'table',
        headers: ['Use case', 'Classic `for (int i = ...)`', 'Enhanced `for (T x : arr)`'],
        rows: [
          ['Read all elements forward', 'More verbose, risk of `<=` bug', '**Best choice** — clean and safe'],
          ['Need the index `i`', '**Required**', 'Not available'],
          ['Replace elements (`arr[i] = ...`)', '**Required**', 'Only updates local copy'],
          ['Iterate backward / step by 2', '**Required**', 'Always forward by 1'],
          ['Iterate two arrays in parallel', '**Required**', 'Single array only'],
        ],
      },

      { type: 'heading', id: 'multidimensional-jagged', text: '2D & jagged arrays (arrays of arrays)' },
      {
        type: 'paragraph',
        text: 'Java does **not** have true flat rectangular C-style matrices. A **`int[][]`** is literally an **array of references**, where each slot points to its own separate `int[]` array on the Heap. That means rows can even have **different lengths** (a **jagged array**)!',
      },
      {
        type: 'code',
        title: 'Rectangular 2D matrix vs jagged array',
        language: 'java',
        code: `// 3x3 rectangular grid (outer length 3, each inner length 3)
int[][] grid = {
    {1, 2, 3},
    {4, 5, 6},
    {7, 8, 9}
};

// Jagged array: each row allocated independently with different sizes!
int[][] triangle = new int[3][];
triangle[0] = new int[1]; // [0]
triangle[1] = new int[2]; // [0, 0]
triangle[2] = new int[3]; // [0, 0, 0]

// Traversing safely: ALWAYS use row.length (never assume square!)
for (int[] row : triangle) {
    for (int cell : row) {
        System.out.print(cell + " ");
    }
    System.out.println();
}`,
      },

      { type: 'heading', id: 'aliasing-copying-arrays-util', text: 'Aliasing, copying & `java.util.Arrays` essentials' },
      {
        type: 'paragraph',
        text: 'Writing `int[] b = a;` does **not** make a copy — both names point to the **same lockers**. Changing `b[0]` also changes `a[0]`! Use `Arrays.copyOf()` for a real copy, `Arrays.toString()` to print, and `Arrays.equals()` to compare contents.',
      },
      {
        type: 'code',
        title: 'Copy, print, compare, sort, and search arrays correctly',
        language: 'java',
        code: `import java.util.Arrays;

int[] original = {40, 10, 30, 20};

// TRUE independent copy (changes to copy do NOT touch original!)
int[] copy = Arrays.copyOf(original, original.length);
int[] slice = Arrays.copyOfRange(original, 1, 3); // [10, 30] — end index exclusive!

// Printing & comparing contents (NOT == or .equals()!)
System.out.println(original);                      // [I@6f539caf (useless identity string!)
System.out.println(Arrays.toString(original));     // [40, 10, 30, 20]
System.out.println(Arrays.equals(original, copy)); // true

// Sorting & binary search (array MUST be sorted first!)
Arrays.sort(copy);                                 // in-place Dual-Pivot Quicksort -> [10, 20, 30, 40]
int idx = Arrays.binarySearch(copy, 30);           // 2
int miss = Arrays.binarySearch(copy, 25);          // -(insertionPoint) - 1 = -3

// Fill & mismatch (Java 9+)
int[] filled = new int[4];
Arrays.fill(filled, -1);                           // [-1, -1, -1, -1]

// For 2D+ arrays, use deepToString & deepEquals!
int[][] m1 = {{1, 2}, {3, 4}};
int[][] m2 = {{1, 2}, {3, 4}};
System.out.println(Arrays.equals(m1, m2));         // FALSE (compares inner row references!)
System.out.println(Arrays.deepEquals(m1, m2));     // TRUE
System.out.println(Arrays.deepToString(m1));       // [[1, 2], [3, 4]]`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: '`ArrayStoreException` & returning `new T[0]` instead of `null`',
        body: 'Arrays are **covariant**: `Object[] arr = new String[2];` compiles, yet writing `arr[0] = 42;` crashes at runtime with **`ArrayStoreException`**! Also, prefer returning an empty array (`new String[0]`) instead of `null` so callers can loop safely without null checks.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Shallow copy warning on 2D & object arrays',
        body: '`grid.clone()` or `Arrays.copyOf(grid, grid.length)` on an `int[][]` only copies the **outer array of row references** — modifying `copy[0][0]` still mutates `grid[0][0]`! To deep-copy a 2D array, copy each inner row in a loop.',
      },
      {
        type: 'subheading',
        text: 'Complete `java.util.Arrays` & `System.arraycopy` method reference',
      },
      {
        type: 'table',
        headers: ['Method', 'Purpose', 'Example'],
        rows: [
          ['`Arrays.toString(a)` / `deepToString(m)`', 'Readable string for 1D or nested arrays', '`Arrays.toString(new int[]{1, 2})` → `"[1, 2]"`'],
          ['`Arrays.equals(a, b)` / `deepEquals(m1, m2)`', 'Element-by-element equality check', '`Arrays.equals(a, b)` → `true`'],
          ['`Arrays.compare(a, b)`', 'Lexicographic comparison (Java 9+)', 'Returns `<0`, `0`, or `>0`'],
          ['`Arrays.mismatch(a, b)`', 'First index where two arrays differ (Java 9+)', 'Returns `-1` if identical'],
          ['`Arrays.copyOf(a, newLen)`', 'Copies, truncates, or zero-pads into a new array', '`Arrays.copyOf(a, 6)`'],
          ['`Arrays.copyOfRange(a, from, to)`', 'Copies slice `[from, to)` (`to` exclusive)', '`Arrays.copyOfRange(a, 1, 3)`'],
          ['`System.arraycopy(src, sPos, dst, dPos, len)`', 'Fast native block copy between existing arrays', 'Core backing helper used inside `ArrayList`'],
          ['`Arrays.sort(a)` / `sort(a, from, to)`', 'In-place sort (Dual-Pivot Quicksort / TimSort)', '`Arrays.sort(nums)`'],
          ['`Arrays.parallelSort(a)`', 'Multi-threaded sort for very large arrays (Java 8+)', 'Fork/Join sort above threshold'],
          ['`Arrays.binarySearch(a, key)`', 'O(log n) search on a **sorted** array', 'Miss returns `-(insertionPoint) - 1`'],
          ['`Arrays.fill(a, val)`', 'Assigns `val` to every slot (or subrange)', '`Arrays.fill(dp, -1)`'],
          ['`Arrays.setAll(a, i -> ...)`', 'Computes each slot from its index (Java 8+)', '`Arrays.setAll(sq, i -> i * i)`'],
          ['`Arrays.asList(a)` / `stream(a)`', 'Fixed-size list view or `IntStream`/`Stream`', '`Arrays.stream(nums).sum()`'],
          ['`a.clone()`', 'Shallow copy of exact runtime type', 'Safe for 1D primitive arrays only'],
        ],
      },
      {
        type: 'code',
        title: 'More essential Arrays methods in action (Java 8–25)',
        language: 'java',
        code: `import java.util.Arrays;

int[] a = {1, 2, 3, 4};
int[] b = {1, 2, 9, 4};
System.out.println(Arrays.mismatch(a, b));          // 2 (first differing index!)
System.out.println(Arrays.compare(a, b));           // -1 (a < b at index 2)

// Build computed array with lambda (Java 8+)
int[] squares = new int[5];
Arrays.setAll(squares, i -> i * i);                 // [0, 1, 4, 9, 16]

// Fast native copy of middle slice into destination array
int[] dst = new int[3];
System.arraycopy(squares, 1, dst, 0, 3);            // [1, 4, 9]

// Sum via stream without manual loop
int total = Arrays.stream(squares).sum();           // 30`,
      },

      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Backend trap: `Arrays.asList(arr)` vs `List.of(arr)` vs `ArrayList`',
        body: '**`Arrays.asList(arr)`** returns a **fixed-size view backed by the array** (`add()`/`remove()` throw `UnsupportedOperationException`, and `set()` mutates `arr` too!). **`List.of(arr)`** (Java 9+) is truly immutable and rejects `null`. To get a normal resizable list, wrap it: **`new ArrayList<>(Arrays.asList(arr))`**. To convert back in Java 11+: **`list.toArray(String[]::new)`**. In backend APIs, prefer `List<T>` over raw arrays — keep `byte[]` for HTTP bodies, file chunks, and hashes.',
      },

      { type: 'heading', id: 'self-check-ch10', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 10)',
        items: [
          {
            question: 'What does `new int[]{1, 2}.equals(new int[]{1, 2})` return?',
            answer: '**`false`**! Arrays inherit `Object.equals()`, which checks reference identity (`==`). Always use **`Arrays.equals(a, b)`** (or **`Arrays.deepEquals`** for nested arrays).',
          },
          {
            question: 'Why does `for (int x : arr) { x = 0; }` fail to zero out `arr`?',
            answer: 'The loop variable `x` receives a **copy** of each primitive element. Reassigning `x` overwrites only the local stack variable, leaving the Heap array untouched. Use an indexed loop (`arr[i] = 0`).',
          },
          {
            question: 'How do you interpret a negative return value from `Arrays.binarySearch(sorted, key)`?',
            answer: 'Java returns **`-(insertionPoint) - 1`** so even insertion point `0` returns `-1` (unambiguously negative). Recover the insertion index with `-(result + 1)` or `~result`.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch10', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Arrays are **fixed-size Heap objects** accessed via Stack references; length is `.length` (no parentheses).',
          'Prefer **enhanced `for-each`** for read-only traversal; use indexed `for` to modify slots or track indexes.',
          '2D arrays are **arrays of arrays** (rows can be jagged — always check `row.length`).',
          'Always use `Arrays.toString`, `Arrays.equals`, `Arrays.copyOf`, `Arrays.sort`, `Arrays.binarySearch` — and `deep*` variants for 2D+ arrays.',
          '`final int[] a = ...` prevents reassigning `a`, **not** mutating `a[0]`.',
        ],
      },
    ],
  },
};
