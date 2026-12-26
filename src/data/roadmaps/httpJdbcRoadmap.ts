import type { RoadmapPart } from '../../types/notes';

export const HTTP_JDBC_GROUPS = [
  { label: 'HTTP, REST & Web Layer', partNumbers: [1, 2, 3] },
  { label: 'JDBC & Spring JdbcClient', partNumbers: [4, 5] },
];

export const HTTP_JDBC_FOCUS_GUIDE = {
  focusFirst: [
    'HTTP methods, status codes, headers, idempotency & REST contracts (Parts 1–2)',
    'Servlets/Tomcat lifecycle, Filters, CORS & TLS reverse proxies (Part 3)',
    'DataSource, PreparedStatements, HikariCP sizing & Spring JdbcClient (Parts 4–5)',
  ],
  learnNext: [
    'OpenAPI 3.1 contract hygiene & RFC 9457 ProblemDetail error shapes (Part 2)',
    'JDBC batching, keyset streaming & mixing JdbcClient with JPA (Part 5)',
  ],
  avoid: [
    'String-concatenated SQL queries (instant SQL injection!)',
    'Returning HTTP 200 with { ok: false } or leaking raw stack traces',
    'Leaving connections/ResultSets open outside try-with-resources',
  ],
};

export const HTTP_JDBC_ROADMAP: RoadmapPart[] = [
  {
    id: 'hj-part-1-http',
    partNumber: 1,
    title: 'Part 1 · HTTP Protocol Deep Dive',
    chapters: [
      {
        id: 'hj-1-request-response',
        number: 1,
        title: 'Messages, Methods & Idempotency',
        level: 'Core',
        subtopics: ['Start line, headers, blank line & body', 'GET, POST, PUT, PATCH, DELETE, OPTIONS', 'Safe vs idempotent contract rules', 'HEAD & conditional requests'],
      },
      {
        id: 'hj-2-status-codes',
        number: 2,
        title: 'Status Codes & Semantics',
        level: 'Core',
        subtopics: ['200, 201 Created, 202 Accepted, 204', '301/302/304/307/308 redirect nuances', '400/401/403/404/409/422/429 meanings', '500/502/503/504 outage diagnosis'],
      },
      {
        id: 'hj-3-headers-cache',
        number: 3,
        title: 'Headers, Caching & Content Negotiation',
        level: 'Intermediate',
        subtopics: ['Accept, Content-Type & charset=utf-8', 'Cache-Control, ETag & If-None-Match', 'If-Match optimistic concurrency', 'gzip / Brotli compression'],
      },
      {
        id: 'hj-4-http2-3',
        number: 4,
        title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3',
        level: 'Intermediate',
        subtopics: ['Keep-alive & head-of-line blocking', 'HTTP/2 multiplexing & HPACK headers', 'HTTP/3 QUIC over UDP', 'Connection reuse & latency impact'],
      },
    ],
  },
  {
    id: 'hj-part-2-rest',
    partNumber: 2,
    title: 'Part 2 · REST API Design & Contracts',
    chapters: [
      {
        id: 'hj-5-rest-design',
        number: 5,
        title: 'Resource Modeling & URI Hygiene',
        level: 'Core',
        subtopics: ['Plural nouns, nesting & action endpoints', 'Consistent JSON field naming', 'RFC 9457 ProblemDetail error schema', 'HATEOAS pragmatic reality check'],
      },
      {
        id: 'hj-6-pagination-idemp',
        number: 6,
        title: 'Pagination, Filtering & Idempotency-Key',
        level: 'Core',
        subtopics: ['Offset vs cursor/keyset responses', 'Safe sort & filter query allowlists', 'Idempotency-Key header for POSTs', 'Bulk endpoints vs chatty calls'],
      },
      {
        id: 'hj-7-openapi-versioning',
        number: 7,
        title: 'OpenAPI 3.1, Versioning & Evolution',
        level: 'Intermediate',
        subtopics: ['Schema-first vs code-first (springdoc)', 'Additive vs breaking contract changes', 'URL vs header versioning & Sunset', 'Diffing specs in CI (oasdiff)'],
      },
      {
        id: 'hj-8-java-httpclient',
        number: 8,
        title: 'Java HttpClient & Timeout Rules',
        level: 'Core',
        subtopics: ['java.net.http.HttpClient sync & async', 'Connect & request timeouts everywhere', 'Handling redirects & retry backoff', 'Streaming BodyHandlers safely'],
      },
    ],
  },
  {
    id: 'hj-part-3-servlet-edge',
    partNumber: 3,
    title: 'Part 3 · Servlets, Filters & Edge HTTP',
    chapters: [
      {
        id: 'hj-9-servlets',
        number: 9,
        title: 'Servlet Spec, Tomcat, Jetty & Netty',
        level: 'Intermediate',
        subtopics: ['jakarta.servlet lifecycle & threads', 'Thread-per-request vs event loop', 'Virtual threads inside Tomcat', 'AsyncContext & SSE/WebSocket upgrade'],
      },
      {
        id: 'hj-10-filters',
        number: 10,
        title: 'Filters, Body Wrapping & Ordering',
        level: 'Core',
        subtopics: ['doFilter chain & execution order', 'ContentCachingRequest/ResponseWrapper', 'Correlation ID & access logging filters', 'Error propagation before controllers'],
      },
      {
        id: 'hj-11-cors-cookies',
        number: 11,
        title: 'CORS, Cookies & Proxy Headers',
        level: 'Core',
        subtopics: ['Preflight OPTIONS & origin allowlists', 'HttpOnly, Secure & SameSite cookies', 'Forwarded / X-Forwarded-For trust', 'Reverse proxy TLS termination'],
      },
      {
        id: 'hj-12-keepalive-502',
        number: 12,
        title: 'Idle Timeouts, 502s & Streaming',
        level: 'Intermediate',
        subtopics: ['Why LB vs Tomcat keep-alive causes 502', 'Multipart streaming vs temp disk', 'HTTP 206 byte-range responses', 'Client disconnect cleanup'],
      },
    ],
  },
  {
    id: 'hj-part-4-jdbc-core',
    partNumber: 4,
    title: 'Part 4 · Raw JDBC & HikariCP Mastery',
    chapters: [
      {
        id: 'hj-13-datasource',
        number: 13,
        title: 'DriverManager vs DataSource & Closing',
        level: 'Core',
        subtopics: ['JDBC Driver SPI & URL parameters', 'DataSource abstraction over raw driver', 'Nested try-with-resources guarantees', 'Mapping SQLException & SQLState'],
      },
      {
        id: 'hj-14-prepared-stmt',
        number: 14,
        title: 'PreparedStatements & SQL Safety',
        level: 'Core',
        subtopics: ['Parameter binding kills SQL injection', 'Plan reuse & binary protocol', 'RETURN_GENERATED_KEYS retrieval', 'Avoiding CallableStatement overuse'],
      },
      {
        id: 'hj-15-resultset-tx',
        number: 15,
        title: 'ResultSet Types, NULLs & Transactions',
        level: 'Core',
        subtopics: ['getObject(col, LocalDate.class) mapping', 'wasNull() trap on primitive getters', 'autoCommit=false, commit, rollback', 'Savepoints & isolation levels in JDBC'],
      },
      {
        id: 'hj-16-hikaricp-batch',
        number: 16,
        title: 'HikariCP Pooling & JDBC Batching',
        level: 'Intermediate',
        subtopics: ['Pool sizing (cores*2 + spindles intuition)', 'maxLifetime, idleTimeout & leakDetection', 'addBatch()/executeBatch() + PG rewrite', 'fetchSize streaming for huge exports'],
      },
    ],
  },
  {
    id: 'hj-part-5-jdbcclient',
    partNumber: 5,
    title: 'Part 5 · Spring JdbcClient & SQL-First Java',
    chapters: [
      {
        id: 'hj-17-jdbcclient-api',
        number: 17,
        title: 'Fluent JdbcClient (Spring 6.1+)',
        level: 'Modern',
        subtopics: ['Modern replacement for JdbcTemplate', 'Named parameters (:id) & positional (?)', '.query(MyRecord.class).list()/optional()', '.update() & GeneratedKeyHolder'],
      },
      {
        id: 'hj-18-rowmappers',
        number: 18,
        title: 'RowMapper, ResultSetExtractor & Mapping',
        level: 'Core',
        subtopics: ['RowMapper vs ResultSetExtractor (1:N!)', 'Mapping joins into nested DTO records', 'Custom java.time & PG JSONB handling', 'Zero dirty-checking read overhead'],
      },
      {
        id: 'hj-19-tx-template',
        number: 19,
        title: 'TransactionTemplate & Spring TX Sync',
        level: 'Intermediate',
        subtopics: ['Programmatic transactions via lambda', 'PlatformTransactionManager mechanics', 'DataSourceUtils connection binding', 'Translating SQLState to DataAccessEx'],
      },
      {
        id: 'hj-20-jdbc-vs-jpa',
        number: 20,
        title: 'When JdbcClient Beats JPA / Hibernate',
        level: 'Core',
        subtopics: ['Complex reports, CTEs & window queries', 'Bulk ETL & high-throughput updates', 'Hybrid pattern: JPA writes + JdbcClient reads', 'Quick overview of jOOQ as typed next step'],
      },
    ],
  },
];
