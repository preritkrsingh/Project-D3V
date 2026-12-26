import type { ChapterLesson } from '../../types/notes';

export const LESSONS_56_57: Record<string, ChapterLesson> = {
  'ch-56-variance-invariance': {
    chapterId: 'ch-56-variance-invariance',
    summary:
      'Why is Integer[] a Number[], yet List<Integer> is NOT a List<Number>? Understanding covariance, invariance, contravariance, ArrayStoreException, and unbounded wildcards (?) unlocks the entire Java generics type system.',
    readTime: '13 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'arrays-vs-generics', text: 'Covariant arrays vs invariant generics' },
      {
        type: 'paragraph',
        text: '**Weird but important rule:** A `String[]` *is* an `Object[]`, **but `List<String>` is NOT a `List<Object>`**! Why? If Java allowed that, you could secretly put an `Integer` inside a `List<String>` and crash later when reading text.',
      },
      {
        type: 'diagram',
        variant: 'generics-variance-matrix',
        title: 'Interactive Variance & Subtyping Matrix',
        caption: 'Compare T[], List<T>, List<? extends T>, List<? super T>, and List<?> — including exactly what compiles on reads and writes.',
      },
      {
        type: 'code',
        title: 'VarianceDemo.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class VarianceDemo {
    public static void main(String[] args) {
        // 1. ARRAYS are COVARIANT -> compiles, CRASHES at runtime!
        Object[] objs = new String[2];
        try {
            objs[0] = 42; // Compiles! Throws ArrayStoreException at runtime!
        } catch (ArrayStoreException ex) {
            System.out.println("Array runtime crash: " + ex);
        }

        // 2. GENERICS are INVARIANT -> rejected safely at COMPILE time!
        List<String> strings = new ArrayList<>();
        // List<Object> listOfObj = strings; // COMPILE ERROR!
        // (If that compiled, listOfObj.add(42) would corrupt strings silently!)

        // 3. Use-site covariance (? extends) enables safe READ-only polymorphism:
        List<? extends Object> readOnly = strings;
        Object first = readOnly.isEmpty() ? null : readOnly.get(0);
        // readOnly.add("hi"); // COMPILE ERROR! (only literal null is allowed)
        System.out.println("safe read=" + first);
    }
}`,
      },
      { type: 'heading', id: 'subtyping-pitfalls', text: 'Nested generics & subtyping pitfalls' },
      {
        type: 'paragraph',
        text: 'Watch the classic distinction: `ArrayList<String>` **IS** a `List<String>` (the *outer* container varies normally), whereas `List<String>` is **NOT** a `List<Object>` (the *type argument* is invariant!). Likewise, `List<List<String>>` is **NOT** a `List<List<?>>` — you must write `List<? extends List<?>>`!',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Effective Java Item 28: Prefer lists to arrays',
        body: 'Arrays are **covariant and reified** (know their element type at runtime, crash with `ArrayStoreException`). Generics are **invariant and erased** (prevent bad writes at compile time). Because those two models are fundamentally incompatible, Java forbids `new List<String>[10]`, `new T[10]`, and `new E[10]` (note: `new List<?>[10]` *is* legal because `List<?>` is reifiable!).',
      },
      { type: 'heading', id: 'unbounded-wildcard', text: 'Unbounded wildcard (?) & null-only writes' },
      {
        type: 'paragraph',
        text: 'Use **`List<?>`** when a method only needs `Object`-level reads or structure-only operations (`size()`, `isEmpty()`, `clear()`, `Collections.reverse()`). You can read elements as `Object`, and you can **write ONLY literal `null`** (since `null` is a member of every reference type). Note: `List<?>` is a *supertype* of every `List<T>` — including `List<Object>`, `List<String>`, and `List<Integer>`.',
      },
      {
        type: 'code',
        title: 'UnboundedWildcard.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class UnboundedWildcard {
    static int countNonNull(List<?> list) {
        int count = 0;
        for (Object item : list) { // reads safely as Object!
            if (item != null) count++;
        }
        // list.add("oops"); // COMPILE ERROR (unknown element type!)
        return count;
    }

    public static void main(String[] args) {
        List<String> words = new ArrayList<>(List.of("a", "b"));
        words.add(null);
        List<Integer> nums = List.of(1, 2, 3);
        System.out.println(countNonNull(words) + " | " + countNonNull(nums)); // 2 | 3
    }
}`,
      },
      { type: 'heading', id: 'read-write-safety', text: 'Why variance guarantees read/write type safety' },
      {
        type: 'table',
        headers: ['Type', 'Subtyping direction', 'Read guarantee', 'Write guarantee'],
        rows: [
          ['`List<Integer>`', 'Invariant', '`Integer`', '`Integer`'],
          ['`List<? extends Number>`', 'Covariant (`List<Integer>` → `List<? extends Number>`)', '`Number`', 'None (except `null`)'],
          ['`List<? super Integer>`', 'Contravariant (`List<Number>` → `List<? super Integer>`)', '`Object` only', '`Integer` (or subtypes for non-final `T`) + `null`'],
          ['`List<?>`', 'Top type of all `List<*>`', '`Object` only', 'None (except `null`)'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Backend usage: passing `List<AdminDto>` to `List<UserDto>` & JSON erasure',
        body: 'In service APIs, accept **`Collection<? extends UserDto>`** (not `List<UserDto>`) whenever you only read elements — otherwise callers holding `List<AdminDto>` fail to compile! And in HTTP clients (`RestClient`, Jackson `ObjectMapper`), deserializing to plain `List.class` gives `List<LinkedHashMap>` at runtime because of erasure — always pass a **`TypeReference` / `ParameterizedTypeReference`**.',
      },
      {
        type: 'qa',
        title: 'Self-check: Variance & invariance',
        items: [
          {
            question: 'Why does Object[] a = new String[2]; a[0] = 42; compile yet crash at runtime?',
            answer: 'Java arrays are covariant (String[] is a subtype of Object[]). Because the JVM reifies array types at runtime, storing an Integer into a String[] fails with ArrayStoreException.',
          },
          {
            question: 'Why can you NOT add an Integer to a List<? extends Number>?',
            answer: 'At runtime, the variable might actually reference a List<Double>. Allowing .add(Integer) would break heap type safety, so javac forbids adding any value except literal null.',
          },
          {
            question: 'Is ArrayList<String> a subtype of List<String>? Is List<String> a subtype of List<Object>?',
            answer: 'ArrayList<String> IS a subtype of List<String> (outer type varies normally). List<String> is NOT a subtype of List<Object> (type arguments are invariant).',
          },
          {
            question: 'What is the only value you can pass to List<?>.add(...) (ignoring null-hostile collections)?',
            answer: 'Literal null, because null is valid for every reference type. Any typed object is rejected at compile time.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Arrays are **covariant & reified** (`ArrayStoreException` at runtime); generics are **invariant & erased** (safe at compile time).',
          '`ArrayList<String>` IS-A `List<String>`, while `List<String>` is NOT a `List<Object>`.',
          'Java uses **use-site variance** (`? extends T` / `? super T`) rather than declaration-site variance (Kotlin `out`/`in`).',
          'Use `List<?>` for unknown-type structural operations (`size`, `isEmpty`, `Object` reads).',
        ],
      },
    ],
  },

  'ch-57-wildcards-pecs': {
    chapterId: 'ch-57-wildcards-pecs',
    summary:
      'PECS — Producer Extends, Consumer Super (Effective Java Item 31) — is the single most practical rule for designing flexible Java generic APIs. Learn when to apply ? extends T, ? super T, exact T, and wildcard capture helpers.',
    readTime: '14 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'pecs-rule', text: 'PECS: Producer Extends, Consumer Super' },
      {
        type: 'paragraph',
        text: '**Easy memory trick — PECS:** **P**roducer → **`? extends T`** (you only **read** items out). **C**onsumer → **`? super T`** (you only **put** items in). Doing both? Just use exact **`T`**!',
      },
      {
        type: 'diagram',
        variant: 'pecs-flow',
        title: 'Interactive PECS API Signature Chooser',
        caption: 'Select how your method uses a collection parameter to see the exact wildcard, role, and JDK idiom.',
      },
      {
        type: 'code',
        title: 'PecsCopyExample.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class PecsCopyExample {
    // Classic JDK signature (mirrors java.util.Collections.copy!):
    // src  PRODUCES T values -> ? extends T
    // dest CONSUMES T values -> ? super T
    static <T> void copyInto(List<? super T> dest, List<? extends T> src) {
        for (T item : src) {
            dest.add(item);
        }
    }

    // Notice why Comparator uses ? super T:
    // A Comparator<Object> can consume two Strings to compare them!
    static <T> T min(List<? extends T> items, java.util.Comparator<? super T> cmp) {
        T best = items.get(0);
        for (int i = 1; i < items.size(); i++) {
            T candidate = items.get(i);
            if (cmp.compare(candidate, best) < 0) best = candidate;
        }
        return best;
    }

    public static void main(String[] args) {
        List<Integer> ints = List.of(10, 20, 30);
        List<Number> numbers = new ArrayList<>();
        // T inferred as Integer: dest is List<Number> (super Integer), src is List<Integer> (extends Integer)!
        copyInto(numbers, ints);
        System.out.println("numbers=" + numbers); // [10, 20, 30]

        List<Object> objects = new ArrayList<>();
        copyInto(objects, ints); // Also works! List<Object> is super Integer!
        System.out.println("min=" + min(ints, (Number a, Number b) -> Double.compare(a.doubleValue(), b.doubleValue())));
    }
}`,
      },
      { type: 'heading', id: 'api-design-rules', text: 'API signature design rules (and NEVER return wildcards!)' },
      {
        type: 'list',
        items: [
          '**DO NOT use wildcard types as return types** (*Effective Java* Item 31): returning `List<? extends Number>` forces *every caller* to deal with wildcards in their local variable declarations! Return `List<Number>` (or a concrete type param `T`).',
          '**Comparators & `Predicate`/`Consumer` are consumers (`? super T`)**: `Stream.filter(Predicate<? super T>)`, `forEach(Consumer<? super T>)`, and `List.sort(Comparator<? super E>)` all accept a handler typed for a *supertype* of `T`!',
          '**Functions are both**: `Stream.map(Function<? super T, ? extends R>)` **consumes** `T` (`? super T`) and **produces** `R` (`? extends R`) — the textbook real-world PECS signature!',
          '**Single-use parameter rule**: If a type parameter `T` appears only *once* in a method declaration, replace it with an unbounded/bounded wildcard (`void swap(List<?> list, ...)` instead of `<E> void swap(List<E> list, ...)`).',
        ],
      },
      { type: 'heading', id: 'wildcard-capture', text: 'Wildcard capture helpers (solving the swap() puzzle)' },
      {
        type: 'paragraph',
        text: 'Writing `list.set(i, list.get(j))` on a **`List<?>`** fails to compile because `javac` cannot prove both `?` references represent the exact same type! The standard JDK idiom (used inside `Collections.swap`) is a **`private static <E>` capture helper** — the compiler *captures* the unknown wildcard into a concrete named type variable `E` for the duration of that call!',
      },
      {
        type: 'code',
        title: 'WildcardCapture.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.List;

public class WildcardCapture {
    // Public API uses clean wildcard List<?> (no unnecessary <E> noise for callers!)
    public static void swap(List<?> list, int i, int j) {
        // Direct write fails to compile:
        // list.set(i, list.set(j, list.get(i))); // COMPILE ERROR!
        swapHelper(list, i, j);
    }

    // Private helper captures the wildcard ? into a concrete named type E!
    private static <E> void swapHelper(List<E> list, int i, int j) {
        E tmp = list.get(i);
        list.set(i, list.get(j));
        list.set(j, tmp);
    }

    public static void main(String[] args) {
        List<String> items = new ArrayList<>(List.of("first", "second"));
        swap(items, 0, 1);
        System.out.println(items); // [second, first]
    }
}`,
      },
      { type: 'heading', id: 'jdk-pecs-showcase', text: 'JDK PECS showcase: Stream, Collection & Comparator' },
      {
        type: 'callout',
        variant: 'note',
        title: 'Real JDK PECS showcase: Stream.map vs Collector vs List.addAll',
        body: 'In `java.util.Collection<E>`: `addAll(Collection<? extends E> c)` is a producer (`? extends E`). In `java.util.stream.Stream<T>`: `map(Function<? super T, ? extends R>)` is consumer-in + producer-out. Once you internalize PECS, reading JDK Javadoc signatures becomes effortless!',
      },
      {
        type: 'subheading',
        text: 'Most-used JDK PECS signatures at a glance',
      },
      {
        type: 'table',
        headers: ['JDK method signature', 'Producer / Consumer role'],
        rows: [
          ['`Collection.addAll(Collection<? extends E> c)`', '`c` produces `E`s to copy in'],
          ['`Collections.copy(List<? super T> dest, List<? extends T> src)`', '`dest` consumes, `src` produces'],
          ['`List.sort(Comparator<? super E> c)`', '`c` consumes `E`s (e.g. `Comparator<Object>` sorts `String`s)'],
          ['`Stream.filter(Predicate<? super T> p)`', '`p` consumes `T`s'],
          ['`Stream.forEach(Consumer<? super T> action)`', '`action` consumes `T`s'],
          ['`Stream.map(Function<? super T, ? extends R> mapper)`', 'Consumes `T`, produces `R`'],
          ['`Optional.flatMap(Function<? super T, ? extends Optional<? extends U>>)`', 'Consumes `T`, produces subtype `Optional<U>`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Wildcards & PECS',
        items: [
          {
            question: 'Why does Stream<T>.map accept Function<? super T, ? extends R>?',
            answer: 'The mapping Function consumes T values from the stream (? super T, so a Function<Object, String> works on a Stream<String>) and produces R values (? extends R, so returning Integer fits a Stream<Number>).',
          },
          {
            question: 'Why should public methods generally NOT return wildcard types like List<? extends Number>?',
            answer: 'Returning wildcards leaks wildcard complexity onto every caller, preventing them from adding elements or assigning cleanly to List<Number>. Use wildcards on parameters, not return types.',
          },
          {
            question: 'How does the swapHelper(List<E>, int, int) trick work when called with List<?>?',
            answer: 'It uses wildcard capture: javac assigns a fresh anonymous type variable E representing the single unknown element type of that List<?> instance, allowing type-safe get() and set() inside the helper.',
          },
          {
            question: 'In copyInto(dest, src), why is dest ? super T and src ? extends T?',
            answer: 'src produces T elements read by the loop (Producer Extends). dest consumes T elements written via dest.add(item) (Consumer Super).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '**PECS**: Producer → `? extends T`, Consumer → `? super T`, Both → exact `T`, Neither → `?`.',
          'Never return wildcard types from public APIs — keep wildcards on method parameters.',
          '`Comparator`/`Predicate`/`Consumer` take `? super T`; `Function` takes `<? super T, ? extends R>`.',
          'Use a `private static <E>` helper for **wildcard capture** whenever a `List<?>` method must read and write back.',
        ],
      },
    ],
  },
};
