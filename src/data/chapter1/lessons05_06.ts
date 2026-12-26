import type { ChapterLesson } from '../../types/notes';

export const LESSONS_05_06: Record<string, ChapterLesson> = {
  'ch-5-unicode-char': {
    chapterId: 'ch-5-unicode-char',
    summary:
      'Understand why Java char is 16 bits unsigned, every escape sequence, UTF-16 encoding vs Unicode code points, why emoji split into surrogate pairs inside Strings, and how to handle international text safely using Character helpers.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'why-char-is-16-bit', text: 'Why `char` is 16 bits unsigned (and what changed)' },
      {
        type: 'paragraph',
        text: '**Definition:** A `char` stores one **16-bit code unit** (a number from `0` to `65,535`, written in single quotes like `\'A\'`). That was enough for every character in 1995, but today emoji and rare symbols need **two `char`s** stuck together.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: '`char` is actually numeric under the hood',
        body: 'Because `char` stores an unsigned 16-bit integer (`0..65,535`), Java lets you do arithmetic directly on it: `\'A\' + 1` produces the `int` value **`66`**, and `(char) (\'A\' + 1)` gives **`\'B\'`**. Unlike `short` (`-32,768..32,767`), `char` can **never** be negative.',
      },
      {
        type: 'code',
        title: 'char literals, ASCII/Unicode codes, and arithmetic',
        language: 'java',
        code: `char letter = 'A';           // Unicode U+0041 (decimal 65)
char byCode = 65;            // identical to 'A'
char byHex  = '\\u0041';      // Unicode escape -> identical to 'A'
char rupee  = '₹';           // U+20B9 (fits in 16 bits!)
char greek  = 'Ω';           // U+03A9 (fits in 16 bits!)

// Watch the difference between int arithmetic and char casting:
System.out.println('A' + 1);             // 66  (promoted to int!)
System.out.println((char) ('A' + 1));    // B
System.out.println('A' + 'B');           // 131 (65 + 66, NOT "AB"!)
System.out.println("" + 'A' + 'B');      // "AB" (String concatenation)

// Converting digit char '7' to integer 7 cleanly:
char digit = '7';
int value = digit - '0';                 // 55 - 48 = 7
System.out.println(value);`,
      },

      { type: 'heading', id: 'escape-sequences', text: 'Complete table of Java escape sequences' },
      {
        type: 'table',
        headers: ['Escape', 'Unicode value', 'Meaning', 'Notes'],
        rows: [
          ['`\\n`', '`U+000A`', 'Line feed (newline)', 'Preferred line ending in Java source strings'],
          ['`\\r`', '`U+000D`', 'Carriage return', 'Windows uses `\\r\\n`'],
          ['`\\t`', '`U+0009`', 'Horizontal tab', 'Tab stop'],
          ['`\\b`', '`U+0008`', 'Backspace', 'Rare outside terminals'],
          ['`\\f`', '`U+000C`', 'Form feed', 'Legacy printer control'],
          ['`\\\'`', '`U+0027`', 'Single quote', 'Required inside char literal `\'\\\'\'`'],
          ['`\\"`', '`U+0022`', 'Double quote', 'Required inside string literals `"say \\"hi\\""`'],
          ['`\\\\`', '`U+005C`', 'Literal backslash', 'Windows paths: `"C:\\\\Users\\\\Ada"`'],
          ['`\\s`', '`U+0020`', 'Single space (Java 15+)', 'Useful at end of Text Block lines to keep trailing space'],
          ['`\\uXXXX`', 'Any BMP hex', 'Unicode escape (4 hex digits)', 'Processed **BEFORE** parsing — even inside comments!'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'The infamous `\\u000A` comment compile-error trap',
        body: 'The Java lexer translates `\\uXXXX` Unicode escapes *before* recognizing comments or strings! Putting `// line break \\u000A int bug = 1;` actually injects a real newline and **executes `int bug = 1;`**. That is why putting raw Windows paths like `C:\\users` inside a comment fails to compile (`\\u` starts an invalid Unicode escape).',
      },

      { type: 'heading', id: 'surrogate-pairs', text: 'BMP, supplementary code points & surrogate pairs' },
      {
        type: 'paragraph',
        text: 'Unicode splits characters into planes:',
      },
      {
        type: 'list',
        items: [
          '**Basic Multilingual Plane (BMP, `U+0000`–`U+FFFF`)**: covers Latin, Greek, Cyrillic, Devanagari, Arabic, common CJK, and currency symbols. Fits in **1 `char`**.',
          '**Supplementary Planes (`U+10000`–`U+10FFFF`)**: covers emoji (`🚀`, `😀`), musical symbols, historic scripts, and rare CJK characters. Requires **2 `char` values** called a **UTF-16 surrogate pair** (high surrogate `0xD800–0xDBFF` + low surrogate `0xDC00–0xDFFF`).',
        ],
      },
      {
        type: 'diagram',
        variant: 'surrogate-pair',
        title: 'UTF-16 surrogate pair layout for rocket emoji 🚀 (U+1F680)',
        caption: 'Because U+1F680 exceeds 16 bits, Java splits the 20-bit offset into a high surrogate char and low surrogate char inside String.',
      },
      {
        type: 'code',
        title: 'Iterating Strings safely by Unicode code point (never charAt for emoji)',
        language: 'java',
        code: `String text = "Hi 🚀!";

// WRONG: splits the rocket emoji into two invalid surrogate chars!
System.out.println("length() = " + text.length());                    // 5
System.out.println("codePointCount = " + text.codePointCount(0, text.length())); // 4

// RIGHT (Java 8+): iterate real Unicode code points via stream
text.codePoints().forEach(cp -> {
    System.out.printf("U+%04X -> %s%n", cp, new String(Character.toChars(cp)));
});
/* Output:
U+0048 -> H
U+0069 -> i
U+1F680 -> 🚀
U+0021 -> !
*/

// Safe manual index loop using offsetByCodePoints / charCount:
for (int i = 0; i < text.length(); ) {
    int cp = text.codePointAt(i);
    System.out.println("Code point: " + cp);
    i += Character.charCount(cp); // advances by 1 for BMP, 2 for supplementary!
}`,
      },

      { type: 'heading', id: 'character-helpers', text: 'Using `java.lang.Character` helpers' },
      {
        type: 'paragraph',
        text: 'Never write brittle ASCII checks like `c >= \'a\' && c <= \'z\'` when handling real user text — accents like `é` or scripts like Devanagari will silently fail. Prefer the standard library methods on `Character` (most accept both `char` and full `int` code points):',
      },
      {
        type: 'table',
        headers: ['Method', 'Purpose', 'Example'],
        rows: [
          ['`Character.isLetter(cp)`', 'Checks Unicode letters across all scripts', '`isLetter(\'é\')` → `true`'],
          ['`Character.isDigit(cp)`', 'Checks Unicode digits', '`isDigit(\'9\')` → `true`'],
          ['`Character.isLetterOrDigit(cp)`', 'Letters or digits', 'Tokenizing identifiers'],
          ['`Character.isUpperCase` / `isLowerCase`', 'Checks letter casing', '`isUpperCase(\'G\')` → `true`'],
          ['`Character.isWhitespace(cp)`', 'Java whitespace (tabs, spaces, newlines)', 'Note: `\\u00A0` non-breaking space is `false`'],
          ['`Character.toLowerCase(cp)` / `toUpperCase`', 'Single code-point case change', 'Use `String.toLowerCase(Locale)` for full locale rules (Turkish `İ`)'],
          ['`Character.getNumericValue(cp)`', 'Converts digit/letter code to integer', '`getNumericValue(\'A\')` → `10` (base-36)'],
          ['`Character.isHighSurrogate(c)` / `isLowSurrogate(c)`', 'Detects half of a surrogate pair', 'Low-level UTF-16 buffer handling'],
          ['`Character.isSurrogatePair(hi, lo)`', 'Validates a pair of UTF-16 code units', '`isSurrogatePair(\'\\uD83D\', \'\\uDE80\')` → `true`'],
          ['`Character.toCodePoint(hi, lo)`', 'Combines high + low surrogate into `int`', 'Returns `0x1F680`'],
          ['`Character.toChars(cp)`', 'Encodes a code point into 1 or 2 `char`s', '`new String(Character.toChars(0x1F680))` → `"🚀"`'],
          ['`Character.charCount(cp)`', 'Returns `1` for BMP, `2` for supplementary', 'Used to advance index loops safely'],
        ],
      },
      {
        type: 'code',
        title: 'Runnable Character & String code-point method examples',
        language: 'java',
        code: `System.out.println(Character.isLetter('é'));                  // true
System.out.println(Character.isDigit('7'));                   // true
System.out.println(Character.isLetterOrDigit('_'));           // false
System.out.println(Character.toUpperCase('b'));               // 'B'
System.out.println(Character.getNumericValue('7'));           // 7
System.out.println(Character.getNumericValue('f'));           // 15 (hex digit!)
System.out.println(Character.isSurrogatePair('\\uD83D', '\\uDE80')); // true
System.out.printf("U+%X%n", Character.toCodePoint('\\uD83D', '\\uDE80')); // U+1F680
System.out.println(Character.charCount(0x1F680));             // 2
System.out.println("🚀A".offsetByCodePoints(0, 1));           // 2 (index of 'A')`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Grapheme clusters go one step beyond code points',
        body: 'Some visual characters (like family emoji `👨‍👩‍👧` or `e` + combining accent `́`) consist of **multiple code points** joined together. When you need exact user-perceived character count or cursor movement, use `java.text.BreakIterator.getCharacterInstance()` or regex `\\X` (Java 9+).',
      },

      {
        type: 'table',
        headers: ['Encoding', 'Width per char', 'Covers', 'Where Java uses it'],
        rows: [
          ['**ASCII**', '7 bits (1 byte)', 'English letters, digits, punctuation (`0–127`)', 'Subset of UTF-8 & ISO-8859-1'],
          ['**ISO-8859-1 (Latin-1)**', '8 bits (1 byte)', 'ASCII + Western European accents (`0–255`)', 'Java 9+ Compact Strings fast storage'],
          ['**UTF-8**', '1–4 bytes (variable)', 'All 1.1M Unicode code points', '**Default file charset since Java 18 (JEP 400)**'],
          ['**UTF-16**', '2 or 4 bytes (`char` pairs)', 'All 1.1M Unicode code points', '`char` primitive & non-Latin-1 `String` storage'],
        ],
      },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Compact Strings (Java 9+): cutting String RAM in half',
        body: 'Even though `char` is 16-bit, since **Java 9** `String` stores characters in a **`byte[]`** with a 1-byte Latin-1 flag (`coder`) whenever all characters fit in `0x00–0xFF`, falling back to UTF-16 only when needed (e.g., `₹`, CJK, or emoji).',
      },

      {
        type: 'table',
        headers: ['UTF-8 / char method', 'What it does', 'Backend usage'],
        rows: [
          ['`str.getBytes(StandardCharsets.UTF_8)`', 'Encodes `String` → UTF-8 `byte[]` deterministically', 'HTTP bodies, Kafka messages, HMAC/JWT signing'],
          ['`new String(bytes, StandardCharsets.UTF_8)`', 'Decodes UTF-8 `byte[]` → `String`', 'Reading socket/file payloads (never omit charset!)'],
          ['`Character.toString(int codePoint)`', 'Converts any Unicode code point → `String` (Java 11+)', 'Cleaner than `new String(Character.toChars(cp))`'],
          ['`Character.digit(ch, radix)`', 'Converts digit char in base `radix` → `int` (`-1` if invalid)', 'Parsing hex tokens (`Character.digit(\'f\', 16)` → `15`)'],
          ['`Character.forDigit(num, radix)`', 'Converts `0..radix-1` → lowercase char', 'Encoding hex/base-36 IDs'],
        ],
      },

      { type: 'heading', id: 'self-check-ch5', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 5)',
        items: [
          {
            question: 'What does `System.out.println(\'a\' + \'b\');` print?',
            answer: 'It prints **`195`** (`97 + 98`), NOT `"ab"`! Both `char` values undergo binary numeric promotion to `int` before addition. To concatenate as text, start with a `String`: `"" + \'a\' + \'b\'`.',
          },
          {
            question: 'What is `"😀".length()` in Java?',
            answer: '**`2`** — because `😀` (`U+1F600`) lies above `U+FFFF` and is encoded as a UTF-16 surrogate pair (two `char` code units). `"😀".codePointCount(0, 2)` is **`1`**.',
          },
          {
            question: 'Why does `char c = -1;` fail to compile?',
            answer: '`char` is Java’s **only unsigned primitive integer type** (`0` to `65,535`). Negative values cannot fit without an explicit cast like `(char) -1` (which becomes `65,535`, `\\uFFFF`).',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch5', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '`char` is 16-bit **unsigned** (`0..65,535`), single-quoted, and holds one **UTF-16 code unit**.',
          'Unicode escapes (`\\uXXXX`) are expanded *before* lexing — beware of them inside comments.',
          'Emoji and supplementary characters (`> U+FFFF`) require **2 `char`s** (surrogate pairs). Use `codePoints()`, `codePointCount()`, and `Character.charCount(cp)`.',
          'Use `Character.isLetter / isDigit / isWhitespace` instead of manual ASCII range checks.',
        ],
      },
    ],
  },

  'ch-6-casting-promotion': {
    chapterId: 'ch-6-casting-promotion',
    summary:
      'Learn every rule controlling how Java converts between numeric types: implicit widening vs explicit narrowing, bit truncation & precision loss, binary numeric promotion, why byte + byte becomes int, and why compound assignments hide an implicit cast.',
    readTime: '14 min read',
    javaVersions: 'Java 8–25 LTS',
    blocks: [
      { type: 'heading', id: 'widening-vs-narrowing', text: 'Widening (implicit) vs narrowing (explicit) casts' },
      {
        type: 'paragraph',
        text: '**Definition:** Converting a **small type → bigger type** (like `int → long`) happens automatically because nothing is lost (**widening**). Going **bigger → smaller** (like `double → int`) can lose data, so Java makes you write `(int)` explicitly (**narrowing**). Think of pouring water: small cup → big bucket is safe; big bucket → small cup can spill!',
      },
      {
        type: 'diagram',
        variant: 'widening-ladder',
        title: 'Java’s implicit widening conversion ladder',
        caption: 'Moving left-to-right happens automatically. Moving right-to-left requires an explicit cast. boolean sits completely outside the numeric ladder.',
      },
      {
        type: 'table',
        headers: ['Conversion', 'Allowed implicitly?', 'What can be lost?'],
        rows: [
          ['`byte → short → int → long`', 'Yes (widening)', 'Nothing — exact value preserved'],
          ['`char → int → long`', 'Yes (widening)', 'Nothing — unsigned `0..65535` fits inside `int`'],
          ['`byte ↔ char` or `short ↔ char`', '**NO** (explicit cast required)', '`byte`/`short` can be negative; `char` exceeds `short` max `32,767`'],
          ['`int → double`', 'Yes (widening)', 'Nothing — `double`’s 53-bit mantissa holds all 32-bit `int`s exactly'],
          ['`int → float` or `long → double`', 'Yes (widening)', '**Low-order precision!** e.g. `(float) 16_777_217 == 16_777_216.0f`'],
          ['`double → int`', '**NO** (explicit cast)', 'Fractional part truncated toward zero (NOT rounded!)'],
          ['`int → byte`', '**NO** (explicit cast)', 'Upper 24 bits discarded — value wraps modulo 256!'],
        ],
      },
      {
        type: 'code',
        title: 'Narrowing casts truncate fractions and chop high bits',
        language: 'java',
        code: `// 1. Widening is automatic
int n = 100;
long big = n;                 // OK
double d = big;               // OK: 100.0

// 2. Floating -> integer TRUNCATES toward zero (never rounds!)
double pi = 3.99;
int truncated = (int) pi;     // 3, NOT 4!
int negTrunc = (int) -3.99;   // -3, NOT -4! (use Math.round() to round)

// 3. Narrowing integer keeps ONLY the lowest N bits
int tooLarge = 130;           // binary: 0000...0000_1000_0010
byte wrapped = (byte) tooLarge; // keeps 1000_0010 -> signed value -126!
System.out.println(wrapped);  // -126

// 4. Out-of-range double -> int clamps to MAX_VALUE / MIN_VALUE (does NOT wrap!)
System.out.println((int) 1e20);  // 2147483647 (Integer.MAX_VALUE)
System.out.println((int) Double.NaN); // 0`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Precision loss on `int → float` is silent!',
        body: 'Because `javac` treats `int → float` as widening, **`float f = 1_000_000_001;`** compiles with **zero warning** and silently rounds the value to `1.0E9f` (off by 1!). Always use `double` unless you specifically need 32-bit float memory savings.',
      },
      {
        type: 'code',
        title: 'Safe narrowing (Math.toIntExact) & String <-> primitive conversions',
        language: 'java',
        code: `// Safe long -> int narrowing (throws ArithmeticException instead of silently wrapping!)
long ok = 42L;
int safeInt = Math.toIntExact(ok);          // 42
// Math.toIntExact(3_000_000_000L);         // throws ArithmeticException: integer overflow

// Casting CANNOT convert between String and numbers — use parse / valueOf instead:
int parsed = Integer.parseInt("128");       // 128
double dec = Double.parseDouble("3.14");    // 3.14
String text = String.valueOf(parsed);       // "128"
// int bad = (int) "128";                   // COMPILE ERROR: incompatible types!`,
      },

      { type: 'heading', id: 'binary-numeric-promotion', text: 'Binary numeric promotion (why `byte + byte` is `int`)' },
      {
        type: 'paragraph',
        text: 'Before doing math (`+`, `-`, `*`, `/`), Java automatically widens small types so both sides match — **the simplest rule to remember**: `byte`, `short`, and `char` always become **`int`** first!',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'If either operand is **`double`**, widen the other to **`double`**.',
          'Else if either operand is **`float`**, widen the other to **`float`**.',
          'Else if either operand is **`long`**, widen the other to **`long`**.',
          'Otherwise (**`byte`, `short`, `char`, `int`**), widen **both** operands to **`int`**!',
        ],
      },
      {
        type: 'code',
        title: 'Classic compile errors explained by promotion rules',
        language: 'java',
        code: `byte a = 10;
byte b = 20;
// byte c = a + b;            // COMPILE ERROR: possible lossy conversion from int to byte!
byte c = (byte) (a + b);      // OK: 30 (cast the ENTIRE expression result!)

// Note: compile-time constant expressions DO auto-narrow if they fit!
final byte x = 10;
final byte y = 20;
byte z = x + y;               // OK! Both are compile-time constants and 30 fits in byte!

// Classic integer-division bug:
double avgWrong = 5 / 2;      // 5 / 2 runs as int -> 2, THEN widens to 2.0!
double avgRight = 5 / 2.0;    // 2.0 is double -> 5 widens to 5.0 -> 2.5!
double avgCast  = (double) 5 / 2; // casts 5 FIRST -> 5.0 / 2 -> 2.5!

// Notice operator placement matters:
double avgStillWrong = (double) (5 / 2); // computes 2 FIRST, then casts -> 2.0!`,
      },

      {
        type: 'callout',
        variant: 'note',
        title: 'Unary numeric promotion (`+b`, `-b`, `~b`)',
        body: 'Single-operand arithmetic/bitwise operators also promote `byte`, `short`, and `char` to **`int`**! Writing `byte b = 5; byte neg = -b;` fails to compile (`possible lossy conversion from int to byte`) — write `(byte) -b`.',
      },

      { type: 'heading', id: 'compound-assignment-cast', text: 'The hidden cast inside compound assignments (`+=`, `-=`, `*=`, `/=`)' },
      {
        type: 'paragraph',
        text: 'Watch this classic surprise: `b = b + 1` **fails** on a `byte`, but `b += 1` **works**! Why? Because `+=`, `-=`, `*=`, and `/=` secretly add an automatic cast `(byte) (b + 1)` for you.',
      },
      {
        type: 'code',
        title: 'Explicit vs compound assignment on byte and int',
        language: 'java',
        code: `byte b = 10;
// b = b + 5;       // COMPILE ERROR: int cannot be assigned to byte
b += 5;             // COMPILES! Equivalent to b = (byte) (b + 5) -> 15

// Even sneaky mixed-type compound assignments compile silently:
int count = 10;
count += 2.7;       // Equivalent to count = (int) (count + 2.7) -> 12 (loses 0.7!)
System.out.println(count); // 12

// Watch out for wraparound when compounding byte:
byte wrap = 120;
wrap += 20;         // (byte) (140) -> -116 silently!
System.out.println(wrap);`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Unary `++` and `--` also include an implicit cast!',
        body: 'Just like `+=`, writing `byte b = 127; b++;` **compiles cleanly** and silently wraps `b` to **`-128`** — no cast required and no runtime error thrown.',
      },

      {
        type: 'subheading',
        text: 'Most-used type conversion methods & backend gotchas',
      },
      {
        type: 'table',
        headers: ['Method', 'Converts', 'Backend usage / trap'],
        rows: [
          ['`Math.toIntExact(long)`', '`long` → `int` (throws on overflow)', 'Safe narrowing of DB `BIGINT` count/offset to Java `int`'],
          ['`Integer.parseInt(s)` / `Long.parseLong(s)`', '`String` → primitive', 'Throws `NumberFormatException` on `null` or whitespace'],
          ['`String.valueOf(x)`', 'Any primitive/object → `String`', 'Null-safe (`"null"` instead of NPE); prefer over `"" + x`'],
          ['`num.intValue()` / `longValue()` / `doubleValue()`', '`Number` → primitive', 'Unboxes wrappers (NPE if wrapper is `null`!)'],
          ['`Math.round(double)`', '`double` → `long`', 'Rounds half toward `+∞` (financial code uses `BigDecimal` `RoundingMode`)'],
        ],
      },

      { type: 'heading', id: 'self-check-ch6', text: 'Self-check questions' },
      {
        type: 'qa',
        title: 'Test your understanding (Lesson 6)',
        items: [
          {
            question: 'Why does `short s = 5; s = s + 1;` fail to compile, while `short s = 5; s += 1;` compiles?',
            answer: 'In `s + 1`, binary numeric promotion widens `s` to `int`, producing an `int` that cannot be implicitly narrowed back to `short`. In `s += 1`, Java automatically inserts the narrowing cast `(short) (s + 1)`.',
          },
          {
            question: 'What does `double x = 7 / 2;` store, and how do you fix it?',
            answer: 'It stores **`3.0`**, because both `7` and `2` are `int` literals so integer division produces `3` before widening to `double`. Make at least one operand floating-point: **`7.0 / 2`** or **`(double) 7 / 2`** → `3.5`.',
          },
          {
            question: 'Why does `byte b = 100;` compile without a cast even though `100` is an `int` literal?',
            answer: 'Java allows **compile-time constant narrowing** specifically for `byte`, `short`, and `char` assignments when the constant value is provably inside the target range. `byte b = 200;` fails because `200` exceeds `127`.',
          },
        ],
      },

      { type: 'heading', id: 'revision-ch6', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Widening ladder: `byte → short → int → long → float → double` (and `char → int → long`). Watch silent precision loss on `int → float` and `long → float/double`.',
          'Narrowing requires `(Type)`: floating-to-int truncates toward zero; integer narrowing discards high bits and wraps.',
          'Binary arithmetic promotes `byte`, `short`, and `char` to **`int`** automatically.',
          'Compound assignments (`+=`, `-=`, `*=`, `/=`) and `++`/`--` hide an **implicit cast** back to the left operand’s type.',
        ],
      },
    ],
  },
};
