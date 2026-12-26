import type { RoadmapPart } from '../../types/notes';

export const POSTGRESQL_GROUPS = [
  { label: 'Core & Indexing', partNumbers: [1, 2] },
  { label: 'Planner & Internals', partNumbers: [3, 4] },
  { label: 'Production Operations', partNumbers: [5] },
];

export const POSTGRESQL_FOCUS_GUIDE = {
  focusFirst: [
    'Postgres types (TIMESTAMPTZ, JSONB, TEXT), BIGINT vs UUIDv7 & ON CONFLICT (Part 1)',
    'B-Tree composite order, covering INCLUDE, partial & GIN indexes (Part 2)',
    'EXPLAIN (ANALYZE, BUFFERS), MVCC, vacuum & FOR UPDATE SKIP LOCKED (Parts 3–4)',
  ],
  learnNext: [
    'PgBouncer transaction pooling, read replicas & partition pruning (Part 5)',
    'pg_stat_statements top-query hunting & safe PITR restore drills (Part 5)',
  ],
  avoid: [
    'Using random UUIDv4 PKs on massive write-heavy tables (index bloat!)',
    'Running CREATE INDEX (without CONCURRENTLY) or heavy ALTERs on live tables',
    'Exposing Postgres directly to 1,000+ unpooled microservice connections',
  ],
};

export const POSTGRESQL_ROADMAP: RoadmapPart[] = [
  {
    id: 'pgs-part-1-types-features',
    partNumber: 1,
    title: 'Part 1 · Architecture, Types & Postgres SQL',
    chapters: [
      {
        id: 'pgs-1-architecture',
        number: 1,
        title: 'Process Model, Shared Buffers & WAL',
        level: 'Intermediate',
        subtopics: ['Process-per-connection architecture', 'shared_buffers & OS page cache', 'Write-Ahead Log (WAL) & checkpoints', 'psql shortcuts (\\d, \\dt, \\di, \\timing)'],
      },
      {
        id: 'pgs-2-types',
        number: 2,
        title: 'Postgres-Specific Data Types',
        level: 'Core',
        subtopics: ['TEXT vs VARCHAR(n) (no perf gap!)', 'TIMESTAMPTZ (always UTC) vs TIMESTAMP', 'JSONB vs JSON & operators (->, ->>, @>)', 'Arrays, enums, ranges & citext'],
      },
      {
        id: 'pgs-3-ids-constraints',
        number: 3,
        title: 'BIGINT, UUIDv7 & Exclusion Constraints',
        level: 'Core',
        subtopics: ['GENERATED ALWAYS AS IDENTITY', 'UUIDv4 fragmentation vs UUIDv7 (PG 18!)', 'UNIQUE NULLS NOT DISTINCT (PG 15+)', 'EXCLUDE USING gist (no double-booking!)'],
      },
      {
        id: 'pgs-4-extensions-dml',
        number: 4,
        title: 'UPSERT, RETURNING & Key Extensions',
        level: 'Core',
        subtopics: ['INSERT ... ON CONFLICT DO UPDATE/NOTHING', 'RETURNING * after writes', 'LATERAL joins & unnest() bulk loads', 'pg_trgm, pgcrypto, pg_stat_statements'],
      },
    ],
  },
  {
    id: 'pgs-part-2-indexes',
    partNumber: 2,
    title: 'Part 2 · PostgreSQL Indexes Deep Dive',
    chapters: [
      {
        id: 'pgs-5-btree',
        number: 5,
        title: 'B-Tree Internals & Composite Order',
        level: 'Core',
        subtopics: ['Heap pages (8 KB) & TID pointers', 'Leftmost-prefix & equality-before-range', 'Multi-column stats & sort avoidance', 'Remember: foreign keys aren’t auto-indexed!'],
      },
      {
        id: 'pgs-6-covering-partial',
        number: 6,
        title: 'Covering (INCLUDE), Partial & Expression',
        level: 'Intermediate',
        subtopics: ['Index-Only Scans & Visibility Map', 'Partial indexes (WHERE deleted_at IS NULL)', 'Expression indexes (LOWER(email))', 'Index bloat & REINDEX CONCURRENTLY'],
      },
      {
        id: 'pgs-7-gin-gist-brin',
        number: 7,
        title: 'GIN, GiST, Hash & BRIN Indexes',
        level: 'Advanced',
        subtopics: ['GIN for JSONB @>, arrays & FTS', 'GiST for ranges, PostGIS & trigrams', 'BRIN tiny indexes for time-series logs', 'Write amplification trade-offs'],
      },
      {
        id: 'pgs-8-search-vector',
        number: 8,
        title: 'Full-Text Search & pgvector',
        level: 'Modern',
        subtopics: ['tsvector, tsquery, websearch_to_tsquery', 'pg_trgm fuzzy/ILIKE substring search', 'pgvector HNSW / IVFFlat embeddings', 'When Postgres search beats Elasticsearch'],
      },
    ],
  },
  {
    id: 'pgs-part-3-planner',
    partNumber: 3,
    title: 'Part 3 · Query Planner & EXPLAIN ANALYZE',
    chapters: [
      {
        id: 'pgs-9-explain-basics',
        number: 9,
        title: 'Reading EXPLAIN (ANALYZE, BUFFERS)',
        level: 'Intermediate',
        subtopics: ['Seq, Index, Index-Only & Bitmap Scans', 'Shared hit (RAM) vs read (disk) buffers', 'Actual time × loops gotcha', 'Planning vs execution time'],
      },
      {
        id: 'pgs-10-join-algos',
        number: 10,
        title: 'Join Algorithms & Sort Spills',
        level: 'Advanced',
        subtopics: ['Nested Loop vs Hash Join vs Merge Join', 'work_mem spills to temp disk files', 'hash batches & external merge sorts', 'Parallel query workers tuning'],
      },
      {
        id: 'pgs-11-stats-estimates',
        number: 11,
        title: 'Statistics & Cardinality Bugs',
        level: 'Advanced',
        subtopics: ['pg_stats histograms & MCV lists', 'Fixing 100× row misestimates', 'CREATE STATISTICS for correlated cols', 'CTE MATERIALIZED vs inlined (PG 12+)'],
      },
      {
        id: 'pgs-12-slow-queries',
        number: 12,
        title: 'Slow-Query Investigation Playbook',
        level: 'Intermediate',
        subtopics: ['Top offenders via pg_stat_statements', 'Enabling auto_explain for prod spikes', 'Fixing N+1 & parameter sniffing', 'Index-safe DDL: CREATE INDEX CONCURRENTLY'],
      },
    ],
  },
  {
    id: 'pgs-part-4-mvcc-locks',
    partNumber: 4,
    title: 'Part 4 · MVCC, Vacuum, Locks & RLS',
    chapters: [
      {
        id: 'pgs-13-mvcc',
        number: 13,
        title: 'MVCC Snapshots & Isolation Details',
        level: 'Advanced',
        subtopics: ['Tuple headers: xmin, xmax & ctid', 'Read Committed vs Repeatable Read (SI)', 'Serializable Snapshot Isolation (SSI)', 'HOT (Heap-Only Tuple) updates'],
      },
      {
        id: 'pgs-14-vacuum',
        number: 14,
        title: 'VACUUM, Autovacuum & Bloat',
        level: 'Advanced',
        subtopics: ['Dead tuples & why DELETE keeps disk size', 'Tuning per-table autovacuum thresholds', 'Long-idle transactions block vacuum!', 'Transaction ID (XID) wraparound'],
      },
      {
        id: 'pgs-15-locks-queues',
        number: 15,
        title: 'Lock Modes, Deadlocks & SKIP LOCKED',
        level: 'Intermediate',
        subtopics: ['ACCESS SHARE vs ACCESS EXCLUSIVE', 'Inspecting blockers via pg_locks/activity', 'FOR UPDATE SKIP LOCKED job queues', 'Advisory locks (pg_try_advisory_lock)'],
      },
      {
        id: 'pgs-16-safe-ddl-rls',
        number: 16,
        title: 'Lock-Safe DDL & Row-Level Security',
        level: 'Intermediate',
        subtopics: ['lock_timeout stops lock-queue outages', 'NOT NULL via CHECK NOT VALID + VALIDATE', 'Fast metadata DEFAULT (PG 11+)', 'Row-Level Security (RLS) multi-tenancy'],
      },
    ],
  },
  {
    id: 'pgs-part-5-ops-scale',
    partNumber: 5,
    title: 'Part 5 · Pooling, Replication, Partitioning & Backups',
    chapters: [
      {
        id: 'pgs-17-pgbouncer',
        number: 17,
        title: 'Connections & PgBouncer Pooling',
        level: 'Intermediate',
        subtopics: ['Why max_connections shouldn’t be 5,000', 'Session vs transaction pooling modes', 'Prepared statements & SET LOCAL caveats', 'Sizing HikariCP across app replicas'],
      },
      {
        id: 'pgs-18-replication',
        number: 18,
        title: 'Streaming Replication & HA',
        level: 'Intermediate',
        subtopics: ['Async vs sync replication durability', 'Replication lag & read-after-write', 'Logical replication (CDC / upgrades)', 'Patroni / RDS Multi-AZ failover'],
      },
      {
        id: 'pgs-19-partitioning',
        number: 19,
        title: 'Declarative Partitioning & Sharding Intro',
        level: 'Advanced',
        subtopics: ['Range (time), list & hash partitions', 'Partition pruning in query plans', 'Instant data retention (DROP PARTITION)', 'Global unique PK limit & Citus overview'],
      },
      {
        id: 'pgs-20-backups-pitr',
        number: 20,
        title: 'Backups, PITR & Major Upgrades',
        level: 'Intermediate',
        subtopics: ['pg_dump (logical) vs pg_basebackup', 'WAL archiving & Point-In-Time Recovery', 'Automated restore drills (RPO/RTO)', 'Zero-downtime major upgrades'],
      },
    ],
  },
];
