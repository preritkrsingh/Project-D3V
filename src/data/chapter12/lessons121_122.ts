import type { ChapterLesson } from '../../types/notes';

export const LESSONS_121_122: Record<string, ChapterLesson> = {
  'ch-121-reflection-api': {
    chapterId: 'ch-121-reflection-api',
    summary:
      'Reflection lets frameworks inspect and invoke classes, fields, methods, and constructors at runtime. Master Class<?> lookup, getMethods vs getDeclaredMethods, setAccessible & JPMS strong encapsulation, and performance trade-offs.',
    readTime: '12 min read',
    javaVersions: 'Java 1.1–25',
    blocks: [
      { type: 'heading', id: 'class-lookup', text: '3 ways to obtain Class<?> & metadata inspection' },
      {
        type: 'paragraph',
        text: '**Reflection** is like an X-ray machine for your code: it lets frameworks (Spring, Jackson, Hibernate) look inside any class, read its fields, and call its methods *while the program is running*. You can grab a `Class<?>` object in 3 ways: `String.class` (known at compile time; does not run `static {}`), `obj.getClass()` (from an existing object), or `Class.forName("com.foo.Bar")` (from a text name; pass `false` to the 3-arg overload to skip running `static {}`).',
      },
      { type: 'heading', id: 'reflection-demo', text: 'Inspecting fields, methods & constructors safely' },
      {
        type: 'code',
        title: 'ReflectionBasicsDemo.java',
        language: 'java',
        code: `import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;

public class ReflectionBasicsDemo {
    static class User {
        private final String name;
        User(String name) { this.name = name; }
        public String greet() { return "Hello, " + name; }
    }

    public static void main(String[] args) throws Exception {
        Class<User> cls = User.class;
        Constructor<User> ctor = cls.getDeclaredConstructor(String.class);
        User user = ctor.newInstance("Alice");

        Method greet = cls.getMethod("greet");
        System.out.println("invoke=" + greet.invoke(user));

        // Shown for illustration (unnecessary for same-nest members in Java 11+); cross-module faces JPMS guards!
        Field nameField = cls.getDeclaredField("name");
        nameField.setAccessible(true);
        System.out.println("private name=" + nameField.get(user));
    }
}`,
      },
      { type: 'heading', id: 'public-vs-declared', text: 'getMethods() vs getDeclaredMethods() compared' },
      {
        type: 'table',
        headers: ['Pair', 'Returns', 'Includes inherited?'],
        rows: [
          ['`getMethods()` / `getFields()` / `getConstructors()`', '**`public`** members only', '**Yes** (except constructors)'],
          ['`getDeclaredMethods()` / `getDeclaredFields()` / `getDeclaredConstructors()`', '**All** visibilities (`private`, package, `protected`, `public`)', '**NO** — current class only!'],
          ['`getRecordComponents()` (Java 16+)', 'Declared `record` components in order', 'N/A (check `cls.isRecord()` first!)'],
          ['`getGenericType()` / `ParameterizedType`', 'Recovers generic declarations on fields/methods/superclasses', 'Works despite runtime erasure on *declared* signatures!'],
          ['`trySetAccessible()` (Java 9+)', 'Non-throwing alternative to `setAccessible(true)`', 'Returns `false` instead of throwing `InaccessibleObjectException`'],
        ],
      },
      { type: 'heading', id: 'jpms-and-perf', text: 'JPMS strong encapsulation & performance trade-offs' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'setAccessible(true) throws InaccessibleObjectException across closed modules!',
        body: 'In modern Java (17+), built-in JDK classes are locked down by default. Calling `setAccessible(true)` on a private field inside a closed module throws `InaccessibleObjectException` unless you explicitly allow it with `--add-opens`. Also remember two basics: `Method.invoke()` wraps thrown errors inside `InvocationTargetException`, and reflection is slower than a normal call — so **cache** `Method` / `Constructor` lookups instead of re-fetching them inside a loop.',
      },
      {
        type: 'subheading',
        text: 'Most-used Reflection methods & backend frameworks',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend framework use'],
        rows: [
          ['`Class.forName(name)` / `obj.getClass()`', 'Loads class / gets runtime `Class<?>`', 'Plugin & JDBC driver discovery'],
          ['`getDeclaredConstructor(...).newInstance(...)`', 'Instantiates class dynamically', 'Spring bean & Jackson DTO creation'],
          ['`getMethod` / `getDeclaredMethod` → `invoke`', 'Looks up & invokes method', 'REST controller handler dispatch'],
          ['`getDeclaredField` → `get` / `set`', 'Reads/writes field values', 'ORM hydration & JSON binding'],
          ['`isAnnotationPresent(A.class)` / `getAnnotation(A.class)`', 'Inspects runtime annotations', 'Scanning `@Service`, `@Entity`, `@GetMapping`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Reflection API',
        items: [
          {
            question: 'What is the difference between getMethods() and getDeclaredMethods()?',
            answer: 'getMethods() returns all public methods including inherited ones (even from Object). getDeclaredMethods() returns methods of all visibilities declared directly on that class only (no inherited methods).',
          },
          {
            question: 'What exception does setAccessible(true) throw when targeting an unexported JDK internal in Java 17+?',
            answer: 'java.lang.reflect.InaccessibleObjectException (unless the module is opened via --add-opens or the module descriptor).',
          },
          {
            question: 'Why does Reflection invoke() box primitive arguments and return values?',
            answer: 'Because Method.invoke(Object obj, Object... args) accepts and returns Object, requiring boxing/unboxing for primitives (plus allocating a varargs Object[]).',
          },
          {
            question: 'Does evaluating MyClass.class trigger static initializers (<clinit>)?',
            answer: 'No. Evaluating a class literal loads the Class object without running static initializers until the class is actively used.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `getDeclared*()` for private members on the current class; `get*()` for `public` (+ inherited) members.',
          'Since **Java 17 (JEP 403)**, `setAccessible(true)` throws `InaccessibleObjectException` on closed modules.',
          'Always **cache** reflected lookups, and prefer **`MethodHandle`** or compile-time codegen for hot paths.',
        ],
      },
    ],
  },

  'ch-122-annotations': {
    chapterId: 'ch-122-annotations',
    summary:
      'Annotations attach structured metadata to classes, methods, fields, parameters, and type uses. Master @interface declarations, @Retention (SOURCE/CLASS/RUNTIME), @Target, @Inherited, @Repeatable, and runtime parsing.',
    readTime: '11 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'retention-policies', text: '@Retention: SOURCE vs CLASS vs RUNTIME' },
      {
        type: 'paragraph',
        text: 'Think of an **annotation** (like `@Override` or `@Service`) as a sticky note stuck onto a class, method, or field. **`@Retention`** decides how long that sticky note stays attached: only while compiling (`SOURCE`), inside the `.class` file (`CLASS`), or still visible while the app is running (`RUNTIME`). **Easy trap:** if you forget `@Retention`, Java defaults to `CLASS` — so reflection cannot see it at runtime!',
      },
      {
        type: 'diagram',
        variant: 'annotation-retention-pipeline',
        title: 'Interactive Annotation Retention Lifecycle',
        caption: 'Compare SOURCE, CLASS (default!), and RUNTIME visibility across javac, bytecode, and reflection.',
      },
      { type: 'heading', id: 'defining-and-parsing', text: 'Defining & parsing custom @Repeatable annotations' },
      {
        type: 'code',
        title: 'CustomAnnotationsDemo.java',
        language: 'java',
        code: `import java.lang.annotation.ElementType;
import java.lang.annotation.Repeatable;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Method;
import java.util.Arrays;

public class CustomAnnotationsDemo {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface Tags {
        Tag[] value();
    }

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @Repeatable(Tags.class) // Java 8+!
    @interface Tag {
        String value();
    }

    @Tag("api")
    @Tag("v2")
    public void endpoint() {}

    public static void main(String[] args) throws Exception {
        Method m = CustomAnnotationsDemo.class.getMethod("endpoint");
        // Use getAnnotationsByType() to unwrap @Repeatable containers automatically!
        Tag[] tags = m.getAnnotationsByType(Tag.class);
        System.out.println("tags=" + Arrays.stream(tags).map(Tag::value).toList());
    }
}`,
      },
      { type: 'heading', id: 'meta-annotations', text: 'Meta-annotations & allowed element types' },
      {
        type: 'table',
        headers: ['Meta-annotation', 'Purpose & subtle rule'],
        rows: [
          ['`@Target(...)`', 'Restricts placement: `TYPE`, `METHOD`, `FIELD`, `PARAMETER`, `TYPE_USE` (Java 8+), `RECORD_COMPONENT` (Java 16+)'],
          ['`@Retention(...)`', '`SOURCE`, **`CLASS` (default!)**, or `RUNTIME`'],
          ['`@Inherited`', 'Class-level annotations propagate to **subclasses ONLY** (does **NOT** work on interfaces or overridden methods!)'],
          ['`@Repeatable(Container.class)`', 'Allows applying the same annotation multiple times (container `@Retention` must be ≥ element, `@Target` a subset); read via `getAnnotationsByType()`'],
          ['`@Documented`', 'Includes the annotation in generated Javadoc'],
        ],
      },
      { type: 'heading', id: 'annotation-gotchas', text: 'Element constraints & null prohibition' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Annotation elements cannot be null — and @Inherited ignores interfaces!',
        body: 'Annotation attribute types are strictly limited to **primitives, `String`, `Class<?>`, enums, other annotations, and 1D arrays** of those — **`null` is forbidden** as a default or assigned value! Also remember: if you use `@Repeatable`, calling `m.getAnnotation(Tag.class)` when **2+ `@Tag`s** are present returns **`null`** because `javac` wraps them in `@Tags`! Always use **`getAnnotationsByType(Tag.class)`**.',
      },
      {
        type: 'subheading',
        text: 'Everyday backend annotations (`@Retention` & purpose)',
      },
      {
        type: 'table',
        headers: ['Annotation', 'Retention', 'Backend role'],
        rows: [
          ['`@Override`, `@SuppressWarnings`, `@Deprecated`', '`SOURCE` / `RUNTIME`', 'Compiler safety & API deprecation warnings'],
          ['`@Service`, `@RestController`, `@Transactional`, `@Bean`', '`RUNTIME`', 'Spring component scanning, routing, AOP proxies'],
          ['`@Entity`, `@Table`, `@Id`, `@Column`', '`RUNTIME`', 'JPA/Hibernate object-relational mapping'],
          ['`@Valid`, `@NotBlank`, `@Size`, `@Positive`', '`RUNTIME`', 'Request DTO Bean Validation (`400 Bad Request`)'],
          ['`@JsonProperty`, `@JsonIgnore`, `@JsonFormat`', '`RUNTIME`', 'Jackson JSON field mapping & formatting'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Annotations & retention',
        items: [
          {
            question: 'What is the default @Retention policy if you omit @Retention on a custom annotation?',
            answer: 'RetentionPolicy.CLASS — stored in the .class file but invisible to runtime reflection.',
          },
          {
            question: 'Why does method.getAnnotation(Tag.class) return null when @Tag is applied twice via @Repeatable?',
            answer: 'javac wraps multiple @Tag annotations inside the container annotation (@Tags). Use method.getAnnotationsByType(Tag.class) to unwrap both single and repeated occurrences cleanly.',
          },
          {
            question: 'Does @Inherited cause a class implementing an annotated interface to inherit that annotation?',
            answer: 'No. @Inherited only applies to class-to-subclass inheritance (extends), never to interfaces (implements) or methods.',
          },
          {
            question: 'What return types are allowed for elements inside an @interface?',
            answer: 'Primitives, String, Class<?>, enums, other annotations, and 1D arrays of those types. Null values are not permitted.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Default `@Retention` is **`CLASS`** — add `@Retention(RetentionPolicy.RUNTIME)` for reflection!',
          'Always use **`getAnnotationsByType()`** for `@Repeatable` annotations.',
          '`@Inherited` works **only** on class inheritance (`extends`), not interfaces or methods.',
        ],
      },
    ],
  },
};
