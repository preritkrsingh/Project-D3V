import type { ChapterLesson } from '../../types/notes';

export const LESSONS_36_37: Record<string, ChapterLesson> = {
  'ch-36-string-pool': {
    chapterId: 'ch-36-string-pool',
    summary:
      'String is Java’s most heavily allocated type: an immutable, final character sequence backed by a Compact Strings byte[] since Java 9. Mastering the String Constant Pool, compile-time folding, intern() trade-offs, Compact Strings sizing, and UTF-16 code points prevents memory bloat and subtle == bugs.',
    readTime: '17 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'immutability-benefits', text: 'Why String is final & immutable' },
      {
        type: 'paragraph',
        text: '**Definition:** A **`String`** is **immutable** — once created, its text **never changes**. Calling `s.toUpperCase()` gives you a *brand-new* `String`, leaving `s` untouched. Think of printing text on a card: you can make a new card, never erase the old one.',
      },
      {
        type: 'list',
        items: [
          '**String Pool sharing safety**: Multiple references across the entire JVM can safely point to `"GET"` or `"application/json"` without one caller corrupting another caller’s text.',
          '**Thread safety without locks**: Immutable objects are safe to share across threads (`final` fields get JMM safe publication guarantees). The lazily cached `hash` and `hashIsZero` fields use a **benign data race**: `31 * h + c` is deterministic, and `int` and `boolean` reads/writes are atomic under the JMM (JLS §17.7).',
          '**Cached `hashCode()`**: Because content never changes, `String` computes its hash once and caches it lazily in `hash` (tracking a real zero hash such as `""`, `"\\0"`, or `"f5a5a608"` with `hashIsZero` since **Java 13**, `JDK-8221836`), making `String` ideal as a `HashMap` key.',
          '**Security invariants**: File paths, URLs, class names, JDBC URLs, and module names cannot mutate between a permission check and use (TOCTOU protection).',
          '**Null-safe equality idiom**: Compare against a known literal as `"GET".equals(method)` or `Objects.equals(a, b)` so a `null` variable never throws `NullPointerException`.',
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Strings are NOT zeroable for passwords or secrets',
        body: 'Because `String` is immutable and may sit in the Heap or String Pool until GC runs (or even appear in heap dumps), avoid storing passwords, API tokens, or private keys in `String`. Prefer `char[]` or `byte[]` and overwrite them with `Arrays.fill(chars, \'\\0\')` immediately after use.',
      },
      { type: 'heading', id: 'constant-pool', text: 'The String Constant Pool & == vs equals()' },
      {
        type: 'paragraph',
        text: '**Simple idea:** Java keeps a **shared word shelf** (**String Pool**) in memory so identical text like `"GET"` is only stored once. Two literals share the same card, while `new String("GET")` forces an extra duplicate copy — so always compare text with **`.equals()`**, never `==`!',
      },
      {
        type: 'diagram',
        variant: 'string-pool-compact',
        title: 'String Constant Pool, new String() & Compact Strings Layout',
        caption: 'Switch scenarios to compare Heap allocations, == reference identity, and Java 9+ LATIN1 vs UTF16 byte[] storage.',
      },
      {
        type: 'code',
        title: 'StringPoolIdentity.java',
        language: 'java',
        code: `public class StringPoolIdentity {
    static final String CONST_PREFIX = "ja";          // compile-time constant
    static final String INIT_IN_BLOCK;
    static { INIT_IN_BLOCK = "ja"; }                  // NOT a compile-time constant (JLS 4.12.4)!

    public static void main(String[] args) {
        String a = "java";
        String b = "java";
        System.out.println(a == b);                   // true (same pooled object)

        // Compile-time constant folding: javac joins literals at compile time!
        String c = "ja" + "va";
        System.out.println(a == c);                   // true (folded to "java")

        final String prefix = "ja";                   // compile-time constant variable
        String d = prefix + "va";
        System.out.println(a == d);                   // true (javac constant-folds final!)
        System.out.println(a == (INIT_IN_BLOCK + "va")); // false (initialized in static block!)

        // Runtime concatenation creates a NEW String on the Heap (outside the pool)
        String nonFinal = "ja";
        String e = nonFinal + "va";                   // uses invokedynamic (Java 9+)
        System.out.println(a == e);                   // false!
        System.out.println(a.equals(e));              // true (ALWAYS compare content with equals)

        // new String("java") reuses the pooled literal "java" and creates 1 new Heap String
        // wrapper (sharing the backing byte[] in Java 9+, or char[] in Java 7u6–8!).
        String f = new String("java");
        System.out.println(a == f);                   // false
        System.out.println(a == f.intern());          // true (returns pooled reference)

        // new String(char[]) does NOT consult the pool; copies/compresses into a fresh byte[].
        String g = new String(new char[] { 'j', 'a', 'v', 'a' });
        System.out.println(a == g);                   // false

        // Classic Java 7+ interview trap: interning a brand-new Heap String stores THAT reference!
        String heapOnly = new StringBuilder("ja").append("va25").toString();
        System.out.println(heapOnly == heapOnly.intern()); // true in Java 7+ (if not pooled yet!)

        // Null quirk: + converts null to "null", while concat(null) throws NPE!
        String nullText = "hi:" + (String) null;      // "hi:null"
        System.out.println(nullText + " | eq=" + "java".equals(null)); // eq=false
    }
}`,
      },
      { type: 'heading', id: 'compact-strings', text: 'Compact Strings, memory math & code points' },
      {
        type: 'paragraph',
        text: '**Simple idea (Compact Strings, Java 9+):** English text only needs **1 byte per character**, while emoji and symbols need **2 bytes**. Java automatically picks the smaller size behind the scenes — cutting String memory almost in half!',
      },
      {
        type: 'table',
        headers: ['Sample String', 'Highest code point', 'Internal coder', 'value[] bytes', 'Notes'],
        rows: [
          ['`"hello"`', '`U+006F` (`o`)', '`LATIN1 (0)`', '5 bytes', 'Pure ASCII fast path (40–50% smaller on longer text)'],
          ['`"café"`', '`U+00E9` (`é`)', '`LATIN1 (0)`', '4 bytes', 'ISO-8859-1 chars `0x00..0xFF` still fit in 1 byte!'],
          ['`"€10"`', '`U+20AC` (`€`)', '`UTF16 (1)`', '6 bytes', 'Single char `> 0xFF` promotes the entire `byte[]` to UTF-16'],
          ['`"🚀"`', '`U+1F680` (surrogate pair)', '`UTF16 (1)`', '4 bytes', '2 UTF-16 code units = 4 bytes (`length()` is `2`, `codePointCount` is `1`)'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'length() & charAt() count UTF-16 code units — NOT user characters!',
        body: 'For supplementary Unicode (emoji, rare CJK), `"🚀".length()` returns `2` and `charAt(0)` returns a broken lone surrogate (`\\uD83D`). Use **`codePointCount(0, s.length())`**, **`codePoints()`**, and **`offsetByCodePoints()`** for real Unicode code points — and remember multi-code-point ZWJ grapheme clusters (like family emoji) need `java.text.BreakIterator.getCharacterInstance()` when counting visible glyphs!',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Concatenation evolution (JEP 280) & default charset (JEP 400)',
        body: 'Since **Java 9 (JEP 280)**, `s1 + s2` compiles to `invokedynamic` targeting `StringConcatFactory.makeConcatWithConstants` (falling back past 200 parameter slots; Java 8 used `StringBuilder`). **Cross-class trap:** `public static final String` constants are **inlined into caller bytecode**, so changing a constant requires recompiling downstream callers! Also note **Java 18 (JEP 400)** made **UTF-8** the default charset for `new String(byte[])` and `s.getBytes()` — still pass `StandardCharsets.UTF_8` explicitly for Java 17 or older, and remember `new String(bytes, UTF_8)` silently replaces invalid bytes with `U+FFFD` (use `CharsetDecoder` with `CodingErrorAction.REPORT` to fail loudly!). A single `String` literal also cannot exceed **65,535 bytes** in modified UTF-8.',
      },
      { type: 'heading', id: 'intern-tradeoffs', text: 'intern() trade-offs & String Deduplication' },
      {
        type: 'paragraph',
        text: 'Calling `s.intern()` puts a String into the shared String Pool. **Rule of thumb:** only call it on a **small, fixed set of words** (like HTTP methods or status names) — never on random user IDs or URLs, which waste pool memory.',
      },
      {
        type: 'table',
        headers: ['Approach', 'What it deduplicates', 'Best fit', 'Main risk'],
        rows: [
          ['`String.intern()`', 'Entire `String` object reference (enables `==`)', 'Bounded enums/keys known at parse time', 'Native table bloat, lookup contention & GC cleanup on unbounded inputs'],
          ['`ConcurrentHashMap` canonicalizer', 'Entire `String` object on Java heap', 'Hot parsers needing eviction / LRU control', 'Extra map overhead unless bounded'],
          ['`-XX:+UseStringDeduplication`', 'Only the underlying `byte[] value` (G1: 8u20+, Shenandoah: 17+, ZGC/Serial/Parallel: 18+)', 'Large heaps with duplicate strings surviving `-XX:StringDeduplicationAgeThreshold` (default `3`)', 'Small background GC CPU cost; does **not** make `==` true'],
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Historical substring() memory leak & contentEquals()',
        body: 'Prior to Java 7u6, `bigString.substring(0, 2)` shared the huge parent `char[]` with offset/count fields, retaining megabytes accidentally. Modern JDKs copy only the slice (Java 7u6–8 copied `char[]`; Java 9+ copies `byte[]`), taking O(slice length) time — while `substring(0, s.length())` returns `this` in O(1) and empty slices return `""`. Also use `str.contentEquals(sb)` to compare a `String` directly to a `StringBuilder` without allocating `sb.toString()`.',
      },
      {
        type: 'subheading',
        text: 'Most-used `String` inspection & slicing methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / API usage'],
        rows: [
          ['`equals` / `equalsIgnoreCase` / `contentEquals`', 'Content equality (`contentEquals` avoids `sb.toString()`)', 'Comparing headers, roles, tokens'],
          ['`compareTo` / `compareToIgnoreCase`', 'Lexicographic UTF-16 order', 'Sorting keys & deterministic output'],
          ['`startsWith` / `endsWith` / `contains`', 'Literal prefix/suffix/substring test (no regex!)', 'Path checks (`path.startsWith("/api/")`), MIME checks'],
          ['`indexOf` / `lastIndexOf`', 'First/last match index (`-1` if absent)', 'Fast parsing without regex overhead'],
          ['`substring(begin[, end])`', 'Slice `[begin, end)` (copies slice bytes)', 'Extracting prefixes/extensions safely after bounds check'],
          ['`isEmpty()` / `isBlank()` / `length()`', 'Empty (`0`), whitespace-only (J11+), UTF-16 unit count', 'Request validation (check `null` first!)'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: String & Constant Pool',
        items: [
          {
            question: 'Why does "café" still use 1 byte per char under Java 9+ Compact Strings while "€" uses 2 bytes per char?',
            answer: 'Compact Strings uses ISO-8859-1 (LATIN1), which covers code points U+0000 through U+00FF. é is U+00E9 (fits in 1 byte), whereas € is U+20AC (> 0xFF) and triggers the UTF16 coder for the whole String.',
          },
          {
            question: 'In Java 7+, why can heapOnly == heapOnly.intern() evaluate to true when "java" == new String("java") is false?',
            answer: 'If a string’s contents are not yet in the pool, Java 7+ stores the existing Heap String reference directly in the pool instead of copying it, so intern() returns that same reference. For "java", the literal is already pooled beforehand, so new String("java") points to a separate Heap wrapper.',
          },
          {
            question: 'Why can calling .intern() on user-supplied IDs still hurt server performance on JDK 11+?',
            answer: 'Even though JDK 11+ made StringTable dynamically resizable and concurrent, interning millions of unique strings consumes native hash-table entry memory, adds lookup synchronization overhead, and increases concurrent cleanup work. Use a bounded cache or -XX:+UseStringDeduplication instead.',
          },
          {
            question: 'Does (staticFinalVar + "va") == "java" always evaluate to true?',
            answer: 'Only if staticFinalVar is a compile-time constant expression initialized inline with a constant literal. If it is assigned inside a static { ... } block or from a method call, concatenation happens at runtime and allocates a new Heap String.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always compare `String` content with `.equals()` or `Objects.equals()` — never `==`.',
          'Compact Strings (Java 9+) stores `LATIN1` (1 byte/char) or `UTF16` (2 bytes/char) in `byte[] value`; `hashIsZero` landed in Java 13.',
          'String Pool lives on the Heap since Java 7 and is a dynamically resizable concurrent table since JDK 11.',
          'Avoid `new String("literal")` and unbounded `intern()`; consider `-XX:+UseStringDeduplication` (G1/Shenandoah/ZGC) instead.',
          'Use `codePoints()` / `codePointCount()` for emoji, `StandardCharsets.UTF_8` for bytes, and `char[]`/`byte[]` for passwords.',
        ],
      },
    ],
  },

  'ch-37-string-ops-formatting': {
    chapterId: 'ch-37-string-ops-formatting',
    summary:
      'Modern Java strings provide Unicode-aware trimming (strip), repetition, indentation, lazy line streaming, functional transform(), and concise formatted() interpolation. Knowing exact Locale traps, regex split/replace pitfalls, Unicode normalization, and format-string security prevents silent bugs.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'modern-methods', text: 'Modern String methods (Java 11–21)' },
      {
        type: 'paragraph',
        text: 'Because `String` is immutable, every transformation method returns a new `String` (or returns `this` as a fast path if unchanged). Java 11 through Java 15 added expressive, Unicode-correct utilities that replace clunky third-party helpers. Remember `isEmpty()` and `isBlank()` still throw `NullPointerException` on `null`!',
      },
      {
        type: 'table',
        headers: ['Method', 'Since', 'What it does & key nuance'],
        rows: [
          ['`isBlank()`', 'Java 11', '`true` if empty or only Unicode whitespace (`Character.isWhitespace`). Contrast with `isEmpty()` (`length() == 0`).'],
          ['`strip()`, `stripLeading()`, `stripTrailing()`', 'Java 11', 'Removes **Unicode** whitespace (including `\\u2000`, `\\u3000`). Legacy `trim()` only strips `<= \\u0020`!'],
          ['`repeat(int count)`', 'Java 11', 'Repeats string `count` times (`""` if `0`; throws `IllegalArgumentException` if `< 0`, `OutOfMemoryError` if result exceeds `Integer.MAX_VALUE`).'],
          ['`lines()`', 'Java 11', 'Returns a **lazy `Stream<String>`** split on `\\n`, `\\r`, or `\\r\\n` — drops empty element after a trailing terminator (`"a\\nb\\n".lines()` → `["a", "b"]`).'],
          ['`indent(int n)`', 'Java 12', 'Adds/removes up to `n` leading Unicode whitespace chars (negative `n`), normalizes line endings to `\\n`, and appends `\\n` — except `"".indent(2)` stays `""`!'],
          ['`stripIndent()`', 'Java 15', 'Removes incidental leading whitespace (same algorithm used by Text Blocks).'],
          ['`translateEscapes()`', 'Java 15', 'Interprets escape sequences like `"\\n"`, `"\\t"` inside dynamically loaded text (e.g., properties files).'],
          ['`transform(Function<String, R>)`', 'Java 12', 'Fluent left-to-right chaining: `raw.strip().transform(Integer::parseInt)`.'],
          ['`String.join(delim, items)`', 'Java 8', 'Joins `CharSequence`s cleanly (pair with `StringJoiner` for prefix/suffix/empty default).'],
        ],
      },
      {
        type: 'code',
        title: 'ModernStringOps.java',
        language: 'java',
        code: `import java.util.List;

public class ModernStringOps {
    public static void main(String[] args) {
        // 11 chars: [0]=\\u3000, [1..2]=' ', [3..7]="hello", [8..9]=' ', [10]=\\u00A0
        String nbspAndIdeographic = "\\u3000  hello  \\u00A0";

        // trim() stops immediately at \\u3000 and \\u00A0 (both > \\u0020) — strips 0 chars!
        System.out.println(nbspAndIdeographic.trim().length());  // 11
        // strip() removes \\u3000 + 2 leading spaces, stops at \\u00A0 — keeps "hello  \\u00A0"!
        System.out.println(nbspAndIdeographic.strip().length()); // 8

        // repeat + lines (Stream.toList() requires Java 16+)
        String csv = "a,1\\r\\nb,2\\nc,3\\n";
        List<String> rows = csv.lines().toList(); // ["a,1", "b,2", "c,3"] (trailing \\n dropped)
        String divider = "-".repeat(12);

        // transform() keeps pipelines readable left-to-right
        int parsed = "  0042  "
            .strip()
            .transform(Integer::parseInt); // 42

        // indent(2) adds 2 spaces AND always appends a trailing '\\n' on non-empty strings
        String indented = "line1\\nline2".indent(2); // "  line1\\n  line2\\n"

        // String.join + codePointCount (vs length() for emoji)
        String joined = String.join(" | ", rows);
        int realChars = "Hi 🚀".codePointCount(0, "Hi 🚀".length()); // 4 (length() is 5!)
        System.out.println(divider + " " + parsed + " " + joined + " chars=" + realChars + "\\n" + indented);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Non-breaking space (\\u00A0): isWhitespace() vs isSpaceChar()',
        body: 'Neither `trim()` nor `strip()` removes Unicode non-breaking spaces (`\\u00A0`, `\\u2007`, `\\u202F`, commonly pasted from HTML/Word/PDFs), because `Character.isWhitespace()` returns `false` for them. Conversely, **`Character.isSpaceChar()`** returns `true` for those Unicode space separators (`Zs`/`Zl`/`Zp`) and `false` for `\\t`, `\\n`, and `\\r`! Normalize non-breaking spaces explicitly before stripping user-pasted text.',
      },
      { type: 'heading', id: 'regex-vs-literal-trap', text: 'Literal vs regex traps: replace, replaceAll, split & valueOf' },
      {
        type: 'paragraph',
        text: 'Big trap: **`replace()`** treats text literally, while **`replaceAll()`** and **`split()`** treat it as a **regex**! So `"1.2.3".replace(".", "-")` gives `"1-2-3"`, while `"1.2.3".replaceAll(".", "-")` gives `"-----"` because `.` means "any character" in regex.',
      },
      {
        type: 'code',
        title: 'SplitAndReplaceTraps.java',
        language: 'java',
        code: `import java.util.Arrays;
import java.util.regex.Matcher;

public class SplitAndReplaceTraps {
    public static void main(String[] args) {
        String version = "1.2.3";

        // BUG: "." in regex matches ANY character!
        System.out.println(version.replaceAll(".", "-"));  // "-----" (WRONG!)
        System.out.println(version.replace(".", "-"));     // "1-2-3" (literal, fast, right!)

        // Dynamic replacement containing '$' or '\\': quoteReplacement prevents crashes!
        System.out.println("cost".replaceAll("cost", Matcher.quoteReplacement("$10"))); // "$10"

        // BUG: split(".") returns empty array [] because every char is a delimiter!
        System.out.println(Arrays.toString(version.split(".")));     // []
        System.out.println(Arrays.toString(version.split("\\\\."))); // ["1", "2", "3"]

        // Empty-string split quirks (note: Arrays.toString(new String[]{""}) prints "[]" visually!):
        String[] emptySplit = "".split(",");
        System.out.println("len=" + emptySplit.length + " first='" + emptySplit[0] + "'"); // len=1 first=''
        System.out.println(Arrays.toString("ab".split("")));   // ["a", "b"] (Java 8+; Java 7 had leading "")

        // Positive limit caps the number of pieces (handy for key=value where value contains '='!)
        System.out.println(Arrays.toString("k=v=extra".split("=", 2))); // ["k", "v=extra"]

        // String.join inserts "null" for null elements (does NOT throw NPE):
        System.out.println(String.join(",", Arrays.asList("a", null))); // "a,null"

        // BUG: single-arg split() DROPS trailing empty fields!
        String csv = "a,b,,";
        System.out.println(Arrays.toString(csv.split(",")));     // ["a", "b"] (LOST empty cols!)
        System.out.println(Arrays.toString(csv.split(",", -1))); // ["a", "b", "", ""] (KEEPS all!)

        // Java 21+: splitWithDelimiters keeps the matched separators too
        String[] parts = "a:1;b:2".splitWithDelimiters("[:;]", -1);
        System.out.println(Arrays.toString(parts)); // ["a", ":", "1", ";", "b", ":", "2"]

        // Overload trap: String.valueOf((Object) null) -> "null",
        // whereas String.valueOf((char[]) null) -> throws NullPointerException!
        System.out.println(String.valueOf((Object) null)); // "null"
    }
}`,
      },
      { type: 'heading', id: 'formatting-specifiers', text: 'String.format(), formatted() & printf specifiers' },
      {
        type: 'paragraph',
        text: 'Java 15 added the instance method `"Hello %s!".formatted(name)` as a cleaner shorthand for `String.format("Hello %s!", name)` — especially readable right after a Text Block. Under the hood, both delegate to `java.util.Formatter`, whose floating-point rounding is **hardcoded to `HALF_UP`** (unlike `DecimalFormat`, which is **not thread-safe** and defaults to `HALF_EVEN`!).',
      },
      {
        type: 'table',
        headers: ['Specifier', 'Type', 'Example', 'Output (en-US)'],
        rows: [
          ['`%s` / `%S`', 'Any (calls `toString()`, or `Formattable`)', '`"%s (%S)".formatted("ok", "ok")`', '`"ok (OK)"`'],
          ['`%d`', 'Integral (`byte`, `short`, `int`, `long`, `BigInteger`)', '`"%05d".formatted(42)`', '`"00042"`'],
          ['`%,d`', 'Locale-grouped integer', '`"%,d".formatted(1_000_000)`', '`"1,000,000"`'],
          ['`%.2f`', 'Floating-point (`float`, `double`, `BigDecimal`)', '`\"%.2f\".formatted(new BigDecimal(\"1.005\"))`', '`\"1.01\"` (`double 1.005` gives `\"1.00\"` due to binary repr!)'],
          ['`%b`', 'Boolean trap!', '`\"%b\".formatted(\"false\")`', '`\"true\"` (only `null` or `Boolean.FALSE` prints `\"false\"`!)'],
          ['`%e` / `%g`', 'Scientific / general compact float', '`"%e".formatted(1234.5)`', '`"1.234500e+03"`'],
          ['`%x` / `%X`', 'Hex integer', '`"%04X".formatted(255)`', '`"00FF"`'],
          ['`%n`', 'Platform line separator (`\\n` or `\\r\\n`)', '`"%s%n".formatted("hi")`', '`"hi\\n"` (Linux/macOS) or `"hi\\r\\n"` (Windows)'],
          ['`%1$s %1$s`', 'Positional index reuse (`1`-based)', '`"%1$s-%1$S".formatted("a")`', '`"a-A"`'],
          ['`%-6s`', 'Left-aligned width 6', '`"|%-6s|".formatted("hi")`', '`"|hi    |"`'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Format-string injection/DoS & runtime exceptions',
        body: 'Passing a `double` to `%d` or too few arguments throws `IllegalFormatConversionException` / `MissingFormatArgumentException` **at runtime** (not compile time!). **Security:** never pass untrusted user input as the *format string* itself (`String.format(userText, ...)`) — an attacker supplying `%999999999s` can trigger massive memory allocations or crash the request. Also, `Formatter` parses the format pattern on every call; prefer `StringBuilder` or SLF4J `{}` placeholders in hot paths.',
      },
      { type: 'heading', id: 'locale-traps', text: 'Locale-aware formatting, Turkish i & Unicode normalization' },
      {
        type: 'paragraph',
        text: 'Methods with no `Locale` parameter — including `toUpperCase()`, `toLowerCase()`, `String.format()`, and `formatted()` — silently use `Locale.getDefault()`! On a machine configured with Turkish locale (`tr_TR`), `"title".toUpperCase()` becomes `"TİTLE"` (dotted capital İ) and `"IMAGE".toLowerCase()` becomes `"ımage"` (dotless ı), breaking protocol keys, SQL keywords, and file lookups!',
      },
      {
        type: 'code',
        title: 'LocaleSafeFormatting.java',
        language: 'java',
        code: `import java.text.Normalizer;
import java.util.Locale;

public class LocaleSafeFormatting {
    public static void main(String[] args) {
        // 1. Protocol/internal identifiers: ALWAYS pass Locale.ROOT!
        String header = "content-type".toUpperCase(Locale.ROOT); // "CONTENT-TYPE" in every country

        // 2. Machine-readable numbers (CSV, SQL, JSON): ALWAYS pass Locale.ROOT!
        // Under Locale.GERMANY, "%.2f".formatted(3.14) outputs "3,14" (comma!) — breaks CSV/SQL!
        String csvNum = String.format(Locale.ROOT, "%.2f", 3.14159); // "3.14"

        // 3. Human-facing UI text: pass the USER's explicit Locale!
        String deNum = String.format(Locale.GERMANY, "%,.2f", 1234.5); // "1.234,50"
        String usNum = String.format(Locale.US, "%,.2f", 1234.5);      // "1,234.50"

        // 4. Case-insensitive comparison: equalsIgnoreCase avoids the Turkish i bug,
        //    but compares char-by-char (so "straße".equalsIgnoreCase("STRASSE") is FALSE!).
        System.out.println("straße".equalsIgnoreCase("STRASSE"));               // false
        System.out.println("straße".toUpperCase(Locale.ROOT).equals("STRASSE")); // true

        // 5. Unicode Normalization: precomposed NFC "é" (U+00E9) != decomposed NFD "e\\u0301"!
        String nfc = "\\u00E9";
        String nfd = "e\\u0301";
        System.out.println(nfc.equals(nfd)); // false!
        String normA = Normalizer.normalize(nfc, Normalizer.Form.NFC);
        String normB = Normalizer.normalize(nfd, Normalizer.Form.NFC);
        System.out.println(normA.equals(normB)); // true!

        System.out.println(header + " | " + csvNum + " | " + deNum + " | " + usNum);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Collator sorting, toCharArray() copy & MessageFormat',
        body: 'For user-facing alphabetical sorting (contacts, directories), do **not** use `String.compareTo()` (raw UTF-16 order puts `"Z"` before `"a"` and `"é"` after `"z"`) — use `java.text.Collator.getInstance(locale)`. For plural/localized UI templates, prefer `java.text.MessageFormat` (not thread-safe!) or ICU4J over `String.format()`. Also note `toCharArray()` always allocates a fresh defensive copy.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: canonicalizing inputs before DB/cache lookup',
        body: 'Normalize user emails/slugs consistently at the service boundary: **`email.strip().toLowerCase(Locale.ROOT)`** (plus `Normalizer.Form.NFC` for international usernames) so `" Alice@Ex.com "` and `"alice@ex.com"` map to the same DB unique constraint and Redis cache key.',
      },
      {
        type: 'qa',
        title: 'Self-check: String methods & formatting',
        items: [
          {
            question: 'What is the difference between trim(), strip(), and Character.isSpaceChar()?',
            answer: 'trim() removes only characters <= U+0020. strip() uses Character.isWhitespace(), handling Unicode whitespace like U+3000 (but still skipping non-breaking space U+00A0). Character.isSpaceChar() matches Unicode space separators including U+00A0, U+2007, and U+202F, while returning false for \\t, \\n, and \\r.',
          },
          {
            question: 'Why does "1.2.3".split(".") return an empty array?',
            answer: 'String.split() interprets its delimiter as a regular expression. Unescaped "." matches every character in the string, and single-arg split() drops trailing empty strings, producing []. Use split("\\\\.") or Pattern.quote(".").',
          },
          {
            question: 'Why can two visually identical "é" strings return false from .equals()?',
            answer: 'One may be NFC precomposed (single code point U+00E9) while the other is NFD decomposed ("e" + U+0301 combining acute accent). Normalize with Normalizer.normalize(s, Normalizer.Form.NFC) before comparing usernames or filenames.',
          },
          {
            question: 'Why should internal identifiers and CSV numbers pass Locale.ROOT?',
            answer: 'Default-locale methods break on non-English hosts: Turkish locale turns "i" into dotted "İ" in toUpperCase(), and German/French locales format decimals with commas ("3,14") instead of periods ("3.14"). Locale.ROOT guarantees deterministic, language-neutral behavior.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Prefer `isBlank()` / `strip()` / `lines()` / `transform()` over legacy `trim()` and `split("\\R")`.',
          '`replace()` is literal; `replaceAll()`, `replaceFirst()`, and `split()` are **regex** (pass `-1` to keep trailing empties, wrap dynamic replacements with `Matcher.quoteReplacement`).',
          'Always pass `Locale.ROOT` for protocol keys and CSV/SQL formatting; normalize user text with `Normalizer.Form.NFC` and handle `\\u00A0`.',
          'Never pass untrusted input as a `String.format()` pattern; watch `DecimalFormat` (not thread-safe, `HALF_EVEN`) vs `Formatter` (`HALF_UP`).',
          'Use `java.text.Collator` for natural human-language sorting and remember `String.valueOf((char[]) null)` throws NPE.',
        ],
      },
    ],
  },
};
