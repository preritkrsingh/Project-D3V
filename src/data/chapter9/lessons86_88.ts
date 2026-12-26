import type { ChapterLesson } from '../../types/notes';

export const LESSONS_86_88: Record<string, ChapterLesson> = {
  'ch-86-nio2-paths-files': {
    chapterId: 'ch-86-nio2-paths-files',
    summary:
      'NIO.2 (java.nio.file) replaced legacy java.io.File with immutable Path objects and rich Files utilities. Master resolve/normalize/relativize, readString/writeString (Java 11+), atomic moves, and safe temp file cleanup.',
    readTime: '12 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'path-operations', text: 'Path resolution, normalization & relativize' },
      {
        type: 'paragraph',
        text: '**Definition:** **`Path`** (`Path.of("dir", "file.txt")`) represents a file or folder location cleanly across Windows, Mac, and Linux. Use `Files.*` methods to read, write, copy, move, and delete — way better than old `java.io.File`!',
      },
      { type: 'heading', id: 'files-basics-demo', text: 'readString(), writeString(), atomic move & temp files' },
      {
        type: 'code',
        title: 'Nio2FilesDemo.java',
        language: 'java',
        code: `import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

public class Nio2FilesDemo {
    public static void main(String[] args) throws IOException {
        Path p = Path.of("dir", "sub", "..", "notes.txt").normalize();
        System.out.println("normalized=" + p); // dir/notes.txt

        // Create temp directory + files safely, clean up in finally
        Path dir = Files.createTempDirectory("folio-nio-");
        try {
            Path tmp = dir.resolve("draft.tmp");
            Path target = dir.resolve("config.txt");

            // Java 11+: readString / writeString default to UTF-8
            Files.writeString(tmp, "theme=aurora", StandardCharsets.UTF_8);

            // Safe write pattern: write temp file, then atomically rename into place!
            try {
                Files.move(tmp, target,
                    StandardCopyOption.REPLACE_EXISTING,
                    StandardCopyOption.ATOMIC_MOVE);
            } catch (AtomicMoveNotSupportedException ex) {
                Files.move(tmp, target, StandardCopyOption.REPLACE_EXISTING);
            }

            System.out.println("content=" + Files.readString(target, StandardCharsets.UTF_8));
        } finally {
            Files.deleteIfExists(dir.resolve("config.txt"));
            Files.deleteIfExists(dir.resolve("draft.tmp"));
            Files.deleteIfExists(dir);
        }
    }
}`,
      },
      { type: 'heading', id: 'copy-move-options', text: 'Path vs legacy File & CopyOption flags' },
      {
        type: 'table',
        headers: ['Operation / Option', 'Behavior', 'Gotcha'],
        rows: [
          ['`Path.of("a", "b")` vs `new File(...)`', 'Throws rich `IOException` subclasses on failure', '`File.delete()` / `renameTo()` only return `boolean` (no reason!)'],
          ['`REPLACE_EXISTING`', 'Overwrites destination file if it exists', 'Without it, `copy`/`move` throws `FileAlreadyExistsException`'],
          ['`ATOMIC_MOVE`', 'All-or-nothing filesystem rename', 'Throws `AtomicMoveNotSupportedException` across mount points'],
          ['`COPY_ATTRIBUTES`', 'Preserves timestamps/permissions on `copy()`', 'Some attributes may be ignored on unsupported filesystems'],
          ['`LinkOption.NOFOLLOW_LINKS`', 'Copies/moves/reads the symlink itself instead of its target', 'Prevents accidental traversal outside the target directory'],
        ],
      },
      { type: 'heading', id: 'temp-security', text: 'Safe temp files & path traversal defense' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Guard user-supplied filenames against Zip Slip / path traversal!',
        body: 'Always defend against inputs like `../../etc/passwd`: compute `Path base = baseDir.toAbsolutePath().normalize(); Path resolved = base.resolve(userInput).normalize();` and verify **`if (!resolved.startsWith(base)) throw new SecurityException(...)`** before reading or writing! For existing files where symlinks could escape `base`, also check **`resolved.toRealPath().startsWith(base.toRealPath())`**. Avoid `deleteOnExit()` on long-running servers — it leaks file paths in memory until JVM shutdown.',
      },
      {
        type: 'subheading',
        text: 'Most-used `java.nio.file.Files` methods cheat sheet',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Note / Since'],
        rows: [
          ['`readString(p)` / `writeString(p, s)`', 'Reads/writes entire UTF-8 small file', 'Java 11+ (avoid on multi-GB files!)'],
          ['`readAllBytes(p)` / `write(p, bytes)`', 'Reads/writes binary small file', 'Use streams for large uploads'],
          ['`lines(p)` / `newBufferedReader(p)` / `Writer(p)`', 'Lazy UTF-8 streaming I/O', 'Close in `try-with-resources`!'],
          ['`copy(src, dst, opts...)` / `move(src, dst, opts...)`', 'Copies/renames (supports `ATOMIC_MOVE`)', 'Safe temp-file-then-move writes'],
          ['`createDirectories(p)` / `createTempFile(...)`', 'Creates dirs idempotently / temp file', 'Clean temp files in `finally`'],
          ['`exists` / `notExists` / `isRegularFile` / `isDirectory` / `size`', 'Metadata & presence checks', 'Note TOCTOU: handle `IOException` on open anyway'],
          ['`deleteIfExists(p)` / `mismatch(p1, p2)`', 'Safe delete / first differing byte (`-1L` same)', '`mismatch` Java 12+'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: NIO.2 Path & Files basics',
        items: [
          {
            question: 'What does Path.of("/a/b").resolve("/c") return?',
            answer: '/c — because when the argument to resolve() is an absolute path, it ignores the base path and returns the argument directly.',
          },
          {
            question: 'Why is writing to a temp file and using Files.move(..., ATOMIC_MOVE) preferred for config updates?',
            answer: 'Readers never see a half-written or truncated file; they see either the complete old file or the complete new file.',
          },
          {
            question: 'How do you prevent path traversal (../) when accepting user filenames?',
            answer: 'Normalize baseDir.resolve(userInput).normalize() and assert resolved.startsWith(baseDir.normalize()).',
          },
          {
            question: 'Why should you prefer Path + Files over legacy java.io.File?',
            answer: 'Files methods throw descriptive IOException subclasses (e.g., NoSuchFileException, AccessDeniedException) instead of silently returning false, and support symlinks, atomic moves, and attributes.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Use `Path.of()` (Java 11+) and `Files.*` utilities instead of legacy `java.io.File`.',
          'Use `Files.writeString()` / `readString()` (Java 11+) for small UTF-8 files.',
          'Always verify `resolved.startsWith(baseDir)` against path traversal, and delete temp files in `finally` (not `deleteOnExit()`).',
        ],
      },
    ],
  },

  'ch-87-nio2-traverse-watch': {
    chapterId: 'ch-87-nio2-traverse-watch',
    summary:
      'Traverse directory trees lazily with Files.list/walk/find (always closing them in try-with-resources!), control recursion and symlinks with FileVisitor, read POSIX permissions, and monitor directories with WatchService.',
    readTime: '12 min read',
    javaVersions: 'Java 7–25',
    blocks: [
      { type: 'heading', id: 'list-walk-find', text: 'Files.list(), Files.walk() & Files.find()' },
      {
        type: 'paragraph',
        text: '`Files.list(dir)` streams **direct children** only (depth 1). **`Files.walk(dir, maxDepth)`** traverses recursively (depth-first) and yields every `Path`. **`Files.find(dir, maxDepth, BiPredicate<Path, BasicFileAttributes>)`** avoids extra `stat()` syscalls by passing file attributes directly to your matcher! **Critical rule:** all three hold open OS directory handles — **always wrap in `try-with-resources`**!',
      },
      { type: 'heading', id: 'walk-demo', text: 'Recursive traversal & POSIX attributes demo' },
      {
        type: 'code',
        title: 'Nio2TraverseDemo.java',
        language: 'java',
        code: `import java.io.IOException;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

public class Nio2TraverseDemo {
    public static void main(String[] args) throws IOException {
        Path root = Files.createTempDirectory("folio-walk-");
        Path sub = Files.createDirectory(root.resolve("sub"));
        Files.writeString(sub.resolve("a.java"), "class A {}");
        Files.writeString(root.resolve("b.txt"), "hi");

        // 1. Lazy Files.find (always close in try-with-resources!)
        try (Stream<Path> found = Files.find(root, 4,
                (p, attrs) -> attrs.isRegularFile() && p.toString().endsWith(".java"))) {
            List<String> names = found.map(p -> p.getFileName().toString()).toList();
            System.out.println("found java=" + names);
        }

        // 2. SimpleFileVisitor for fine-grained control (e.g. skipping dirs or handling errors)
        Files.walkFileTree(root, new SimpleFileVisitor<>() {
            @Override
            public FileVisitResult visitFileFailed(Path file, IOException exc) {
                return FileVisitResult.CONTINUE; // don't abort whole walk on one unreadable file!
            }
        });

        // 3. Safe recursive delete: reverseOrder deletes children BEFORE parent dirs!
        try (Stream<Path> all = Files.walk(root)) {
            all.sorted(Comparator.reverseOrder()).forEach(p -> {
                try { Files.deleteIfExists(p); } catch (IOException e) { throw new RuntimeException(e); }
            });
        }
        System.out.println("exists after delete=" + Files.exists(root));
    }
}`,
      },
      { type: 'heading', id: 'posix-symlinks', text: 'POSIX attributes, symlinks & LinkOption.NOFOLLOW_LINKS' },
      {
        type: 'table',
        headers: ['Feature', 'API', 'Platform / safety nuance'],
        rows: [
          ['Symlink creation & check', '`Files.createSymbolicLink()`, `Files.isSymbolicLink()`', '`Files.walk()` does **NOT** follow symlinks by default; passing `FileVisitOption.FOLLOW_LINKS` risks `FileSystemLoopException` on cyclic links'],
          ['POSIX permissions', '`Files.getPosixFilePermissions()` / `PosixFilePermissions.fromString("rw-r--r--")`', 'Throws `UnsupportedOperationException` on Windows — guard with `FileSystems.getDefault().supportedFileAttributeViews().contains("posix")`'],
          ['Skip symlink dereference', '`LinkOption.NOFOLLOW_LINKS`', 'Inspects the link itself instead of its target'],
        ],
      },
      { type: 'heading', id: 'watchservice', text: 'WatchService file events & overflow gotcha' },
      {
        type: 'callout',
        variant: 'note',
        title: 'WatchService is non-recursive & requires calling key.reset()!',
        body: '`FileSystems.getDefault().newWatchService()` watches **one directory level** (not subdirectories — register each subdir if needed) for `ENTRY_CREATE`, `ENTRY_DELETE`, and `ENTRY_MODIFY`. Always call **`key.reset()`** after processing events or the key stops receiving notifications! On macOS, the default polling implementation can lag seconds behind — and always handle **`OVERFLOW`** events by rescanning the directory.',
      },
      {
        type: 'callout',
        variant: 'note',
        title: 'Backend cloud tip: stateless pods vs local disk watches',
        body: 'In multi-replica Docker/Kubernetes services, local disk files are ephemeral and unshared across pods. Prefer **object storage (S3/GCS/MinIO)** or **ConfigMaps/env reloads** over `WatchService` for distributed state.',
      },
      {
        type: 'qa',
        title: 'Self-check: Directory traversal & WatchService',
        items: [
          {
            question: 'Why must Files.walk(), Files.find(), and Files.list() always be used in try-with-resources?',
            answer: 'They hold open OS directory stream handles underneath; failing to close them leaks file descriptors and can hit "Too many open files".',
          },
          {
            question: 'Why do you sort Files.walk(dir) with Comparator.reverseOrder() when deleting a directory tree?',
            answer: 'Files.delete() fails on non-empty directories. Reverse lexicographical order guarantees child files and subdirectories are deleted before their parent directory.',
          },
          {
            question: 'What happens in WatchService if you forget to call key.reset()?',
            answer: 'The WatchKey remains stuck in the signaled state and will never receive any further filesystem events.',
          },
          {
            question: 'When is SimpleFileVisitor better than Files.walk()?',
            answer: 'When you need to gracefully skip unreadable files (visitFileFailed), skip whole subtrees (SKIP_SUBTREE), or perform distinct pre/post-directory actions.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Always close `Files.list`/`walk`/`find` in `try-with-resources`; use `Comparator.reverseOrder()` for recursive delete.',
          'Use `SimpleFileVisitor` when you need `SKIP_SUBTREE` or resilient `visitFileFailed()` handling.',
          '`WatchService` is non-recursive: handle `OVERFLOW` and **always** call `key.reset()`.',
        ],
      },
    ],
  },

  'ch-88-buffers-channels': {
    chapterId: 'ch-88-buffers-channels',
    summary:
      'Classic java.io streams are blocking and unidirectional; java.nio Channels and Buffers enable bidirectional, scatter/gather, zero-copy transferTo(), and memory-mapped file I/O. Master position, limit, capacity, flip(), compact(), and direct buffers.',
    readTime: '13 min read',
    javaVersions: 'Java 1.4–25',
    blocks: [
      { type: 'heading', id: 'buffer-pointers', text: 'position, limit, capacity, mark & the flip/compact lifecycle' },
      {
        type: 'paragraph',
        text: '**Easy mental model:** A **`ByteBuffer`** is a **sliding notepad** with a cursor (`position`) and a stopping line (`limit`). Write into it, call **`flip()`** to switch to reading from the start, and **`clear()`** when you’re done reading.',
      },
      {
        type: 'diagram',
        variant: 'nio-bytebuffer-states',
        title: 'Interactive ByteBuffer State Machine',
        caption: 'Step through allocate → put → flip → get → compact → clear and watch position, limit, and active window update live.',
      },
      { type: 'heading', id: 'filechannel-demo', text: 'ByteBuffer & FileChannel zero-copy demo' },
      {
        type: 'code',
        title: 'ByteBufferChannelDemo.java',
        language: 'java',
        code: `import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

public class ByteBufferChannelDemo {
    public static void main(String[] args) throws IOException {
        Path src = Files.createTempFile("folio-ch-", ".txt");
        Path dst = Files.createTempFile("folio-ch-copy-", ".txt");
        try {
            // 1. Write & read via ByteBuffer + FileChannel
            ByteBuffer buf = ByteBuffer.allocate(32);
            buf.put("NIO Channel".getBytes(StandardCharsets.UTF_8));
            buf.flip(); // write -> read mode!

            try (FileChannel out = FileChannel.open(src,
                    StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
                while (buf.hasRemaining()) out.write(buf);
            }

            // 2. Zero-copy channel-to-channel transfer (may use OS sendfile()!)
            //    Loop because transferTo() is NOT guaranteed to move all bytes in one call!
            try (FileChannel in = FileChannel.open(src, StandardOpenOption.READ);
                 FileChannel out = FileChannel.open(dst,
                     StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING)) {
                long pos = 0;
                long size = in.size();
                while (pos < size) {
                    long moved = in.transferTo(pos, size - pos, out);
                    if (moved == 0) break;
                    pos += moved;
                }
                System.out.println("transferTo bytes=" + pos
                    + " | text=" + Files.readString(dst, StandardCharsets.UTF_8));
            }
        } finally {
            Files.deleteIfExists(src);
            Files.deleteIfExists(dst);
        }
    }
}`,
      },
      { type: 'heading', id: 'direct-vs-heap', text: 'Heap vs Direct ByteBuffer & MappedByteBuffer' },
      {
        type: 'table',
        headers: ['Buffer / API', 'Where memory lives', 'Best for & caveat'],
        rows: [
          ['`ByteBuffer.allocate(n)`', 'JVM heap (`byte[]`)', 'Fast allocation & GC; JVM copies to a temp direct buffer on native I/O'],
          ['`ByteBuffer.allocateDirect(n)`', 'Off-heap native OS memory', 'Zero extra copy for sockets/channels; expensive to allocate — pool/reuse!'],
          ['`FileChannel.map(...)` (`MappedByteBuffer`)', 'OS page cache mapped into address space', 'Blazing random access; GC-tied unmap historically — **Java 22+ FFM `Arena`-scoped `map()`** enables deterministic unmapping!'],
          ['`Selector` (non-blocking TCP)', 'OS `epoll` / `kqueue` multiplexer', 'Core loop: `open()` → `configureBlocking(false)` → `register` → `select()` → iterate `selectedKeys()` + `iter.remove()`. Often replaced by **Java 21+ Virtual Threads**'],
        ],
      },
      {
        type: 'list',
        items: [
          '**Buffer views & endianness**: `slice()` and `duplicate()` share backing memory with independent pointers; `asReadOnlyBuffer()` prevents writes. `ByteBuffer` defaults to **`ByteOrder.BIG_ENDIAN`** (call `.order(ByteOrder.LITTLE_ENDIAN)` when reading binary protocols/files).',
          '**Durability & locking**: `FileChannel.force(true)` flushes file content + metadata to disk (`fsync`). `FileChannel.tryLock()` / `lock()` coordinates advisory OS-level file locks across processes.',
        ],
      },
      { type: 'heading', id: 'buffer-traps', text: 'flip() vs rewind() vs clear() vs compact()' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Quick rule for ByteBuffer resets',
        body: 'Switching from **write → read**: `flip()`. Re-reading the **same** data from index 0: `rewind()` (leaves `limit` untouched). Switching from **read → write** when you **consumed everything**: `clear()`. Switching from **read → write** while **keeping unread tail bytes**: `compact()`.',
      },
      {
        type: 'subheading',
        text: 'Most-used `ByteBuffer` methods cheat sheet',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Usage'],
        rows: [
          ['`allocate(n)` / `allocateDirect(n)` / `wrap(bytes)`', 'Creates heap, off-heap, or array-backed buffer', 'Reuse direct buffers for network I/O'],
          ['`put(...)` / `get(...)` / `putInt` / `getInt`', 'Writes/reads bytes or typed primitives', 'Binary framing & packet headers'],
          ['`flip()` / `rewind()` / `clear()` / `compact()`', 'Switches write↔read / resets pointers', 'Core loop state transitions'],
          ['`hasRemaining()` / `remaining()` / `position()`', 'Checks unread/free space', 'Always loop `while (buf.hasRemaining()) ch.write(buf)`'],
          ['`order(ByteOrder)` / `slice()` / `asReadOnlyBuffer()`', 'Endianness & zero-copy shared views', 'Protocol parsers (default `BIG_ENDIAN`)'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: ByteBuffer, FileChannel & NIO',
        items: [
          {
            question: 'What does ByteBuffer.flip() actually do to position and limit?',
            answer: 'It sets limit = position, then sets position = 0, and clears any mark — switching the buffer from write mode to read mode.',
          },
          {
            question: 'When should you call compact() instead of clear()?',
            answer: 'When unread bytes still remain in the buffer and you want to preserve them at index 0 before reading/writing more bytes into the remaining space.',
          },
          {
            question: 'Why might FileChannel.transferTo() outperform a manual BufferedInputStream copy loop?',
            answer: 'On supporting OSes (e.g., Linux sendfile), transferTo() transfers data directly between page cache and socket/file in kernel space without copying bytes into JVM user space.',
          },
          {
            question: 'What is the main risk of ByteBuffer.allocateDirect()?',
            answer: 'Off-heap memory is slower to allocate/free, bypasses normal heap sizing (-Xmx), and is bounded separately by -XX:MaxDirectMemorySize (so leaking or churning direct buffers causes OOM).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Buffer invariant: `0 <= mark <= position <= limit <= capacity`.',
          '`flip()` (write→read), `rewind()` (re-read), `clear()` (full reset), `compact()` (keep unread tail).',
          'Prefer `transferTo()` for bulk copies; reuse direct buffers; consider Java 21+ Virtual Threads over raw `Selector` loops.',
        ],
      },
    ],
  },
};
