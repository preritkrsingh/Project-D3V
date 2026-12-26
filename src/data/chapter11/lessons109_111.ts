import type { ChapterLesson } from '../../types/notes';

export const LESSONS_109_111: Record<string, ChapterLesson> = {
  'ch-109-classloading': {
    chapterId: 'ch-109-classloading',
    summary:
      'The JVM loads classes lazily on first active use through Loading → Linking (Verify, Prepare, Resolve) → Initialization. Master Bootstrap/Platform/App classloaders, parent delegation, and custom ClassLoader isolation.',
    readTime: '12 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'loading-linking-init', text: 'The 3 phases: Loading → Linking → Initialization' },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Loading**: Like a librarian pulling a book off the shelf only when asked — the JVM reads the `.class` bytes and creates a `Class` object.',
          '**Linking**: Check the bytecode is safe to run (**Verify**), set up `static` variables with blank default values like `0`, `false`, or `null` (**Prepare**), and connect references to the real classes they point to (**Resolve**).',
          '**Initialization**: Run your `static` variable assignments and `static {}` blocks in top-to-bottom order — exactly **once**, thread-safe.',
        ],
      },
      {
        type: 'diagram',
        variant: 'classloader-delegation',
        title: 'Interactive ClassLoader Parent Delegation vs Child-First',
        caption: 'Compare standard JDK parent delegation against isolated plugin/servlet classloaders.',
      },
      { type: 'heading', id: 'classloader-hierarchy', text: 'Inspecting the 3 built-in ClassLoaders' },
      {
        type: 'code',
        title: 'ClassLoaderHierarchyDemo.java',
        language: 'java',
        code: `import java.sql.DriverManager;

public class ClassLoaderHierarchyDemo {
    public static void main(String[] args) {
        ClassLoader app = ClassLoaderHierarchyDemo.class.getClassLoader();
        ClassLoader platform = DriverManager.class.getClassLoader();
        ClassLoader bootstrap = String.class.getClassLoader(); // null (native C++!)

        System.out.println("App loader:       " + app.getName());
        System.out.println("Platform loader:  " + platform.getName());
        System.out.println("Bootstrap loader: " + bootstrap);
        System.out.println("app.parent == platform: " + (app.getParent() == platform));
    }
}`,
      },
      { type: 'heading', id: 'custom-classloader-isolation', text: 'Custom ClassLoader isolation & Class.forName()' },
      {
        type: 'paragraph',
        text: 'If you write your own custom ClassLoader and want the normal "ask my parent first" behavior, override `findClass(name)` — not `loadClass()`. Web servers and plugin hosts (like Tomcat) override `loadClass()` so each app can load its own version of a library without fighting others. Need to inspect a class **without** running its `static {}` code yet? Call `Class.forName(name, false, loader)`.',
      },
      { type: 'heading', id: 'class-identity', text: 'Class identity, NoClassDefFoundError vs ClassNotFoundException' },
      {
        type: 'table',
        headers: ['Error / Rule', 'Cause'],
        rows: [
          ['Class identity', 'A class is uniquely identified by **`(binary name, defining ClassLoader)`** — the same `.class` loaded by two loaders produces `ClassCastException`!'],
          ['`ClassNotFoundException`', 'Checked exception from `Class.forName(...)` / `loadClass(...)` when a class name is not found at runtime'],
          ['`NoClassDefFoundError`', 'Unchecked `LinkageError` — class existed at **compile time** (or failed `<clinit>` once!) but is missing/unusable at **runtime**'],
          ['`ExceptionInInitializerError`', 'Thrown when a `static {}` block throws an uncaught runtime exception (subsequent uses throw `NoClassDefFoundError`!)'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: diagnosing JAR version conflicts',
        body: 'In Spring Boot microservices, `NoSuchMethodError`, `NoClassDefFoundError`, and `LinkageError` almost always come from **two conflicting versions of a transitive dependency** (e.g., Jackson or Guava). Inspect with **`mvn dependency:tree`** or **`gradle dependencies`** and pin via your BOM (`dependencyManagement`).',
      },
      {
        type: 'qa',
        title: 'Self-check: Class loading, linking & initialization',
        items: [
          {
            question: 'Why does String.class.getClassLoader() return null?',
            answer: 'java.lang.String is loaded by the Bootstrap ClassLoader, which is implemented in native C++ inside HotSpot and represented as null in Java.',
          },
          {
            question: 'What is the difference between Prepare and Initialize?',
            answer: 'Prepare allocates static fields with zero/default values (0, false, null). Initialize (<clinit>) runs the actual static variable assignments and static initializer blocks.',
          },
          {
            question: 'How does parent delegation protect the JVM?',
            answer: 'Every ClassLoader delegates upward first, so user code on the classpath cannot replace core classes like java.lang.String or java.lang.Object.',
          },
          {
            question: 'How does ClassNotFoundException differ from NoClassDefFoundError?',
            answer: 'ClassNotFoundException is a checked exception when dynamic loading (e.g., Class.forName) cannot find a class. NoClassDefFoundError is a LinkageError when a class present at compile time is absent at runtime or previously failed static initialization.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Lifecycle: **Loading → Linking (`Verify`, `Prepare`, `Resolve`) → Initialization (`<clinit>`)**.',
          'Built-in hierarchy: **Bootstrap (`null`) → Platform (Java 9+) → App**.',
          'Class identity = `(name, defining ClassLoader)`; child-first custom loaders isolate plugin/WAR dependencies.',
        ],
      },
    ],
  },

  'ch-110-runtime-areas': {
    chapterId: 'ch-110-runtime-areas',
    summary:
      'Knowing which JVM memory region owns what explains every OutOfMemoryError and sizing flag. Map per-thread PC register & stacks vs shared Young/Old Heap, Metaspace, Code Cache, and off-heap direct memory.',
    readTime: '11 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'per-thread-vs-shared', text: 'Per-thread vs JVM-shared runtime data areas' },
      {
        type: 'table',
        headers: ['Region', 'Scope', 'Stores', 'Failure mode'],
        rows: [
          ['**PC Register**', 'Per thread', 'Address of current bytecode instruction (undefined for native methods)', 'Never OOMs'],
          ['**JVM Stack**', 'Per thread (`-Xss`, ~1 MB)', 'Stack frames: local variables, operand stack, return address', '`StackOverflowError` (deep recursion) or OOM (too many threads)'],
          ['**Native Method Stack**', 'Per thread', 'C/C++ frames for JNI calls', '`StackOverflowError` / OOM'],
          ['**Heap**', 'Shared (`-Xms`/`-Xmx`)', 'All objects & arrays (Young: Eden + S0/S1; Old/Tenured)', '`OutOfMemoryError: Java heap space`'],
          ['**Metaspace**', 'Shared native (Java 8+)', 'Loaded class metadata (replaced fixed **PermGen**!)', '`OutOfMemoryError: Metaspace` (`-XX:MaxMetaspaceSize`)'],
          ['**Code Cache**', 'Shared native', 'JIT-compiled native machine code', 'JIT turns off! (`-XX:ReservedCodeCacheSize`)'],
          ['**Direct / Off-Heap**', 'Shared native', '`ByteBuffer.allocateDirect()`, FFM `Arena`, Netty pooled buffers', '`OutOfMemoryError: Direct buffer memory` (`-XX:MaxDirectMemorySize`)'],
        ],
      },
      { type: 'heading', id: 'inspect-memory-demo', text: 'Inspecting live heap & non-heap memory via MemoryMXBean' },
      {
        type: 'code',
        title: 'RuntimeMemoryAreasDemo.java',
        language: 'java',
        code: `import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryUsage;

public class RuntimeMemoryAreasDemo {
    static long mb(long bytes) { return bytes / (1024 * 1024); }

    public static void main(String[] args) {
        MemoryMXBean mem = ManagementFactory.getMemoryMXBean();
        MemoryUsage heap = mem.getHeapMemoryUsage();
        MemoryUsage nonHeap = mem.getNonHeapMemoryUsage();

        System.out.println("Heap used/max:     " + mb(heap.getUsed()) + " MB / " + mb(heap.getMax()) + " MB");
        System.out.println("Non-Heap used:     " + mb(nonHeap.getUsed()) + " MB (Metaspace + Code Cache)");
    }
}`,
      },
      { type: 'heading', id: 'container-sizing', text: 'Container-aware heap sizing (-XX:MaxRAMPercentage)' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Remember: RSS > -Xmx! Leave room for non-heap memory in Docker/K8s!',
        body: 'In containers, total process memory = **Heap (`-Xmx`) + Metaspace + Code Cache + (Thread Count × `-Xss`) + Direct Buffers + GC structures**! Never set `-Xmx` to 100% of your container limit or the Linux OOM-killer will kill the JVM silently with exit code **137**. Prefer **`-XX:MaxRAMPercentage=75.0`** (Java 10+ container support) and size headroom carefully.',
      },
      { type: 'heading', id: 'metaspace-vs-permgen', text: 'Why Java 8 replaced PermGen with Metaspace' },
      {
        type: 'paragraph',
        text: 'Old Java (7 and earlier) kept class info inside a fixed-size box called **PermGen** — if it filled up, your app crashed even with free RAM. Java 8 replaced it with **Metaspace**, which lives in normal OS memory and grows automatically unless you cap it with `-XX:MaxMetaspaceSize`. Think of **Metaspace** as the blueprint shelf, the **Heap** as the shared warehouse where objects (and interned Strings!) live, and each thread’s **Stack** as its own private desk.',
      },
      {
        type: 'subheading',
        text: 'Baseline Docker / Kubernetes JVM memory flags',
      },
      {
        type: 'table',
        headers: ['Flag', 'What it controls', 'Backend recommendation'],
        rows: [
          ['`-XX:MaxRAMPercentage=75.0`', 'Heap limit relative to container cgroup RAM', 'Leaves ~25% headroom for non-heap RSS'],
          ['`-XX:MaxMetaspaceSize=256m`', 'Caps native class metadata growth', 'Surfaces classloader leaks loudly'],
          ['`-XX:MaxDirectMemorySize=256m`', 'Caps off-heap Netty/NIO direct buffers', 'Prevents silent container OOMKill (137)'],
          ['`-XX:+HeapDumpOnOutOfMemoryError`', 'Auto-saves `.hprof` on OOM', 'Pair with `-XX:HeapDumpPath=/dumps`'],
          ['`-Xlog:gc*:file=...`', 'Unified GC logs (Java 9+)', 'Always enable lightweight GC logging in prod'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: JVM runtime data areas',
        items: [
          {
            question: 'Why can a Java container get killed with exit code 137 even when heap usage is well below -Xmx?',
            answer: 'Because -Xmx only limits the Java Heap. Metaspace, Code Cache, thread stacks, Direct ByteBuffers, and native GC metadata add significant off-heap RSS memory.',
          },
          {
            question: 'Where do interned Strings and static variables live in Java 8+?',
            answer: 'On the regular Java Heap (NOT in Metaspace). Metaspace stores class metadata, method metadata, and runtime constant pools.',
          },
          {
            question: 'What happens if the JVM Code Cache fills up completely?',
            answer: 'HotSpot stops JIT-compiling new methods and falls back to interpreted execution, severely degrading throughput.',
          },
          {
            question: 'Which memory area is private to each thread rather than shared?',
            answer: 'PC Register, JVM Stack, and Native Method Stack.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Per-thread: **PC Register, JVM Stack, Native Stack**. Shared: **Heap, Metaspace, Code Cache, Direct Memory**.',
          'Always account for **non-heap RSS** inside Docker/K8s containers (avoid exit code `137`).',
          'Java 8+ **Metaspace** replaced PermGen; interned Strings live on the **Heap**.',
        ],
      },
    ],
  },

  'ch-111-object-headers': {
    chapterId: 'ch-111-object-headers',
    summary:
      'Every Java object pays a hidden header + alignment tax before storing a single field. Master Mark Word, Klass Pointer, 8-byte padding, Compressed OOPs (~32 GB threshold), and Compact Object Headers (Java 24/25, JEP 450/519).',
    readTime: '11 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'header-anatomy', text: 'Mark Word, Klass Pointer & Compact Object Headers' },
      {
        type: 'paragraph',
        text: 'Every object in Java carries a small sticky-note **header** before its actual fields. The **Mark Word** tracks its lock state, GC age, and hash code; the **Klass Pointer** points to which class blueprint it belongs to. Java also rounds every object’s total size up to a multiple of **8 bytes** (like packing items into standard-sized shipping boxes).',
      },
      {
        type: 'diagram',
        variant: 'object-header-layout',
        title: 'Interactive 64-bit Object Header Layout',
        caption: 'Toggle between default Compressed OOPs (12 B), Uncompressed >32 GB (16 B), and Compact Object Headers (8 B, Java 24/25).',
      },
      { type: 'heading', id: 'alignment-and-reordering', text: 'Field reordering & 8-byte alignment rules' },
      {
        type: 'code',
        title: 'ObjectLayoutExample.java',
        language: 'java',
        code: `public class ObjectLayoutExample {
    // HotSpot packs fields (widest -> narrowest) to minimize internal padding!
    static final class Sample {
        byte b;    // 1 byte
        long l;    // 8 bytes (aligned on 8B boundary; int fills the 4B gap after 12B header)
        int i;     // 4 bytes (fits cleanly in 4B gap after 12B compressed header!)
        boolean z; // 1 byte
        // Total with compressed OOPs (12B header):
        //   12 (header) + 4 (int) + 8 (long) + 1 (byte) + 1 (boolean) + 6 (padding) = 32 bytes!
    }

    public static void main(String[] args) {
        Sample s = new Sample();
        System.out.println("Header+fields rounded to 8B multiple; created " + s.getClass().getSimpleName());
        System.out.println("Compact headers (Java 25): -XX:+UseCompactObjectHeaders shrinks header 12B -> 8B!");
    }
}`,
      },
      { type: 'heading', id: 'compressed-oops', text: 'Compressed OOPs & the ~32 GB cliff' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Jumping from -Xmx31g to -Xmx33g can actually REDUCE usable heap!',
        body: 'Because every object sits on an 8-byte boundary, Java can compress object pointers from **8 bytes down to 4 bytes** (a trick called **Compressed OOPs**), which works up to roughly **32 GB** of heap. Cross ~32 GB and that shortcut turns off — every single reference doubles in size, so a **33 GB** heap can sometimes hold *fewer* objects than a **31 GB** heap! Stay under 32 GB unless you truly need much more RAM.',
      },
      { type: 'heading', id: 'compact-headers-25', text: 'Compact Object Headers (JEP 450 → JEP 519)' },
      {
        type: 'table',
        headers: ['Feature', 'Status', 'Impact'],
        rows: [
          ['Standard Compressed OOPs', 'Default on heaps `< ~32 GB`', '12-byte header, 4-byte references'],
          ['Uncompressed OOPs', 'Default on heaps `> ~32 GB`', '16-byte header, 8-byte references'],
          ['Compact Object Headers (`-XX:+UseCompactObjectHeaders`)', 'Experimental **Java 24** (JEP 450) → **Product opt-in Java 25** (JEP 519; not default yet)', '**8-byte header** (22-bit compressed class ID with 1 KB block addressing packed into the single 64-bit word), 10–20% smaller live heap!'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend takeaway: heap density matters in caches & microservices',
        body: 'When storing millions of DTOs or cache entries, prefer primitive fields (`long` vs `Long`), compact `record`s, and staying **below the ~32 GB Compressed OOPs ceiling** — or enabling **`-XX:+UseCompactObjectHeaders`** on Java 25 LTS to cut object header overhead by 33%!',
      },
      {
        type: 'qa',
        title: 'Self-check: Object headers & memory layout',
        items: [
          {
            question: 'Why does a 33 GB heap sometimes hold fewer objects than a 31 GB heap on 64-bit HotSpot?',
            answer: 'With default 8-byte object alignment, Compressed OOPs can only address up to ~32 GB using 32-bit references. Above ~32 GB, references double from 4 to 8 bytes and headers grow from 12 to 16 bytes.',
          },
          {
            question: 'How big is new Object() with Compressed OOPs vs Compact Object Headers?',
            answer: '16 bytes with Compressed OOPs (12B header + 4B padding). 8 bytes with Compact Object Headers (-XX:+UseCompactObjectHeaders in Java 24/25).',
          },
          {
            question: 'What is stored in the JVM Mark Word?',
            answer: 'Identity hash code (when computed), GC generational age bits, and lock/monitor state bits.',
          },
          {
            question: 'Why does HotSpot reorder instance fields in memory?',
            answer: 'To pack smaller fields into alignment gaps (e.g., placing an int into the 4-byte gap after a 12-byte header) and minimize wasted padding bytes.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Default object header (`< ~32 GB`): **12 B** (`8 B` Mark Word + `4 B` compressed Klass ptr); padded to 8-byte multiples.',
          'Avoid the **32 GB Compressed OOPs cliff** unless you truly need much larger heaps.',
          'Java 25 **Compact Object Headers** (`-XX:+UseCompactObjectHeaders`, JEP 519) shrinks headers to **8 bytes**.',
        ],
      },
    ],
  },
};
