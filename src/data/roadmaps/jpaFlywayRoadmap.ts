import type { RoadmapPart } from '../../types/notes';

export const JPA_FLYWAY_GROUPS = [
  { label: 'JPA & Hibernate Core', partNumbers: [1, 2, 3] },
  { label: 'Performance, TX & Flyway', partNumbers: [4, 5, 6] },
];

export const JPA_FLYWAY_FOCUS_GUIDE = {
  focusFirst: [
    'Entity lifecycle, dirty checking & disabling OSIV (open-in-view: false) (Part 2)',
    'LAZY fetching, safe equals()/hashCode() & fixing N+1 queries (Parts 3–4)',
    '@Transactional pitfalls, @Version locking & Flyway expand-and-contract (Parts 5–6)',
  ],
  learnNext: [
    'Hibernate batch inserts, DTO record projections & JSONB mapping (Parts 1 & 4–5)',
    'Hybrid persistence: JPA for writes + JdbcClient/jOOQ for complex reads (Part 1)',
  ],
  avoid: [
    'Setting spring.jpa.hibernate.ddl-auto=update in production (always use Flyway!)',
    'Using Lombok @Data / @EqualsAndHashCode on JPA @Entity classes',
    'Calling external HTTP/Redis/Kafka APIs inside @Transactional methods',
  ],
};

export const JPA_FLYWAY_ROADMAP: RoadmapPart[] = [
  {
    id: 'jf-part-1-mapping',
    partNumber: 1,
    title: 'Part 1 · Strategy & Clean Entity Mapping',
    chapters: [
      {
        id: 'jf-1-strategy',
        number: 1,
        title: 'Spring Data JPA vs JDBC vs JdbcClient',
        level: 'Core',
        subtopics: ['ORM strengths (OLTP graph writes)', 'When SQL-first wins (reports/bulk)', 'Repository abstraction hygiene', 'Hybrid write/read architecture'],
      },
      {
        id: 'jf-2-entities-ids',
        number: 2,
        title: 'Entities, Tables & ID Strategies',
        level: 'Core',
        subtopics: ['@Entity, @Table, indexes & column defs', 'IDENTITY vs SEQUENCE (batching impact!)', 'Client-side UUIDv7 generation', 'ddl-auto=validate with Flyway'],
      },
      {
        id: 'jf-3-value-objects',
        number: 3,
        title: 'Embeddables, Converters & Auditing',
        level: 'Intermediate',
        subtopics: ['@Embeddable value objects (Money/Address)', '@AttributeConverter custom mappings', '@CreatedDate, @LastModifiedBy auditing', 'Hibernate 6/7 @JdbcTypeCode(JSON)'],
      },
      {
        id: 'jf-4-inheritance',
        number: 4,
        title: 'Entity Inheritance & Repositories',
        level: 'Intermediate',
        subtopics: ['Single Table vs Joined vs TPC', 'JpaRepository vs ListCrudRepository', '@Query JPQL vs native queries', 'Specifications & dynamic filters'],
      },
    ],
  },
  {
    id: 'jf-part-2-lifecycle',
    partNumber: 2,
    title: 'Part 2 · Persistence Context & Entity Lifecycle',
    chapters: [
      {
        id: 'jf-5-states',
        number: 5,
        title: 'Transient, Managed, Detached & Removed',
        level: 'Core',
        subtopics: ['persist(), merge(), remove(), detach()', 'merge() returns a new managed copy', 'find() vs getReference() lazy proxy', 'Re-attaching safely across services'],
      },
      {
        id: 'jf-6-dirty-checking',
        number: 6,
        title: 'First-Level Cache & Dirty Checking',
        level: 'Core',
        subtopics: ['Snapshot comparison on flush', 'Guaranteed identity inside 1 TX', 'Heap blow-up in huge batch loops', 'flush() + clear() memory pattern'],
      },
      {
        id: 'jf-7-flush-timing',
        number: 7,
        title: 'Flush Modes & Exception Timing',
        level: 'Intermediate',
        subtopics: ['FlushModeType.AUTO vs COMMIT', 'When SQL actually hits Postgres', 'Why UNIQUE errors fire at commit', 'Explicit flush() for clean error maps'],
      },
      {
        id: 'jf-8-osiv',
        number: 8,
        title: 'Disabling Open-Session-In-View (OSIV)',
        level: 'Core',
        subtopics: ['Why open-in-view=true hurts pools', 'Holding connections during JSON render', 'Setting spring.jpa.open-in-view=false', 'Loading needed data inside @Service'],
      },
    ],
  },
  {
    id: 'jf-part-3-associations',
    partNumber: 3,
    title: 'Part 3 · Associations, Cascades & equals()',
    chapters: [
      {
        id: 'jf-9-relationships',
        number: 9,
        title: 'Owning Side, mappedBy & Sync Helpers',
        level: 'Core',
        subtopics: ['ManyToOne, OneToMany, OneToOne', 'ManyToMany join entity vs @ManyToMany', 'Prefer unidirectional @ManyToOne', 'Helper methods keep both sides synced'],
      },
      {
        id: 'jf-10-lazy-cascades',
        number: 10,
        title: 'LAZY Defaults, Cascades & Orphan Removal',
        level: 'Core',
        subtopics: ['Override *ToOne EAGER → LAZY!', 'LazyInitializationException root causes', 'CascadeType.ALL risks on shared entities', 'orphanRemoval vs CascadeType.REMOVE'],
      },
      {
        id: 'jf-11-equals-hashcode',
        number: 11,
        title: 'Safe equals() & hashCode() Rules',
        level: 'Core',
        subtopics: ['Why Lombok @Data breaks HashSets', 'HibernateProxy class checks', 'Business key vs constant hashCode()', 'Contract across Transient → Managed'],
      },
      {
        id: 'jf-12-dto-boundary',
        number: 12,
        title: 'Entity vs DTO Boundary Discipline',
        level: 'Core',
        subtopics: ['Preventing infinite JSON recursion', 'Stopping accidental mass assignment', 'Mapping straight to Java records', 'Decoupling API schema from DB schema'],
      },
    ],
  },
  {
    id: 'jf-part-4-n-plus-one',
    partNumber: 4,
    title: 'Part 4 · Conquering N+1 & Read Projections',
    chapters: [
      {
        id: 'jf-13-detecting',
        number: 13,
        title: 'Detecting N+1 with SQL Logging & Proxies',
        level: 'Core',
        subtopics: ['Why show-sql=true hides query counts', 'Datasource-Proxy / p6spy setup', 'hibernate.generate_statistics metrics', 'Asserting SQL counts in CI tests'],
      },
      {
        id: 'jf-14-join-fetch',
        number: 14,
        title: 'JOIN FETCH & Paging Trap',
        level: 'Intermediate',
        subtopics: ['MultipleBagFetchException & fixes', 'HHH90003004 in-memory pagination bug', 'Two-step ID-first paging recipe', 'Hibernate 6+ automatic deduplication'],
      },
      {
        id: 'jf-15-entitygraph-batch',
        number: 15,
        title: '@EntityGraph & @BatchSize',
        level: 'Intermediate',
        subtopics: ['Dynamic fetch plans per repository call', 'IN-clause @BatchSize lazy grouping', 'Subselect fetch caveats', 'Picking the right fetch strategy'],
      },
      {
        id: 'jf-16-projections',
        number: 16,
        title: 'Record DTO & Interface Projections',
        level: 'Core',
        subtopics: ['Skipping snapshots/dirty checks on reads', 'JPQL constructor expressions', 'Closed vs open interface projections', 'Native query record mapping'],
      },
    ],
  },
  {
    id: 'jf-part-5-tx-locking-batch',
    partNumber: 5,
    title: 'Part 5 · Transactions, Locking & Batch Tuning',
    chapters: [
      {
        id: 'jf-17-transactional',
        number: 17,
        title: '@Transactional Propagation & Rollbacks',
        level: 'Core',
        subtopics: ['REQUIRED vs REQUIRES_NEW (pool exhaustion!)', 'rollbackFor checked exceptions trap', 'readOnly=true skips dirty checking', 'Never run HTTP/Kafka inside TX!'],
      },
      {
        id: 'jf-18-locking',
        number: 18,
        title: 'Optimistic (@Version) & Pessimistic Locks',
        level: 'Intermediate',
        subtopics: ['Preventing lost updates with @Version', 'Retry loop on OptimisticLockException', 'PESSIMISTIC_WRITE row locks & timeout', 'Deadlock-free lock acquisition order'],
      },
      {
        id: 'jf-19-batching',
        number: 19,
        title: 'Batch Inserts, Updates & StatelessSession',
        level: 'Advanced',
        subtopics: ['jdbc.batch_size + order_inserts/updates', 'Why IDENTITY breaks insert batching', 'PG reWriteBatchedInserts=true flag', 'StatelessSession for bulk ETL jobs'],
      },
      {
        id: 'jf-20-l2-cache',
        number: 20,
        title: 'Second-Level & Query Cache Caveats',
        level: 'Advanced',
        subtopics: ['Entity vs collection L2 caches', 'Read-only vs read-write strategies', 'Cluster invalidation & stale data risk', 'When Redis/Caffeine is clearer'],
      },
    ],
  },
  {
    id: 'jf-part-6-flyway',
    partNumber: 6,
    title: 'Part 6 · Flyway & Zero-Downtime Migrations',
    chapters: [
      {
        id: 'jf-21-flyway-basics',
        number: 21,
        title: 'Versioned SQL & Flyway Hygiene',
        level: 'Core',
        subtopics: ['V1__init.sql naming & immutability', 'flyway_schema_history & checksums', 'Repeatable (R__) views/functions', 'Clean separation of prod vs test seed'],
      },
      {
        id: 'jf-22-expand-contract',
        number: 22,
        title: 'Expand-and-Contract Pattern',
        level: 'Intermediate',
        subtopics: ['Why DROP/RENAME breaks rolling deploys', 'Add → dual-write → backfill → switch → drop', 'Multi-deploy schema evolution', 'Forward-fix vs risky down migrations'],
      },
      {
        id: 'jf-23-lock-safe-ddl',
        number: 23,
        title: 'Lock-Safe Postgres DDL in Flyway',
        level: 'Intermediate',
        subtopics: ['Non-tx scripts (CREATE INDEX CONCURRENTLY)', 'Setting lock_timeout & statement_timeout', 'NOT NULL via NOT VALID + VALIDATE', 'Online chunked data backfills'],
      },
      {
        id: 'jf-24-ci-drift',
        number: 24,
        title: 'Testing Migrations & Drift Detection',
        level: 'Core',
        subtopics: ['Running Flyway on fresh Testcontainers PG', 'Hibernate ddl-auto=validate catch net', 'Separate migration job vs app startup', 'Out-of-order & baseline pitfalls'],
      },
    ],
  },
];
