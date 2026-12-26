import type { ChapterLesson } from '../../types/notes';

export const LESSONS_112_114: Record<string, ChapterLesson> = {
  'ch-112-bytecode': {
    chapterId: 'ch-112-bytecode',
    summary:
      'Java bytecode is a compact stack-based instruction set executed by the JVM. Learn to read javap -c -v output, understand the operand stack & local variable array, and distinguish all 5 invoke* opcodes.',
    readTime: '12 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'stack-machine', text: 'Operand stack & local variable array' },
      {
        type: 'paragraph',
        text: 'Think of the JVM like a simple pocket calculator with a **stack** of numbers. When a method runs, it gets a small workspace containing two things: **Local Variable slots** (slot `0` holds `this` for instance methods, followed by parameters and local variables; `long` and `double` take 2 slots) and an **Operand Stack** where instructions push numbers, do math like `iadd`, and pop results.',
      },
      { type: 'heading', id: 'invoke-opcodes', text: 'The 5 invoke* bytecode instructions compared' },
      {
        type: 'table',
        headers: ['Opcode', 'Used for', 'Dispatch mechanism'],
        rows: [
          ['`invokevirtual`', 'Normal instance methods', 'Virtual dispatch (vtable) based on runtime class'],
          ['`invokeinterface`', 'Methods declared on an interface', 'Interface table (itable) lookup'],
          ['`invokespecial`', 'Constructors (`<init>`), `private` methods, `super.foo()`', 'Static binding (no override dispatch)'],
          ['`invokestatic`', '`static` methods', 'Direct static binding (no receiver on stack)'],
          ['`invokedynamic`', 'Lambdas, Java 9+ string concat (`makeConcatWithConstants`), switch patterns', 'Bootstrap method links a dynamic `CallSite` at runtime!'],
        ],
      },
      { type: 'heading', id: 'javap-example', text: 'Inspecting bytecode with javap -c -v' },
      {
        type: 'code',
        title: 'BytecodeAddDemo.java',
        language: 'java',
        code: `public class BytecodeAddDemo {
    static int add(int a, int b) {
        return a + b;
    }
    // javap -c BytecodeAddDemo prints:
    //   0: iload_0   // push local slot 0 (a) onto operand stack
    //   1: iload_1   // push local slot 1 (b) onto operand stack
    //   2: iadd      // pop b & a, push (a + b)
    //   3: ireturn   // return top of operand stack

    public static void main(String[] args) {
        System.out.println("sum=" + add(10, 32));
    }
}`,
      },
      { type: 'heading', id: 'constant-pool', text: 'The Constant Pool & CLI flags' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Use javap -c -p -v MyClass.class to see private methods & constant pool!',
        body: 'The **Constant Pool** stores symbolic names (classes, method signatures, field names, String literals, numeric constants) once per `.class` file so opcodes stay tiny. Add `-p` to include `private` methods and `-v` for verbose constant pool entries, stack map frames, and `BootstrapMethods` (where lambda `LambdaMetafactory` targets live!).',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: verifying generated code with `javap`',
        body: 'When debugging surprising Lombok, Java `record`, synthetic bridge, or `switch` pattern behavior, run **`javap -c -p Target.class`** directly on `target/classes/...` to see the exact bytecode the JVM actually executes.',
      },
      {
        type: 'qa',
        title: 'Self-check: Bytecode & javap fundamentals',
        items: [
          {
            question: 'Which invoke* instruction is emitted for Java lambda expressions and Java 9+ String concatenation?',
            answer: 'invokedynamic — it delegates call-site linkage to a bootstrap method (LambdaMetafactory or StringConcatFactory) on first execution.',
          },
          {
            question: 'What occupies slot 0 of the local variable array inside an instance method?',
            answer: 'The "this" reference. In a static method, slot 0 holds the first method parameter.',
          },
          {
            question: 'Which invoke* instruction is used for constructors and super.method() calls?',
            answer: 'invokespecial, because dispatch is resolved statically rather than polymorphically.',
          },
          {
            question: 'How many local variable slots do long and double occupy in JVM bytecode?',
            answer: 'Two slots each (whereas int, float, boolean, byte, short, char, and object references occupy one slot).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Every frame uses a **Local Variable Array** (`0 = this` for instance methods) and an **Operand Stack**.',
          '5 opcodes: `invokevirtual`, `invokeinterface`, `invokespecial`, `invokestatic`, `invokedynamic`.',
          'Inspect any class with **`javap -c -p -v MyClass.class`**.',
        ],
      },
    ],
  },

  'ch-113-jit-compiler': {
    chapterId: 'ch-113-jit-compiler',
    summary:
      'HotSpot achieves C++-like peak speed by compiling hot bytecode into native machine code at runtime via Tiered Compilation (Interpreter → C1 → C2). Master OSR, safepoints, time-to-safepoint, and deoptimization traps.',
    readTime: '12 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'tiered-compilation', text: 'Tiered Compilation: Interpreter vs C1 vs C2' },
      {
        type: 'paragraph',
        text: 'Think of how a chef learns a menu: new dishes start slow (read the recipe line by line), while popular dishes get memorized for speed. The JVM works the same way with **Tiered Compilation**. Cold code runs right away in the **Interpreter** (fast startup), warm code gets a quick compile from **C1** (which also watches what types and branches are common), and hot code gets heavily tuned into fast native machine code by **C2**.',
      },
      {
        type: 'diagram',
        variant: 'tiered-jit-pipeline',
        title: 'Interactive Tiered JIT Compilation Pipeline',
        caption: 'Click through Tier 0, Tiers 1–3 (C1), Tier 4 (C2), and speculative Deoptimization traps.',
      },
      { type: 'heading', id: 'osr-and-safepoints', text: 'On-Stack Replacement (OSR) & Safepoints' },
      {
        type: 'table',
        headers: ['Concept', 'What it means', 'Why it matters in production'],
        rows: [
          ['**OSR (On-Stack Replacement)**', 'Swaps a **currently running hot loop** from interpreted to JIT-compiled mid-execution', 'Explains why a single long-running `main()` loop still gets fast!'],
          ['**Safepoint**', 'A program point where thread state (oops/registers) is completely known to the JVM', 'Required for stop-the-world GC pauses, thread dumps, and deoptimization'],
          ['**Time-to-Safepoint (TTSP)**', 'Time for **all** threads to reach a safepoint after requested', 'One slow thread stuck in a tight **counted loop** or native call delays **every** thread!'],
          ['**Deoptimization**', 'Uncommon trap exits C2 native code back to Tier 0 interpreter', 'Normal if a new subclass appears at a previously monomorphic call site'],
        ],
      },
      { type: 'heading', id: 'jit-demo', text: 'Observing JIT warmup effects in code' },
      {
        type: 'code',
        title: 'JitWarmupDemo.java',
        language: 'java',
        code: `public class JitWarmupDemo {
    static long hotLoop(int n) {
        long sum = 0;
        for (int i = 0; i < n; i++) sum += i;
        return sum;
    }

    public static void main(String[] args) {
        long coldStart = System.nanoTime();
        long r1 = hotLoop(100_000);
        long coldNs = System.nanoTime() - coldStart;

        for (int i = 0; i < 20; i++) hotLoop(100_000); // trigger C1/C2 compilation

        long warmStart = System.nanoTime();
        long r2 = hotLoop(100_000);
        long warmNs = System.nanoTime() - warmStart;

        System.out.println("r1=" + r1 + " r2=" + r2 + " | cold=" + coldNs + "ns, warm=" + warmNs + "ns");
    }
}`,
      },
      { type: 'heading', id: 'printcompilation', text: 'Inspecting JIT activity with -XX:+PrintCompilation' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Never benchmark cold Java code — always warm up (and use JMH)!',
        body: 'Run with **`-XX:+PrintCompilation`** to watch Tier 1–4 compilations happen live (look for `%` marking OSR loop compilations, and `made not entrant` marking deoptimized methods!). Because warmup, DCE, and OSR skew naive `System.nanoTime()` loops, always use **JMH** for real microbenchmarks.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: warming up before Kubernetes sends live traffic',
        body: 'Cold Spring Boot pods experience higher p99 latency on the first few hundred requests while C1/C2 compile Jackson, Hibernate, and controller paths. Trigger a lightweight **readiness warmup request** (or Java 25 **AOT cache**) before routing full production load.',
      },
      {
        type: 'qa',
        title: 'Self-check: JIT compiler & Tiered Compilation',
        items: [
          {
            question: 'What is On-Stack Replacement (OSR)?',
            answer: 'HotSpot replaces the stack frame of an actively executing loop with JIT-compiled native code without waiting for the method to exit and be called again.',
          },
          {
            question: 'Why does C2 rely on Tier 3 (C1) profiling data?',
            answer: 'Profiles tell C2 which branches are hot and which receiver types appear at virtual call sites — enabling speculative inlining and branch layout optimizations.',
          },
          {
            question: 'What causes high Time-to-Safepoint (TTSP) pauses?',
            answer: 'A single thread running a long tight loop without safepoint polls (historically counted int loops) or heavy memory-copy operations forces every other thread to wait before GC can begin.',
          },
          {
            question: 'What happens when a speculative C2 optimization assumption becomes false at runtime?',
            answer: 'An uncommon trap deoptimizes execution safely back to the Interpreter (Tier 0), records the new type/branch profile, and later recompiles the method.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Tiered Compilation: **Tier 0** (Interpreter) → **Tiers 1–3** (C1 + profiling) → **Tier 4** (C2 peak code).',
          'OSR compiles hot loops mid-flight; **deoptimization** safely recovers from broken speculative assumptions.',
          'Always warm up before measuring, and inspect compilations via **`-XX:+PrintCompilation`**.',
        ],
      },
    ],
  },

  'ch-114-jit-optimizations': {
    chapterId: 'ch-114-jit-optimizations',
    summary:
      'Method inlining is the mother optimization that unlocks everything else in HotSpot C2: escape analysis, scalar replacement (zero-allocation objects!), lock elision, lock coarsening, and dead-code elimination.',
    readTime: '11 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'inlining-mother', text: 'Method inlining: the mother optimization' },
      {
        type: 'paragraph',
        text: 'You do **not** need to avoid writing clean small helper methods or getters in Java! When a method gets called often, the JVM copies its body straight into the caller — a trick called **inlining**. That removes the function-call overhead *and* lets the compiler optimize the combined code much further (as long as the method is small and calls only 1–2 concrete types).',
      },
      { type: 'heading', id: 'escape-analysis', text: 'Escape analysis → scalar replacement & lock elision' },
      {
        type: 'table',
        headers: ['Optimization', 'What C2 does', 'Real-world effect'],
        rows: [
          ['**Scalar replacement**', 'If a `new` object **does not escape** the method (after inlining!), C2 replaces it with raw CPU registers/locals', '**Zero heap allocation** — even `new Point(x, y)` or `Optional.of(v)` can cost 0 GC!'],
          ['**Lock elision**', 'Removes `synchronized` on an object that only **one thread** can ever see (e.g., local `StringBuffer`)', 'Eliminates monitor acquire/release completely'],
          ['**Lock coarsening**', 'Merges adjacent/sequential `synchronized` blocks on the same lock (including unrolled loop iterations)', 'Fewer monitor round-trips'],
          ['**Dead-code elimination (DCE)**', 'Deletes computations whose results are never read', 'Why naive benchmarks return `0 ns` unless consumed by JMH `Blackhole`!'],
        ],
      },
      { type: 'heading', id: 'escape-demo', text: 'Scalar replacement & lock elision example' },
      {
        type: 'code',
        title: 'EscapeAnalysisDemo.java',
        language: 'java',
        code: `public class EscapeAnalysisDemo {
    record Point(int x, int y) {}

    // Point never escapes sum(): after inlining, C2 can scalar-replace p into two ints (0 heap alloc!)
    static int sum(int a, int b) {
        Point p = new Point(a, b);
        return p.x() + p.y();
    }

    public static void main(String[] args) {
        int acc = 0;
        for (int i = 0; i < 100_000; i++) {
            acc += sum(i, i + 1);
        }
        System.out.println("acc=" + acc);
    }
}`,
      },
      { type: 'heading', id: 'megamorphic-trap', text: 'Monomorphic vs bimorphic vs megamorphic call sites' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Megamorphic call sites (>2 concrete implementations) stop C2 inlining!',
        body: 'When an interface method like `strategy.apply()` only ever sees **1 or 2 real classes** at runtime, the JVM happily inlines it. Once **3 or more classes** show up at that same spot, the JVM plays it safe and stops inlining — falling back to a normal dynamic lookup. In everyday backend code that is rarely a problem, just good to know for ultra-hot loops.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend rule: write clear code first, reuse heavy objects',
        body: 'Let HotSpot inline small getters/records freely — **focus optimization effort** on reusing expensive immutable objects (`ObjectMapper`, `Pattern`, `DateTimeFormatter`) and eliminating needless per-request allocations/N+1 SQL queries.',
      },
      {
        type: 'qa',
        title: 'Self-check: Inlining & escape analysis',
        items: [
          {
            question: 'Why is method inlining called the "mother optimization" in HotSpot?',
            answer: 'Because merging callee bytecode into the caller exposes a larger unified graph that unlocks escape analysis, scalar replacement, lock elision, constant folding, and dead-code elimination.',
          },
          {
            question: 'What is scalar replacement?',
            answer: 'When escape analysis proves an allocated object never leaves the method, C2 decomposes its fields directly into CPU registers/stack locals — eliminating the heap allocation entirely.',
          },
          {
            question: 'What is lock elision?',
            answer: 'Removing synchronized lock acquisition/release on objects proven to be thread-confined (never escaping the creating method/thread).',
          },
          {
            question: 'Why can dead-code elimination ruin a naive Java microbenchmark?',
            answer: 'If the computed result is never returned or observed, C2 removes the entire calculation loop — producing misleading near-zero timings. Always return values or pass them to JMH Blackhole.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '**Inlining** unlocks everything else — keep hot methods small (`< 325 B` bytecode) and monomorphic/bimorphic.',
          '**Escape analysis** enables **scalar replacement** (zero-alloc) and **lock elision**.',
          'Dead-code elimination destroys unconsumed benchmark loops — use **JMH**!',
        ],
      },
    ],
  },
};
