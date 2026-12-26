import type { ChapterLesson } from '../../types/notes';

export const LESSONS_38_39: Record<string, ChapterLesson> = {
  'ch-38-stringbuilder-buffer': {
    chapterId: 'ch-38-stringbuilder-buffer',
    summary:
      'StringBuilder and StringBuffer wrap mutable, resizable byte[] buffers (Compact Strings since Java 9) for amortized O(1) appends. Learn capacity growth math, LATIN1-to-UTF16 inflation, ThreadLocal retention traps, StringBuilder vs StringBuffer vs StringJoiner, and loop concatenation performance.',
    readTime: '15 min read',
    javaVersions: 'Java 5–25',
    blocks: [
      { type: 'heading', id: 'mutable-buffers', text: 'Mutable buffers & Compact String internals' },
      {
        type: 'paragraph',
        text: '**Definition:** **`StringBuilder`** is a **scratchpad for building text** efficiently. Instead of creating a brand-new `String` every time you add a word in a loop, it appends straight into one resizable buffer — then call `.toString()` at the end.',
      },
      {
        type: 'code',
        title: 'StringBuilderBasics.java',
        language: 'java',
        code: `public class StringBuilderBasics {
    public static void main(String[] args) {
        // Pre-size when you can estimate final length to avoid resizes & copies!
        StringBuilder sb = new StringBuilder(64);
        sb.append("Order #").append(1042)
          .append(" -> total: ").append(99.50);   // appends "99.5" (double drops trailing 0)

        sb.insert(0, "[OK] ");                   // shifts tail right: O(n)!
        sb.replace(0, 5, "[PAID] ");             // in-place slice replacement
        sb.append(" Order slice: ").append("abcdef", 1, 4); // zero-alloc slice "bcd" (no substring!)
        sb.appendCodePoint(0x1F680);             // safe for supplementary emoji! (inflates to UTF16)

        // Java 21+: repeat(CharSequence/codePoint, count) directly into buffer!
        sb.append(" ").repeat("-", 5);

        // Surrogate-pair-safe reverse (won't split emoji into broken halves!)
        String rev = new StringBuilder("Hi🚀").reverse().toString(); // "🚀iH"

        String result = sb.toString();
        System.out.println(result);
        // "[PAID] Order #1042 -> total: 99.5 Order slice: bcd🚀 -----"

        // Other handy APIs: ensureCapacity, trimToSize, indexOf, deleteCharAt, isEmpty (Java 15+)
        sb.setLength(0);                         // O(1), keeps allocated capacity!
        System.out.println("empty=" + sb.isEmpty() + ", cap=" + sb.capacity() + ", rev=" + rev);
        sb.trimToSize();                         // shrinks backing byte[] to fit length() (NOT coder!)
    }
}`,
      },
      { type: 'heading', id: 'capacity-growth', text: 'Capacity growth strategy: old * 2 + 2 & VM ceiling' },
      {
        type: 'paragraph',
        text: 'An empty `new StringBuilder()` starts with space for **16 characters**. When it runs out of room, Java automatically roughly **doubles** its size (`old * 2 + 2`). If you already know the rough size (like `100`), pass it upfront to avoid extra copying.',
      },
      {
        type: 'diagram',
        variant: 'stringbuilder-capacity',
        title: 'Interactive StringBuilder Capacity & Compact Strings Growth',
        caption: 'Click append buttons to watch capacity double via (old * 2 + 2), trigger a resize copy, or inflate LATIN1 → UTF16.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Constructor & null traps + ThreadLocal memory retention!',
        body: '(1) There is **no** `StringBuilder(char)` constructor: `new StringBuilder(\'a\')` widens `\'a\'` (`97`) to `int`, creating an **empty** buffer with capacity 97! (2) `new StringBuilder((String) null)` throws **`NullPointerException`**; `sb.append((String) null)` appends `"null"`; **`sb.append((char[]) null)` throws `NullPointerException`**! (3) Reusing a `ThreadLocal<StringBuilder>` with `setLength(0)` retains the largest-ever `byte[]` forever — if one huge 50 MB request hits a thread, that thread holds 50 MB until you discard it or reset when `sb.capacity() > MAX_RETAIN`!',
      },
      { type: 'heading', id: 'builder-vs-buffer', text: 'StringBuilder vs StringBuffer vs StringJoiner' },
      {
        type: 'table',
        headers: ['Class', 'Thread safety', 'Overhead / Key nuance'],
        rows: [
          ['`StringBuilder`', 'Not thread-safe', '**Default choice** for local/single-threaded building. Zero lock overhead.'],
          ['`StringBuffer`', '`synchronized` methods', 'Legacy (Java 1.0). Keeps a `transient String toStringCache` cleared on writes so repeated `toString()` calls without mutations avoid copying — still rarely preferred over isolating a `StringBuilder` per thread.'],
          ['`StringJoiner`', 'Not thread-safe', 'Java 8+ wrapper around `StringBuilder` for delimited text with prefix/suffix/`setEmptyValue()` and `.merge(otherJoiner)`.'],
          ['`StringWriter` / `CharArrayWriter`', 'Lock-based', '`StringWriter` wraps `StringBuffer` (`this.lock = buf`); `CharArrayWriter` synchronizes on `this.lock`. Use only when an API requires a `java.io.Writer`.'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Neither StringBuilder nor StringBuffer overrides equals()!',
        body: 'Calling `new StringBuilder("abc").equals(new StringBuilder("abc"))` returns **`false`** because it inherits `Object.equals()` (reference identity)! Compare with `str.contentEquals(sb)` (zero allocation!), `.toString().equals(...)`, or Java 11+ `sb1.compareTo(sb2) == 0`. Because `compareTo()` is **inconsistent with `equals()`** and the buffer is mutable, never use `StringBuilder` as a `HashSet`/`HashMap`/`TreeSet`/`TreeMap` key.',
      },
      { type: 'heading', id: 'loop-concat-trap', text: 'Loop concatenation traps: O(n²) vs O(n)' },
      {
        type: 'paragraph',
        text: 'Even with Java 9+ `invokedynamic` string concatenation, writing `result += item;` inside a loop allocates a **brand-new `String`** and copies every character accumulated so far on *every* iteration! Over `n = 100,000` short items, that turns a 1 ms linear loop into a multi-second O(n²) GC storm.',
      },
      {
        type: 'code',
        title: 'LoopConcatComparison.java',
        language: 'java',
        code: `import java.util.List;
import java.util.StringJoiner;
import java.util.stream.Collectors;

public class LoopConcatComparison {
    // BAD: O(n^2) time and O(n^2) total bytes allocated!
    static String joinSlow(List<String> items) {
        String result = "";
        for (int i = 0; i < items.size(); i++) {
            if (i > 0) result += ",";
            result += items.get(i); // copies entire accumulated prefix every iteration!
        }
        return result;
    }

    // GOOD #1: Explicit StringBuilder -> O(n)
    static String joinFast(List<String> items) {
        // Note: guard against int overflow on items.size() * 8 for huge lists
        int est = (int) Math.min(Integer.MAX_VALUE, items.size() * 8L);
        StringBuilder sb = new StringBuilder(est);
        for (int i = 0; i < items.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(items.get(i));
        }
        return sb.toString();
    }

    // GOOD #2: Standard library helpers (cleanest!)
    static String joinClean(List<String> items) {
        String commaJoined = String.join(",", items); // exact same output as joinFast!

        // StringJoiner shines when you want custom prefix, suffix, and empty value:
        StringJoiner joiner = new StringJoiner(", ", "[", "]").setEmptyValue("NONE");
        for (String item : items) {
            joiner.add(item);
        }
        String bracketed = items.isEmpty()
            ? joiner.toString()                                     // "NONE"
            : items.stream().collect(Collectors.joining(", ", "[", "]"));
        System.out.println(bracketed);
        return commaJoined;
    }
}`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Do NOT manually replace single-expression "+" with StringBuilder',
        body: 'Outside loops, `"Hello " + user + " (#" + id + ")"` is cleaner AND faster on Java 9+ because `StringConcatFactory` emits a single exact-sized `byte[]` with zero extra `StringBuilder` allocation. Only reach for `StringBuilder` when appending **conditionally or inside a loop**. Also check Java 9+ `chars()` / `codePoints()` streams directly on `CharSequence`.',
      },
      {
        type: 'subheading',
        text: 'Most-used `StringBuilder` methods cheat sheet',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Note / Backend usage'],
        rows: [
          ['`append(x)` / `append(csq, start, end)`', 'Appends at end (zero-copy slice overload!)', 'Amortized O(1); accepts primitives, `String`, `CharSequence`'],
          ['`insert(idx, x)` / `delete(s, e)` / `deleteCharAt(i)`', 'Edits inside buffer', 'O(n) shifts tail — avoid inside tight loops'],
          ['`replace(s, e, str)` / `setCharAt(i, ch)`', 'Overwrites slice or single char', 'In-place masking / template edits'],
          ['`indexOf(s)` / `lastIndexOf(s)` / `substring(s, e)`', 'Searches or extracts slice', 'Returns immutable `String` copy on `substring`'],
          ['`reverse()` / `repeat(csq, n)` (Java 21+)', 'Surrogate-safe reverse / repeated append', 'Fast padding & delimiter building'],
          ['`setLength(0)` / `ensureCapacity(n)` / `trimToSize()`', 'Resets length, pre-allocates, shrinks array', 'Avoid caching huge `ThreadLocal` builders forever'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: StringBuilder & StringBuffer',
        items: [
          {
            question: 'What is the initial capacity of new StringBuilder() vs new StringBuilder("hi")?',
            answer: 'new StringBuilder() has capacity 16. new StringBuilder("hi") initializes capacity to 16 + str.length() = 18.',
          },
          {
            question: 'Why does reusing a ThreadLocal<StringBuilder> with setLength(0) risk a memory leak?',
            answer: 'setLength(0) resets length to 0 without shrinking the backing byte[] array. One abnormally huge request permanently inflates that thread’s buffer until you discard it or trim when capacity exceeds a threshold.',
          },
          {
            question: 'What happens when you call new StringBuilder(\'x\') or sb.append((char[]) null)?',
            answer: 'char \'x\' widens to int 120, calling StringBuilder(int capacity) — creating an empty buffer with capacity 120. Calling sb.append((char[]) null) throws NullPointerException (unlike append((String) null), which appends "null").',
          },
          {
            question: 'Why does sb1.equals(sb2) return false even when both contain "hello"?',
            answer: 'StringBuilder inherits Object.equals() (identity equality) because mutable types with changing hash codes make poor Map keys. Use str.contentEquals(sb), sb1.compareTo(sb2) == 0, or convert via toString() first.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Default `StringBuilder()` capacity is `16`; growth is `max(old * 2 + 2, minNeeded)` up to `SOFT_MAX_ARRAY_LENGTH` (halved for `UTF16`).',
          'Appending a single char `> U+00FF` permanently inflates `byte[]` from `LATIN1` to `UTF16`; `trimToSize()` shrinks capacity only, not coder width.',
          'Use `StringBuilder` for loops/conditional building (guarding `ThreadLocal` max capacity); use plain `+` for single-line expressions.',
          'Prefer `StringJoiner` or `Collectors.joining()` for delimited text; avoid `StringBuffer` in new single-threaded code.',
          'Remember `new StringBuilder(\'a\')` sets capacity to `97`, `reverse()` preserves surrogate pairs, and `StringBuilder` does not override `equals()`.',
        ],
      },
    ],
  },

  'ch-39-text-blocks': {
    chapterId: 'ch-39-text-blocks',
    summary:
      'Standardized in Java 15 (JEP 378), text blocks (""") make multiline JSON, SQL, HTML, and regex templates readable without escape soup. Master the 3-step compiler processing algorithm, Unicode escape timing, closing-delimiter indentation control, and \\s / \\ escape sequences.',
    readTime: '14 min read',
    javaVersions: 'Java 15–25',
    blocks: [
      { type: 'heading', id: 'syntax-rules', text: 'Text block syntax rules & the 3-step compile algorithm' },
      {
        type: 'paragraph',
        text: '**Definition:** A **text block** (`"""..."""`, Java 15+) lets you write multi-line SQL, JSON, or HTML cleanly — no `\\n` or `\\"` spam! Put a line break right after the opening `"""`.',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Line terminator normalization**: All line endings (`\\r\\n` on Windows, `\\r` on classic Mac) are normalized to Unix `\\n` (`LF`).',
          '**Incidental whitespace removal (`stripIndent`)**: `javac` computes the minimum leading whitespace prefix across all non-blank lines **plus the closing `"""` line** (if preceded only by whitespace on its own line; interior blank lines are excluded from the minimum and emptied!). It strips that prefix (never clipping if `"""` sits further right than content) and strips **trailing whitespace** from every line.',
          '**Escape processing (`translateEscapes`)**: Standard escapes (`\\n`, `\\t`, `\\"`) AND `\\` line continuation / `\\s` preserved space are evaluated *last* — so `\\s` spaces survive step 2! (Note: Unicode escapes `\\uXXXX` are translated **before lexing** per JLS §3.3 — so `\\u0020` *does* get stripped in step 2, `\\u000A` breaks the line, and `\\u0022\\u0022\\u0022` closes the block!)',
        ],
      },
      {
        type: 'code',
        title: 'TextBlockSyntax.java',
        language: 'java',
        code: `public class TextBlockSyntax {
    public static void main(String[] args) {
        // Legal: opening """ followed immediately by newline
        String sql = """
                SELECT id, email
                FROM users
                WHERE active = true
                """; // closing """ on its own line -> trailing '\\n' INCLUDED!

        // Legal: closing """ on the last line -> NO trailing '\\n'!
        String inlineClose = """
                hello world""";

        // Shortest legal EMPTY text block ("""""" is a compile error!)
        String empty = """
                """;

        // Same runtime String class and String Pool identity as normal literals!
        System.out.println(inlineClose == "hello world"); // true!
        System.out.println(empty.isEmpty());              // true!

        // ILLEGAL (compile errors):
        // String bad1 = """hello""";
        // String bad2 = """hello
        //         """;

        System.out.print(sql);
    }
}`,
      },
      { type: 'heading', id: 'indentation-stripping', text: 'Controlling indentation via the closing """' },
      {
        type: 'paragraph',
        text: 'The single most important trick with text blocks is moving the closing `"""` left or right. Because the compiler includes the closing line in the common-prefix calculation, placing `"""` to the **left** of your content intentionally preserves *essential* indentation without manual spaces.',
      },
      {
        type: 'diagram',
        variant: 'text-block-indent',
        title: 'Incidental Indentation Stripping & Closing Delimiter Control',
        caption: 'Toggle the closing """ column to inspect the exact stripped prefix and resulting String literal (with JSON-escaped newlines).',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Tabs vs spaces & regex escaping inside text blocks',
        body: 'In `stripIndent`, **every whitespace code unit counts as 1 column** regardless of editor tab width — one `\\t` equals one `" "`, NOT 4 spaces! Never mix tabs and spaces inside a text block. Also remember: text blocks are **not** raw strings — regex `\\d+` still must be written `"\\\\d+"` inside `"""..."""`!',
      },
      { type: 'heading', id: 'special-escapes', text: 'Line-continuation (\\) & single space (\\s) escapes' },
      {
        type: 'paragraph',
        text: 'Because step 2 automatically strips trailing spaces and inserts `\\n` at every source line break, Java 15 introduced two escape sequences evaluated in step 3. **Crucial JLS difference:** **`\\s`** is valid in **both** text blocks and regular `"..."` string literals, whereas **`\\<LineTerminator>` (line continuation)** is valid **ONLY inside text blocks** (a compile error in regular `"..."` literals, since they forbid raw line breaks!).',
      },
      {
        type: 'table',
        headers: ['Escape', 'Where allowed', 'Effect / key rule'],
        rows: [
          ['`\\` (at end of line)', '**Text blocks only**', 'Suppresses `\\n`, joining lines. No whitespace allowed between `\\` and newline! Does *not* remove essential leading indent on the next line.'],
          ['`\\s`', 'Text blocks & `"..."`', 'Emits a single space (`U+0020`) AND acts as a **fence** protecting earlier spaces on the same line from trailing-space stripping.'],
          ['`\\"` / `\\"""`', 'Text blocks', 'Single `"` and paired `""` work freely; escape at least one quote for `"""`, and escape a `"` immediately preceding the closing `"""` (`\\"`). Runs of 4–5 quotes only need every 3rd quote escaped.'],
        ],
      },
      {
        type: 'code',
        title: 'TextBlockEscapesAndTemplates.java',
        language: 'java',
        code: `public class TextBlockEscapesAndTemplates {
    public static void main(String[] args) {
        // Line continuation (\\) wraps source nicely while producing 1 single line!
        String longLog = """
                Request failed because the upstream payment gateway \\
                did not respond within the configured 3000 ms timeout.""";

        // \\s fence preserves trailing spaces on fixed-width lines!
        String padded = """
                red  \\s
                green\\s
                blue \\s
                """; // every line is exactly 6 chars before '\\n'!

        // JSON template + .formatted() (Java 15+); escape literal '%' as '%%' (e.g. CSS width: 100%%!)
        String json = """
                {
                  "user": "%s",
                  "role": "%s",
                  "progress": "100%%",
                  "active": %b
                }
                """.formatted("Asha", "admin", true);

        // Windows CRLF needed for HTTP/CSV? Normalize explicitly (HTTP adds blank \\r\\n terminator!):
        String httpHeaders = """
                HTTP/1.1 200 OK
                Content-Type: text/plain

                """.replace("\\n", "\\r\\n");

        System.out.println(longLog);
        // Stream.toList() requires Java 16+
        System.out.println(padded.lines().map(String::length).toList()); // [6, 6, 6]
        System.out.println(json);
        System.out.println(httpHeaders.endsWith("\\r\\n\\r\\n")); // true
    }
}`,
      },
      { type: 'heading', id: 'templates-and-limits', text: 'SQL / HTML / JSON templates, %% trap & interpolation status' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: '%% escaping with .formatted() AND injection risks in SQL & JSON',
        body: 'Two real-world bugs with `.formatted()` on text blocks: (1) Literal `%` characters in CSS (`width: 100%`) or SQL (`LIKE \'%foo%\'`) crash with `UnknownFormatConversionException` unless escaped as **`%%`**. (2) `.formatted()` performs **raw text substitution** with zero escaping — inserting untrusted input causes **SQL injection** in SQL AND **JSON injection/corruption** (unescaped `"`, `\\`, newlines) in JSON! Use `PreparedStatement` `?` parameters for SQL and Jackson/Gson serialization for JSON.',
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'String Templates status (Java 21–23+) & wire line endings',
        body: 'Java text blocks have no built-in `${expr}` interpolation (unlike JS backticks or Python f-strings). Previewed *String Templates* (`STR."..."`, **JEP 430** in Java 21, **JEP 459** in Java 22) were **withdrawn in Java 23** for redesign. Also remember text blocks always normalize line endings to `\\n`; call `.replace("\\n", "\\r\\n")` when emitting SMTP, HTTP, or RFC-4180 CRLF CSV.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: where text blocks shine daily',
        body: 'Ideal for **Spring Data `@Query("""...""")`**, **`JdbcClient.sql("""...""")`**, GraphQL queries, startup banners, and **JUnit expected-JSON fixtures**. Never interpolate untrusted input with `.formatted()` into SQL or JSON — always bind parameters or use Jackson/Gson.',
      },
      {
        type: 'qa',
        title: 'Self-check: Text blocks',
        items: [
          {
            question: 'How do you omit the trailing newline at the end of a text block?',
            answer: 'Place the closing """ immediately at the end of the last content line instead of on a new line below it (or call .stripTrailing() / add \\ before the final newline).',
          },
          {
            question: 'Can you use the \\ line-continuation escape inside a normal "..." string literal?',
            answer: 'No. Per JLS §3.10.6–3.10.7, \\<LineTerminator> is valid ONLY inside text blocks. Only \\s is valid in both text blocks and regular string literals.',
          },
          {
            question: 'Why does trailing \\u0020 get stripped in a text block while \\s is preserved?',
            answer: 'Unicode escapes (\\uXXXX) are translated before lexing (JLS §3.3), so \\u0020 becomes a plain space before stripIndent runs in step 2. Escape sequences like \\s are processed in step 3 AFTER indentation stripping.',
          },
          {
            question: 'Why does a CSS text block containing "width: 100%;" fail when calling .formatted(x)?',
            answer: 'formatted() delegates to Formatter, which interprets "%" as a format specifier start. Escape literal percent signs as "%%" ("width: 100%%;").',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Text blocks are compile-time constant `String`s (`\\n`-normalized); opening `"""` requires a line break (`""""""` is illegal).',
          'Closing `"""` column sets preserved essential indentation; interior blank lines are ignored and emptied; never mix tabs and spaces.',
          '`\\` line continuation is **text-block-only**; `\\s` works in both text blocks and regular literals (processed *after* `stripIndent`, unlike `\\uXXXX`).',
          'Text blocks are NOT raw strings (`\\d` still needs `"\\\\d"`), and literal `%` must be `%%` when using `.formatted()`.',
          'Never `.formatted()` untrusted values into SQL or JSON templates — use `PreparedStatement` or Jackson/Gson.',
        ],
      },
    ],
  },
};
