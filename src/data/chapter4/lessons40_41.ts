import type { ChapterLesson } from '../../types/notes';

export const LESSONS_40_41: Record<string, ChapterLesson> = {
  'ch-40-regex-basics': {
    chapterId: 'ch-40-regex-basics',
    summary:
      'Java’s java.util.regex package separates compiled immutable Pattern objects from stateful single-threaded Matcher engines. Learn pre-compilation, Unicode character classes & flags, named capturing groups, find() vs matches() vs lookingAt(), and safe replacement.',
    readTime: '17 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'pattern-reuse', text: 'Compiled Pattern reuse & thread safety' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Compiling a regex (`Pattern.compile(...)`) is slow, so save it in a **`static final Pattern`** (safe to share across threads!). Create a fresh **`Matcher`** per call (not thread-safe). Think of `Pattern` as the **cookie cutter**, and `Matcher` as using it on one piece of dough.',
      },
      {
        type: 'code',
        title: 'PatternReuseDemo.java',
        language: 'java',
        code: `import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class PatternReuseDemo {
    // Compiled ONCE at class load, safely shared across all threads!
    // Note: named group names must match [a-zA-Z][a-zA-Z0-9]* (no '_' or '-').
    private static final Pattern LOG_LINE = Pattern.compile(
        "^(?<level>INFO|WARN|ERROR)\\\\s+\\\\[(?<service>[\\\\w-]+)\\\\]\\\\s+(?<msg>.+)$"
    );

    // Avoid String.matches() / replaceAll() inside hot loops: they recompile Pattern every call!
    // (OpenJDK gives String.split() a fast path for 1-char non-regex or 2-char escaped non-alnum delimiters like "\\.".)
    public static void parse(String line) {
        Matcher m = LOG_LINE.matcher(line); // lightweight, per-call, NOT thread-safe
        if (m.matches()) {
            System.out.println(m.group("level") + " | " + m.group("service") + " -> " + m.group("msg"));
        }
    }

    public static void main(String[] args) {
        parse("ERROR [billing-api] Payment declined");
        // Output: ERROR | billing-api -> Payment declined

        // Escape untrusted literal text before building a dynamic regex!
        String userSearch = "price ($9.99)";
        Pattern safeLiteral = Pattern.compile(Pattern.quote(userSearch));
        System.out.println(safeLiteral.matcher("Total: price ($9.99)").find()); // true

        // asPredicate() (Java 8+, find) vs asMatchPredicate() (Java 11+, full match); var is Java 10+
        var containsError = Pattern.compile("^ERROR\\\\b").asPredicate();
        var exactCode     = Pattern.compile("ERR-\\\\d{3}").asMatchPredicate();
        System.out.println(containsError.test("ERROR timeout")); // true
        System.out.println(exactCode.test("ERR-404!"));          // false (full match!)

        // Pattern.splitAsStream(CharSequence) (Java 8+): lazy splitting without array allocation
        Pattern.compile(",").splitAsStream("a,b,c").forEach(System.out::println);
    }
}`,
      },
      { type: 'heading', id: 'classes-quantifiers', text: 'Character classes, anchors, flags & quantifiers' },
      {
        type: 'table',
        headers: ['Construct', 'Meaning', 'Java regex gotcha'],
        rows: [
          ['`\\d` / `\\w` / `\\s`', 'Digit, word char (`[a-zA-Z_0-9]`), whitespace', 'ASCII-only by default (`\\s` misses `\\u00A0`!). Add `(?U)` (`UNICODE_CHARACTER_CLASS`) — **warning:** `(?U)\\d` then matches Arabic/Devanagari digits too! Use `[0-9]` for strict ASCII digits (OTPs, ports).'],
          ['`\\p{L}` / `\\p{N}`', 'Unicode letter / Unicode number', 'Always matches international names without extra flags (`\\p{IsWhite_Space}` matches `\\u00A0`).'],
          ['`[a-z&&[^aeiou]]`', 'Character class intersection / subtraction', 'Java-specific! Escape `-`, `]`, `^`, `\\` inside `[...]` when meant literally.'],
          ['`.` (dot)', 'Any char *except* line terminators (`\\n`, `\\r`, `\\u0085`, `\\u2028`, `\\u2029`)', 'Add `Pattern.DOTALL` (`(?s)`) so `.` matches line terminators too.'],
          ['`^`, `$` vs `\\A`, `\\z`', 'Anchors (with `MULTILINE` `(?m)`, `^`/`$` match each line)', '`$` (and `\\Z`) still allow one trailing newline before EOF! Use `\\A`/`\\z` with `find()` or `lookingAt()` for strict full-input checks.'],
          ['`Pattern` flags & scoped inline flags', '`CASE_INSENSITIVE` (`(?i)`), `UNICODE_CASE` (`(?u)`), `COMMENTS` (`(?x)`), `UNIX_LINES` (`(?d)`), `LITERAL`, `CANON_EQ`, scoped `(?i:foo)` / `(?-i:bar)`', '`CASE_INSENSITIVE` is **ASCII-only** unless paired with `UNICODE_CASE` (`(?iu)` for `"CAFÉ café"`!). Scoped `(?i:...)` toggles flags for a single sub-pattern only. `COMMENTS` ignores unescaped spaces and `#` comments.'],
          ['`*`, `+`, `?`, `{m,n}`', '**Greedy** (then backtrack) · `+?` **Reluctant/lazy** · `++` **Possessive** (never backtrack)', '`<.*>` swallows `<b>hi</b>` as one match; `<.*?>` matches `<b>` and `</b>` separately; `++` prevents ReDoS.'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Double-escaping in Java strings & Matcher.matches() vs find() anchors',
        body: 'Inside Java string literals (and text blocks!), `\\` is a Java escape — so regex `\\d+` must be written `"\\\\d+"`. For anchoring: `Matcher.matches()` **already** rejects a trailing newline; when using `find()` or `lookingAt()` for strict full-input validation, prefer `\\A` and `\\z` over `^` and `$` (or `\\Z`).',
      },
      { type: 'heading', id: 'groups-backrefs', text: 'Capturing, non-capturing & named groups' },
      {
        type: 'paragraph',
        text: 'Parentheses `(...)` both group sub-expressions and capture text into numbered slots (`group(1)`, `group(2)`, while `group(0)` is the entire match). Use **`(?:...)`** when you only need grouping (cleaner and skips capture allocation), and **`(?<name>...)`** (Java 7+) for readable named groups — Java restricts names to ASCII `[a-zA-Z][a-zA-Z0-9]*` (no underscores!). Reference earlier captures inside the pattern via `\\1` or `\\k<name>`. Calling `group()`, `start()`, or `end()` (exclusive!) before a match succeeds throws **`IllegalStateException: No match found`**; an unmatched optional group returns `null`.',
      },
      {
        type: 'code',
        title: 'GroupsAndReplacement.java',
        language: 'java',
        code: `import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class GroupsAndReplacement {
    private static final Pattern DATE = Pattern.compile("(?<year>\\\\d{4})-(?<month>\\\\d{2})-(?<day>\\\\d{2})");
    // Pair CASE_INSENSITIVE + UNICODE_CASE + UNICODE_CHARACTER_CLASS so \\b matches "café CAFÉ"!
    private static final Pattern DUP_WORD = Pattern.compile(
        "\\\\b(\\\\p{L}+)\\\\s+\\\\1\\\\b",
        Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    public static void main(String[] args) {
        String text = "Released 2025-09-16, patched 2026-03-17";
        Matcher m = DATE.matcher(text);

        // Java 9+: stream MatchResult objects (use group(1..3) on Java 9–19;
        // MatchResult.group("name") requires Java 20+!)
        m.results().forEach(r ->
            System.out.println(r.group(1) + "/" + r.group(2) + "/" + r.group(3))
        );
        // Prints: 2025/09/16  and  2026/03/17

        // Java 9+: replaceAll(Function<MatchResult, String>) (Java 20+ supports r.group("name")!)
        // GOTCHA: the lambda return value STILL interprets '$' and '\\' — wrap untrusted output
        // in Matcher.quoteReplacement(...)!
        String reformatted = DATE.matcher(text)
            .replaceAll(r -> Matcher.quoteReplacement(
                r.group(3) + "." + r.group(2) + "." + r.group(1)
            ));
        System.out.println(reformatted); // "Released 16.09.2025, patched 17.03.2026"

        // Classic plain-String replacement trap:
        // "$99.00" -> IndexOutOfBoundsException: No group 9 (lone '$' or '$abc' -> IllegalArgumentException!)
        String safe = "total".replaceAll("total", Matcher.quoteReplacement("$99.00"));
        System.out.println(safe); // "$99.00"

        // Java 9+: appendReplacement/appendTail now accept StringBuilder directly (not just StringBuffer!)
        StringBuilder sb = new StringBuilder();
        Matcher m2 = DATE.matcher(text);
        while (m2.find()) {
            m2.appendReplacement(sb, "$3/$2/$1");
        }
        m2.appendTail(sb);

        System.out.println(DUP_WORD.matcher("café CAFÉ").find() + " | " + sb); // true | ...
    }
}`,
      },
      { type: 'heading', id: 'find-matches-lookingat', text: 'find() vs matches() vs lookingAt() & regions' },
      {
        type: 'table',
        headers: ['Method', 'Anchor behavior', 'Common pitfall'],
        rows: [
          ['`m.matches()`', 'Matches the **entire** region (start to end)', '`"123".matches("\\d")` is `false` — `matches()` implicitly anchors both ends!'],
          ['`m.find()`', 'Scans forward for the **next** matching subsequence', 'Advances internal cursor on every call; call `m.reset()` (or `m.reset(newInput)`) before reusing.'],
          ['`m.lookingAt()`', 'Matches starting at **region start** (`0`), need not reach end', 'Ideal for prefix tokenizers/lexers scanning from the start of a buffer.'],
          ['`m.region(start, end)`', 'Restricts matching slice without `substring()`', 'Zero-copy slicing; pair with `useTransparentBounds(true)` and `useAnchoringBounds(false)`. **Gotcha:** `m.reset(input)` resets `region()` to the full string (whereas `usePattern()` preserves the region).'],
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Java 20+ Named Groups on MatchResult',
        body: 'In **Java 20+**, `MatchResult` gained `group("name")`, `start("name")`, `end("name")`, `namedGroups()`, and `hasMatch()` — letting lambdas inside `matcher.results()` and `matcher.replaceAll(mr -> ...)` read named groups directly without falling back to numeric indices.',
      },
      {
        type: 'subheading',
        text: 'Most-used `Pattern` & `Matcher` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend usage'],
        rows: [
          ['`Pattern.compile(rx[, flags])` / `Pattern.quote(s)`', 'Compiles reusable regex / escapes literal', 'Store as `private static final Pattern`'],
          ['`pattern.matcher(input)` / `m.reset(next)`', 'Creates matcher / reuses cursor per line', 'Parsing log streams & HTTP headers'],
          ['`m.matches()` / `m.find()` / `m.lookingAt()`', 'Full match / next scan / prefix match', 'Validation (`matches`), extraction (`find`)'],
          ['`m.group([i|name])` / `start()` / `end()`', 'Reads matched slice & span (`end` exclusive)', 'Extracting IDs/tokens after match succeeds'],
          ['`m.replaceAll(repl|fn)` / `replaceFirst(...)`', 'Replaces matches (wrap `$`/`\\` with `quoteReplacement`)', 'Redacting secrets, normalizing slugs'],
          ['`m.results()` / `pattern.splitAsStream(s)`', 'Lazy `Stream<MatchResult>` / `Stream<String>` (J9+/J8+)', 'Streaming tokenization without big arrays'],
          ['`pattern.asMatchPredicate()` (J11+) / `asPredicate()`', 'Reusable `Predicate<String>`', '`emails.stream().filter(EMAIL.asMatchPredicate())`'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Regex basics',
        items: [
          {
            question: 'Why should Pattern be stored in a static final field while Matcher is created per call?',
            answer: 'Pattern.compile() is expensive, and Pattern is immutable and thread-safe. Matcher stores mutable cursor and capture-group state for a single matching pass, so sharing a Matcher across threads causes race conditions and corrupted results.',
          },
          {
            question: 'Why does Matcher.replaceAll(r -> userValue) still need Matcher.quoteReplacement()?',
            answer: 'OpenJDK passes the lambda’s return string straight to appendReplacement(), which still interprets $ (backreferences) and \\ (escapes). If userValue contains "$1" or a trailing "\\", it crashes unless wrapped in Matcher.quoteReplacement().',
          },
          {
            question: 'What is the security trap with turning on Pattern.UNICODE_CHARACTER_CLASS for \\d validation?',
            answer: 'With UNICODE_CHARACTER_CLASS (?U), \\d matches non-ASCII digits such as Arabic-Indic (٠١٢) and Devanagari (०१२) digits. Use explicit [0-9] when validating ASCII-only ports, OTPs, or numeric IDs.',
          },
          {
            question: 'Why must Pattern.CASE_INSENSITIVE be paired with Pattern.UNICODE_CASE for "café CAFÉ"?',
            answer: 'CASE_INSENSITIVE folds ASCII letters only by default. Adding UNICODE_CASE (?u) enables full Unicode case-insensitive matching.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always hoist `Pattern.compile(...)` into `static final`; keep `Matcher` local (reuse with `reset(newInput)`).',
          'Use `Pattern.quote()` for literal patterns and `Matcher.quoteReplacement()` for *both* plain and lambda `replaceAll()`.',
          'Named groups (`[a-zA-Z][a-zA-Z0-9]*`) work on `MatchResult` starting in **Java 20+**; `asPredicate()` is Java 8+, `asMatchPredicate()` is Java 11+.',
          'Use `[0-9]` for ASCII digits, `\\p{L}` / `UNICODE_CASE` for international text, and `\\A`/`\\z` with `find()`/`lookingAt()`.',
          'Know `matches()` vs `find()` vs `lookingAt()`, `region()` bounds, and Java 9+ `StringBuilder` support in `appendReplacement()`.',
        ],
      },
    ],
  },

  'ch-41-regex-advanced': {
    chapterId: 'ch-41-regex-advanced',
    summary:
      'Lookarounds assert context without consuming characters, while possessive quantifiers and atomic groups lock in choices to stop catastrophic backtracking (ReDoS) and recursive NFA StackOverflowErrors. Learn zero-width assertions, lookbehind rules, polynomial ReDoS, RE2/J trade-offs, and when NOT to use regex.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'lookaheads', text: 'Positive & negative lookahead assertions' },
      {
        type: 'paragraph',
        text: '**Definition:** A **lookahead** peeks ahead in the text to check a rule **without using up any characters** — like checking if a word is followed by `px` before matching the number (`\\d+(?=px)`).',
      },
      {
        type: 'table',
        headers: ['Syntax', 'Name', 'Matches when...', 'Example'],
        rows: [
          ['`(?=X)`', 'Positive lookahead', 'Text immediately **ahead** matches `X`', '`\\d+(?=px)` matches `"16"` in `"16px"`, not `"16em"`'],
          ['`(?!X)`', 'Negative lookahead', 'Text immediately **ahead** does *not* match `X`', '`foo(?!bar)` matches `"foo"` in `"foobaz"`, not `"foobar"`'],
          ['`(?<=X)`', 'Positive lookbehind', 'Text immediately **behind** matches `X`', '`(?<=\\$)\\d+` matches `"42"` in `"$42"`'],
          ['`(?<!X)`', 'Negative lookbehind', 'Text immediately **behind** does *not* match `X`', '`(?<!not )good` matches `"good"` in `"very good"`'],
        ],
      },
      {
        type: 'code',
        title: 'LookaroundExamples.java',
        language: 'java',
        code: `import java.util.Arrays;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class LookaroundExamples {
    // Password policy via stacked zero-width lookaheads (order-independent!)
    // Note: modern NIST SP 800-63B prefers long passphrases (allowing spaces) over forced symbols!
    private static final Pattern PASSWORD = Pattern.compile(
        "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\\\d)(?=.*[^a-zA-Z0-9])\\\\S{12,128}$"
    );

    // Split camelCase without losing any characters!
    private static final Pattern CAMEL_BOUNDARY = Pattern.compile(
        "(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])"
    );

    // Integer-only thousands commas (for decimals like "1234.5678", use NumberFormat instead!)
    private static final Pattern THOUSANDS = Pattern.compile(
        "\\\\B(?=(\\\\d{3})+(?!\\\\d))"
    );

    // Overlapping matches using a capture group inside a lookahead!
    private static final Pattern PAIRS = Pattern.compile("(?=(\\\\d\\\\d))");

    public static void main(String[] args) {
        System.out.println(PASSWORD.matcher("Str0ng!Pass#99").matches()); // true
        System.out.println(Arrays.toString(CAMEL_BOUNDARY.split("parseHTTPResponse")));
        // ["parse", "HTTP", "Response"]
        System.out.println(THOUSANDS.matcher("1234567890").replaceAll(","));
        // "1,234,567,890"

        Matcher pm = PAIRS.matcher("1234");
        while (pm.find()) {
            System.out.print(pm.group(1) + " "); // "12 23 34 "
        }
    }
}`,
      },
      { type: 'heading', id: 'lookbehind-rules', text: 'Lookbehind rules in Java (obvious maximum length)' },
      {
        type: 'paragraph',
        text: 'Unlike older JavaScript/Python engines (which required fixed-length lookbehinds), Java’s `Pattern` supports **bounded** variable-length lookbehinds — e.g., `(?<=\\d{1,5})` or `(?<=cat|horse)` — as long as the compiler proves an **obvious maximum length**. Unbounded quantifiers like `(?<=a+)` or `(?<=.*)` throw `PatternSyntaxException`. Watch performance too: huge upper bounds like `(?<=.{0,10000})` force wide backward scans, and variable-length backreferences inside lookbehinds (`(?<=(\\w+)\\1)`) are rejected (whereas fixed-length `(?<=(\\w)\\1)` works). Remember `Matcher.useTransparentBounds(true)` if a lookbehind needs to peek before `region(start, end)`.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Boundary matchers (\\b is ASCII!), \\G anchor & no \\K in Java',
        body: 'In Java regex, `\\b` (word boundary) is **ASCII-only** by default — add `(?U)` (`UNICODE_CHARACTER_CLASS`) for accented/non-Latin words. **`\\G`** anchors `find()` right where the *previous* match ended (great for contiguous lexers). Note for developers coming from PCRE/Perl/PHP/ripgrep: **Java regex has no `\\K` ("keep out") operator** — use a lookbehind `(?<=...)` instead.',
      },
      { type: 'heading', id: 'possessive-atomic', text: 'Possessive quantifiers & atomic groups (?>...)' },
      {
        type: 'paragraph',
        text: 'Java’s `java.util.regex` uses a **recursive backtracking NFA engine**. When a greedy quantifier consumes too much for the rest of the pattern to match, the engine *backtracks* one character at a time. **Possessive quantifiers** (`X++` ≡ `(?>X+)`, `X*+` ≡ `(?>X*)`, `X?+` ≡ `(?>X?)`) and **atomic groups** (`(?>...)`) disable backtracking for everything inside them: once matched, those characters are *locked in forever*.',
      },
      {
        type: 'code',
        title: 'AtomicAndPossessive.java',
        language: 'java',
        code: `import java.util.regex.Pattern;

public class AtomicAndPossessive {
    // 1. Classic correctness difference (always re-test semantics when switching to ++!):
    // Greedy "\\d+5" matches "1235" (backtracks from 1235 to 123, then matches 5).
    // Possessive "\\d++5" returns FALSE (locks all 4 digits, never releases '5'!).
    static final Pattern GREEDY = Pattern.compile("\\\\d+5");
    static final Pattern POSSESSIVE = Pattern.compile("\\\\d++5");

    // 2. Atomic group + outer possessive *+ prevents BOTH backtracking AND StackOverflowError!
    // (The naive "(?:[^\\"\\\\\\\\]|\\\\\\\\.)*" crashes with StackOverflowError on a few thousand chars!)
    static final Pattern QUOTED_SAFE = Pattern.compile("\\"(?>[^\\"\\\\\\\\]+|\\\\\\\\.)*+\\"");

    // 3. No redundant ^/$ when used with matches() (and $ allows trailing \\n in find()!)
    static final Pattern SAFE_IDENTIFIER = Pattern.compile("[a-zA-Z_][a-zA-Z0-9_]*+");

    public static void main(String[] args) {
        System.out.println(GREEDY.matcher("1235").matches());             // true
        System.out.println(POSSESSIVE.matcher("1235").matches());         // false (no backtrack!)
        System.out.println(QUOTED_SAFE.matcher("\\"hi\\\\\\"yo\\"").matches()); // true
        System.out.println(SAFE_IDENTIFIER.matcher("user_id_2").matches()); // true
    }
}`,
      },
      { type: 'heading', id: 'redos-safety', text: 'ReDoS, polynomial blowup & StackOverflowError' },
      {
        type: 'paragraph',
        text: '**ReDoS warning:** Nested repeats like `(a+)+b` make Java try *millions* of combinations on failing input and freeze your server! Keep regexes simple, cap input length first, and avoid running regex on untrusted user patterns.',
      },
      {
        type: 'diagram',
        variant: 'regex-backtracking',
        title: 'Catastrophic Backtracking (ReDoS): ^(a+)+b$ vs ^(a++)+b$',
        caption: 'Increase n to see how each extra "a" doubles the NFA split attempts on a failing input ending in "!".',
      },
      {
        type: 'list',
        items: [
          '**Eliminate nested/overlapping quantifiers**: Flatten `(a+)+`, `(.*a){x}`, and `(a|ab)+` into non-overlapping character classes — prefer negated classes like `[^"]*` over lazy `.*?` for delimited tokens (and note groups inside negative lookaheads `(?!...)` do not retain captures).',
          '**Bound input length first**: Reject strings exceeding a safe max length (e.g., `input.length() > 256`) *before* calling `matcher()`.',
          '**Use possessive / atomic constructs (and re-test semantics!)**: Replace `+`/`*` with `++`/`*+` when backtracking can never yield a valid match — verify against edge cases like `\\d++5`.',
          '**Avoid untrusted user regexes (or use RE2/J)**: Never pass raw user input to `Pattern.compile()`. **`com.google.re2j` (RE2/J)** guarantees **linear O(n) time** via a Thompson NFA — *trade-off:* it intentionally does **not** support lookarounds or backreferences!',
          '**Benchmark failing inputs & run static checkers**: Test near-match strings with a trailing bad char (e.g., `"a".repeat(30) + "!"`), and enable static ReDoS rules in SonarQube, CodeQL, or `recheck`.',
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Java regex has NO built-in timeout — and when NOT to use regex',
        body: 'Unlike .NET (`Regex.MatchTimeout`), `java.util.regex.Matcher` has no timeout option, and `Thread.interrupt()` does **not** stop a running match. (A deadline-checking `CharSequence` wrapper is a fragile workaround: it adds virtual-call overhead, disables internal fast paths, and still cannot stop `StackOverflowError`!) Finally, never parse **HTML/XML** (use Jsoup/StAX), **JSON** (use Jackson/Gson), **nested parentheses**, or **RFC-5322 emails** with giant regexes — plain `String` methods (`startsWith`, `indexOf`) are 5–20× faster and zero-ReDoS for simple checks.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: safe log redaction & length-guarding',
        body: 'Before running validation/redaction regexes (e.g., masking `Bearer <token>` or card digits in HTTP logs) on request payloads, **cap input length first** and use non-backtracking character classes (`Bearer\\s+[A-Za-z0-9._~+/=-]++`). For hot REST routing/MIME matching, plain `startsWith`/`indexOf` is faster and ReDoS-proof.',
      },
      {
        type: 'qa',
        title: 'Self-check: Lookarounds & regex safety',
        items: [
          {
            question: 'Why does `(?:[^"\\\\]|\\\\.)*` throw StackOverflowError on a long string in Java?',
            answer: 'Java’s regex engine recurses per alternation iteration on the JVM call stack. On a few thousand characters, the stack overflows. Group non-escape runs with an atomic group + possessive quantifier: `(?>[^"\\\\]+|\\\\.)*+`.',
          },
          {
            question: 'What is the main trade-off of switching from java.util.regex to RE2/J for safety?',
            answer: 'RE2/J uses a Thompson NFA that guarantees linear O(n) matching with zero catastrophic backtracking or StackOverflowError — but in exchange it does not support backreferences or lookarounds.',
          },
          {
            question: 'Why does Pattern.compile("(?<=a+)b") throw PatternSyntaxException in Java?',
            answer: 'Java lookbehinds require an obvious finite maximum length so the engine knows how far backward to search. Unbounded quantifiers like + or * are rejected; bounded quantifiers like (?<=a{1,10}) are allowed.',
          },
          {
            question: 'Why is (a+)+b vulnerable to ReDoS while (a++)+b is not?',
            answer: 'In (a+)+b, when the final "b" fails, the engine tries all 2^(n-1) ways to split the preceding a’s between inner and outer groups. Possessive a++ (equivalent to (?>a+)) locks all a’s into a single group and refuses to backtrack, failing in linear time.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `(?=...)` / `(?!...)` lookaheads (and capture groups inside them for overlaps) and bounded `(?<=...)` / `(?<!...)` lookbehinds; Java has no `\\K`.',
          'Remember `X++` ≡ `(?>X+)`; replace `(a|b)*` with `[ab]*` and `(.|\\n)*` with `(?s).*` to avoid `StackOverflowError`.',
          'Guard against *both* exponential and polynomial ReDoS across `Pattern`, `String.matches()`, `replaceAll()`, and `split()`.',
          'Use RE2/J for untrusted patterns (no lookarounds/backreferences); prefer real parsers for HTML/XML/JSON.',
        ],
      },
    ],
  },
};
