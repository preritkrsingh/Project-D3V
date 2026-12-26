import type { ChapterLesson } from '../../types/notes';

export const LESSONS_58_59: Record<string, ChapterLesson> = {
  'ch-58-type-erasure': {
    chapterId: 'ch-58-type-erasure',
    summary:
      'Java generics exist almost entirely at compile time: javac erases type parameters to Object or their leftmost bound, inserts synthetic casts, and generates bridge methods for polymorphism. Learn exact erasure rules, reifiable vs non-reifiable types, and generic array restrictions.',
    readTime: '14 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'erasure-mechanics', text: 'Compile-time erasure mechanics & bridge methods' },
      {
        type: 'paragraph',
        text: '**Definition:** **Type erasure** means Java checks `<String>` **only while compiling**, then strips it off when running — so at runtime `List<String>` and `List<Integer>` look like the same plain `List`! Think of checking age IDs at the door, then letting everyone dance inside.',
      },
      {
        type: 'diagram',
        variant: 'type-erasure-pipeline',
        title: 'Interactive Type Erasure & Synthetic Bridge Method Viewer',
        caption: 'Switch between unbounded <T>, bounded <T extends Number>, and subclass overrides to see what bytecode actually runs on the JVM.',
      },
      {
        type: 'code',
        title: 'BridgeMethodInspect.java',
        language: 'java',
        code: `import java.lang.reflect.Method;

public class BridgeMethodInspect {
    static class Box<T> {
        T get() { return null; }
    }

    static class IntBox extends Box<Integer> {
        @Override Integer get() { return 42; }
        // javac silently adds a synthetic bridge method (valid in JVM bytecode):
        // Object get() { return this.get(); }  (no cast needed for widening return!)
        // (By contrast, parameter bridges like compareTo(Object o) insert (Foo) o.)
    }

    public static void main(String[] args) {
        for (Method m : IntBox.class.getDeclaredMethods()) {
            System.out.println(m.getReturnType().getSimpleName() + " " + m.getName()
                + "() | bridge=" + m.isBridge() + " | synthetic=" + m.isSynthetic());
        }
        // Prints BOTH:
        // Integer get() | bridge=false | synthetic=false
        // Object get()  | bridge=true  | synthetic=true

        // Runtime class is identical for all parameterizations!
        Box<String> s = new Box<>();
        Box<Integer> i = new Box<>();
        System.out.println("same class: " + (s.getClass() == i.getClass())); // true!
    }
}`,
      },
      { type: 'heading', id: 'erasure-consequences', text: 'Overload clashes & same-interface restrictions' },
      {
        type: 'list',
        items: [
          '**Overload clash**: `void handle(List<String> a)` and `void handle(List<Integer> b)` erase to the *exact same* signature `handle(List)` — **compile error**!',
          '**Single generic interface realization**: A class **cannot** implement both `Comparable<String>` and `Comparable<Integer>` (both erase to `Comparable`) — even indirectly via a superclass!',
          '**Static fields are SHARED across all parameterizations**: `Box<String>.count` and `Box<Integer>.count` are the **exact same single static field** on `Box.class`!',
          '**Generic metadata & `throws T` erasure**: Erasure removes runtime types on *instances* (`new ArrayList<String>()`), yet class/field/method *declarations* retain generic signatures in bytecode (`Field.getGenericType()`). Also note `<T extends Throwable> void sneaky(Throwable t) throws T { throw (T) t; }` erases `throws T` to `throws Throwable` (why `catch (T e)` is forbidden!).',
        ],
      },
      { type: 'heading', id: 'reifiable-types', text: 'Reifiable vs non-reifiable types & generic restrictions' },
      {
        type: 'table',
        headers: ['Type kind', 'Examples', 'Allowed in `instanceof` / `new ...[]` / `catch`?'],
        rows: [
          ['**Reifiable** (full type info preserved at runtime)', '`String`, `int[]`, `List` (raw), `List<?>` (unbounded wildcard)', '✅ Yes (except `catch` requires `Throwable` subclasses)'],
          ['**Non-reifiable** (type info erased at runtime)', '`T`, `List<String>`, `Map<K, V>`, `List<? extends Number>`', '❌ **Compile error** in `new T()`, `new List<String>[5]`, `x instanceof List<String>`, `T.class`'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Unchecked casts do NOT check the type parameter at runtime!',
        body: 'Writing `List<String> s = (List<String>) obj;` only checks whether `obj instanceof List` at runtime! If `obj` is actually a `List<Integer>`, **the cast succeeds silently** and crashes later with `ClassCastException` when you read an element as `String`.',
      },
      { type: 'heading', id: 'generic-arrays', text: 'Generic array restrictions & safe alternatives' },
      {
        type: 'paragraph',
        text: 'You cannot write `new T[10]` or `new List<String>[10]`. When implementing a generic container (like `ArrayList` or a ring buffer), store an **`Object[]`** internally and cast on read (`@SuppressWarnings("unchecked")`), OR accept an explicit **`IntFunction<T[]>` / `Class<T>`** factory (like `Collection.toArray(IntFunction<T[]>)` added in Java 11: `list.toArray(String[]::new)`!).',
      },
      {
        type: 'code',
        title: 'SafeGenericArray.java',
        language: 'java',
        code: `import java.lang.reflect.Array;
import java.util.List;

public class SafeGenericArray {
    // Pattern 1: Array.newInstance with a Class<T> token
    @SuppressWarnings("unchecked")
    static <T> T[] newArray(Class<T> type, int size) {
        return (T[]) Array.newInstance(type, size);
    }

    public static void main(String[] args) {
        String[] arr = newArray(String.class, 3);
        arr[0] = "ok";

        // Pattern 2 (cleanest, Java 11+): Collection.toArray(IntFunction<T[]>)!
        List<String> list = List.of("alpha", "beta");
        String[] typed = list.toArray(String[]::new);
        System.out.println(arr[0] + " | " + typed.length + " | " + typed.getClass().getSimpleName());
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: how Spring, Jackson & Hibernate read erased types',
        body: 'Even though runtime objects erase `T`, frameworks inspect bytecode `Signature` attributes via **`Field.getGenericType()`**, **`Method.getGenericReturnType()`**, and **`ParameterizedType.getActualTypeArguments()`** — which is why class fields like `List<OrderItem> items` and `class OrderRepo extends JpaRepository<Order, Long>` retain their exact types for JSON binding and SQL mapping!',
      },
      {
        type: 'qa',
        title: 'Self-check: Type erasure & bridge methods',
        items: [
          {
            question: 'Why does javac generate a synthetic bridge method when IntBox extends Box<Integer> and overrides get()?',
            answer: 'Box<T>.get() erases to Object get(). IntBox.get() returns Integer. To preserve runtime polymorphism for callers typed as Box, javac emits a synthetic Object get() bridge method that delegates to Integer get().',
          },
          {
            question: 'Why can a single class NOT have both void process(List<String>) and void process(List<Integer>)?',
            answer: 'After type erasure, both methods have the exact same bytecode signature process(List), causing a compile-time clash.',
          },
          {
            question: 'If generics are erased, how do frameworks like Jackson know a field is List<Order>?',
            answer: 'Erasure removes type arguments from runtime instances, NOT from declarations. The compiler records declared generic types in the .class file Signature attribute, readable via Field.getGenericType() and Method.getGenericReturnType().',
          },
          {
            question: 'What does new Box<String>().getClass() == new Box<Integer>().getClass() return?',
            answer: 'true. Both instances share the exact same single Box.class object at runtime (and share any static fields declared on Box).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Erasure replaces `T` with `Object` (or leftmost bound), inserts `checkcast` at reads, and emits **bridge methods** for overrides.',
          'All parameterizations share one `.class` object and one set of `static` fields; overloads differing only in type args clash.',
          'Declared generic signatures stay in bytecode `Signature` attributes for reflection; instance types are erased.',
          'Prefer `List<T>` over arrays, `Object[]` inside custom containers, or `list.toArray(String[]::new)` (Java 11+).',
        ],
      },
    ],
  },

  'ch-59-heap-pollution': {
    chapterId: 'ch-59-heap-pollution',
    summary:
      'Heap pollution happens when a parameterized variable holds an object of the wrong type — most famously via generic varargs. Learn @SafeVarargs rules, fail-fast Collections.checkedList wrappers, Class<T> runtime type tokens, and Jackson/Spring super type tokens.',
    readTime: '14 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'heap-pollution-varargs', text: 'Heap pollution & generic varargs' },
      {
        type: 'paragraph',
        text: '**Definition:** **Heap pollution** happens when a `List<String>` secretly ends up holding a non-`String` (like an `Integer`) — usually from mixing old raw lists or generic varargs. Use `Collections.checkedList(...)` if you want it to fail loudly right where the bad item is added!',
      },
      {
        type: 'diagram',
        variant: 'heap-pollution-flow',
        title: 'Interactive Heap Pollution Trace & Fail-Fast checkedList',
        caption: 'Toggle between unchecked varargs pollution (delayed crash) and Collections.checkedList (fail-fast at the write site).',
      },
      {
        type: 'code',
        title: 'HeapPollutionAndSafeVarargs.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class HeapPollutionAndSafeVarargs {
    // @SafeVarargs (Java 7+; allowed on final/static/constructors, plus private instance in Java 9+!)
    // Promise to javac: this method NEVER stores into args[] AND NEVER leaks args[] out!
    @SafeVarargs
    static <T> List<T> combine(List<? extends T>... lists) {
        List<T> result = new ArrayList<>();
        for (List<? extends T> list : lists) {
            result.addAll(list); // read-only traversal of varargs array -> SAFE!
        }
        return result;
    }

    // UNSAFE example: do NOT annotate with @SafeVarargs!
    // Returning varargs array T[] leaks a raw Object[] backing array to callers!
    // static <T> T[] toArray(T... args) { return args; }

    @SuppressWarnings({ "rawtypes", "unchecked" })
    static void legacyWriter(List rawList) {
        rawList.add(42); // raw write sneaks an Integer into a List<String>!
    }

    public static void main(String[] args) {
        System.out.println(combine(List.of("a"), List.of("b", "c"))); // [a, b, c]

        // Fail-fast runtime guard against legacy/raw callers:
        List<String> safe = Collections.checkedList(new ArrayList<>(), String.class);
        try {
            legacyWriter(safe); // fails IMMEDIATELY right at add(42)!
        } catch (ClassCastException ex) {
            System.out.println("Caught at write site: " + ex.getMessage());
        }
    }
}`,
      },
      { type: 'heading', id: 'safevarargs-rules', text: '@SafeVarargs contract & placement rules (*Effective Java* Item 32)' },
      {
        type: 'list',
        items: [
          '**Allowed targets**: `static` methods, `final` instance methods, constructors (Java 7+), and **`private` instance methods (Java 9+)** — never overridable methods (a subclass could violate safety!).',
          '**Two rules to earn `@SafeVarargs`**: (1) Never **store** anything into the varargs parameter array; (2) Never let the varargs array reference **escape** to untrusted code — e.g., the classic *Effective Java* **`pickTwo(a, b, c)`** bug calls `toArray(T... args)` from a generic method, allocates `Object[]`, returns it as `T[]`, and crashes at the caller with `ClassCastException: Object[] cannot be cast to String[]`!',
          '**Modern alternative**: Accept `List<T>` (`List.of(a, b, c)`) instead of varargs whenever callers don’t strictly need variadic syntax.',
        ],
      },
      { type: 'heading', id: 'class-type-tokens', text: 'Class<T> runtime type tokens & heterogeneous containers' },
      {
        type: 'paragraph',
        text: 'Because `T` is erased at runtime, APIs that need to instantiate, cast (`type.cast(obj)`), or deserialize a `T` accept a **`Class<T>` type token** (e.g., `String.class` has type `Class<String>`). This also powers Joshua Bloch’s **typesafe heterogeneous container** pattern (*Effective Java* Item 33): a `Map<Class<?>, Object>` where each key carries its own type!',
      },
      {
        type: 'code',
        title: 'TypeTokensAndFavorites.java',
        language: 'java',
        code: `import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public class TypeTokensAndFavorites {
    static final class Favorites {
        private final Map<Class<?>, Object> map = new HashMap<>();

        <T> void put(Class<T> type, T instance) {
            // type.cast() protects against raw Class callers trying to pollute the map!
            map.put(Objects.requireNonNull(type), type.cast(instance));
        }

        <T> T get(Class<T> type) {
            return type.cast(map.get(type));
        }
    }

    public static void main(String[] args) {
        Favorites favs = new Favorites();
        favs.put(String.class, "Java 25");
        favs.put(Integer.class, 25);
        System.out.println(favs.get(String.class) + " | " + favs.get(Integer.class));
        // Limitation: cannot distinguish List<String>.class from List<Integer>.class!
    }
}`,
      },
      { type: 'heading', id: 'super-type-tokens', text: 'Super type tokens (ParameterizedType) for List<Order>' },
      {
        type: 'paragraph',
        text: 'Because `List<String>.class` is illegal, libraries like **Jackson** (`TypeReference<List<Order>>`), **Gson** (`TypeToken`), and **Spring** (`ParameterizedTypeReference`) use Neal Gafter’s **super type token** trick: creating an **anonymous subclass** (`new TypeRef<List<String>>() {}`) captures the exact parameterized type inside the `.class` `genericSuperclass` metadata (`ParameterizedType`)!',
      },
      {
        type: 'code',
        title: 'SuperTypeToken.java',
        language: 'java',
        code: `import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.List;

public class SuperTypeToken {
    abstract static class TypeRef<T> {
        private final Type type;

        protected TypeRef() {
            Type superClass = getClass().getGenericSuperclass();
            if (!(superClass instanceof ParameterizedType pt)) {
                throw new IllegalArgumentException("Must supply a concrete type argument");
            }
            this.type = pt.getActualTypeArguments()[0];
        }

        public Type getType() { return type; }
    }

    public static void main(String[] args) {
        // The trailing {} creates an anonymous subclass carrying List<String> in bytecode metadata!
        TypeRef<List<String>> ref = new TypeRef<>() {};
        System.out.println(ref.getType()); // java.util.List<java.lang.String>
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Super type tokens fail for uninstantiated type variables!',
        body: 'Calling `new TypeRef<List<T>>() {}` inside a generic method captures the literal `TypeVariable` `T`, **not** `String`! Also, subclassing through an intermediate class can cause `getGenericSuperclass()` to return a plain `Class<?>` rather than a `ParameterizedType`. For full reflection over generic declarations, know the **`java.lang.reflect.Type`** family (`ParameterizedType`, `TypeVariable`, `WildcardType`, `GenericArrayType`) and `GenericDeclaration`, plus **`Class.asSubclass(base)`** for safely narrowing unknown `Class<?>` tokens.',
      },
      {
        type: 'subheading',
        text: 'Backend super-type-token cheat sheet (Jackson & Spring)',
      },
      {
        type: 'table',
        headers: ['Framework', 'API call', 'Why needed'],
        rows: [
          ['Jackson `ObjectMapper`', '`mapper.readValue(json, new TypeReference<List<OrderDto>>() {})`', 'Avoids `List<LinkedHashMap>` from erased `List.class`'],
          ['Spring `RestClient`', '`.body(new ParameterizedTypeReference<List<UserDto>>() {})`', 'Deserializes generic JSON lists/pages safely'],
          ['Spring Redis / Kafka serializers', '`ObjectMapper.getTypeFactory().constructCollectionType(...)` / `TypeReference`', 'Preserves nested DTO types across wire serialization'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Heap pollution & type tokens',
        items: [
          {
            question: 'What two conditions must a method satisfy before you annotate it with @SafeVarargs?',
            answer: 'It must never store anything into the varargs parameter array, and it must never allow a reference to that array to escape (such as returning it directly).',
          },
          {
            question: 'Why does Collections.checkedList(list, String.class) help debug heap pollution?',
            answer: 'Instead of crashing much later when reading a polluted String element, checkedList validates every add()/set() call at runtime using String.class.isInstance(), failing immediately with ClassCastException at the offending raw write.',
          },
          {
            question: 'How does new TypeReference<List<Order>>() {} work despite type erasure?',
            answer: 'The empty {} creates an anonymous subclass whose superclass declaration (TypeReference<List<Order>>) is preserved in the .class Signature attribute and read via getClass().getGenericSuperclass().',
          },
          {
            question: 'Why does Favorites.put call type.cast(instance) when the signature already requires T?',
            answer: 'A caller using a raw Class variable could otherwise insert an Integer under String.class, causing heap pollution inside the backing Map<Class<?>, Object>.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Generic varargs create a non-reifiable array — use `@SafeVarargs` only on `static`/`final`/`private`/constructors that never mutate or leak the array.',
          'Use `Collections.checkedList` / `checkedMap` / `checkedSet` / `checkedNavigableMap` / `checkedQueue` to catch raw-type heap pollution immediately at write time.',
          'Use `Class<T>` type tokens with `type.cast()` (and `Class.asSubclass()`) for single concrete types and **typesafe heterogeneous containers**.',
          'Use **super type tokens** (`new TypeRef<List<String>>() {}`) to preserve parameterized types — only with concrete type arguments.',
        ],
      },
    ],
  },
};
