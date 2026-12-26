import type { ChapterLesson } from '../../types/notes';

export const LESSONS_115_117: Record<string, ChapterLesson> = {
  'ch-115-gc-fundamentals': {
    chapterId: 'ch-115-gc-fundamentals',
    summary:
      'Java GC traces live objects from GC Roots (NOT reference counting!), exploiting the weak generational hypothesis ("most objects die young"). Master TLAB bump-the-pointer allocation, copying vs mark-sweep-compact, and Serial/Parallel GC.',
    readTime: '12 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'gc-roots', text: 'GC Roots, reachability & generational hypothesis' },
      {
        type: 'paragraph',
        text: 'Java’s Garbage Collector finds dead objects by starting from **GC Roots** (things currently in use: local variables on thread stacks, `static` fields, and active native references) and marking everything reachable — like shaking a tree and sweeping up whatever falls off! Because it traces from roots instead of counting references, two dead objects pointing at each other (`A ↔ B`) are cleaned up effortlessly. And since **most objects die very young** (temp Strings, request DTOs, iterators), Java splits the heap into **Young** and **Old** areas so cleanup stays fast.',
      },
      {
        type: 'diagram',
        variant: 'gc-collector-matrix',
        title: 'Interactive JVM GC Collector Selector',
        caption: 'Compare Serial, Parallel, G1GC, Generational ZGC, and Shenandoah pause profiles and best workloads.',
      },
      { type: 'heading', id: 'algorithms-and-tlab', text: 'Copying vs Mark-Sweep-Compact & TLAB allocation' },
      {
        type: 'table',
        headers: ['Mechanism', 'How it works', 'Key benefit'],
        rows: [
          ['**TLAB (Thread-Local Allocation Buffer)**', 'Each thread gets a private slice of Eden', 'Allocation is a lock-free **bump-the-pointer** (`top += size`) — often faster than C `malloc()`!'],
          ['**Copying collector** (Young GC)', 'Copies live objects from Eden + Survivor `from` → Survivor `to`', 'O(live objects), **zero fragmentation** (cost drops when most objects die!)'],
          ['**Mark-Sweep-Compact** (Old GC)', 'Marks live objects, sweeps dead ones, slides live ones together', 'High memory density, removes fragmentation (higher STW pause if non-concurrent)'],
          ['**Serial / Parallel GC**', '1-thread vs multi-thread STW generational collectors', 'Serial = tiny footprint; Parallel = max batch throughput'],
        ],
      },
      { type: 'heading', id: 'gc-info-demo', text: 'Inspecting active GC collectors at runtime' },
      {
        type: 'code',
        title: 'ActiveGcInfoDemo.java',
        language: 'java',
        code: `import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;

public class ActiveGcInfoDemo {
    public static void main(String[] args) {
        for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans()) {
            System.out.println(gc.getName()
                + " | collections=" + gc.getCollectionCount()
                + " | timeMs=" + gc.getCollectionTime());
        }
    }
}`,
      },
      { type: 'heading', id: 'system-gc-myth', text: 'Avoid calling System.gc() in production!' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'System.gc() is only a hint — and often triggers a painful Full GC!',
        body: 'Calling `System.gc()` in request handlers forces an unnecessary stop-the-world Full GC in default G1/Parallel setups. Disable accidental library calls with **`-XX:+DisableExplicitGC`** (or convert them to concurrent cycles on G1 via **`-XX:+ExplicitGCInvokesConcurrent`**).',
      },
      {
        type: 'subheading',
        text: 'Backend GC quick-picker',
      },
      {
        type: 'table',
        headers: ['Workload', 'Recommended GC', 'Flag'],
        rows: [
          ['Tiny CLI / 1-core `< 512 MB` container', '**Serial GC**', '`-XX:+UseSerialGC`'],
          ['Offline batch / max CPU throughput', '**Parallel GC**', '`-XX:+UseParallelGC`'],
          ['General REST / Spring Boot microservice', '**G1GC** (default)', '`-XX:+UseG1GC`'],
          ['Ultra-low p99 latency (`< 1 ms` pauses)', '**Generational ZGC**', '`-XX:+UseZGC` (Java 23+)'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: GC roots & classic collectors',
        items: [
          {
            question: 'How does HotSpot collect two unreachable objects A and B that reference each other in a cycle?',
            answer: 'Because HotSpot uses reachability tracing from GC Roots rather than reference counting, unreachable cycles are simply never marked and are reclaimed cleanly.',
          },
          {
            question: 'Why is allocating objects in Java often faster than malloc() in C?',
            answer: 'Each thread allocates inside its own private TLAB slice of Eden using a lock-free bump-the-pointer increment, with zero global heap lock contention.',
          },
          {
            question: 'What is the Weak Generational Hypothesis?',
            answer: 'Most allocated objects become unreachable very shortly after creation, making it far cheaper to collect a small Young generation frequently than to scan the whole heap.',
          },
          {
            question: 'When is Serial GC still a good choice?',
            answer: 'Single-core containers, short-lived CLI tools, and tiny heaps where minimal memory overhead and fast startup matter more than parallel pauses.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Tracing from **GC Roots** (stacks, `static` fields, JNI) handles cycles effortlessly.',
          '**TLAB** makes Eden allocation lock-free bump-the-pointer; **copying GC** cost scales only with *live* objects.',
          'Use **Serial** for tiny heaps, **Parallel** for batch throughput, and **never** call `System.gc()` in hot paths.',
        ],
      },
    ],
  },

  'ch-116-g1gc': {
    chapterId: 'ch-116-g1gc',
    summary:
      'G1GC (default since Java 9) divides the heap into equal-sized regions (1–32 MB default ergonomic range; up to 512 MB manually since JDK 18) to balance high throughput with predictable pauses via Remembered Sets, Card Tables, Mixed GCs, and -XX:MaxGCPauseMillis.',
    readTime: '11 min read',
    javaVersions: 'Java 9–25',
    blocks: [
      { type: 'heading', id: 'region-layout', text: 'Region-based heap layout (Eden, Survivor, Old, Humongous)' },
      {
        type: 'paragraph',
        text: 'Imagine cleaning a huge warehouse one shelf at a time instead of shutting the whole building down. **G1 (Garbage-First)** slices your heap into thousands of equal-sized **regions** (each acting as Eden, Survivor, Old, or Humongous as needed). When it pauses to clean up, it tackles the regions with the **most garbage first** — giving you the biggest cleanup per millisecond!',
      },
      { type: 'heading', id: 'rset-card-table', text: 'Remembered Sets (RSets), Card Tables & Mixed GC' },
      {
        type: 'table',
        headers: ['G1 Concept', 'Purpose', 'Practical tuning nuance'],
        rows: [
          ['**Card Table** (512 B cards)', 'Tracks dirty Old-gen memory written since last GC via a write barrier', 'Lets Young GC avoid scanning the *entire* Old generation!'],
          ['**Remembered Set (RSet)**', 'Per-region index of *incoming* Old-to-Young/region references', 'Trades a small native memory overhead for fast partial-heap GCs'],
          ['**Mixed GC**', 'Collects all Young regions + highest-garbage **Old** regions together', 'Avoids slow Full STW GCs!'],
          ['**Humongous Objects**', 'Any single object/array **`>= 50%` of region size**', 'Allocated directly in Old! Fragmentation risk → raise `-XX:G1HeapRegionSize` if common'],
          ['**Adaptive IHOP & String Dedup**', '`-XX:InitiatingHeapOccupancyPercent` (default `45%` initial) starts concurrent marking; `-XX:+UseStringDeduplication` deduplicates equal `String` backing arrays', 'Saves significant heap on text-heavy servers (supported in G1, ZGC, Shenandoah)'],
        ],
      },
      { type: 'heading', id: 'g1-tuning-demo', text: 'Checking G1 region behavior & unified GC logging' },
      {
        type: 'code',
        title: 'G1LogFlags.java',
        language: 'java',
        code: `public class G1LogFlags {
    public static void main(String[] args) {
        // Recommended baseline Java 9+ unified GC logging flag:
        //   java -Xlog:gc*:file=gc.log:time,uptime,level,tags -XX:MaxGCPauseMillis=100 MyApp
        System.out.println("G1 is the default GC in Java 9–25.");
        System.out.println("Tune with -XX:MaxGCPauseMillis (soft goal!), NOT micro-flags.");
    }
}`,
      },
      { type: 'heading', id: 'pause-goal-gotcha', text: 'MaxGCPauseMillis is a soft goal — NOT a hard SLA!' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Setting -XX:MaxGCPauseMillis=10 too low shrinks Young gen and hurts throughput!',
        body: '`-XX:MaxGCPauseMillis` defaults to **`200 ms`**. G1 treats it as a **soft target**, shrinking the Young generation to stay under budget. Setting it unrealistically low (e.g., `5–10 ms`) forces constant tiny Young GCs, promotes short-lived garbage prematurely into Old, and destroys throughput! If you truly need **< 1 ms pauses**, switch to **Generational ZGC**.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend tip: stream huge responses to avoid Humongous churn',
        body: 'Serializing giant 10+ MB JSON lists or Excel exports into a single `byte[]`/`String` allocates **G1 Humongous regions** straight in Old Gen — driving GC spikes! Stream directly to the HTTP output or paginated APIs instead.',
      },
      {
        type: 'qa',
        title: 'Self-check: G1GC regions & tuning',
        items: [
          {
            question: 'What is a "humongous object" in G1GC?',
            answer: 'Any object or array whose size is at least 50% of a single G1 region size. Humongous objects skip Eden and are allocated directly into contiguous Old-generation regions.',
          },
          {
            question: 'How do Card Tables and Remembered Sets speed up Young GC?',
            answer: 'They record which Old-generation regions hold references pointing into Young regions, so G1 only scans those dirty cards/RSets instead of the entire Old generation.',
          },
          {
            question: 'Why does setting -XX:MaxGCPauseMillis too aggressively reduce overall application throughput?',
            answer: 'G1 shrinks the Young generation to hit the tiny pause target, causing far more frequent collections and prematurely promoting short-lived objects into Old.',
          },
          {
            question: 'What is the modern unified GC logging flag in Java 9+?',
            answer: '-Xlog:gc*:file=gc.log:time,uptime,level,tags (replacing legacy -XX:+PrintGCDetails).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'G1 splits the heap into ~2048 dynamic regions and collects the **most garbage first**.',
          'RSets + Card Tables avoid full-heap scans; **Mixed GC** reclaims Old regions alongside Young.',
          'Watch **humongous objects (`>= 50%` region size)**; `-XX:MaxGCPauseMillis` (default `200 ms`) is a soft goal.',
        ],
      },
    ],
  },

  'ch-117-zgc-shenandoah': {
    chapterId: 'ch-117-zgc-shenandoah',
    summary:
      'ZGC and Shenandoah achieve sub-millisecond GC pauses even on multi-hundred-GB heaps by relocating objects concurrently while application threads run — using colored pointers, load barriers, and Generational ZGC (default Java 23+).',
    readTime: '11 min read',
    javaVersions: 'Java 11–25',
    blocks: [
      { type: 'heading', id: 'concurrent-compaction', text: 'How ZGC achieves sub-millisecond pauses (< 1 ms)' },
      {
        type: 'paragraph',
        text: 'Traditional garbage collectors have to freeze your app while moving live objects around — so bigger heaps mean longer freezes. **ZGC** (and **Shenandoah**) do the moving and pointer-updating **in the background while your code keeps running**. Think of renovating an open store one aisle at a time while shoppers keep walking through: pauses stay **under 1 millisecond**, whether your heap is 4 GB or 1 TB.',
      },
      { type: 'heading', id: 'colored-pointers-brooks', text: 'ZGC vs Shenandoah techniques compared' },
      {
        type: 'table',
        headers: ['Feature', 'ZGC', 'Shenandoah GC'],
        rows: [
          ['Core trick', '**Colored pointers** (metadata bits inside 64-bit refs) + **load barriers** (self-healing refs on read!)', '**Load-reference barriers** (historically **Brooks forwarding pointers** stored in object headers)'],
          ['Generational mode', 'Experimental **Java 21** (JEP 439) → **Default Java 23+** (JEP 474); non-gen removed **Java 24** (JEP 490)', 'Experimental **Java 24** (JEP 404) → **Product Java 25** (JEP 521)'],
          ['Pause scaling', 'Constant sub-ms (`< 1 ms`), independent of heap size', 'Low ms / sub-ms concurrent compaction'],
          ['**Compressed OOPs**', '**NOT supported** (colored pointers are always 64-bit; every ref is 8 B even `< 32 GB`!)', '**Supported** on heaps `< ~32 GB`'],
          ['JDK availability', 'OpenJDK & Oracle JDK', 'OpenJDK builds (Red Hat/Temurin/Corretto; **not** in Oracle JDK)'],
        ],
      },
      { type: 'heading', id: 'zgc-flags-demo', text: 'Enabling Generational ZGC cleanly' },
      {
        type: 'code',
        title: 'LowLatencyGcFlags.java',
        language: 'java',
        code: `public class LowLatencyGcFlags {
    public static void main(String[] args) {
        // Java 23–25: -XX:+UseZGC automatically uses Generational ZGC!
        // Java 21–22: -XX:+UseZGC -XX:+ZGenerational
        // Shenandoah (Java 25+): -XX:+UseShenandoahGC -XX:ShenandoahGCMode=generational
        System.out.println("Allocation rate headroom matters: leave 20–30% free heap for concurrent GC!");
    }
}`,
      },
      { type: 'heading', id: 'zgc-tradeoff', text: 'The hidden cost: CPU headroom & allocation stalls' },
      {
        type: 'callout',
        variant: 'note',
        title: 'ZGC trades slightly higher CPU & memory headroom for tiny tail latency!',
        body: 'Because ZGC cleans up while your app is still creating new objects, keep **20–30% free heap headroom** so it never falls behind. If your app fills memory faster than ZGC can clear it, threads briefly wait (**allocation stall**) until space opens up.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: when ZGC beats G1GC',
        body: 'For standard CRUD APIs (50–200 ms SLAs), G1GC is effortless and fast. Switch to **Generational ZGC** (Java 23+) for latency-critical systems (trading, payments gateways, real-time feeds, large 32–256 GB caches) where a 100 ms STW pause breaks SLAs.',
      },
      {
        type: 'qa',
        title: 'Self-check: ZGC & Shenandoah',
        items: [
          {
            question: 'How does ZGC keep pause times under 1 ms even on a 1 TB heap?',
            answer: 'ZGC performs marking, object relocation, and reference remapping concurrently using colored pointers and self-healing load barriers while application threads continue executing.',
          },
          {
            question: 'What changed with ZGC in Java 21, 23, and 24?',
            answer: 'Java 21 (JEP 439) added Generational ZGC as an opt-in flag. Java 23 (JEP 474) made Generational ZGC the default. Java 24 (JEP 490) removed the old non-generational ZGC mode.',
          },
          {
            question: 'What happens if an app allocates faster than concurrent ZGC can reclaim memory?',
            answer: 'Application threads experience an allocation stall, blocking until GC frees space. Providing sufficient heap headroom prevents stalls.',
          },
          {
            question: 'What does a ZGC "load barrier" do when reading a reference to a moved object?',
            answer: 'It intercepts the reference load, follows the forwarding table to the new address, and heals (updates) the reference in place so future reads hit the new location directly.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '**ZGC** (colored pointers + load barriers) gives **sub-ms pauses** independent of heap size; **Generational ZGC** is default on **Java 23+ (JEP 474/490)**.',
          '**Shenandoah** offers low-pause concurrent compaction (Generational finalized in **Java 25, JEP 521**).',
          'Size heap with **20–30% headroom** to avoid concurrent **allocation stalls**.',
        ],
      },
    ],
  },
};
