import type { RoadmapPart } from '../../types/notes';

export const SQL_ROADMAP_GROUPS = [
  { label: 'Design & Core SQL', partNumbers: [1, 2, 3] },
  { label: 'Analytics, Security & Craft', partNumbers: [4, 5] },
];

export const SQL_FOCUS_GUIDE = {
  focusFirst: [
    'Relational modeling, PK/FK/UNIQUE constraints, 1NF–BCNF & real schemas (Part 1)',
    'Logical execution order, JOINs, NULL 3-valued logic (`IS DISTINCT FROM`) & EXISTS vs IN (Parts 2–3)',
    'GROUP BY, STRING_AGG / GROUP_CONCAT, CTEs & Window Functions (`ROW_NUMBER`, `LAG`, `LAST_VALUE` frame!) (Part 4)',
  ],
  learnNext: [
    'TCL (`BEGIN`/`SAVEPOINT`/`COMMIT`), DCL (`GRANT`/`REVOKE`), Index intuition & dialect portability (Part 5)',
    '50 timed interview SQL drills (top-N per group, retention, overlapping bookings, gaps & islands)',
  ],
  avoid: [
    'Using `NOT IN` when the subquery/list can contain `NULL` (silently returns 0 rows under 3VL!)',
    'Using `FLOAT`/`DOUBLE` for money (use `DECIMAL`/`NUMERIC` or integer cents)',
    '`SELECT *` in production queries, `WHERE` filters that kill `LEFT JOIN`, or `OFFSET 100000`',
  ],
};

export const SQL_ROADMAP: RoadmapPart[] = [
  {
    id: 'sql-part-1-modeling',
    partNumber: 1,
    title: 'Part 1 · Relational Model & Normalization',
    chapters: [
      {
        id: 'sql-1-relational-basics',
        number: 1,
        title: 'Tables, Tuples, Keys & Schema Concepts',
        level: 'Core',
        subtopics: ['Relational algebra intuition', 'Super, candidate, primary & foreign keys', 'Surrogate vs natural vs composite keys', 'DDL vs DML vs DQL vs DCL vs TCL'],
      },
      {
        id: 'sql-2-normalization',
        number: 2,
        title: 'Functional Dependencies & 1NF–BCNF',
        level: 'Core',
        subtopics: ['Insertion, update & deletion anomalies', '1NF, 2NF, 3NF & BCNF step-by-step', 'Decomposing unnormalized spreadsheets', 'When controlled denormalization pays'],
      },
      {
        id: 'sql-3-relationships',
        number: 3,
        title: 'ER Modeling: 1:1, 1:N, M:N & Supertypes',
        level: 'Core',
        subtopics: ['Cardinality & optionality (0..1, 1..*)', 'Weak entities & join-table PK choices', 'Supertype/subtype & self-referencing trees', 'Avoiding circular FK traps'],
      },
      {
        id: 'sql-4-constraints',
        number: 4,
        title: 'Data Integrity & Constraints',
        level: 'Core',
        subtopics: ['NOT NULL, UNIQUE, CHECK & DEFAULT', 'ON DELETE CASCADE / RESTRICT / SET NULL', 'Why DB constraints beat app-only checks', 'Soft-delete uniqueness pitfalls'],
      },
      {
        id: 'sql-5-schema-patterns',
        number: 5,
        title: 'Real-World Schema Design Patterns',
        level: 'Intermediate',
        subtopics: ['Users, roles & auth accounts', 'Orders & price snapshots (no mutable joins!)', 'Bookings/schedules & interval modeling', 'Double-entry ledger & audit trails'],
      },
    ],
  },
  {
    id: 'sql-part-2-dml-order',
    partNumber: 2,
    title: 'Part 2 · CRUD, Data Types & Execution Order',
    chapters: [
      {
        id: 'sql-6-sql-types',
        number: 6,
        title: 'Portable SQL Types & Money Precision',
        level: 'Core',
        subtopics: ['INT/BIGINT, DECIMAL/NUMERIC & integer division (5/2)', 'BOOLEAN (PG vs MySQL TINYINT vs SQLite) & UUID/binary', 'CHAR/VARCHAR/TEXT, collation & || vs CONCAT', 'DATE/TIME/UTC TIMESTAMP (MySQL DATETIME) & SQLite STRICT'],
      },
      {
        id: 'sql-7-execution-order',
        number: 7,
        title: 'Logical Query Execution Order',
        level: 'Core',
        subtopics: ['FROM → JOIN → WHERE → GROUP BY → HAVING', 'Windows → QUALIFY → SELECT → DISTINCT → ORDER BY → LIMIT', 'Why SELECT aliases fail in WHERE', 'Order of window functions vs GROUP BY'],
      },
      {
        id: 'sql-8-null-logic',
        number: 8,
        title: 'NULL & Three-Valued Logic (3VL)',
        level: 'Core',
        subtopics: ['TRUE, FALSE & UNKNOWN truth tables', 'IS NULL & IS [NOT] DISTINCT FROM (MySQL <=>)', 'COALESCE, NULLIF (div/0!) & CASE WHEN', 'NULLS FIRST/LAST (PG/SQLite) & GROUP BY/UNIQUE NULLs'],
      },
      {
        id: 'sql-9-dml-safety',
        number: 9,
        title: 'Safe INSERT, UPDATE, DELETE & MERGE',
        level: 'Core',
        subtopics: ['Multi-row INSERT, RETURNING/OUTPUT & MERGE (not MySQL/SQLite)', 'Testing UPDATE/DELETE with SELECT first', 'Transactional DDL (PG/SQLite vs MySQL implicit commit!)', 'TRUNCATE vs DELETE vs DROP & expand-and-contract'],
      },
    ],
  },
  {
    id: 'sql-part-3-joins-sets',
    partNumber: 3,
    title: 'Part 3 · JOINs, Subqueries & Set Operations',
    chapters: [
      {
        id: 'sql-10-joins',
        number: 10,
        title: 'INNER, OUTER, CROSS & SELF JOINs',
        level: 'Core',
        subtopics: ['INNER/LEFT/RIGHT/FULL OUTER (no FULL in MySQL!)', 'Why WHERE kills a LEFT JOIN (move to ON!)', 'SELF, non-equi/range joins & USING vs NATURAL hazard', 'Detecting accidental fan-out duplicates'],
      },
      {
        id: 'sql-11-subqueries',
        number: 11,
        title: 'Scalar, Correlated & Derived Subqueries',
        level: 'Core',
        subtopics: ['Subqueries in SELECT, FROM & WHERE', 'Correlated vs non-correlated cost', 'ANY/ALL/SOME (not SQLite) & row-value (a, b) IN (...)', 'Refactoring nested queries cleanly'],
      },
      {
        id: 'sql-12-exists-in',
        number: 12,
        title: 'EXISTS vs IN & Anti-Join Patterns',
        level: 'Core',
        subtopics: ['Semi-joins (EXISTS) & anti-joins (NOT EXISTS)', 'Why NOT IN + NULL returns 0 rows!', 'LEFT JOIN ... WHERE right.id IS NULL', 'Choosing EXISTS vs JOIN safely'],
      },
      {
        id: 'sql-13-set-ops',
        number: 13,
        title: 'UNION, INTERSECT & EXCEPT',
        level: 'Core',
        subtopics: ['UNION (dedup cost) vs UNION ALL', 'Column type/count rules & ORDER BY/LIMIT scope', 'INTERSECT & EXCEPT (MySQL 8.0.31+; Oracle MINUS)', 'NULL equality in set ops & reconciliation'],
      },
    ],
  },
  {
    id: 'sql-part-4-agg-windows',
    partNumber: 4,
    title: 'Part 4 · Aggregations, CTEs & Window Functions',
    chapters: [
      {
        id: 'sql-14-group-by',
        number: 14,
        title: 'GROUP BY, HAVING & String Aggregates',
        level: 'Core',
        subtopics: ['COUNT(*)/COUNT(col)/DISTINCT & AVG ignores NULL', 'ONLY_FULL_GROUP_BY & non-aggregated column rule', 'SUM(CASE WHEN) & FILTER (WHERE) (PG/SQLite only)', 'STRING_AGG/GROUP_CONCAT & ROLLUP/CUBE (not SQLite)'],
      },
      {
        id: 'sql-15-ctes',
        number: 15,
        title: 'CTEs & Recursive Queries',
        level: 'Intermediate',
        subtopics: ['Modular WITH pipelines & materialization-fence note', 'WITH RECURSIVE (MSSQL omits RECURSIVE)', 'Generating date/number series', 'Preventing infinite recursion cycles'],
      },
      {
        id: 'sql-16-window-ranking',
        number: 16,
        title: 'Ranking, Top-N & QUALIFY',
        level: 'Intermediate',
        subtopics: ['OVER (PARTITION BY ... ORDER BY ...)', 'ROW_NUMBER (tie-breaker!), RANK & DENSE_RANK', 'NTILE, PERCENT_RANK & PERCENTILE_CONT (not MySQL/SQLite)', 'Top-N per group (CTE vs QUALIFY in DuckDB/Snowflake/BQ)'],
      },
      {
        id: 'sql-17-window-frames',
        number: 17,
        title: 'LAG/LEAD, LAST_VALUE Trap & Frames',
        level: 'Intermediate',
        subtopics: ['LAG/LEAD deltas & IGNORE NULLS portability', 'FIRST_VALUE / LAST_VALUE default frame bug!', 'ROWS, RANGE (peer merge!) & GROUPS frames', 'Running totals, moving avgs & gaps/islands'],
      },
    ],
  },
  {
    id: 'sql-part-5-acid-craft',
    partNumber: 5,
    title: 'Part 5 · ACID, TCL/DCL, Indexes & Dialects',
    chapters: [
      {
        id: 'sql-18-acid-isolation',
        number: 18,
        title: 'ACID & ANSI Isolation Levels',
        level: 'Core',
        subtopics: ['Atomicity, Consistency, Isolation, Durability', 'Dirty/non-repeatable/phantom reads & MVCC vs ANSI', 'Optimistic (version) vs pessimistic (FOR UPDATE) locks', 'Lost updates & write skew intuition'],
      },
      {
        id: 'sql-19-index-tcl-dcl',
        number: 19,
        title: 'Index Basics, TCL, DCL & Dialects',
        level: 'Core',
        subtopics: ['Indexes: leftmost-prefix, FK auto-index diff & basic EXPLAIN', 'TCL: BEGIN/COMMIT/ROLLBACK/SAVEPOINT & autocommit', 'DCL: GRANT/REVOKE least privilege (SQLite has no DCL)', 'Dialects: PG vs MySQL vs SQLite vs MSSQL'],
      },
      {
        id: 'sql-20-views-procs',
        number: 20,
        title: 'Views, Stored Procedures & Triggers',
        level: 'Intermediate',
        subtopics: ['Views (WITH CHECK OPTION) & materialized views (PG/Oracle)', 'When triggers help vs hide magic bugs', 'Stored procs vs app-layer logic trade-offs', 'SQLi defense: bind params + allowlist identifiers'],
      },
      {
        id: 'sql-21-sargable-paging',
        number: 21,
        title: 'Sargable Queries & Pagination Patterns',
        level: 'Intermediate',
        subtopics: ['Avoid functions/implicit casts on indexed columns', "LIKE 'prefix%' vs '%suffix' & date ranges (>= start AND < next)", 'Keyset cursor (created_at, id) vs OFFSET paging', 'Avoiding SELECT * & huge IN lists'],
      },
      {
        id: 'sql-22-interview-drills',
        number: 22,
        title: 'Classic Backend & Interview SQL Drills',
        level: 'Core',
        subtopics: ['Nth highest value & deduping rows', 'User retention cohorts & funnels', 'Finding overlapping bookings/intervals', 'Double-entry balance reconciliation'],
      },
    ],
  },
];
