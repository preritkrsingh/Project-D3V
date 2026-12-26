import type { ChapterLesson } from '../../types/notes';

export const LESSONS_44_45_46: Record<string, ChapterLesson> = {
  'ch-44-bigdecimal-bigint': {
    chapterId: 'ch-44-bigdecimal-bigint',
    summary:
      'Binary floating point (double/float) cannot represent 0.1 or 0.2 exactly — fatal for money. BigDecimal gives exact base-10 arithmetic with explicit scale, RoundingMode, and Currency fraction digits, while BigInteger handles arbitrary-precision integers for cryptography and combinatorics.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'why-not-double', text: 'Why double fails for money & constructing BigDecimal safely' },
      {
        type: 'paragraph',
        text: '**Definition:** **`BigDecimal`** stores decimals **exactly in base 10** — so `0.1 + 0.2` equals exactly **`0.3`**, never `0.30000000000000004`. **Always create it from a `String`** (`new BigDecimal("0.1")`) or `BigDecimal.valueOf(0.1)` — never `new BigDecimal(0.1)`!',
      },
      {
        type: 'code',
        title: 'BigDecimalConstruction.java',
        language: 'java',
        code: `import java.math.BigDecimal;

public class BigDecimalConstruction {
    public static void main(String[] args) {
        System.out.println(0.1 + 0.2); // 0.30000000000000004 (IEEE 754 binary error!)

        // BAD: captures exact binary garbage of double 0.1!
        BigDecimal wrong = new BigDecimal(0.1);
        System.out.println(wrong); // 0.1000000000000000055511151231257827021181583404541015625

        // GOOD: construct from String OR BigDecimal.valueOf(double) (calls Double.toString)
        BigDecimal good1 = new BigDecimal("0.1");
        BigDecimal good2 = BigDecimal.valueOf(0.1);
        System.out.println(good1.add(new BigDecimal("0.2")));   // 0.3
        System.out.println(good2.add(BigDecimal.valueOf(0.2))); // 0.3

        // Reuse built-in static final constants (valueOf(long) also caches 0..10 internally)
        BigDecimal zero = BigDecimal.ZERO;
        BigDecimal one  = BigDecimal.ONE;
        BigDecimal two  = BigDecimal.TWO; // Java 19+
        BigDecimal ten  = BigDecimal.TEN;
        System.out.println(zero + ", " + one + ", " + two + ", " + ten);
    }
}`,
      },
      { type: 'heading', id: 'scale-precision-rounding', text: 'Scale propagation, divide(), Currency & RoundingMode' },
      {
        type: 'paragraph',
        text: '**Scale** is the number of digits to the *right* of the decimal point (can be negative, e.g., `1E+3` has scale `-3`). **Precision** is the *total* number of significant digits. **Scale propagation rules:** `add`/`subtract` yield `max(scaleA, scaleB)`; `multiply` yields `scaleA + scaleB` (can grow rapidly across chained multiplies!). Calling `divide(b)` or `setScale(n)` without a `RoundingMode` throws **`ArithmeticException`** whenever rounding is required — **latent prod trap:** `1 / 8` (`0.125`, divisor factors only `2` and `5`) succeeds in unit tests and crashes later on `1 / 3` or `1 / 7`! Also distinguish **`new MathContext(2)`** (2 *significant digits*: rounds `123.45` → `1.2E+2`) from `setScale(2)` (2 *decimal places*: `123.45`). Legacy `BigDecimal.ROUND_*` `int` constants were **deprecated in Java 9** — always use the **`RoundingMode`** enum.',
      },
      {
        type: 'table',
        headers: ['RoundingMode', '2.5 →', '-2.5 →', '2.35 (scale 1) →', 'When to use'],
        rows: [
          ['`HALF_UP`', '`3`', '`-3`', '`2.4`', 'Classic schoolbook & retail checkout rounding'],
          ['`HALF_EVEN` (Banker’s)', '`2`', '`-2`', '`2.4`', '**Statistical & banking default** — avoids upward bias across millions of transactions'],
          ['`DOWN` / `UP`', '`2` / `3`', '`-2` / `-3`', '`2.3` / `2.4`', 'Toward / away from zero'],
          ['`FLOOR` / `CEILING`', '`2` / `3`', '`-3` / `-2`', '`2.3` / `2.4`', 'Toward `-∞` / `+∞`'],
          ['`UNNECESSARY`', 'throws `ArithmeticException`', 'throws', 'throws', 'Assert division/scaling must be exact (fail loudly on unexpected remainders!)'],
        ],
      },
      {
        type: 'code',
        title: 'FinancialMathAndCurrency.java',
        language: 'java',
        code: `import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.Currency;
import java.util.Locale;

public class FinancialMathAndCurrency {
    public static void main(String[] args) {
        BigDecimal price = new BigDecimal("19.99");
        BigDecimal tax   = new BigDecimal("0.18");

        // Remember: BigDecimal is IMMUTABLE — always capture the return value!
        BigDecimal total = price.multiply(BigDecimal.ONE.add(tax))
                                .setScale(2, RoundingMode.HALF_EVEN); // 23.59 (from 23.5882)

        // Division: ALWAYS supply scale + RoundingMode (or MathContext); divideAndRemainder splits!
        // BigDecimal.ONE.divide(new BigDecimal("3")); // throws ArithmeticException!
        BigDecimal third = BigDecimal.ONE.divide(new BigDecimal("3"), 4, RoundingMode.HALF_UP); // 0.3333
        BigDecimal[] qr  = new BigDecimal("10").divideAndRemainder(new BigDecimal("3")); // [3, 1]
        BigDecimal mcResult = BigDecimal.ONE.divide(new BigDecimal("7"), MathContext.DECIMAL64);
        BigDecimal root = new BigDecimal("2").sqrt(MathContext.DECIMAL64); // Java 9+!

        // stripTrailingZeros(): 100.00 -> 1E+2 (scale -2)! (Note: 0.00 -> 0 with scale 0 since Java 8!)
        BigDecimal normalized = new BigDecimal("100.00").stripTrailingZeros();
        System.out.println(normalized.toString());      // "1E+2"
        System.out.println(normalized.toPlainString()); // "100" (ALWAYS use toPlainString for UI/CSV!)

        // java.util.Currency: NEVER hardcode scale 2 or '$' for global money!
        Currency jpy = Currency.getInstance("JPY"); // 0 fraction digits!
        Currency usd = Currency.getInstance("USD"); // 2 fraction digits
        Currency kwd = Currency.getInstance("KWD"); // 3 fraction digits!
        NumberFormat fmt = NumberFormat.getCurrencyInstance(Locale.US);
        fmt.setCurrency(usd);

        System.out.println(jpy.getDefaultFractionDigits() + "/" + kwd.getDefaultFractionDigits()
            + " | " + fmt.format(total) + " | " + third + " | q=" + qr[0] + ",r=" + qr[1]
            + " | " + mcResult + " | sqrt2=" + root);
    }
}`,
      },
      { type: 'heading', id: 'equals-vs-compareto', text: 'The BigDecimal equals(), hashCode() & compareTo() trap' },
      {
        type: 'paragraph',
        text: '**Simple rule:** **`equals()`** checks *both* value and decimal places (`1.0` ≠ `1.00`!). **`compareTo()`** checks *only* numeric value (`1.0` == `1.00`). Always use **`compareTo() == 0`** to compare money amounts!',
      },
      {
        type: 'code',
        title: 'EqualsVsCompareTo.java',
        language: 'java',
        code: `import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;

public class EqualsVsCompareTo {
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal("1.0");
        BigDecimal b = new BigDecimal("1.00");

        System.out.println(a.equals(b));         // FALSE (scale 1 != scale 2!)
        System.out.println(a.compareTo(b) == 0); // TRUE  (numerically equal!)

        // Consequence in Collections:
        Set<BigDecimal> hashSet = new HashSet<>();
        hashSet.add(a); hashSet.add(b);
        System.out.println("HashSet size: " + hashSet.size()); // 2!

        Set<BigDecimal> treeSet = new TreeSet<>();
        treeSet.add(a); treeSet.add(b);
        System.out.println("TreeSet size: " + treeSet.size()); // 1!

        // Defensive tips: check zero with signum() == 0; convert to integer with toBigIntegerExact()!
        System.out.println(new BigDecimal("0.00").equals(BigDecimal.ZERO)); // false!
        System.out.println(new BigDecimal("0.00").signum() == 0);           // true!
        System.out.println(new BigDecimal("42.00").toBigIntegerExact());    // 42 (throws on 42.5!)
    }
}`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Minor units vs BigDecimal + movePointLeft/Right',
        body: 'In high-throughput ledgers, storing integer minor units (`long amountMinor`) paired with an ISO `Currency` (`getDefaultFractionDigits()`) avoids allocations and scale ambiguity — convert to `BigDecimal` (via `BigDecimal.movePointLeft(...)` / `scaleByPowerOfTen(...)`) only when applying tax/FX rates, and explicitly distribute leftover pennies when splitting totals so shares sum to 100%.',
      },
      { type: 'heading', id: 'biginteger', text: 'BigInteger: arbitrary-precision integers & crypto helpers' },
      {
        type: 'paragraph',
        text: '`java.math.BigInteger` supports integers up to HotSpot’s huge internal range bound (`-2^(Integer.MAX_VALUE)` to `+2^(Integer.MAX_VALUE)` exclusive — about 646 million decimal digits, practically limited by Heap memory). It is immutable, uses `BigInteger.valueOf(long)` (cached for `-16..16`), and provides radix parsing/formatting (`new BigInteger("ff", 16)`, `toString(16)`), bit ops (`testBit`, `bitLength`, `shiftLeft`), modular arithmetic (`modPow`, `modInverse`), primality testing (`isProbablePrime(certainty)` error probability `<= 2^(-certainty)`), `sqrtAndRemainder()` (Java 9+), and `parallelMultiply()` (Java 19+ for multi-thousand-bit operands).',
      },
      {
        type: 'code',
        title: 'BigIntegerDemo.java',
        language: 'java',
        code: `import java.math.BigInteger;
import java.security.SecureRandom;

public class BigIntegerDemo {
    public static void main(String[] args) {
        BigInteger fact50 = BigInteger.ONE;
        for (int i = 2; i <= 50; i++) {
            fact50 = fact50.multiply(BigInteger.valueOf(i));
        }
        System.out.println("50! has " + fact50.toString().length() + " digits"); // 65 digits

        // Modular exponentiation & inverse (RSA / Diffie-Hellman)
        BigInteger mod = new BigInteger("1000000007");
        BigInteger pow = BigInteger.TWO.modPow(BigInteger.valueOf(1000), mod); // TWO: Java 9+
        BigInteger inv = BigInteger.valueOf(3).modInverse(mod);

        // Cryptographic prime generation, GCD, and exact sqrt (Java 9+)
        BigInteger prime = BigInteger.probablePrime(128, new SecureRandom());
        BigInteger gcd = BigInteger.valueOf(48).gcd(BigInteger.valueOf(18));   // 6
        BigInteger[] sr = BigInteger.valueOf(50).sqrtAndRemainder();           // [7, 1]

        // Safe narrowing conversions (Java 8+): intValueExact/longValueExact/shortValueExact/byteValueExact
        // long tooBig = fact50.longValueExact(); // throws ArithmeticException instead of truncating!
        System.out.println(pow + " | " + inv + " | " + prime.isProbablePrime(100)
            + " | gcd=" + gcd + " | sqrt=" + sr[0] + ",rem=" + sr[1]);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'DoS risk: huge exponents in pow() & untrusted decimal strings',
        body: 'Calling `BigDecimal.valueOf(9).pow(999_999_999)` or parsing a 10-million-digit string can peg CPU and exhaust Heap memory. Always bound input length and exponent magnitude before running `BigDecimal`/`BigInteger` math on untrusted input, and use `*ValueExact()` (never truncating `intValue()` / `longValue()`).',
      },
      {
        type: 'subheading',
        text: 'Most-used `BigDecimal` methods & backend DB mapping',
      },
      {
        type: 'table',
        headers: ['Method / Mapping', 'What it does', 'Backend usage'],
        rows: [
          ['`add` / `subtract` / `multiply` / `divide(b, scale, mode)`', 'Immutable exact decimal math', 'Prices, taxes, discounts, ledger sums'],
          ['`setScale(n, mode)` / `round(MathContext)`', 'Rounds to decimal places vs significant digits', 'Match `Currency.getDefaultFractionDigits()`'],
          ['`compareTo(b)` / `signum()` / `min` / `max` / `abs` / `negate`', 'Scale-independent checks & bounds', 'Balance checks (`bal.compareTo(amt) >= 0`), fee caps'],
          ['`movePointLeft(n)` / `movePointRight(n)`', 'Fast base-10 shift', 'Converting cents `long` ↔ decimal dollars'],
          ['`stripTrailingZeros().toPlainString()`', 'Clean display without `1E+2`', 'JSON/CSV exports & receipts'],
          ['PostgreSQL `NUMERIC(19, 4)` + JPA `@Column(precision=19, scale=4)`', 'Exact DB storage matching Java `BigDecimal`', 'Never `DOUBLE PRECISION` for financial columns!'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: BigDecimal & BigInteger',
        items: [
          {
            question: 'Why is new BigDecimal(0.1) wrong while new BigDecimal("0.1") and BigDecimal.valueOf(0.1) are right?',
            answer: 'double 0.1 is already approximated in IEEE 754 binary as 0.10000000000000000555... Passing it directly preserves that error. String parses base-10 directly, and valueOf(double) calls Double.toString(d) first.',
          },
          {
            question: 'Why must global financial apps check Currency.getDefaultFractionDigits() instead of hardcoding scale 2?',
            answer: 'Currencies vary: JPY uses 0 decimal places, USD/EUR/INR use 2, and KWD/BHD use 3. Hardcoding scale 2 corrupts rounding and display for non-2-decimal currencies.',
          },
          {
            question: 'Why does HashSet hold both 1.0 and 1.00 while TreeSet holds only one?',
            answer: 'BigDecimal.equals() and hashCode() consider both numeric value and scale (so 1.0 != 1.00 in HashSet). TreeSet uses compareTo(), which ignores scale (inconsistent with equals).',
          },
          {
            question: 'Why should you call toPlainString() instead of toString() after stripTrailingZeros()?',
            answer: 'toString() may format results with scientific notation (e.g., 100.00 -> 1E+2 with scale -2). toPlainString() always outputs plain digits ("100"). (Note: 0.00 cleanly becomes 0 with scale 0 since Java 8.)',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Construct `BigDecimal` from `String` or `BigDecimal.valueOf(double)` — never `new BigDecimal(double)` (watch `NaN`/`Infinity`).',
          'Use `RoundingMode` (never deprecated `ROUND_*` ints), `Currency.getDefaultFractionDigits()`, and `toPlainString()` for UI/CSV.',
          'Check equality with `compareTo() == 0`, zero with `signum() == 0`, and integer conversion with `toBigIntegerExact()`.',
          'In `BigInteger`, use `modPow()`, `modInverse()`, `gcd()`, `probablePrime()`, `sqrtAndRemainder()` (Java 9+), and `parallelMultiply()` (Java 19+).',
        ],
      },
    ],
  },

  'ch-45-math-random': {
    chapterId: 'ch-45-math-random',
    summary:
      'Silent integer overflow, Math.abs(Integer.MIN_VALUE) staying negative, weak java.util.Random predictions, SecureRandom blocking traps, and Java 17+ RandomGenerator algorithms all matter in real systems. Learn exact Math helpers, Math.clamp, StrictMath, ThreadLocalRandom, and SecureRandom.',
    readTime: '15 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'exact-math', text: 'Exact overflow Math methods, floorDiv & clamp (Java 21)' },
      {
        type: 'paragraph',
        text: 'Regular Java integer arithmetic (`+`, `-`, `*`) **silently wraps around** on overflow (two’s complement). `java.lang.Math` provides **exact arithmetic** variants (`addExact`, `subtractExact`, `multiplyExact`, `incrementExact`, `decrementExact`, `negateExact`, `toIntExact` in Java 8+; `absExact` in Java 15+; `divideExact`, `ceilDiv`, `ceilMod` in Java 18+; `multiplyHigh` in Java 9+) that throw `ArithmeticException` instead of silently corrupting signs, plus `floorDiv`/`floorMod` and **`Math.clamp`** (Java 21+).',
      },
      {
        type: 'code',
        title: 'SafeMathMethods.java',
        language: 'java',
        code: `public class SafeMathMethods {
    public static void main(String[] args) {
        // 1. Silent wraparound vs exact helpers (throw ArithmeticException on overflow!)
        System.out.println(Integer.MAX_VALUE + 1); // -2147483648 (SILENT BUG!)
        // Math.addExact(Integer.MAX_VALUE, 1);    // throws ArithmeticException!
        // Math.multiplyExact(100_000, 100_000);   // throws ArithmeticException!
        // Math.toIntExact(Long.MAX_VALUE);        // throws ArithmeticException!

        // 2. Classic pitfall: Math.abs(Integer.MIN_VALUE) IS STILL NEGATIVE!
        System.out.println(Math.abs(Integer.MIN_VALUE)); // -2147483648!
        // Math.absExact(Integer.MIN_VALUE);             // Java 15+: throws ArithmeticException!

        // 3. Java % vs Math.floorMod (crucial for circular buffers / negative hashes!)
        System.out.println(-1 % 5);                // -1 (can cause ArrayIndexOutOfBounds!)
        System.out.println(Math.floorMod(-1, 5));  // 4  (always 0..4!)
        System.out.println(Math.ceilDiv(10, 3));   // 4  (Java 18+: clean page-count math!)
        // Gotcha: Math.floorDiv(Integer.MIN_VALUE, -1) STILL overflows silently to MIN_VALUE!
        // Use Math.divideExact(Integer.MIN_VALUE, -1) (Java 18+) to throw ArithmeticException.

        // 4. Java 21+: Math.clamp(value, min, max)
        //    Throws IllegalArgumentException if min > max; float/double NaN returns NaN!
        int volume = Math.clamp(120, 0, 100);      // 100
        double ratio = Math.clamp(-0.2, 0.0, 1.0); // 0.0
        // Double quirks: NaN == NaN is false; Math.min(0.0, -0.0) == -0.0; Math.max(1.0, NaN) == NaN!

        // 5. Math.fma (Java 9+): fused multiply-add (a * b + c) with single rounding!
        double fma = Math.fma(2.5, 4.0, 0.5);      // 10.5
        // Overflow-safe integer midpoint:
        int low = 1_500_000_000, high = 2_000_000_000;
        int mid = low + ((high - low) >>> 1);      // never overflows (unlike (low+high)/2!)

        System.out.println(volume + " | " + ratio + " | " + fma + " | " + mid);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'StrictMath vs Math (JEP 306 clarified) & Math.round() quirks',
        body: '`Math.round(float)` returns `int` and `Math.round(double)` returns `long`; **`Math.round(-0.5)` returns `0`** (computes `floor(x + 0.5)`), `Math.round(Double.NaN)` returns `0`, `0.49999999999999994` rounds to `0` (fixed in Java 7), and out-of-range floats saturate at `MAX_VALUE`/`MIN_VALUE` instead of wrapping. Also remember: **JEP 306 (Java 17)** restored strict floating-point semantics for *language operators/expressions* (`+`, `*`, `/`), **NOT** `Math` library trig/exp/log methods — those may still differ by small ULPs across CPU architectures. Use **`StrictMath`** (FDLIBM) whenever bit-for-bit cross-platform reproducibility matters, and `Double.isNaN()` / `Double.isFinite()` / `Double.compare()` for special values.',
      },
      { type: 'heading', id: 'random-generator-api', text: 'RandomGenerator API (Java 17+, JEP 356)' },
      {
        type: 'paragraph',
        text: 'Before Java 17, `java.util.Random` was hard to swap out, had a weak 48-bit LCG period, and suffered `AtomicLong` CAS contention across threads. **Java 17 (JEP 356)** introduced **`java.util.random.RandomGenerator`** with sub-interfaces `StreamableGenerator`, `SplittableGenerator`, `JumpableGenerator`, `LeapableGenerator`, and `ArbitrarilyJumpableGenerator`, shipping modern **LXM** and **Xoshiro** algorithms. `RandomGenerator.getDefault()` currently returns **`L32X64MixRandom`** on OpenJDK 17–25 (though the Javadoc warns there is **no guarantee** across future releases — request a named algorithm like `L64X128MixRandom` for reproducibility).',
      },
      {
        type: 'code',
        title: 'RandomGeneratorDemo.java',
        language: 'java',
        code: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;
import java.util.random.RandomGenerator;
import java.util.random.RandomGeneratorFactory;

public class RandomGeneratorDemo {
    public static void main(String[] args) {
        // Current OpenJDK default is L32X64MixRandom (faster & stronger stats than Random)
        RandomGenerator rng = RandomGenerator.getDefault();
        int dice = rng.nextInt(1, 7);                // Java 17+: [origin, bound) directly!
        double sample = rng.nextDouble(0.0, 1.0);
        double normal = rng.nextGaussian(100, 15);   // mean=100, stddev=15!

        // Request an explicit named algorithm for a wider period & deterministic seed
        RandomGenerator lxm = RandomGenerator.of("L64X128MixRandom"); // shorthand (Java 17+)
        RandomGenerator seeded = RandomGeneratorFactory.of("L64X128MixRandom").create(42L);
        RandomGeneratorFactory.all()
            .filter(f -> !f.isDeprecated())
            .count();

        // Lazy stream of random ints
        int[] rolls = rng.ints(5, 1, 7).toArray();

        // SplittableGenerator: fork independent streams safely for parallel tasks
        var splitter = RandomGenerator.SplittableGenerator.of("L64X128MixRandom");
        RandomGenerator childRng = splitter.split();

        // Interop with legacy APIs:
        Random legacyAdapter = Random.from(lxm);                // Java 19+ adapter!
        List<Integer> deck = new ArrayList<>(List.of(1, 2, 3));
        Collections.shuffle(deck, rng);                         // Java 21+ overload!

        System.out.println(dice + " | " + sample + " | " + normal + " | "
            + seeded.nextInt(1000) + " | " + childRng.nextInt(10)
            + " | " + legacyAdapter.nextBoolean() + " | len=" + rolls.length);
    }
}`,
      },
      { type: 'heading', id: 'choose-right-rng', text: 'Random vs ThreadLocalRandom vs SecureRandom' },
      {
        type: 'table',
        headers: ['Generator', 'Thread-safe?', 'Crypto-secure?', 'Best use case'],
        rows: [
          ['`java.util.Random`', 'Yes (contended CAS!)', 'No (predictable!)', 'Legacy code / deterministic unit test seeds only'],
          ['`RandomGenerator.getDefault()` / `L64X128MixRandom`', 'No (create per task / `split()`)', 'No', 'Modern simulations, games, shuffling, fuzzing'],
          ['`ThreadLocalRandom.current()`', 'Yes (zero contention!)', 'No', 'High-throughput concurrent non-security randomness (jitter, backoff, sampling)'],
          ['`SplittableRandom`', 'No (use `.split()`)', 'No', 'ForkJoin / parallel stream simulations'],
          ['`SecureRandom`', 'Yes (CSPRNG)', '**YES**', 'Tokens, OTPs, password salts, API keys, UUIDs, TLS, CSRF nonces'],
        ],
      },
      { type: 'heading', id: 'securerandom-crypto', text: 'SecureRandom, ThreadLocalRandom & cryptographic traps' },
      {
        type: 'paragraph',
        text: 'Never use `Random`, `Math.random()`, `ThreadLocalRandom`, or LXM `RandomGenerator`s for security-sensitive values — observing a handful of outputs lets attackers recover the internal state and predict future tokens! Use **`java.security.SecureRandom`** for OTPs, CSRF nonces, API keys, password salts, and reset tokens.',
      },
      {
        type: 'code',
        title: 'SecureRandomToken.java',
        language: 'java',
        code: `import java.security.SecureRandom;
import java.util.Base64;

public class SecureRandomToken {
    private static final SecureRandom CSPRNG = new SecureRandom(); // thread-safe, non-blocking

    public static String generateToken(int numBytes) {
        byte[] bytes = new byte[numBytes];
        CSPRNG.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static void main(String[] args) {
        System.out.println(generateToken(32)); // 256-bit entropy -> 43 URL-safe Base64 chars
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'ThreadLocalRandom & SecureRandom traps (including getInstanceStrong!)',
        body: '(1) **Never** store `ThreadLocalRandom.current()` in a `static final` field or pass it across threads — it binds to the *calling* thread! (2) **Never** seed `new SecureRandom(fixedBytes)` — fixed seeds destroy unpredictability. (3) Avoid **`SecureRandom.getInstanceStrong()`** on Linux servers/containers unless required: it can block waiting on `/dev/random` entropy. Prefer `new SecureRandom()` (non-blocking `NativePRNG`/`DRBG`) or `SecureRandom.getInstance("DRBG")` (Java 9+).',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Math.random() internals',
        body: '`Math.random()` delegates to a single lazily initialized shared `java.util.Random` instance (contended under heavy multithreading and NOT cryptographically secure). Prefer `ThreadLocalRandom.current().nextDouble()` for general code or `SecureRandom` for security.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: retry jitter & pagination page count',
        body: 'In distributed services, avoid synchronized retry storms with **full jitter**: `long sleepMs = ThreadLocalRandom.current().nextLong(Math.min(maxMs, baseMs << attempt));`. For API pagination totals, use **`Math.ceilDiv(totalRows, pageSize)`** (Java 18+) instead of error-prone floating-point `Math.ceil((double) a / b)`.',
      },
      {
        type: 'qa',
        title: 'Self-check: Math & random generators',
        items: [
          {
            question: 'What does Math.abs(Integer.MIN_VALUE) return, and why?',
            answer: 'It returns -2147483648 (still negative!). Signed 32-bit int ranges from -2^31 to 2^31 - 1, so +2147483648 overflows back to Integer.MIN_VALUE. Use Math.absExact() (Java 15+) to throw ArithmeticException instead.',
          },
          {
            question: 'Does JEP 306 (Java 17) guarantee Math.sin() produces bit-for-bit identical results on every CPU?',
            answer: 'No. JEP 306 restored strict floating-point semantics only for language operators/expressions. Math transcendental methods can still differ slightly across platforms; use StrictMath when bit-for-bit reproducibility is required.',
          },
          {
            question: 'Why should you avoid calling SecureRandom.getInstanceStrong() carelessly on Linux containers?',
            answer: 'On older kernels or low-entropy containers, getInstanceStrong() reads from blocking entropy sources (/dev/random) and can stall request threads. Prefer new SecureRandom() or DRBG (Java 9+).',
          },
          {
            question: 'Why must you never store ThreadLocalRandom.current() in a static field?',
            answer: 'ThreadLocalRandom stores seed state on the thread that called current(). Caching it in a static field makes threads share and race on one thread’s state, defeating performance and correctness.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `Math.addExact` / `multiplyExact` / `absExact` / `divideExact` / `toIntExact` to fail loudly on overflow; `ceilDiv` (Java 18+) for paging.',
          'Use `Math.floorMod(x, n)` for positive wraparound indices, `Math.clamp(v, min, max)` (Java 21+) for bounds, and `StrictMath` for bit-exact trig.',
          'Prefer Java 17+ `RandomGenerator` (`Random.from()` in Java 19+, `Collections.shuffle(list, rng)` in Java 21+); never assume `getDefault()` stays fixed across JDKs.',
          'Call `ThreadLocalRandom.current()` inline in concurrent code; use `new SecureRandom()` (never `Random` / `Math.random()`) for secrets.',
        ],
      },
    ],
  },

  'ch-46-optional-utilities': {
    chapterId: 'ch-46-optional-utilities',
    summary:
      'Optional models absent return values cleanly without null pyramids, UUID provides 128-bit unique identifiers (with signed compareTo and v7 caveats), and Base64 safely encodes binary bytes for Basic, URL, and MIME transport. Learn every operator, eager vs lazy traps, streaming encoders, and HexFormat.',
    readTime: '15 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'optional-pipeline', text: 'Fluent Optional API: map, flatMap, filter, or & stream' },
      {
        type: 'paragraph',
        text: '**Definition:** **`Optional<T>`** is a **box that holds either one value or nothing (`empty`)**. Use it as a **method return type** when a search might find nothing — so callers handle the missing case explicitly instead of getting hit by a surprise `NullPointerException`.',
      },
      {
        type: 'code',
        title: 'OptionalPipeline.java',
        language: 'java',
        code: `import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.OptionalInt;

public class OptionalPipeline {
    record Address(String zip) {}                       // record: Java 16+
    record User(String name, Optional<Address> address) {}

    static Optional<User> findUser(String id) {
        return "u1".equals(id)
            ? Optional.of(new User("Riya", Optional.of(new Address("560001"))))
            : Optional.empty();
    }

    public static void main(String[] args) {
        // 1. Use flatMap when the mapper ITSELF returns Optional (avoids Optional<Optional<T>>)
        String zip = findUser("u1")
            .flatMap(User::address)
            .map(Address::zip)
            .filter(z -> z.length() == 6)
            .orElse("000000");

        // 2. Java 9+: or() chains fallback Optionals lazily
        Optional<User> resolved = findUser("missing")
            .or(() -> findUser("u1")); // lazy supplier only invoked if empty!

        // 3. Java 9+: ifPresentOrElse() and stream()
        resolved.ifPresentOrElse(
            u -> System.out.println("Found " + u.name()),
            () -> System.out.println("No user")
        );

        List<String> names = List.of("u1", "missing").stream()
            .map(OptionalPipeline::findUser)
            .flatMap(Optional::stream) // turns 0-or-1 Optional into 0-or-1 stream element!
            .map(User::name)
            .toList();                 // Stream.toList(): Java 16+

        // 4. Java 10+: no-arg orElseThrow() (or Java 8+ orElseThrow(Supplier) for custom exception)
        //    Java 11+: isEmpty() reads cleaner than !isPresent()
        String mustExist = findUser("u1").map(User::name).orElseThrow();
        String zeroAlloc = Objects.requireNonNullElse(null, "fallback"); // Java 9+

        // 5. Avoid boxing primitives with OptionalInt / OptionalLong / OptionalDouble
        //    (also have isEmpty() in Java 11+ and orElseThrow() in Java 10+!)
        OptionalInt age = OptionalInt.of(27);
        System.out.println(zip + " | " + names + " | " + mustExist + " | " + zeroAlloc + " | " + age.orElse(0));
    }
}`,
      },
      { type: 'heading', id: 'orelse-vs-orelseget', text: 'orElse() vs orElseGet(), of() vs ofNullable() & flatMap null' },
      {
        type: 'paragraph',
        text: 'The #1 `Optional` bug in production is passing a method call to **`orElse(expensiveCall())`**. Java evaluates method arguments *eagerly* before calling `orElse()`, so `expensiveCall()` (such as a DB query or HTTP request!) executes **even when the Optional is present**. Use `orElse()` only for pre-computed constants, and **`orElseGet(() -> ...)`** whenever computing a fallback has cost or side effects.',
      },
      {
        type: 'code',
        title: 'OrElseTrap.java',
        language: 'java',
        code: `import java.util.Optional;

public class OrElseTrap {
    static String queryFallbackDb() {
        System.out.println("EXPENSIVE DB CALL EXECUTED!");
        return "db-default";
    }

    public static void main(String[] args) {
        Optional<String> present = Optional.of("cached-hit");

        // BAD: prints "EXPENSIVE DB CALL EXECUTED!" even though value is already present!
        String a = present.orElse(queryFallbackDb());

        // GOOD: supplier is NOT called when value is present!
        String b = present.orElseGet(OrElseTrap::queryFallbackDb);

        // Optional.of(null) fails fast with NPE; ofNullable(null) yields Optional.empty()
        Optional<String> safeNull = Optional.ofNullable(null);
        // Optional<String> boom = Optional.of(null); // throws NullPointerException!

        // SUBTLE CONTRAST: map() returning null yields Optional.empty(),
        // whereas flatMap() returning null THROWS NullPointerException!
        Optional<Integer> empty = present.map(s -> null); // Optional.empty()
        // present.flatMap(s -> null);                    // throws NullPointerException!

        System.out.println(a + " | " + b + " | " + safeNull.isEmpty() + " | " + empty.isEmpty()); // isEmpty(): Java 11+
    }
}`,
      },
      { type: 'heading', id: 'when-not-optional', text: 'When NOT to use Optional' },
      {
        type: 'list',
        items: [
          '**Fields / DTOs / JPA entities**: `Optional` is **not `Serializable`**, adds an extra wrapper object per field, and fails poorly with proxies/reflection. Use `@Nullable T` instead.',
          '**Method parameters**: Accepting `Optional<String>` forces callers to wrap values (`Optional.of(...)`) AND still allows passing `null` itself! Prefer overloaded methods or `@Nullable`.',
          '**Collections or arrays**: Never return `Optional<List<T>>` — return an empty immutable collection (`List.of()`).',
          '**Performance-critical hot loops**: Use primitive `OptionalInt`/`OptionalLong`/`OptionalDouble` or `Objects.requireNonNullElse` when allocation profiling matters.',
          '**Calling `.get()` blindly or `synchronized (opt)`**: Prefer `orElseThrow(...)` / `orElseGet(...)`. Note `Optional` implements `equals`/`hashCode` based on its contained value, and is `@ValueBased` (Java 16+) — never synchronize on it or compare via `==`.',
        ],
      },
      { type: 'heading', id: 'uuid', text: 'UUID: uniqueness, versions, compareTo bug & DB indexes' },
      {
        type: 'paragraph',
        text: '`java.util.UUID` represents a 128-bit universally unique identifier (`xxxxxxxx-xxxx-Mxxx-Nxxx-xxxxxxxxxxxx`, 36 characters as text, 16 bytes binary). `UUID.randomUUID()` generates a **version 4** random UUID backed by `SecureRandom` (122 random bits — collision chance is astronomically tiny).',
      },
      {
        type: 'code',
        title: 'UuidAndValidation.java',
        language: 'java',
        code: `import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

public class UuidAndValidation {
    public static void main(String[] args) {
        // v4: cryptographically random (122 bits of entropy)
        UUID id = UUID.randomUUID();
        System.out.println(id + " (version=" + id.version() + ", variant=" + id.variant() + ")");

        // v3: deterministic MD5 hash from namespace + bytes (avoid for security!)
        UUID deterministic = UUID.nameUUIDFromBytes("tenant:42:invoice:7".getBytes(StandardCharsets.UTF_8));
        System.out.println("v3 deterministic: " + deterministic);

        // Parse: even on JDK 8–25, UUID.fromString("1-2-3-4-5") SUCCEEDS (zero-padding short groups)!
        UUID parsed = UUID.fromString(id.toString());
        UUID relaxed = UUID.fromString("1-2-3-4-5"); // 00000001-0002-0003-0004-000000000005!

        // Pack into 16 raw bytes for compact binary storage (less than half of 36-char String!)
        ByteBuffer buf = ByteBuffer.allocate(16)
            .putLong(parsed.getMostSignificantBits())
            .putLong(parsed.getLeastSignificantBits());

        // Unsigned 128-bit comparison (UUID.compareTo() is SIGNED — JDK-7025832!)
        int cmp = Long.compareUnsigned(id.getMostSignificantBits(), relaxed.getMostSignificantBits());
        if (cmp == 0) cmp = Long.compareUnsigned(id.getLeastSignificantBits(), relaxed.getLeastSignificantBits());

        System.out.println("binary bytes=" + buf.array().length + " | unsignedCmp=" + cmp);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'UUIDv4 B-tree fragmentation, signed compareTo() & UUIDv7 (RFC 9562)',
        body: 'Purely random **UUIDv4** values hurt PostgreSQL/MySQL B-tree primary key write locality (random page splits). Modern systems increasingly adopt time-ordered **UUIDv7** (RFC 9562, Unix ms prefix + randomness) — in JDK 8–25, `UUID` only includes v3 (`nameUUIDFromBytes`) and v4 (`randomUUID`), so use a vetted library or database `uuidv7()`. Also watch **`UUID.compareTo()`** (`JDK-7025832`): it compares signed `long` halves, disagreeing with PostgreSQL/RFC unsigned 128-bit sort order — use `Long.compareUnsigned` when ordering must match databases!',
      },
      { type: 'heading', id: 'base64', text: 'java.util.Base64: Basic, URL, MIME & HexFormat' },
      {
        type: 'paragraph',
        text: 'Base64 encodes arbitrary binary `byte[]` into printable ASCII (expanding size by **~33%**: every 3 bytes become 4 ASCII chars). **Crucial:** Base64 is an *encoding*, **NOT encryption** and **NOT hashing** — anyone can decode it instantly! Java 8+ provides three thread-safe variants via `java.util.Base64` (plus streaming **`.wrap(OutputStream)` / `.wrap(InputStream)`** so huge files never have to fit in a single `byte[]`!).',
      },
      {
        type: 'table',
        headers: ['Variant', 'Alphabet & padding', 'Line breaks', 'Decoder / use case'],
        rows: [
          ['`getEncoder()` / `getDecoder()`', '`+` and `/` with `=` padding', 'None', 'Standard payloads, JSON binary blobs, HTTP Basic Auth (decoder accepts unpadded input too, rejecting malformed `=` counts)'],
          ['`getUrlEncoder()` / `getUrlDecoder()`', '`-` and `_` (chain `.withoutPadding()` for JWTs!)', 'None', '`getUrlDecoder()` accepts **both** padded and unpadded strings automatically'],
          ['`getMimeEncoder()` / `getMimeDecoder()`', '`+` and `/` with `=` padding (custom `lineLength`, `lineSeparator` overload)', '76-char lines (`\\r\\n`)', '**Trap:** `getMimeDecoder()` silently ignores **ALL** non-alphabet chars (not just whitespace!), masking corrupted data!'],
        ],
      },
      {
        type: 'code',
        title: 'Base64VariantsDemo.java',
        language: 'java',
        code: `import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HexFormat;

public class Base64VariantsDemo {
    public static void main(String[] args) {
        // 7-byte input crafted to produce '+', '/', AND '==' padding in Base64!
        byte[] raw = ">?>???a".getBytes(StandardCharsets.UTF_8);

        // 1. Standard Basic Base64 -> "Pj8+Pz8/YQ==" (contains '+', '/', and '==')
        String std = Base64.getEncoder().encodeToString(raw);
        String stdDecoded = new String(Base64.getDecoder().decode(std), StandardCharsets.UTF_8);

        // 2. URL-safe Base64 without padding -> "Pj8-Pz8_YQ" (standard for JWTs & query tokens!)
        String urlSafe = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        String urlDecoded = new String(Base64.getUrlDecoder().decode(urlSafe), StandardCharsets.UTF_8);

        // Note: Standard Decoder rejects '-', '_', AND embedded newlines — always match pairs!
        // For huge files/streams, use Base64.getEncoder().wrap(outStream) / getDecoder().wrap(inStream).

        // Java 17+: java.util.HexFormat for checksums, MACs, and byte debugging!
        HexFormat hexFmt = HexFormat.ofDelimiter(":").withUpperCase();
        String hex = hexFmt.formatHex(new byte[] { 0x0F, (byte) 0xA0 });      // "0F:A0"
        byte[] parsed = HexFormat.of().parseHex("0fa0"); // requires even-length valid hex!

        System.out.println(std + " | " + urlSafe + " | eq=" + stdDecoded.equals(urlDecoded));
        System.out.println(hex + " | parsedLen=" + parsed.length);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Java 17+ HexFormat customization',
        body: '`HexFormat.of()` also supports `.withDelimiter(":")`, `.withPrefix("0x")`, `.withUpperCase()`, and primitive helpers `toHexDigits()` / `fromHexDigits()`. Invalid or odd-length strings passed to `parseHex()` throw `IllegalArgumentException`.',
      },
      {
        type: 'subheading',
        text: 'Backend usage map: `UUID`, `Base64` & `HexFormat`',
      },
      {
        type: 'table',
        headers: ['Utility', 'Most-used calls', 'Real backend usage'],
        rows: [
          ['`UUID`', '`randomUUID()`, `fromString(s)`, `getMost/LeastSignificantBits()`', 'Request correlation IDs, idempotency keys, public non-enumerable IDs'],
          ['`Base64`', '`getUrlEncoder().withoutPadding().encodeToString(b)`, `getDecoder().wrap(in)`', 'JWT header/payload, OAuth PKCE verifiers, HTTP Basic Auth, streaming attachments'],
          ['`HexFormat` (Java 17+)', '`HexFormat.of().formatHex(bytes)`, `parseHex(s)`', 'SHA-256 checksums, HMAC webhook signatures, trace/span IDs'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Optional, UUID & Base64',
        items: [
          {
            question: 'How do Optional.map() and Optional.flatMap() behave differently when the lambda returns null?',
            answer: 'map() safely converts a null return value into Optional.empty(). flatMap() expects a non-null Optional return value and throws NullPointerException if the lambda returns null.',
          },
          {
            question: 'Why does opt.orElse(expensive()) run expensive() even when opt is non-empty?',
            answer: 'Java evaluates method arguments eagerly before invoking orElse(). Use orElseGet(() -> expensive()) so the fallback lambda only runs when the Optional is empty.',
          },
          {
            question: 'What subtle gotchas exist in UUID.fromString() and UUID.compareTo()?',
            answer: 'Even on JDK 8–25, UUID.fromString("1-2-3-4-5") succeeds by zero-padding short groups — validate exact 36-char format if strictness matters. And UUID.compareTo() compares signed longs (JDK-7025832), differing from SQL/RFC unsigned 128-bit sort order.',
          },
          {
            question: 'What makes Base64.getMimeDecoder() dangerous for strict token validation?',
            answer: 'Per RFC 2045, getMimeDecoder() silently skips ALL characters outside the Base64 alphabet (not just whitespace/newlines), so injected or corrupted garbage is silently ignored instead of throwing IllegalArgumentException.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `Optional` strictly as return types; prefer `orElseGet()` for computed fallbacks, `Objects.requireNonNullElse` for simple defaults, and remember `flatMap` returning `null` throws NPE.',
          'Validate canonical 36-char `UUID` strings manually (`fromString("1-2-3-4-5")` succeeds!), watch signed `compareTo()`, and consider UUIDv7 for DB primary keys.',
          'Match `Base64` encoder/decoder pairs (`Basic`, `Url`, `Mime`), use `.wrap(stream)` for large payloads, and remember Base64 is *encoding* not *encryption*.',
          'Use Java 17+ `HexFormat` (`withDelimiter`, `withPrefix`, `parseHex`) for hex byte formatting.',
        ],
      },
    ],
  },
};
