import type { ChapterLesson } from '../../types/notes';

export const LESSONS_90_92: Record<string, ChapterLesson> = {
  'ch-90-java-serialization': {
    chapterId: 'ch-90-java-serialization',
    summary:
      'Java native serialization is infamous for deserialization vulnerabilities (gadget chains). Master Serializable, transient, serialVersionUID, readObject hooks, ObjectInputFilter (JEP 415), why Records deserialize safely, and modern alternatives.',
    readTime: '13 min read',
    javaVersions: 'Java 1.1–25',
    blocks: [
      { type: 'heading', id: 'security-overview', text: 'Why native Java serialization is risky' },
      {
        type: 'paragraph',
        text: '**Simple warning:** Old Java serialization turns objects into raw bytes and back — **never use it on untrusted data**, because attackers can craft bytes that run code on your server! Use **JSON** (Jackson) or **Protobuf** instead.',
      },
      {
        type: 'diagram',
        variant: 'serialization-defense-map',
        title: 'Interactive Serialization Risk & Defense Map',
        caption: 'Compare legacy Serializable risk against Java Records and modern data-only formats (JSON/Protobuf/StAX).',
      },
      { type: 'heading', id: 'serialversionuid-transient', text: 'serialVersionUID, transient & ObjectInputFilter' },
      {
        type: 'code',
        title: 'SafeSerializationDemo.java',
        language: 'java',
        code: `import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.ObjectInputFilter;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.io.Serializable;

public class SafeSerializationDemo {
    // Records deserialize via their canonical constructor — validating invariants cleanly!
    record Session(String user, int ttlSeconds) implements Serializable {
        private static final long serialVersionUID = 1L;
        Session {
            if (ttlSeconds <= 0) throw new IllegalArgumentException("ttl must be positive");
        }
    }

    public static void main(String[] args) throws IOException, ClassNotFoundException {
        byte[] bytes;
        try (var baos = new ByteArrayOutputStream();
             var oos = new ObjectOutputStream(baos)) {
            oos.writeObject(new Session("alice", 3600));
            bytes = baos.toByteArray();
        }

        try (var ois = new ObjectInputStream(new ByteArrayInputStream(bytes))) {
            // Allowlist ONLY our expected class + cap depth & references (Java 9+!)
            ois.setObjectInputFilter(
                ObjectInputFilter.Config.createFilter(
                    "maxdepth=2;maxrefs=10;" + Session.class.getName() + ";!*"
                )
            );
            Session restored = (Session) ois.readObject();
            System.out.println("restored=" + restored);
        }
    }
}`,
      },
      { type: 'heading', id: 'hooks-externalizable', text: 'Key modifiers & lifecycle hooks' },
      {
        type: 'table',
        headers: ['Feature', 'Behavior', 'Important rule'],
        rows: [
          ['`serialVersionUID`', 'Explicit version ID (`private static final long`)', 'Always declare it! Without it, adding a minor method changes the computed hash and throws `InvalidClassException`'],
          ['`transient`', 'Excludes field from serialized bytes', 'Use for passwords, tokens, caches, and non-serializable helpers (restored as `null`/`0`/`false`)'],
          ['`readObject` / `writeObject`', 'Private customization & validation hooks', 'Always call `defaultReadObject()`, defensively copy mutable fields, and validate invariants'],
          ['`writeReplace` / `readResolve`', 'Serialization Proxy Pattern hooks', 'Replace an object with a clean, immutable proxy DTO during write/read for maximum safety'],
          ['`Externalizable`', 'Full manual control (`writeExternal`/`readExternal`)', 'Requires a `public` no-arg constructor; faster & smaller than default reflection'],
        ],
      },
      {
        type: 'list',
        items: [
          '**Non-`Serializable` field**: Any non-`transient` reference to a non-`Serializable` class throws **`NotSerializableException`** at runtime.',
          '**`static` fields**: Belong to the class, not the instance — they are **never serialized**.',
          '**Non-`Serializable` superclass**: A `Serializable` subclass requires an accessible **no-arg constructor** on its nearest non-`Serializable` superclass to restore superclass state.',
        ],
      },
      { type: 'heading', id: 'modern-alternatives', text: 'JEP 415 context-specific filters & modern alternatives' },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Never deserialize untrusted bytes with raw ObjectInputStream!',
        body: '**Java 17 (JEP 415)** introduced JVM-wide context-specific `ObjectInputFilter.Config.setSerialFilterFactory(...)` to defend legacy apps globally. For **all new systems**, replace Java native serialization with schema-based, data-only formats: **JSON** (Jackson/Gson), **Protobuf**, **Avro**, or **MessagePack**.',
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Backend rule: never use Java serialization in Redis, Kafka, or HTTP sessions',
        body: 'Default Java serialization breaks rolling deploys (`InvalidClassException` on minor field edits), bloats payloads, ties caches to Java-only clients, and opens gadget-chain RCE risk. Use **JSON**, **Protobuf**, or **Avro** with explicit schema evolution.',
      },
      {
        type: 'qa',
        title: 'Self-check: Serialization & deserialization security',
        items: [
          {
            question: 'Why does deserializing an untrusted ObjectInputStream payload risk Remote Code Execution even if you cast to String?',
            answer: 'ObjectInputStream resolves classes and runs readObject()/hashCode()/readResolve() hooks on the entire incoming object graph BEFORE returning the object for your cast.',
          },
          {
            question: 'Why should every Serializable class declare private static final long serialVersionUID?',
            answer: 'If omitted, the JVM auto-computes a hash from class structure (fields, methods, modifiers). Any trivial refactor breaks compatibility with previously serialized data, throwing InvalidClassException.',
          },
          {
            question: 'Why are Java Records safer to deserialize than ordinary Serializable classes?',
            answer: 'Records are deserialized strictly through their canonical constructor, guaranteeing validation logic runs and eliminating hidden field mutation bypasses.',
          },
          {
            question: 'What does "!*" at the end of an ObjectInputFilter pattern do?',
            answer: 'It switches the filter to a strict allowlist by rejecting every class not explicitly matched earlier in the pattern.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Avoid native Java serialization for untrusted data (gadget chain RCE risk).',
          'If legacy serialization is unavoidable: declare `serialVersionUID`, mark secrets `transient`, and enforce an allowlist `ObjectInputFilter` (`!*`).',
          'Records deserialize via their canonical constructor (safer), and JSON/Protobuf/Avro are the preferred modern alternatives.',
        ],
      },
    ],
  },

  'ch-92-json-handling': {
    chapterId: 'ch-92-json-handling',
    summary:
      'Real-world Java apps exchange JSON, CSV, XML, Properties, and YAML constantly. Learn Jackson/Gson data binding vs streaming parsers, handling JavaTimeModule and unknown fields, polymorphism safety, StAX XML streaming, and java.util.Properties.',
    readTime: '13 min read',
    javaVersions: 'Java 8–25',
    blocks: [
      { type: 'heading', id: 'data-binding-vs-streaming', text: 'Data binding (ObjectMapper) vs streaming (JsonParser)' },
      {
        type: 'paragraph',
        text: '**Simple rule:** Use Jackson **`ObjectMapper`** to convert JSON ↔ Java `record`s/DTOs (create **one** shared instance and reuse it!). For *huge* multi-hundred-MB JSON files, stream token-by-token with **`JsonParser`** so you don’t run out of memory.',
      },
      { type: 'heading', id: 'format-comparison', text: 'Comparing JSON, CSV, XML (StAX), Properties & YAML' },
      {
        type: 'table',
        headers: ['Format', 'Typical Java library', 'Best use case & key nuance'],
        rows: [
          ['**JSON**', 'Jackson (`ObjectMapper`), Gson', 'REST APIs & events; reuse one thread-safe `ObjectMapper` instance (creating it per request is slow!)'],
          ['**CSV**', 'Apache Commons CSV, OpenCSV', 'Tabular exports; **never** `line.split(",")` — breaks on quoted commas, escapes, and newlines!'],
          ['**XML**', 'JDK **StAX** (`XMLStreamReader`)', 'Memory-safe pull streaming for large XML; disable external entities (XXE defense!)'],
          ['**Properties**', 'JDK `java.util.Properties`', 'Flat `key=value` (escapes `:`, `=`, `\\`) or XML (`loadFromXML`/`storeToXML`). **`load(InputStream)` STILL uses ISO-8859-1** even on Java 9+ (JEP 226 UTF-8 default applies to `ResourceBundle`!) — pass a UTF-8 `Reader`'],
          ['**YAML**', 'SnakeYAML (via Jackson YAML)', 'Human-edited configs (Spring/K8s); use `SafeConstructor` / reject arbitrary Java tags'],
        ],
      },
      { type: 'heading', id: 'properties-stax-demo', text: 'Built-in JDK Properties & StAX XML streaming demo' },
      {
        type: 'code',
        title: 'JdkFormatsDemo.java',
        language: 'java',
        code: `import java.io.IOException;
import java.io.StringReader;
import java.util.Properties;
import javax.xml.XMLConstants;
import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLStreamConstants;
import javax.xml.stream.XMLStreamException;
import javax.xml.stream.XMLStreamReader;

public class JdkFormatsDemo {
    public static void main(String[] args) throws IOException, XMLStreamException {
        // 1. Built-in Properties: load(InputStream) is ISO-8859-1; use a UTF-8 Reader for UTF-8 files!
        Properties props = new Properties();
        props.load(new StringReader("app.name=Folio\\napp.theme=aurora"));
        System.out.println("props=" + props.getProperty("app.name")
            + " / " + props.getProperty("app.port", "8080"));

        // 2. Built-in StAX pull parser with XXE protections enabled!
        XMLInputFactory factory = XMLInputFactory.newInstance();
        factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);
        factory.setProperty(XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, false);
        factory.setProperty(XMLConstants.ACCESS_EXTERNAL_DTD, "");
        factory.setProperty(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");

        String xml = "<note><title>Streams</title></note>";
        XMLStreamReader reader = factory.createXMLStreamReader(new StringReader(xml));
        try {
            while (reader.hasNext()) {
                if (reader.next() == XMLStreamConstants.CHARACTERS) {
                    System.out.println("xml text=" + reader.getText());
                }
            }
        } finally {
            reader.close(); // XMLStreamReader is NOT AutoCloseable!
        }
    }
}`,
      },
      { type: 'heading', id: 'jackson-best-practices', text: 'Jackson pitfalls: dates, unknown fields & polymorphism' },
      {
        type: 'callout',
        variant: 'tip',
        title: '4 production rules for Jackson ObjectMapper',
        body: '1. **Dates:** Register `JavaTimeModule` and disable `WRITE_DATES_AS_TIMESTAMPS` so `Instant`/`LocalDate` serialize as ISO-8601 strings (not numeric arrays). 2. **Unknown fields:** Decide intentionally whether to ignore unknown fields (`FAIL_ON_UNKNOWN_PROPERTIES = false` or `@JsonIgnoreProperties(ignoreUnknown = true)` for forward-compatible clients). 3. **Polymorphism:** Never call `enableDefaultTyping()` on untrusted JSON (RCE risk!) — use explicit **`@JsonTypeInfo` + `@JsonSubTypes`** allowlists! 4. **Reuse:** Share a single configured `ObjectMapper` instance (thread-safe after configuration).',
      },
      {
        type: 'subheading',
        text: 'Most-used Jackson `ObjectMapper` methods',
      },
      {
        type: 'table',
        headers: ['Method', 'What it does', 'Backend usage'],
        rows: [
          ['`readValue(json, OrderDto.class)`', 'Deserializes JSON → POJO / `record`', 'REST requests, Kafka consumers, Redis reads'],
          ['`readValue(json, new TypeReference<>() {})`', 'Deserializes generic `List<T>` / `Map<K, V>`', 'Preserves erased generic element types'],
          ['`writeValueAsString(obj)` / `writeValueAsBytes(obj)`', 'Serializes object → JSON `String` / UTF-8 `byte[]`', 'HTTP responses, event publishing, cache writes'],
          ['`readTree(json)` → `JsonNode`', 'Dynamic tree inspection (`.path("a").asText()`)', 'Webhooks & partial/variable schemas'],
          ['`convertValue(obj, Target.class)`', 'Converts `Map`/DTO ↔ typed DTO via Jackson', 'Patching/mapping untyped payloads cleanly'],
        ],
      },
      {
        type: 'qa',
        title: 'Self-check: JSON, CSV, XML, Properties & YAML',
        items: [
          {
            question: 'Why should you reuse a single Jackson ObjectMapper instead of creating a new one per HTTP request?',
            answer: 'ObjectMapper caches class introspection, serializers, and deserializers internally. Creating it per request wastes CPU and allocations, and it is thread-safe once configured.',
          },
          {
            question: 'How do you safely handle polymorphic JSON types in Jackson without exposing an RCE vulnerability?',
            answer: 'Use explicit @JsonTypeInfo and @JsonSubTypes allowlists (or sealed interfaces) instead of unsafe default typing on untrusted input.',
          },
          {
            question: 'Why is line.split(",") unsafe for parsing real CSV files?',
            answer: 'CSV allows quoted fields containing commas, escaped double quotes (""), and embedded newlines — all of which break naive split(",") logic.',
          },
          {
            question: 'How do you defend a StAX XMLInputFactory against XXE (XML External Entity) attacks?',
            answer: 'Disable SUPPORT_DTD and IS_SUPPORTING_EXTERNAL_ENTITIES, and set ACCESS_EXTERNAL_DTD and ACCESS_EXTERNAL_SCHEMA to "".',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Reuse one configured `ObjectMapper`; register `JavaTimeModule` for ISO-8601 dates; use streaming `JsonParser` for huge payloads.',
          'Never enable untrusted polymorphic default typing in Jackson or unrestricted tags in SnakeYAML.',
          'Use proper CSV libraries (not `split(",")`), disable DTD/external entities on StAX XML parsers (XXE defense), and use `Properties` for simple flat configs.',
        ],
      },
    ],
  },
};
