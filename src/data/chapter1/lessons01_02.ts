import type { ChapterLesson } from '../../types/notes';

export const LESSONS_01_02: Record<string, ChapterLesson> = {
  'ch-1-how-java-works': {
    chapterId: 'ch-1-how-java-works',
    summary:
      'Build the complete mental model of Java from source file to native CPU instructions: JDK vs JRE vs JVM, javac bytecode, class loading, verification, tiered JIT compilation, garbage collection, classpath vs modulepath, and setting up a clean LTS toolchain.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'mental-model', text: 'The mental model: why Java uses a virtual machine' },
      {
        type: 'paragraph',
        text: '**Definition:** Java compiles your code once into **bytecode** (`.class` files), and the **JVM** runs that bytecode on any computer. Think of bytecode like **sheet music**: you write the song once, and any musician (Windows, Mac, Linux JVM) who knows how to read sheet music can play it.',
      },
      {
        type: 'paragraph',
        text: 'At first, the JVM reads bytecode line by line so your app starts quickly. While your app runs, it spots the code you run most often and turns it into super-fast native machine code (**JIT compiler**).',
      },
      {
        type: 'diagram',
        variant: 'jvm-pipeline',
        title: 'End-to-end Java execution pipeline',
        caption: 'Click any stage inside the JVM box to inspect what happens between javac bytecode emission and native CPU execution.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'What “Write Once, Run Anywhere” really means',
        body: 'Portability applies to **your bytecode** (`.class` and `.jar`), not the JVM binary itself. You install a macOS ARM64, Linux x64, or Windows build of the JDK, and that native JVM runs identical `.class` files. Only code that calls OS-specific native libraries (JNI/FFM) or relies on hardcoded file separators like `C:\\` loses portability.',
      },

      { type: 'heading', id: 'jdk-jre-jvm', text: 'JDK vs JRE vs JVM' },
      {
        type: 'paragraph',
        text: 'Beginners constantly mix these three acronyms up because older tutorials tell you to download a JRE. Understanding their exact nesting relationship clears up installation and deployment immediately.',
      },
      {
        type: 'table',
        headers: ['Layer', 'Contains', 'Key tools & components', 'Who uses it today'],
        rows: [
          [
            'JVM',
            'Execution engine & memory manager (specification + implementation like HotSpot)',
            'Class loader, verifier, interpreter, C1/C2 JIT, GC, thread scheduler',
            'Runs inside every `java` OS process to execute bytecode',
          ],
          [
            'JRE',
            'JVM + standard Java class library modules (`java.base`, `java.net.http`, `java.sql`, etc.)',
            '`java` launcher, TLS roots, locale data, fonts',
            'Legacy concept — standalone JRE downloads ended after Java 8/10',
          ],
          [
            'JDK',
            'Full JRE + compiler, packager, REPL, profilers, and diagnostics',
            '`javac`, `jar`, `javadoc`, `jshell`, `javap`, `jcmd`, `jfr`, `jdeps`, `jlink`, `jpackage`',
            'Every developer and modern production runtime image',
          ],
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'No separate JRE since Java 11',
        body: 'Today you just install a **JDK** (like Eclipse Temurin or Amazon Corretto) everywhere — both on your laptop and on servers. When deploying small Docker images, `jlink` lets you bundle only the parts of Java your app actually uses.',
      },
      {
        type: 'subheading',
        text: 'Essential JDK command-line tools every developer should know',
      },
      {
        type: 'table',
        headers: ['Tool', 'Purpose', 'Example command'],
        rows: [
          ['`javac`', 'Compiles `.java` source into `.class` bytecode', '`javac --release 21 -d out src/App.java`'],
          ['`java`', 'Starts the JVM and runs a class, JAR, or single source file', '`java -cp out com.example.App`'],
          ['`jar`', 'Packages `.class` files & resources into a `.jar` archive', '`jar cfe app.jar App -C out .`'],
          ['`jshell`', 'Interactive REPL for testing expressions & APIs', '`jshell --execution local`'],
          ['`javap`', 'Disassembles `.class` files to inspect bytecode & signatures', '`javap -c -p out/App.class`'],
          ['`javadoc`', 'Generates HTML API documentation from `/** ... */` comments', '`javadoc -d docs src/com/example/*.java`'],
          ['`jdeps`', 'Analyzes package & module dependencies of JARs', '`jdeps --summary app.jar`'],
          ['`jlink`', 'Builds a tiny custom runtime image with only needed modules', '`jlink --add-modules java.base --output runtime`'],
          ['`jpackage`', 'Bundles an app + runtime into OS installers (`.dmg`, `.msi`, `.deb`)', '`jpackage --input out --main-jar app.jar`'],
        ],
      },

      { type: 'heading', id: 'compile-and-verify', text: 'Inside javac and the class loader' },
      {
        type: 'subheading',
        text: 'What happens at compile time',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Parse**: reads your `.java` text and checks syntax (missing `;`, typos).',
          '**Type check**: confirms types match (you cannot store text inside an `int`).',
          '**Simplify**: turns convenient shortcuts (like `for-each` loops) into basic JVM instructions.',
          '**Save bytecode**: writes `.class` files that the JVM can run.',
        ],
      },
      {
        type: 'subheading',
        text: 'What happens when you run `java`',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Load**: brings each class into memory only when first needed. Core Java classes (`String`, `Object`) load first so your code cannot accidentally replace them.',
          '**Verify & prepare**: checks the bytecode is safe and creates empty space for `static` variables.',
          '**Initialize**: runs `static` values and `static {}` blocks once.',
          '**Run & speed up**: starts immediately with an interpreter, then the **JIT compiler** optimizes frequently run code into fast CPU instructions.',
        ],
      },
      {
        type: 'code',
        title: 'Compile, execute, and inspect real bytecode',
        language: 'bash',
        code: `# 1. Verify JDK installation (java & javac should match versions)
java --version
javac --version

# 2. Compile source into bytecode inside out/ directory
javac -d out src/Greeting.java

# 3. Inspect the generated binary header (always starts with CA FE BA BE)
xxd -l 8 out/Greeting.class
# 00000000: cafe babe 0000 0045  (major 69 = Java 25, 65 = Java 21, 61 = Java 17)

# 4. Run the compiled class using the classpath
java -cp out Greeting

# 5. Disassemble bytecode instructions and private members
javap -c -p out/Greeting.class`,
      },
      {
        type: 'table',
        headers: ['Java LTS Version', 'Release Year', 'Classfile Major Version', 'Defining features'],
        rows: [
          ['Java 8', '2014', '52', 'Lambdas, Streams, `Optional`, `java.time`, default interface methods'],
          ['Java 11', '2018', '55', '`var` local inference, `HttpClient`, single-file launch, flight recorder'],
          ['Java 17', '2021', '61', 'Records, Sealed types, Text Blocks, Pattern `instanceof`, switch prep'],
          ['Java 21', '2023', '65', 'Virtual Threads, Pattern Matching for `switch`, Record Patterns, Sequenced Collections'],
          ['Java 25', '2025', '69', 'Compact Source Files, Flexible Constructor Bodies, Scoped Values, Module Imports'],
        ],
      },

      {
        type: 'subheading',
        text: 'JVM runtime memory areas (shared vs per-thread)',
      },
      {
        type: 'diagram',
        variant: 'jvm-memory-areas',
        title: 'The 5 JVM runtime data areas',
        caption: 'Click any memory region to see what it stores, whether threads share it, and which error fires when it fills up.',
      },
      {
        type: 'table',
        headers: ['Execution model', 'How it runs', 'Startup vs peak throughput'],
        rows: [
          ['**Interpreter**', 'Decodes & executes bytecode instructions one by one', 'Instant startup · slower steady-state loops'],
          ['**JIT (HotSpot C1/C2)**', 'Compiles hot bytecode paths to CPU machine code at runtime', 'Short warmup · **peak adaptive throughput**'],
          ['**AOT (GraalVM / Leyden)**', 'Compiles bytecode to native binary before launch', 'Millisecond startup · smaller footprint, less runtime profiling'],
        ],
      },

      { type: 'heading', id: 'classpath-vs-modulepath', text: 'Classpath vs modulepath' },
      {
        type: 'paragraph',
        text: 'Once a program spans more than one `.class` file or pulls in external libraries (`.jar` archives), the JVM needs to know **where to search for classes**. Java offers two mechanisms:',
      },
      {
        type: 'table',
        headers: ['Aspect', 'Classpath (`-cp` / `--class-path`)', 'Modulepath (`-p` / `--module-path`)'],
        rows: [
          ['Introduced', 'Java 1.0', 'Java 9 (JPMS)'],
          ['Structure', 'Flat ordered list of folders and JARs', 'Named modules with `module-info.java` descriptors'],
          ['Duplicate classes', 'First JAR listed silently shadows later copies (“JAR hell”)', 'Refuses to start if two modules export the same package (split package)'],
          ['Missing dependencies', 'Fails at runtime with `NoClassDefFoundError` only when reached', 'Fails immediately at startup during module graph resolution'],
          ['Encapsulation', 'Every `public` class is accessible everywhere', 'Only explicitly `exports` packages are visible outside the module'],
          ['Custom `jlink` image', 'Not supported directly', 'First-class support for minimal runtime builds'],
        ],
      },
      {
        type: 'code',
        title: 'Classpath separator differs by operating system',
        language: 'bash',
        code: `# macOS / Linux uses colon (:)
java -cp out:lib/gson.jar com.example.App

# Windows uses semicolon (;)
java -cp out;lib\\gson.jar com.example.App

# Wildcard includes all JARs in lib/ (does NOT recurse into subfolders)
java -cp "out:lib/*" com.example.App`,
      },

      { type: 'heading', id: 'jdk-setup-and-pitfalls', text: 'Setting up your JDK cleanly' },
      {
        type: 'list',
        items: [
          '**Install an LTS JDK** (prefer **Java 25** or **Java 21** via Eclipse Temurin, SDKMAN!, Homebrew, or winget). Avoid mixing multiple outdated JREs on your `PATH`.',
          '**Set `JAVA_HOME`**: point `JAVA_HOME` at the root folder containing `bin/`, `lib/`, and `conf/` (not the `bin/` folder itself).',
          '**Add `$JAVA_HOME/bin` to `PATH`**: ensures build tools (Maven, Gradle), editors, and terminals all invoke the same `java` and `javac`.',
          '**Verify with `java --version` and `javac --version`**: if they disagree (for example, Java 21 runtime with Java 17 compiler), fix `PATH` ordering immediately.',
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'The #1 beginner classpath error: passing `.class` or the file path to `java`',
        body: 'You **compile** a file path (`javac src/Greeting.java`), but you **run** a fully qualified **class name** (`java -cp out Greeting` — **no `.class` extension** and **dots instead of slashes** for packages like `com.example.App`). Running `java out/Greeting.class` tells the JVM to look for a class named `class` inside package `out/Greeting`!',
      },

      {
        type: 'subheading',
        text: 'Backend usage: production JVM flags & runtime inspection methods',
      },
      {
        type: 'table',
        headers: ['Flag / Method', 'What it does', 'Backend / prod usage'],
        rows: [
          ['`-Xms512m -Xmx2g`', 'Sets initial & max Heap size', 'Pin inside containers to prevent unpredictable OOMKills'],
          ['`-XX:+UseG1GC` / `-XX:+UseZGC`', 'Selects garbage collector', 'G1 (default balanced) or ZGC (ultra-low pause latency)'],
          ['`-Dkey=val`', 'Sets a JVM system property', 'Pass config flags (e.g. `-Dspring.profiles.active=prod`)'],
          ['`-jar app.jar`', 'Runs executable JAR via `Main-Class` manifest', 'Standard Spring Boot / microservice launch command'],
          ['`Runtime.getRuntime().availableProcessors()`', 'CPU cores visible to JVM (cgroup-aware)', 'Sizing thread pools & DB connection pools'],
          ['`Runtime.getRuntime().maxMemory()`', 'Max Heap bytes JVM can allocate', 'Health checks & memory budget diagnostics'],
          ['`System.getProperty("java.version")`', 'Reads runtime JDK version string', 'Startup banners & feature/env diagnostics'],
        ],
      },

      { type: 'heading', id: 'self-check-ch1', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 1)',
        items: [
          {
            question: 'If you compile a program with Java 25 `javac` using default flags, can a machine running Java 17 execute the `.class` file?',
            answer: 'No. The JVM throws **`UnsupportedClassVersionError`** (class file major version 69 vs supported 65). To target an older runtime, compile with **`javac --release 17`**, which targets both major version 61 and restricts standard library APIs to Java 17.',
          },
          {
            question: 'Why can a long-running Java server outperform a cold-started script after a few seconds of traffic?',
            answer: 'Because of **tiered JIT compilation**. The JVM initially interprets bytecode, then gathers real runtime branch/type profiles from live traffic and lets the **C2 compiler** emit CPU-specific native code with aggressive inlining, escape analysis, and speculative optimizations that static compilers cannot always prove ahead of time.',
          },
          {
            question: 'What is the difference between `NoClassDefFoundError` and `ClassNotFoundException`?',
            answer: '**`ClassNotFoundException`** is a checked exception thrown when you explicitly load a class by string name (for example `Class.forName("com.Foo")`) and it is missing. **`NoClassDefFoundError`** is a serious `Error` when a class *was* present during compilation, but vanished or failed static initialization at runtime.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch1', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`javac` turns `.java` source into platform-neutral `.class` bytecode (magic bytes `0xCAFEBABE`).',
          '**JVM** runs bytecode; **JRE** = JVM + standard libraries; **JDK** = JRE + compiler & tools (install the JDK).',
          'Execution order: **Load** (lazy, parent delegation) → **Link** (Verify, Prepare, Resolve) → **Initialize** (`static`) → **Interpret / C1 / C2 JIT**.',
          'Use `--release <N>` when compiling for older LTS runtimes.',
          'Classpath (`-cp`) is flat and allows silent shadowing; Modulepath (`-p`) validates dependencies and encapsulation up front.',
        ],
      },
    ],
  },

  'ch-2-first-program-jshell': {
    chapterId: 'ch-2-first-program-jshell',
    summary:
      'Write, launch, and experiment with Java code cleanly: the classic main() contract, file-naming rules, single- and multi-file source execution, Java 25 compact source files with java.lang.IO, command-line exit codes, and interactive JShell workflows.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'classic-main', text: 'Dissecting the classic `main()` entry point' },
      {
        type: 'paragraph',
        text: '**Definition:** `main()` is the **front door** of a Java program — the exact method the JVM looks for and runs first. In classic Java (8–21), write `public static void main(String[] args)`.',
      },
      {
        type: 'code',
        title: 'Classic executable Java class',
        language: 'java',
        code: `public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
        System.out.println("Arguments received: " + args.length);
    }
}`,
      },
      {
        type: 'table',
        headers: ['Token', 'Why it is required', 'What happens if you omit or change it (pre-Java 25)'],
        rows: [
          ['`public`', 'The JVM launcher lives outside your class/package and must invoke the entry point.', 'Launcher fails with `Error: Main method not found`.'],
          ['`static`', 'No `HelloWorld` object exists yet at startup — the JVM calls it on the class directly.', 'JVM refuses to run because it cannot guess how to construct your class.'],
          ['`void`', 'Java does not return an OS `int` status directly from `main`.', 'Changing return type to `int` causes the launcher to reject the method.'],
          ['`main`', 'The exact method name recognized by the `java` launcher (case-sensitive).', '`Main` compiles fine but cannot be launched.'],
          ['`String[] args`', 'Receives whitespace-split command-line arguments (empty array if none, never `null`).', 'Equivalent valid forms: `String args[]` or `String... args` (varargs).'],
        ],
      },
      {
        type: 'table',
        headers: ['Signature variation', 'Valid entry point?', 'Note'],
        rows: [
          ['`public static void main(String[] args)`', 'Yes (canonical)', 'Standard convention used everywhere'],
          ['`static public void main(String args[])`', 'Yes', 'Modifier order & C-style `[]` are legal'],
          ['`public static void main(String... args)`', 'Yes', 'Varargs form compiles to identical `String[]`'],
          ['`public static void main(final String[] argv)`', 'Yes', 'Parameter name & `final` do not affect signature'],
          ['`void main()` / `static void main()`', 'Yes (Java 25+)', 'Compact source files & instance main methods (JEP 512)'],
          ['`public static void main(int[] args)`', '**No** (valid overload)', 'Compiles fine, never launched by JVM'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Returning exit codes to the operating system',
        body: 'In shell scripts and CI pipelines, exit code `0` means success and non-zero means failure. Because `main` returns `void`, call **`System.exit(1)`** (or another non-zero code) when you need to signal failure explicitly. Under normal completion, Java exits with `0` automatically.',
      },

      { type: 'heading', id: 'file-naming-rules', text: 'Source file naming & multiple classes' },
      {
        type: 'paragraph',
        text: 'One of the most frequent day-one compiler errors comes from a mismatch between the file name and class name. Memorize these three rules:',
      },
      {
        type: 'list',
        items: [
          'If a `.java` file declares a **`public` top-level class**, the filename **must match that class name exactly** (including uppercase/lowercase: `HelloWorld.java` for `public class HelloWorld`).',
          'A single `.java` file can contain **at most one `public` top-level class**, though it may contain additional package-private helper classes (each compiles to its own `.class` file!).',
          'If a file contains *no* `public` top-level class, the filename can be anything — though matching the main class name is always best practice.',
        ],
      },
      {
        type: 'code',
        title: 'One source file can emit multiple .class files',
        language: 'java',
        code: `// File: App.java
public class App {
    public static void main(String[] args) {
        System.out.println(new Helper().message());
    }
}

class Helper {
    String message() {
        return "Compiled into Helper.class!";
    }
}

// javac App.java produces TWO bytecode files:
//   App.class
//   Helper.class`,
      },

      { type: 'heading', id: 'source-launch', text: 'Single-file & multi-file source launch (Java 11 & 22+)' },
      {
        type: 'paragraph',
        text: 'When prototyping, solving algorithm problems, or writing small automation scripts, calling `javac` manually every time slows you down. Since **Java 11**, passing a `.java` source file directly to `java` compiles it **in memory** and executes the first top-level class declared in the file without cluttering your directory with `.class` files. Since **Java 22**, the launcher also compiles helper `.java` files referenced in the same source directory automatically.',
      },
      {
        type: 'code',
        title: 'Running source files directly without manual javac',
        language: 'bash',
        code: `# Single-file source execution (Java 11+)
java HelloWorld.java Alice Bob
# Output:
# Hello from Java!
# Arguments received: 2

# Works even as an executable Unix script with a shebang (note --source)!
#!/usr/bin/env -S java --source 25
# chmod +x script.java && ./script.java`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Order matters for single-file source launch',
        body: 'When using `java MyFile.java`, the launcher executes the **`main` method of the FIRST top-level class declared in the file**, regardless of which class has the same name as the filename. Keep your entry-point class first!',
      },

      { type: 'heading', id: 'compact-source-files', text: 'Compact source files & instance main (Java 25 LTS)' },
      {
        type: 'paragraph',
        text: 'Java 25 finalizes **Compact Source Files and Instance Main Methods** (JEP 512) specifically so newcomers can learn variables, logic, and loops before wrestling with `public class`, `static`, and `System.out`. Behind the scenes, the compiler still wraps your code in an implicit final class — so you keep 100% of Java’s static typing and JVM performance.',
      },
      {
        type: 'code',
        title: 'Java 25 compact source file with java.lang.IO',
        language: 'java',
        code: `// File: hello.java (Java 25 LTS — no class wrapper, no public static, no args)
void main() {
    IO.println("Hello, modern Java!");
    String name = IO.readln("What is your name? ");
    IO.println("Welcome, " + name + "!");
}`,
      },
      {
        type: 'table',
        headers: ['Era', 'Minimal runnable program', 'Trade-off'],
        rows: [
          ['Java 8–10', '`public class Main { public static void main(String[] args) { ... } }`', 'Verbose, requires explicit `javac` step first'],
          ['Java 11–21', 'Same class + `java Main.java` direct launch', 'Great for scripts, still requires class boilerplate'],
          ['Java 25 LTS', '`void main() { IO.println("..."); }`', 'Zero boilerplate for learning & CLI utilities; seamlessly grows into full classes'],
        ],
      },
      {
        type: 'paragraph',
        text: 'Note that **compact source files** cannot declare a `package` statement and automatically import `java.base` on demand (so `List`, `Map`, `Path`, etc. work immediately without import lines). When building real multi-package applications, you still use named classes inside packages — which you will learn in **Lesson 12**.',
      },

      { type: 'heading', id: 'stdout-stderr-comments', text: 'Printing output, stderr & comment syntax' },
      {
        type: 'code',
        title: 'Standard output vs error stream & comments',
        language: 'java',
        code: `// Single-line comment — ignored by compiler

/*
 * Multi-line block comment — useful for temporarily commenting out blocks.
 * Note: block comments CANNOT be nested!
 */

/**
 * Javadoc documentation comment — parsed by the javadoc tool to build HTML docs.
 */
public class OutputDemo {
    public static void main(String[] args) {
        System.out.print("No newline ");      // cursor stays on same line
        System.out.println("then newline!");  // prints line + platform line ending
        System.out.printf("Item: %s | Qty: %d | Price: %.2f%n", "Book", 2, 19.5);
        System.err.println("Errors go to stderr so shell pipes stay clean.");
    }
}
/* Output:
No newline then newline!
Item: Book | Qty: 2 | Price: 19.50
(stderr) Errors go to stderr so shell pipes stay clean.
*/`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Use `%n` instead of `\\n` inside `printf`',
        body: 'In `printf` / `String.format`, `%n` emits the **host platform’s line separator** (`\\r\\n` on Windows, `\\n` on macOS/Linux). It also improves readability because format placeholders all start with `%`.',
      },
      {
        type: 'subheading',
        text: 'Format specifiers cheat sheet (`System.out.printf` & `String.format`)',
      },
      {
        type: 'table',
        headers: ['Specifier', 'Formats', 'Example', 'Output'],
        rows: [
          ['`%s`', 'Any `String` or object (`toString()`)', '`printf("%-6s!", "Hi")`', '`Hi    !`'],
          ['`%d`', 'Decimal integer (`byte`, `short`, `int`, `long`)', '`printf("%04d", 42)`', '`0042`'],
          ['`%f` / `%.2f`', 'Floating-point (`float`, `double`)', '`printf("%.2f", 3.14159)`', '`3.14`'],
          ['`%e`', 'Scientific notation', '`printf("%.2e", 12345.0)`', '`1.23e+04`'],
          ['`%x` / `%X`', 'Hexadecimal integer', '`printf("0x%X", 255)`', '`0xFF`'],
          ['`%o`', 'Octal integer', '`printf("%o", 8)`', '`10`'],
          ['`%c`', 'Single character (`char`)', '`printf("%c", 65)`', '`A`'],
          ['`%b`', 'Boolean (`true` / `false`)', '`printf("%b", 5 > 3)`', '`true`'],
          ['`%%` / `%n`', 'Literal `%` sign / platform newline', '`printf("100%%%n")`', '`100%\\n`'],
        ],
      },
      {
        type: 'code',
        title: 'Java 25 java.lang.IO methods (no imports required)',
        language: 'java',
        code: `void main() {
    IO.print("Step 1 ");                     // prints without newline
    IO.println("complete.");                 // prints with newline
    IO.println();                            // prints blank line
    String city = IO.readln("City: ");       // prints prompt & reads full line
    IO.println("Hello from " + city + "!");
}`,
      },

      { type: 'heading', id: 'jshell-repl', text: 'Interactive exploration with JShell (Java 9+)' },
      {
        type: 'paragraph',
        text: '**JShell** is a quick scratchpad built right into Java. Open your terminal, type `jshell`, and test any line of code immediately — no need to create a class or file first.',
      },
      {
        type: 'code',
        title: 'Essential JShell commands for learning fast',
        language: 'text',
        code: `$ jshell
|  Welcome to JShell -- Version 25

jshell> 2 + 3 * 4
$1 ==> 14

jshell> "hello".toUpperCase()
$2 ==> "HELLO"

jshell> /vars        // list all variables currently alive in session
jshell> /methods     // list methods you declared
jshell> /imports     // inspect default imports (includes java.io, java.util, etc.)
jshell> /edit        // open current snippet in an editor
jshell> /save lab.jsh  // save session history to a script file
jshell> /exit        // quit JShell`,
      },
      {
        type: 'paragraph',
        text: 'A fantastic learning habit: keep a JShell tab open while reading **Lessons 3 through 10**. Whenever you wonder “what happens if I divide `-7` by `2`?” or “what does `(byte) 130` print?”, test it in two seconds and confirm your mental model against the real JVM.',
      },

      {
        type: 'subheading',
        text: 'Backend usage: lifecycle hooks & formatting methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / CLI usage'],
        rows: [
          ['`Runtime.getRuntime().addShutdownHook(Thread)`', 'Runs cleanup on SIGTERM / Ctrl+C', 'Flush logs, drain HTTP requests, close pools on deploy'],
          ['`System.exit(code)`', 'Terminates JVM immediately with OS exit code', 'CLI tools & fatal startup errors (avoid inside request handlers!)'],
          ['`String.format(fmt, args...)`', 'Formats text using `%s`, `%d`, `%n` specifiers', 'Structured error/audit messages (prefer parameterized SLF4J in logs)'],
          ['`fmt.formatted(args...)`', 'Instance shorthand for `String.format` (Java 15+)', '`"%s:%d".formatted(host, port)` — cleaner in config & errors'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backends avoid `System.out.println`',
        body: 'In production services, use a structured logger (**SLF4J + Logback**) instead of `System.out` — loggers add timestamps, thread/trace IDs, log levels (`INFO`/`ERROR`), async buffering, and JSON formatting.',
      },

      { type: 'heading', id: 'self-check-ch2', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 2)',
        items: [
          {
            question: 'Does `args` ever equal `null` when a program is launched with zero command-line arguments?',
            answer: 'No. The JVM always passes a **non-null empty array** (`args.length == 0`). Checking `args.length > 0` before accessing `args[0]` prevents `ArrayIndexOutOfBoundsException`.',
          },
          {
            question: 'Can a single `.java` file contain two classes named `Foo` and `Bar` if both are marked `public`?',
            answer: 'No. Java allows **at most one `public` top-level class per `.java` file**, and that class’s name must match the filename. Make helper classes package-private (no `public`) or put each `public` class in its own file.',
          },
          {
            question: 'When `java` runs a Java 25 compact source file with `void main()`, does the file lose static typing?',
            answer: 'Not at all. The compiler still synthesizes a normal JVM class behind the scenes with full static type checking, bytecode generation, and JIT optimization. Only the repetitive outer class boilerplate is hidden.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch2', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Classic entry point: `public static void main(String[] args)` (`String... args` also valid).',
          'Filename must match the single `public` top-level class name, case-sensitively.',
          'Java 11+ launches single files directly (`java App.java`); Java 22+ compiles sibling source files too.',
          'Java 25 compact source files allow `void main()` with `IO.println(...)` and `IO.readln(...)` for zero-ceremony learning.',
          'Use `System.out` for normal output, `System.err` for errors, `%n` for portable newlines in `printf`, and `System.exit(code)` for explicit exit statuses.',
          'Use **JShell** (`/vars`, `/methods`, `/imports`, `/exit`) to experiment interactively.',
        ],
      },
    ],
  },
};
