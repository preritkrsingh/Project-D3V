import type { ChapterLesson } from '../../types/notes';

export const LESSONS_42_43: Record<string, ChapterLesson> = {
  'ch-42-datetime-local': {
    chapterId: 'ch-42-datetime-local',
    summary:
      'Introduced in Java 8 (JSR-310), java.time replaces mutable, buggy Date and Calendar with immutable, thread-safe value types. Master LocalDate, LocalTime, LocalDateTime, Instant, Duration vs Period, month-end non-reversibility, JDBC 4.2 interop, TemporalAdjusters, and Year/YearMonth/MonthDay.',
    readTime: '16 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'why-java-time', text: 'Why java.time replaced Date & Calendar' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Always use **`java.time`** (Java 8+) instead of old `Date` and `Calendar`. Every `java.time` value is **immutable and thread-safe**, months start at **`1` = January** (not `0`!), and each type does one clear job (`LocalDate` = date only, `Instant` = UTC timestamp).',
      },
      {
        type: 'diagram',
        variant: 'datetime-types-map',
        title: 'Interactive java.time Type & DST Decision Map',
        caption: 'Select any java.time class to see exactly what fields it stores, whether it is DST-aware, and when to use or avoid it.',
      },
      { type: 'heading', id: 'local-and-instant', text: 'LocalDate, LocalTime, LocalDateTime & Instant' },
      {
        type: 'code',
        title: 'LocalAndInstantBasics.java',
        language: 'java',
        code: `import java.time.*;
import java.time.temporal.ChronoUnit;

public class LocalAndInstantBasics {
    public static void main(String[] args) {
        // 1. Human calendar date (NO time, NO timezone)
        LocalDate birthday = LocalDate.of(1998, Month.APRIL, 14);
        LocalDate nextYear = birthday.plusYears(1);

        // 2. Wall-clock time only (NO date, NO timezone)
        LocalTime openTime = LocalTime.of(9, 30);

        // 3. Date + Time (NO offset, NO timezone -> NOT an exact global moment!)
        LocalDateTime localMeeting = LocalDateTime.of(2026, 6, 15, 14, 0);

        // 4. Machine timeline timestamp (UTC epoch seconds + nanos)
        //    Note: ms resolution on Java 8; higher OS clock resolution (us/ns) on Java 9+!
        Instant now = Instant.now();
        Instant fromEpoch = Instant.ofEpochSecond(1_700_000_000L, 500_000L);
        long sec = fromEpoch.getEpochSecond();
        int nano = fromEpoch.getNano();
        long millis = now.toEpochMilli(); // throws ArithmeticException on Instant.MAX / MIN!

        // Truncate sub-second noise (great for DB/equality; throws for units > DAYS or WEEKS!)
        Instant secPrecision = now.truncatedTo(ChronoUnit.SECONDS);

        // Common epoch conversions:
        Instant fromMillis = Instant.ofEpochMilli(1_700_000_000_000L);
        long epochDay = birthday.toEpochDay();
        Instant fixedUtc = localMeeting.toInstant(ZoneOffset.UTC);

        // Strict validation (unlike Calendar silently rolling Feb 29, 2026 -> Mar 1!)
        // LocalDate.of(2026, 2, 29); // throws DateTimeException!

        // Convert Instant -> LocalDate/LocalTime in a ZoneId (Java 9+)
        LocalDate todayUtc = LocalDate.ofInstant(now, ZoneOffset.UTC);
        // DST-safe start of day (never assume LocalTime.MIDNIGHT exists — e.g. historically in
        // Brazil / currently America/Havana spring-forward skips 00:00 -> 01:00!)
        ZonedDateTime startOfDay = todayUtc.atStartOfDay(ZoneId.of("America/Havana"));

        // Interop with legacy java.util.Date (JDBC 4.2+: pass java.time directly to setObject/getObject!)
        java.util.Date legacy = java.util.Date.from(now);
        Instant backToModern = legacy.toInstant();

        // Month-end clamping is NOT reversible! (classic subscription billing bug!)
        LocalDate jan31 = LocalDate.of(2026, 1, 31);
        System.out.println(jan31.plusMonths(1));                // 2026-02-28 (clamped)
        System.out.println(jan31.plusMonths(1).minusMonths(1)); // 2026-01-28 (LOST 3 days!)

        System.out.println(nextYear + " " + openTime + " " + localMeeting
            + " " + sec + "." + nano + " " + millis + " " + secPrecision
            + " " + fromMillis + " " + epochDay + " " + fixedUtc
            + " " + startOfDay + " " + backToModern);
    }
}`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Do NOT use Instant.now() for latency benchmarking!',
        body: '`Instant.now()` reads the OS **wall clock** (`CLOCK_REALTIME`), which can jump backward or forward during NTP adjustments or leap-second smearing. Always measure elapsed latency with **`System.nanoTime()`** (monotonic clock)! Also note **JDBC 4.2+**: pass `LocalDate`, `LocalTime`, and `OffsetDateTime` straight to `PreparedStatement.setObject(i, val)` / `rs.getObject(col, OffsetDateTime.class)` instead of converting through legacy `java.sql.Date` or `Timestamp`.',
      },
      { type: 'heading', id: 'duration-vs-period', text: 'Duration vs Period & ChronoUnit.between' },
      {
        type: 'paragraph',
        text: '`java.time` separates *machine amounts* (**`Duration`**: seconds & nanoseconds) from *calendar amounts* (**`Period`**: years, months & days). Mixing them causes `UnsupportedTemporalTypeException` at runtime — e.g., adding a `Duration` of hours to a `LocalDate`, or calling `Instant.plus(1, ChronoUnit.MONTHS)`. Note `Instant.plus(1, ChronoUnit.DAYS)` *does* work because `Instant` treats 1 day as an exact 86,400 seconds!',
      },
      {
        type: 'table',
        headers: ['Type / Helper', 'Unit model', 'Valid with', 'DST trap / nuance'],
        rows: [
          ['`Duration`', 'Exact seconds + nanos (`PT2H30M`, `Duration.parse(...)`)', '`Instant`, `LocalTime`, `LocalDateTime`, `OffsetDateTime`, `ZonedDateTime`', '`Duration.ofDays(1)` is **always 86,400 s** — shifts wall clock by +1h on a 23h DST spring-forward day! `between(a, b)` is negative if `a > b`.'],
          ['`Period`', 'Calendar years + months + days (`P1Y2M3D`, `Period.parse(...)`)', '`LocalDate`, `LocalDateTime`, `ZonedDateTime`, `OffsetDateTime`', '`Period.between(a, b).getDays()` returns only the *remaining* days (`-30..30`; `0..30` when `a <= b`). `Period.ofDays(40)` stays `40` (unnormalized); `normalized()` folds months >= 12 into years but never days into months!'],
          ['`ChronoUnit.DAYS.between(a, b)`', 'Exact single-unit count', 'Any compatible `Temporal` pair', 'Returns total days across months/years (e.g., `438`), unlike `Period.getDays()`.'],
        ],
      },
      {
        type: 'code',
        title: 'DurationAndPeriod.java',
        language: 'java',
        code: `import java.time.*;
import java.time.temporal.ChronoUnit;

public class DurationAndPeriod {
    public static void main(String[] args) {
        LocalDate start = LocalDate.of(2025, 1, 1);
        LocalDate end   = LocalDate.of(2026, 3, 15);

        Period p = Period.between(start, end);
        System.out.println(p);                      // P1Y2M14D
        System.out.println(p.getDays());            // 14 (NOT 438!)
        System.out.println(ChronoUnit.DAYS.between(start, end)); // 438 (total days!)
        System.out.println(Period.ofMonths(14).normalized());    // P1Y2M (days stay untouched!)

        // Machine timeouts & spans (parse ISO-8601 strings cleanly!)
        Duration timeout = Duration.parse("PT30S");
        // Java 9+: toSeconds(), toDaysPart(), toHoursPart(), toMinutesPart(),
        //          toSecondsPart(), toMillisPart(), toNanosPart(), truncatedTo(), dividedBy(Duration)
        Duration elapsed = Duration.ofSeconds(135);
        System.out.println(elapsed.toMinutesPart() + "m " + elapsed.toSecondsPart() + "s"); // 2m 15s
        System.out.println(timeout.isPositive() + " | " + elapsed.negated().abs());         // isPositive(): Java 18+ (abs(): Java 8+)
        System.out.println(Duration.ZERO.isZero() + " | " + Duration.ofSeconds(-1).isNegative());

        // Instant supports nanos..DAYS (exact 86,400s), NOT WEEKS/MONTHS/YEARS!
        Instant later = Instant.EPOCH.plus(Duration.ofHours(2));
        Instant nextDay = Instant.EPOCH.plus(1, ChronoUnit.DAYS);
        // Instant.EPOCH.plus(1, ChronoUnit.MONTHS); // throws UnsupportedTemporalTypeException!
        System.out.println(later + " | " + nextDay);
    }
}`,
      },
      { type: 'heading', id: 'fluent-immutability', text: 'Immutable arithmetic, TemporalAdjusters & partial types' },
      {
        type: 'paragraph',
        text: 'Because every `java.time` value object is immutable, calling `date.plusDays(1);` without assigning the return value silently **does nothing**! Always capture the returned instance. Use **`TemporalAdjusters`** for recurring calendar rules (last day of month, next Friday) and partial types **`Year`**, **`YearMonth`**, and **`MonthDay`** so you never invent bogus dummy days or years.',
      },
      {
        type: 'code',
        title: 'AdjustersAndSpecialized.java',
        language: 'java',
        code: `import java.time.*;
import java.time.temporal.TemporalAdjusters;

public class AdjustersAndSpecialized {
    public static void main(String[] args) {
        LocalDate d = LocalDate.of(2026, 2, 10); // Tuesday

        // BUG: return value ignored!
        d.plusDays(5); // d is STILL 2026-02-10!

        // Fluent chaining with TemporalAdjusters
        LocalDate lastDay = d.with(TemporalAdjusters.lastDayOfMonth());             // 2026-02-28
        LocalDate nextFri = d.with(TemporalAdjusters.nextOrSame(DayOfWeek.FRIDAY)); // 2026-02-13

        // Specialized partial types prevent bogus dummy fields!
        boolean leap  = Year.isLeap(2024);                                          // true
        YearMonth cardExpiry = YearMonth.of(2028, 11);                              // 2028-11-30
        MonthDay leapBday    = MonthDay.of(2, 29);                                  // 2026-02-28 (clamped!)
        System.out.println(leap + " | " + cardExpiry.atEndOfMonth() + " | " + leapBday.atYear(2026));
        System.out.println(lastDay + " | " + nextFri);

        // Java 9+: datesUntil(endExclusive) and datesUntil(endExclusive, Period step)
        long weeklyCount = d.datesUntil(d.plusMonths(1), Period.ofWeeks(1)).count();
        System.out.println("weekly ticks: " + weeklyCount); // 4 (endExclusive!)
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Inclusive range checks with isBefore / isAfter',
        body: 'In `java.time`, `isBefore()` and `isAfter()` are strict (`<` and `>`). For inclusive range checks, write `!date.isBefore(start) && !date.isAfter(end)`. Also note `MonthDay.of(2, 29).atYear(2026)` clamps to `2026-02-28` instead of throwing.',
      },
      {
        type: 'subheading',
        text: 'Most-used `java.time` methods cheat sheet (local & `Instant`)',
      },
      {
        type: 'table',
        headers: ['Type', 'Most-used methods', 'Backend usage'],
        rows: [
          ['`Instant`', '`now()`, `ofEpochMilli`, `toEpochMilli`, `getEpochSecond`, `truncatedTo`, `plus`/`minus`, `isBefore`/`isAfter`', 'DB `TIMESTAMPTZ` audit columns (`created_at`, `expires_at`)'],
          ['`LocalDate`', '`now()`, `of`, `parse`, `plusDays`/`Months`/`Years`, `with`, `getDayOfWeek`, `isLeapYear`, `datesUntil` (J9+)', 'Birthdays, invoices, billing cycles, holidays'],
          ['`Duration`', '`ofSeconds`/`Millis`/`Minutes`, `parse`, `between`, `toMillis`, `toSeconds` (J9+), `isNegative`/`isZero`, `abs`', 'HTTP timeouts, TTLs, token lifetimes, retry delays'],
          ['`Period`', '`ofDays`/`Months`/`Years`, `between`, `parse`, `normalized`, `plus`/`minus`', 'Subscription intervals & calendar renewals'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: java.time local & Instant types',
        items: [
          {
            question: 'What is the difference between Duration and Period?',
            answer: 'Duration represents an exact machine-time amount in seconds and nanoseconds (timeouts, elapsed latency). Period represents a human calendar amount in years, months, and days (respecting leap years and DST wall-clock hours).',
          },
          {
            question: 'Why does LocalDate.of(2026, 1, 31).plusMonths(1).minusMonths(1) return 2026-01-28?',
            answer: 'java.time clamps invalid day-of-month results to the last valid day of the month (2026-02-28), so the original day 31 is lost and cannot be recovered by subtracting a month. Always anchor recurring billing dates to the original signup day.',
          },
          {
            question: 'Why does Period.between(2025-01-01, 2026-03-15).getDays() return 14 (and when can it be negative)?',
            answer: 'Period splits the span into separate years (1), months (2), and remaining days (14). If the first date is after the second, components are negative (-30..0). Use ChronoUnit.DAYS.between(start, end) for total days.',
          },
          {
            question: 'Why should you measure HTTP request duration with System.nanoTime() instead of Instant.now()?',
            answer: 'Instant.now() uses the OS wall clock, which can jump forward or backward during NTP synchronization. System.nanoTime() is monotonic and designed strictly for measuring elapsed intervals.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always assign return values of `plus*`, `minus*`, and `with*` — every core `java.time` value class is immutable and `final`.',
          'Use `Instant` for UTC timestamps (higher than ms precision on Java 9+), `atStartOfDay(zone)` for DST-safe day starts, `Year`/`YearMonth`/`MonthDay` for partial dates, and `System.nanoTime()` for latency.',
          'Use `Duration` for exact seconds/nanos and `Period` for calendar dates (`ChronoUnit.DAYS.between` for total days); watch month-end non-reversibility.',
          'Pass `java.time` types directly via JDBC 4.2 `setObject`/`getObject`, and use `LocalDate.datesUntil(endExclusive, step)` (Java 9+) for date streams.',
        ],
      },
    ],
  },

  'ch-43-datetime-zones': {
    chapterId: 'ch-43-datetime-zones',
    summary:
      'Time zones, Daylight Saving Time (DST) gaps and overlaps, thread-safe DateTimeFormatter patterns (avoiding YYYY, DD, Instant-without-zone, and Locale.UK traps!), and injectable java.time.Clock turn flaky global date bugs into rock-solid deterministic code.',
    readTime: '17 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'zoned-vs-offset', text: 'ZonedDateTime vs OffsetDateTime vs Instant' },
      {
        type: 'paragraph',
        text: '**Easy way to remember the 3 time types:** **`Instant`** = exact global timestamp in UTC (great for databases). **`OffsetDateTime`** = date + fixed offset like `+05:30`. **`ZonedDateTime`** = date + city time zone like `Asia/Kolkata` (handles Daylight Saving Time automatically!).',
      },
      {
        type: 'table',
        headers: ['Layer / Scenario', 'Recommended type', 'Why'],
        rows: [
          ['Database storage / audit logs', '`Instant` (or `OffsetDateTime` at UTC)', 'Unambiguous global timeline ordering; zero DST surprises.'],
          ['JSON / REST / OpenAPI payloads', 'Format with `ISO_OFFSET_DATE_TIME` / `ISO_INSTANT`', '**Trap:** `OffsetDateTime.toString()` omits `:00` seconds (`10:15+05:30`), violating strict RFC 3339! Always format explicitly.'],
          ['Future human meeting / cron job', '`ZonedDateTime` (or `LocalDateTime` + `ZoneId`)', 'Survives DST changes AND government timezone law updates!'],
          ['`withZoneSameInstant` vs `withZoneSameLocal`', 'Instant conversion vs wall-clock move', '`withZoneSameInstant` preserves the exact moment (adjusts clock hour); `withZoneSameLocal` keeps `14:00` and shifts the underlying `Instant`!'],
          ['`equals()` / `compareTo()` vs `isEqual()`', 'Use `isEqual()` for timeline equality!', '`ZonedDateTime.equals()` (and consistent `compareTo()`) includes `ZoneId` (`equals() == false`, `isEqual() == true` across zones). **Gotcha:** `OffsetDateTime.compareTo()` is **inconsistent with `equals()`** — same `Instant` with different offsets yields `compareTo() == 0` but `equals() == false`!'],
          ['Jackson `ZonedDateTime` serialization', 'Configure `WRITE_DATES_WITH_ZONE_ID`', 'Default Jackson drops `[Europe/Berlin]` when serializing `ZonedDateTime`, keeping only the offset!'],
        ],
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never use 3-letter zone abbreviations like "IST", "CST", or "EST"!',
        body: '3-letter codes are **ambiguous**: `"IST"` means India (`+05:30`), Israel (`+02:00`), or Ireland (`+01:00`). Calling `ZoneId.of("IST")` throws `ZoneRulesException` unless passed `ZoneId.SHORT_IDS` — and `"EST"`/`"MST"`/`"HST"` inside `SHORT_IDS` are **fixed-offset** (no DST!). Always use full IANA **Area/Location** names (`"Asia/Kolkata"`, `"America/Chicago"`, `"Europe/London"`), and never rely on `ZoneId.systemDefault()` for business logic.',
      },
      { type: 'heading', id: 'dst-transitions', text: 'DST gaps (spring forward), overlaps (fall back) & strict checks' },
      {
        type: 'paragraph',
        text: 'Twice a year in DST regions, local wall-clock time breaks its bijection with real time. In **spring forward**, a clock hour *does not exist* (a **gap**: 02:00 jumps straight to 03:00 — `java.time` pushes `02:30` forward to `03:30`). In **fall back**, a clock hour *occurs twice* (an **overlap**: 01:30 happens in EDT `-04:00` AND EST `-05:00` — `java.time` picks the earlier offset unless you call `withLaterOffsetAtOverlap()`). To detect or reject ambiguous times explicitly, inspect **`ZoneRules.getValidOffsets(localDateTime)`** (size `0` = gap, `1` = normal, `2` = overlap) or call **`ZonedDateTime.ofStrict(...)`**!',
      },
      {
        type: 'code',
        title: 'DstGapAndOverlap.java',
        language: 'java',
        code: `import java.time.*;
import java.time.zone.ZoneRules;

public class DstGapAndOverlap {
    public static void main(String[] args) {
        ZoneId ny = ZoneId.of("America/New_York");
        ZoneRules rules = ny.getRules();

        // 1. SPRING FORWARD GAP (2026-03-08 02:00 jumps to 03:00!)
        LocalDateTime gapTime = LocalDateTime.of(2026, 3, 8, 2, 30);
        System.out.println("Gap valid offsets: " + rules.getValidOffsets(gapTime).size()); // 0
        ZonedDateTime resolvedGap = gapTime.atZone(ny);
        System.out.println("Gap resolved -> " + resolvedGap);
        // 2026-03-08T03:30-04:00[America/New_York] (automatically pushed forward 1h!)

        // 2. FALL BACK OVERLAP (2026-11-01 01:30 happens TWICE!)
        LocalDateTime overlap = LocalDateTime.of(2026, 11, 1, 1, 30);
        System.out.println("Overlap valid offsets: " + rules.getValidOffsets(overlap).size()); // 2
        ZonedDateTime first  = overlap.atZone(ny); // -04:00 (EDT, earlier offset)
        ZonedDateTime second = first.withLaterOffsetAtOverlap(); // -05:00 (EST, later!)
        System.out.println("First : " + first + " | isDST=" + rules.isDaylightSavings(first.toInstant()));
        System.out.println("Second: " + second + " | isDST=" + rules.isDaylightSavings(second.toInstant()));
        // ZonedDateTime.ofStrict(gapTime, ZoneOffset.ofHours(-5), ny); // throws DateTimeException!

        // 3. Period.ofDays(1) vs Duration.ofDays(1) across spring forward:
        ZonedDateTime before = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, ny);
        System.out.println("Period  +1d -> " + before.plus(Period.ofDays(1)));   // 12:00 EDT (23h elapsed)
        System.out.println("Duration+1d -> " + before.plus(Duration.ofDays(1))); // 13:00 EDT (24h elapsed!)

        // 4. Same Instant in two zones: isEqual() vs equals()!
        ZonedDateTime tokyo = first.withZoneSameInstant(ZoneId.of("Asia/Tokyo"));
        System.out.println("equals : " + first.equals(tokyo));   // false!
        System.out.println("isEqual: " + first.isEqual(tokyo));  // true!
    }
}`,
      },
      { type: 'heading', id: 'datetime-formatter', text: 'DateTimeFormatter thread safety & pattern pitfalls' },
      {
        type: 'paragraph',
        text: 'Unlike old `SimpleDateFormat` (which broke when shared across threads), **`DateTimeFormatter` is thread-safe** — create it once as `static final` and reuse it everywhere!',
      },
      {
        type: 'table',
        headers: ['Trap letter / option', 'Actual meaning', 'Correct pattern', 'What breaks in prod'],
        rows: [
          ['`YYYY` (uppercase)', '**Localized** week-based year (`WeekFields.of(locale)`)', '`yyyy` / `uuuu` (or `IsoFields.WEEK_BASED_YEAR`)', 'On Dec 29–31, `"2025-12-30"` prints **`"2026-12-30"`** — classic New Year outage!'],
          ['`DD` (uppercase)', 'Day of year (**2-digit max width `01..99`**!)', '`dd` (day of month), `D` (`1..366`), or `DDD` (`001..366`)', 'Feb 1 prints `"32"`, and **days 100–366 throw `DateTimeException`**!'],
          ['`mm` / `hh`', 'Minutes (`00..59`) / 12-hour clock (`01..12`)', '`MM` (month `01..12`) / `HH` (24-hour `00..23`)', 'Month prints minutes, or 14:00 prints `02:00`!'],
          ['`X` / `Z` / `z` / `VV` / `SSS`', 'Offset (`X`/`XX`/`XXX` outputs `Z` for UTC; `Z` outputs `+0000`), zone name (`z`), IANA ID (`VV`), fractional ms (`SSS` vs `n` nanos / `S`)', 'Match exact spec (e.g., `XXX` for `+05:30` or `Z`)', 'Wrong offset format fails strict ISO/RFC parsers!'],
          ['`ResolverStyle.LENIENT` / `SMART`', '`LENIENT` rolls `Feb 31` → `Mar 3`; `SMART` (default) clamps → `Feb 28`!', '`ResolverStyle.STRICT` + **`uuuu`** (NOT `yyyy`!)', 'Invalid user dates accepted silently!'],
        ],
      },
      {
        type: 'code',
        title: 'StrictFormatterDemo.java',
        language: 'java',
        code: `import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.ResolverStyle;
import java.util.Locale;

public class StrictFormatterDemo {
    // STRICT mode requires 'uuuu' (proleptic year), NOT 'yyyy' (year-of-era without G)!
    private static final DateTimeFormatter STRICT_ISO_DATE = DateTimeFormatter
        .ofPattern("uuuu-MM-dd", Locale.ROOT)
        .withResolverStyle(ResolverStyle.STRICT);

    // Formatting an Instant with a custom pattern THROWS UnsupportedTemporalTypeException
    // unless .withZone(...) is attached!
    private static final DateTimeFormatter INSTANT_FMT = DateTimeFormatter
        .ofPattern("uuuu-MM-dd HH:mm:ss 'UTC'", Locale.ROOT)
        .withZone(ZoneOffset.UTC);

    public static void main(String[] args) {
        System.out.println(LocalDate.parse("2026-02-28", STRICT_ISO_DATE)); // OK
        // LocalDate.parse("2026-02-30", STRICT_ISO_DATE); // throws DateTimeParseException!

        System.out.println(INSTANT_FMT.format(Instant.parse("2026-06-15T10:15:00Z")));

        // For explicit English month names, use Locale.US or Locale.ENGLISH!
        // (Gotcha: Java 17+ CLDR changed Locale.UK "Sep" -> "Sept", breaking rigid "MMM" parsers!)
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd-MMM-uuuu", Locale.US);
        System.out.println(LocalDate.of(2026, 9, 1).format(fmt)); // "01-Sep-2026"
    }
}`,
      },
      { type: 'heading', id: 'clock-testability', text: 'Injectable Clock for deterministic unit tests' },
      {
        type: 'paragraph',
        text: 'Calling `LocalDate.now()` or `Instant.now()` directly inside business services makes tests flaky around midnight, month ends, leap days, and expiry windows. Inject **`java.time.Clock`** via constructor, bind `Clock.systemUTC()` (or `Clock.system(zone)` / `tickSeconds(zone)` / `tickMinutes(zone)`) in production, and pass **`Clock.fixed(...)`** or `Clock.offset(...)` in tests!',
      },
      {
        type: 'code',
        title: 'TestableClockService.java',
        language: 'java',
        code: `import java.time.*;

public class TestableClockService {
    private final Clock clock; // inject Clock.systemUTC() in prod!

    public TestableClockService(Clock clock) {
        this.clock = clock;
    }

    public boolean isExpired(Instant expiresAt) {
        // Reads time ONLY through the injected Clock
        return Instant.now(clock).isAfter(expiresAt);
    }

    public static void main(String[] args) {
        Instant frozen = Instant.parse("2026-06-15T12:00:00Z");
        Clock fixedClock = Clock.fixed(frozen, ZoneOffset.UTC);

        TestableClockService svc = new TestableClockService(fixedClock);
        System.out.println(svc.isExpired(Instant.parse("2026-06-15T11:59:59Z"))); // true
        System.out.println(svc.isExpired(Instant.parse("2026-06-15T12:00:01Z"))); // false

        // Advance time instantaneously with Clock.offset — zero Thread.sleep() in tests!
        Clock oneHourLater = Clock.offset(fixedClock, Duration.ofHours(1));
        System.out.println(Instant.now(oneHourLater)); // 2026-06-15T13:00:00Z
    }
}`,
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'UTC vs GMT & keeping tzdb up to date',
        body: '**UTC** is the modern atomic time standard (zero offset, no DST); **GMT** is a historical astronomical time zone that shares `+00:00` in winter but has no sub-second atomic definition (prefer `ZoneOffset.UTC` / `ZoneId.of("UTC")` in code — note `Europe/London` switches to `BST +01:00` in summer!). Because countries periodically change DST laws with little notice, keep your JDK updated (or run **tzupdater**) and inspect installed rules via `ZoneRulesProvider.getVersions("America/New_York")`.',
      },
      {
        type: 'subheading',
        text: 'Most-used timezone & formatter methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend rule'],
        rows: [
          ['`instant.atZone(zone)` / `atOffset(offset)`', 'Attaches `ZoneId` or fixed `ZoneOffset`', 'Convert UTC DB timestamps to user’s TZ only at API/UI edge'],
          ['`zdt.withZoneSameInstant(z)` / `toInstant()`', 'Same moment in another zone / back to UTC', 'Cross-region calendar displays & DB persistence'],
          ['`zdt.isEqual(other)`', 'Compares underlying instant (ignores zone)', 'Preferred over `equals()` when checking same moment'],
          ['`DateTimeFormatter.ofPattern(p, locale)`', 'Builds thread-safe formatter (`static final`!)', 'Always chain `.withZone(...)` for `Instant` & `Locale.ROOT` for wire formats'],
          ['`fmt.format(t)` / `LocalDate.parse(s, fmt)`', 'Formats/parses ISO or custom date strings', 'Use `ISO_INSTANT` / `ISO_OFFSET_DATE_TIME` in REST JSON'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Time zones & formatting',
        items: [
          {
            question: 'Why does formatting an Instant with DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm") throw UnsupportedTemporalTypeException?',
            answer: 'An Instant represents only UTC epoch seconds/nanos and has no calendar fields or zone attached. Chain .withZone(ZoneOffset.UTC) (or another ZoneId) onto the formatter first.',
          },
          {
            question: 'Why does "DD" crash starting on April 10 of a non-leap year?',
            answer: 'Uppercase D is day-of-year (1..366), and DD requests a fixed print width of 2 digits. Once the value hits 100, DateTimeFormatter throws DateTimeException. Use dd for day-of-month, or D / DDD for day-of-year.',
          },
          {
            question: 'Why did Locale.UK break "dd-MMM-yyyy" parsing for "Sep" starting in Java 17?',
            answer: 'Java 17 updated CLDR locale data so Locale.UK abbreviates September as "Sept" (4 letters) rather than "Sep". Use Locale.US / Locale.ENGLISH for English 3-letter month names, or explicit case-insensitive / localized formats.',
          },
          {
            question: 'How do you reject ambiguous DST overlaps or non-existent DST gaps instead of shifting silently?',
            answer: 'Check zoneId.getRules().getValidOffsets(localDateTime).size() (0 = gap, 2 = overlap), or construct via ZonedDateTime.ofStrict(...) which throws DateTimeException on invalid gap/offset combinations.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Store `Instant` / UTC `OffsetDateTime` in DBs and APIs (format explicitly with `ISO_OFFSET_DATE_TIME` — `toString()` drops `:00` seconds!); use `ZonedDateTime` with IANA `Area/Location` for future scheduling.',
          'Add `Period.ofDays(1)` across DST; inspect gaps/overlaps with `ZoneRules.getValidOffsets()` and know `withZoneSameInstant` vs `withZoneSameLocal`.',
          'Reuse `static final DateTimeFormatter` instances and attach `.withZone(...)` when formatting `Instant`.',
          'Avoid `YYYY` (localized week-year), `DD` (crashes at day 100), and `yyyy` with `ResolverStyle.STRICT` (use `uuuu`).',
          'Inject `java.time.Clock` into services and use `Clock.fixed()` / `Clock.offset()` in tests.',
        ],
      },
    ],
  },
};
