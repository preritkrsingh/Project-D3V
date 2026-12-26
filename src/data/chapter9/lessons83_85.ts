import type { ChapterLesson } from '../../types/notes';

export const LESSONS_83_85: Record<string, ChapterLesson> = {
  'ch-83-byte-streams': {
    chapterId: 'ch-83-byte-streams',
    summary:
      'InputStream and OutputStream form the foundation of binary I/O in Java — reading and writing raw 8-bit bytes for images, PDFs, sockets, and archives. Master EOF semantics (-1), unsigned byte masking, DataInputStream primitives, and try-with-resources closing.',
    readTime: '12 min read',
    javaVersions: 'Java 1.0–25',
    blocks: [
      { type: 'heading', id: 'input-output-stream', text: 'InputStream & OutputStream fundamentals' },
      {
        type: 'paragraph',
        text: 'Think of **byte streams** (`InputStream` and `OutputStream`) as pipes that move **raw bytes** — perfect for images, PDFs, ZIP files, and network data. Calling `read()` hands you one byte as an `int` from `0` to `255`, or `-1` when there is nothing left to read (End of File). Java returns `int` instead of `byte` because a normal `byte` can hold `-1`, which would look identical to "end of file"! To turn a signed `byte b` into `0..255`, use `b & 0xFF`. When you want to skip an exact number of bytes, call `skipNBytes(long)`; to turn collected bytes into text, call `baos.toString(StandardCharsets.UTF_8)`.',
      },
      { type: 'heading', id: 'file-bytearray-streams', text: 'File & ByteArray streams + transferTo() (Java 9+)' },
      {
        type: 'code',
        title: 'ByteStreamsDemo.java',
        language: 'java',
        code: `import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.IOException;

public class ByteStreamsDemo {
    public static void main(String[] args) throws IOException {
        // 1. Write typed binary primitives in big-endian (network) byte order
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (DataOutputStream out = new DataOutputStream(baos)) {
            out.writeInt(42);
            out.writeDouble(3.14);
            out.writeUTF("java");
        }
        byte[] payload = baos.toByteArray();

        // 2. Read them back in the EXACT same order
        try (DataInputStream in = new DataInputStream(new ByteArrayInputStream(payload))) {
            int n = in.readInt();
            double d = in.readDouble();
            String s = in.readUTF();
            System.out.println(n + " | " + d + " | " + s);
        }

        // 3. Java 9+: transferTo() copies efficiently without manual loop boilerplate
        ByteArrayOutputStream copy = new ByteArrayOutputStream();
        try (var src = new ByteArrayInputStream(payload)) {
            long moved = src.transferTo(copy);
            System.out.println("transferred bytes=" + moved);
        }
    }
}`,
      },
      { type: 'heading', id: 'data-streams', text: 'Common byte stream implementations compared' },
      {
        type: 'table',
        headers: ['Stream pair', 'Purpose', 'Key nuance'],
        rows: [
          ['`FileInputStream` / `FileOutputStream`', 'Read/write raw bytes on disk', 'Unbuffered syscalls per `read()` — wrap in `Buffered*` or pass a `byte[]` buffer!'],
          ['`ByteArrayInputStream` / `ByteArrayOutputStream`', 'In-memory byte array I/O', '`close()` is a no-op; great for unit tests and building payloads'],
          ['`DataInputStream` / `DataOutputStream`', 'Typed primitives (`int`, `double`, modified UTF-8)', 'Always **big-endian**; read order must match write order exactly'],
          ['`PushbackInputStream` / `SequenceInputStream`', 'Peek/unread bytes or concatenate streams', 'Useful in low-level parsers and framing protocols'],
        ],
      },
      { type: 'heading', id: 'eof-closing', text: 'EOF handling, readAllBytes() & closing traps' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never ignore the return value of read(buf) — and watch readAllBytes()!',
        body: '`in.read(buf)` is **NOT guaranteed to fill `buf`** even before EOF (especially on sockets or pipes)! Always track `int bytesRead = in.read(buf)` and write `out.write(buf, 0, bytesRead)`. For exact-length reads, use **`readNBytes(len)`** (Java 11+). Never call `readAllBytes()` (Java 9+) on unbounded or huge streams (risks `OutOfMemoryError`). Always wrap OS streams in `try-with-resources`.',
      },
      {
        type: 'subheading',
        text: 'Most-used `InputStream` & `OutputStream` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend / safety note'],
        rows: [
          ['`read()` / `read(buf[, off, len])`', 'Reads 1 byte (`0..255`) or up to `len` (`-1` EOF)', 'Never assume `buf` is completely filled'],
          ['`readNBytes(n)` (J11+) / `readAllBytes()` (J9+)', 'Reads exact `n` bytes / all remaining', 'Always cap size on untrusted HTTP uploads!'],
          ['`skipNBytes(n)` (J12+) / `transferTo(out)` (J9+)', 'Skips exact bytes / copies to `OutputStream`', 'Clean binary piping without manual loops'],
          ['`write(buf, 0, len)` / `flush()` / `close()`', 'Writes exact count, flushes, closes', 'Use `try-with-resources` always'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: Byte streams',
        items: [
          {
            question: 'Why does InputStream.read() return int instead of byte?',
            answer: 'A signed byte only holds -128..127, so 0xFF would collide with the EOF sentinel -1. Returning int allows 0..255 for all valid unsigned byte values and -1 unambiguously for EOF.',
          },
          {
            question: 'Why is out.write(buf) inside a read loop a classic bug?',
            answer: 'read(buf) may return fewer bytes than buf.length (especially on the final chunk or over a network). Always write out.write(buf, 0, bytesRead).',
          },
          {
            question: 'What byte order does DataOutputStream use?',
            answer: 'Big-endian (network byte order), independent of the host CPU architecture.',
          },
          {
            question: 'When should you prefer InputStream.transferTo(out) (Java 9+)?',
            answer: 'Whenever copying all remaining bytes from one stream to another without inspecting them — it eliminates boilerplate loops and uses an internal buffer.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Byte streams (`InputStream`/`OutputStream`) handle raw binary data; `read()` returns `0..255` or `-1` at EOF.',
          'Always use `out.write(buf, 0, bytesRead)` — never assume `read(buf)` fills the array.',
          'Use `DataInputStream`/`DataOutputStream` for big-endian primitives and `transferTo()` (Java 9+) for stream copying.',
        ],
      },
    ],
  },

  'ch-84-character-streams': {
    chapterId: 'ch-84-character-streams',
    summary:
      'Reader and Writer decode and encode text using explicit Charsets. Understand the Java 18+ UTF-8 default (JEP 400), the InputStreamReader bridge, PrintWriter silent error swallowing, and how to prevent mojibake encoding bugs.',
    readTime: '11 min read',
    javaVersions: 'Java 1.1–25',
    blocks: [
      { type: 'heading', id: 'reader-writer-hierarchy', text: 'Reader & Writer vs InputStream & OutputStream' },
      {
        type: 'paragraph',
        text: 'Never read text one raw byte at a time and cast it to `char` — a single emoji or accented letter like `é` takes 2–4 bytes in UTF-8, so cutting it in half turns it into garbled symbols. Think of a **Charset** (like UTF-8) as a dictionary that turns bytes into readable letters and back. **`Reader`** and **`Writer`** speak in characters instead of raw bytes, and **`InputStreamReader`** / **`OutputStreamWriter`** act as the translator connecting any byte stream to a character stream.',
      },
      {
        type: 'diagram',
        variant: 'io-stream-bridge',
        title: 'Interactive Byte-to-Character Stream Bridge',
        caption: 'Compare proper UTF-8 decoding via InputStreamReader against the classic raw-byte cast mojibake bug.',
      },
      { type: 'heading', id: 'utf8-default', text: 'UTF-8 by default (Java 18, JEP 400) & explicit Charsets' },
      {
        type: 'code',
        title: 'CharsetsBridgeDemo.java',
        language: 'java',
        code: `import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;

public class CharsetsBridgeDemo {
    public static void main(String[] args) throws IOException {
        System.out.println("Default charset: " + Charset.defaultCharset()); // UTF-8 on Java 18+!

        byte[] utf8 = "café 🚀".getBytes(StandardCharsets.UTF_8);

        // Explicit StandardCharsets.UTF_8 works identically on EVERY JDK & OS!
        try (var reader = new BufferedReader(
                new InputStreamReader(new ByteArrayInputStream(utf8), StandardCharsets.UTF_8))) {
            System.out.println("Decoded: " + reader.readLine());
        }

        // PrintWriter: convenient formatting, but NEVER throws IOException — check checkError()!
        StringWriter sw = new StringWriter();
        try (var pw = new PrintWriter(sw)) {
            pw.printf("item=%s count=%d", "java", 25);
            System.out.println("PrintWriter: " + sw + " | error=" + pw.checkError());
        }
    }
}`,
      },
      { type: 'heading', id: 'printwriter-gotchas', text: 'PrintWriter silent errors & legacy FileReader trap' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'PrintWriter swallows IOExceptions — and old FileReader used OS default encoding!',
        body: '`PrintWriter` and `PrintStream` (like `System.out`) quietly hide write errors instead of throwing an exception — call `checkError()` if failures matter! On **Java 17 and earlier**, `new FileReader(file)` used whatever default encoding the OS happened to have (so a file looked right on Linux and broke on Windows). Modern Java (18+) defaults to **UTF-8** everywhere, but still pass `StandardCharsets.UTF_8` explicitly so your code is safe on every machine. Also note: broken bytes are replaced with `\\uFFFD` unless you configure strict checking with a `CharsetDecoder`.',
      },
      { type: 'heading', id: 'encoding-checklist', text: 'Encoding comparison & best practices' },
      {
        type: 'table',
        headers: ['Approach', 'Encoding safety', 'Recommendation'],
        rows: [
          ['`Files.newBufferedReader(path, UTF_8)`', 'Explicit & buffered', '**Preferred** for reading text files'],
          ['`new InputStreamReader(in, StandardCharsets.UTF_8)`', 'Explicit charset', '**Preferred** bridge for sockets/streams'],
          ['`new FileReader(file)` (no charset)', 'Relies on JVM default', 'Safe on Java 18+, risky on older JDKs'],
          ['`(char) inputStream.read()`', 'Broken for non-ASCII', '**Never do this** — causes mojibake'],
        ],
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend usage: text vs binary HTTP payloads',
        body: 'Decode JSON/CSV/webhook bodies with explicit `StandardCharsets.UTF_8` (required when computing HMAC signatures too!). Never pass binary uploads (images, PDFs, ZIPs) through a `Reader`/`String` — invalid UTF-8 byte sequences get silently corrupted into `\\uFFFD`.',
      },
      {
        type: 'qa',
        title: 'Self-check: Character streams & Charsets',
        items: [
          {
            question: 'What changed in Java 18 regarding Charset.defaultCharset()?',
            answer: 'JEP 400 made UTF-8 the default charset for standard Java APIs across all operating systems, removing OS-dependent defaults like windows-1252.',
          },
          {
            question: 'How do you bridge an InputStream (bytes) to a BufferedReader (characters)?',
            answer: 'Wrap it in new InputStreamReader(in, StandardCharsets.UTF_8), then wrap that in new BufferedReader(...).',
          },
          {
            question: 'Why is PrintWriter dangerous for critical file writes?',
            answer: 'PrintWriter silently swallows IOExceptions instead of throwing them. You must explicitly check checkError(), or prefer BufferedWriter/Files.writeString().',
          },
          {
            question: 'Why does casting a single byte from FileInputStream to char corrupt "é" in UTF-8?',
            answer: 'In UTF-8, "é" is encoded as two bytes (0xC3 0xA9). Casting each byte independently to char produces two wrong Latin-1 characters ("Ã©").',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `Reader`/`Writer` for text and `InputStreamReader`/`OutputStreamWriter` to bridge from byte streams.',
          'Java 18 (JEP 400) defaults to UTF-8, but always pass `StandardCharsets.UTF_8` explicitly for portability.',
          '`PrintWriter` swallows `IOException` — call `checkError()` or prefer `BufferedWriter`/`Files.newBufferedWriter()`.',
        ],
      },
    ],
  },

  'ch-85-buffering-io': {
    chapterId: 'ch-85-buffering-io',
    summary:
      'Every unbuffered read()/write() can trigger a costly OS system call. Learn how BufferedInputStream/BufferedReader amortize syscalls, how flush() works, how to stream multi-GB files line-by-line without OOM, and when piped streams fit.',
    readTime: '11 min read',
    javaVersions: 'Java 1.1–25',
    blocks: [
      { type: 'heading', id: 'why-buffering', text: 'Why buffering transforms I/O throughput' },
      {
        type: 'paragraph',
        text: 'Reading a file one byte at a time is like carrying groceries from your car one apple per trip — every call has to ask the operating system for data. **Buffered streams** (`BufferedInputStream`, `BufferedOutputStream`, `BufferedReader`, `BufferedWriter`) grab a whole bag at once into an in-memory **8 KB buffer** and hand it out fast from RAM. Buffering also lets you peek ahead and rewind slightly with `mark()` and `reset()` (check `markSupported()` first).',
      },
      { type: 'heading', id: 'flush-semantics', text: 'Flush semantics & auto-flush behavior' },
      {
        type: 'paragraph',
        text: 'Buffered writers hold data in RAM until (1) the buffer fills up, (2) you explicitly call **`flush()`**, or (3) **`close()`** is called (which flushes automatically). On interactive sockets or logs, forgetting `flush()` leaves the consumer waiting forever! Note: `PrintWriter(out, true)` **auto-flushes** only on `println()`, `printf()`, and `format()` — **not** on `print()` or `write()`.',
      },
      { type: 'heading', id: 'lazy-line-streaming', text: 'Streaming huge files line-by-line without OOM' },
      {
        type: 'code',
        title: 'BufferingStreamingDemo.java',
        language: 'java',
        code: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.StringReader;
import java.io.PipedReader;
import java.io.PipedWriter;

public class BufferingStreamingDemo {
    public static void main(String[] args) throws IOException, InterruptedException {
        String hugeLog = "INFO boot\\nERROR disk full\\nINFO ok\\nERROR timeout";

        // 1. Lazy line-by-line streaming via BufferedReader.lines() -> constant memory!
        try (var br = new BufferedReader(new StringReader(hugeLog))) {
            long errors = br.lines()
                .filter(line -> line.startsWith("ERROR"))
                .count();
            System.out.println("errors=" + errors);
        }

        // 2. Piped streams connect a producer thread directly to a consumer thread
        try (var pw = new PipedWriter(); var pr = new PipedReader(pw)) {
            Thread producer = new Thread(() -> {
                try {
                    pw.write("ping");
                    pw.close(); // signals EOF to reader!
                } catch (IOException ignored) {}
            });
            producer.start();
            try (var reader = new BufferedReader(pr)) {
                System.out.println("piped=" + reader.readLine());
            }
            producer.join();
        }
    }
}`,
      },
      { type: 'heading', id: 'piped-streams', text: 'Piped streams overview & deadlock warning' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Never read and write a PipedStream on the same thread!',
        body: '`PipedInputStream`/`PipedOutputStream` default to a **1024-byte** circular buffer (and `PipedReader`/`PipedWriter` default to **1024 chars**); both accept a custom buffer size via constructor since Java 1.6. Using both ends on a single thread **deadlocks** as soon as the buffer fills. In modern Java, prefer a **`BlockingQueue`** or **`ExecutorService`** for inter-thread messaging unless you specifically need an `InputStream`/`OutputStream` adapter.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Backend usage: stream large exports & uploads',
        body: 'When serving a 500 MB CSV export or ingesting a big upload, stream directly with `BufferedWriter` / `InputStream.transferTo()` / Spring `StreamingResponseBody` so heap usage stays constant (~few KB) instead of allocating a giant `String` or `byte[]` that OOM-kills your container!',
      },
      {
        type: 'qa',
        title: 'Self-check: Buffering & streaming large files',
        items: [
          {
            question: 'What is the default buffer size of BufferedInputStream and BufferedReader in standard OpenJDK?',
            answer: '8,192 bytes (8 KB) for BufferedInputStream/BufferedOutputStream and 8,192 chars for BufferedReader/BufferedWriter.',
          },
          {
            question: 'How do you count matching lines in a 20 GB log file without running out of memory?',
            answer: 'Stream it lazily with try (var lines = Files.lines(path)) or BufferedReader.readLine()/lines(), which holds only one line in memory at a time. Never use Files.readAllLines().',
          },
          {
            question: 'When does BufferedOutputStream write its data to disk?',
            answer: 'When the internal buffer becomes full, when flush() is explicitly called, or when close() is called (which flushes before closing).',
          },
          {
            question: 'Why must a PipedOutputStream and its connected PipedInputStream run on separate threads?',
            answer: 'The pipe uses a small fixed buffer; once full, the writer blocks until a reader drains it — so putting both on one thread causes a permanent deadlock.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Wrap unbuffered streams in `Buffered*` (default 8 KB buffer) to eliminate per-byte OS syscalls.',
          'Call `flush()` on interactive/network writers; `close()` flushes automatically.',
          'Process large files lazily with `Files.lines()` / `BufferedReader.lines()` — never `readAllLines()`.',
          'Avoid single-thread `Piped*` streams (deadlock risk); prefer `BlockingQueue` for producer-consumer threads.',
        ],
      },
    ],
  },
};
