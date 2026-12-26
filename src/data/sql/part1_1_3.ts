import type { ChapterLesson } from '../../types/notes';

export const SQL_PART1_1_3: Record<string, ChapterLesson> = {
  'sql-1-relational-basics': {
    chapterId: 'sql-1-relational-basics',
    summary:
      'Build a rock-solid mental model of tables, rows, columns, relational algebra (selection, projection, join), every key type (Super, Candidate, Primary, Alternate, Foreign, Surrogate vs Natural), and all 5 SQL sublanguages (DDL, DML, DQL, DCL, TCL).',
    readTime: '13 min read',
    javaVersions: 'ANSI SQL · PG / MySQL / SQLite',
    blocks: [
      { type: 'heading', id: 'relational-model', text: 'Tables, tuples, domains & relational algebra intuition' },
      {
        type: 'paragraph',
        text: 'In the **relational model** (Edgar F. Codd, 1970), data lives in **relations** (tables) organized inside **schema namespaces** (`catalog.schema.table`). Each table has **degree/arity** (number of columns/attributes, each with a strict value **domain**) and **cardinality** (number of unordered **tuples/rows** — **no guaranteed row order without `ORDER BY`!**). `NULL` marks a missing or unknown value, not zero or empty string. Core SQL queries map onto **relational algebra**: **selection** (`σ`, `WHERE`), **projection** (`π`, `SELECT col1, col2`), **rename** (`ρ`, `AS`), **join** (`⋈`, `JOIN`), and **set ops** (`UNION`, `INTERSECT`, `EXCEPT`). (Features like `ORDER BY`, `LIMIT`, window functions, and bag duplicates extend pure set algebra.)',
      },
      { type: 'heading', id: 'keys-hierarchy', text: 'Superkey, Candidate, Primary, Alternate & Foreign keys' },
      {
        type: 'diagram',
        variant: 'sql-keys-hierarchy',
        title: 'Interactive SQL Keys Hierarchy',
        caption: 'Compare Superkey, Candidate Key, Primary Key, Alternate Key (UNIQUE), and Foreign Key on a real users/orders schema.',
      },
      { type: 'heading', id: 'surrogate-vs-natural', text: 'Surrogate vs natural vs composite primary keys' },
      {
        type: 'table',
        headers: ['Key strategy', 'Example', 'Pros & trade-offs'],
        rows: [
          ['**Surrogate PK**', '`id INT/BIGINT` / `UUIDv7`', '**Immutable**, compact (`INT` 4 B, `BIGINT` 8 B, `UUID` 16 B). Trade-off: sequential `BIGINT` allows row-count enumeration; `UUIDv7` exposes a 48-bit creation timestamp (and isn’t a native type in MySQL/SQLite).'],
          ['**Natural PK**', '`email`, `isbn`, `country_code`', 'Meaningful without extra join, **but** mutable natural values (`email`!) cascade painful updates — fine for stable ISO codes (`"IN"`, `"US"`)!'],
          ['**Composite PK**', '`(order_id, product_id)`', 'Enforces uniqueness natively for **M:N join tables** (add a separate index on `(product_id)` if querying in reverse!).'],
        ],
      },
      { type: 'heading', id: 'sql-sublanguages', text: 'The 5 SQL sublanguages (DDL, DML, DQL, DCL, TCL)' },
      {
        type: 'code',
        title: 'RelationalBasics.sql',
        language: 'sql',
        code: `-- DDL (Data Definition Language): defines schema structure
CREATE TABLE users (
    id         BIGINT PRIMARY KEY,
    email      VARCHAR(255) NOT NULL UNIQUE, -- Alternate key (candidate key)
    full_name  VARCHAR(120) NOT NULL,
    created_at TEXT NOT NULL -- ISO-8601 UTC (use TIMESTAMPTZ in PG, DATETIME in MySQL)
);

CREATE TABLE orders (
    id          BIGINT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    total_cents BIGINT NOT NULL,
    status      VARCHAR(20) NOT NULL,
    CONSTRAINT chk_orders_total CHECK (total_cents >= 0),
    -- Table-level FK works in PG, MySQL <= 8.4/9.0, SQLite & MSSQL!
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- DML (Data Manipulation Language): inserts/updates/deletes rows
INSERT INTO users (id, email, full_name, created_at) VALUES
    (1, 'alice@example.com', 'Alice Rao', '2026-01-10T09:00:00Z'),
    (2, 'bob@example.com',   'Bob Sen',   '2026-01-11T10:30:00Z');

INSERT INTO orders (id, user_id, total_cents, status) VALUES
    (101, 1, 2499, 'PAID'),
    (102, 1,  999, 'PENDING');

-- DQL (Data Query Language): projection (SELECT) + selection (WHERE) + join
SELECT u.full_name, o.id AS order_id, o.total_cents
FROM users u
JOIN orders o ON o.user_id = u.id
WHERE o.status = 'PAID'
ORDER BY o.id;
-- Output: Alice Rao | 101 | 2499

-- TCL (Transaction Control): BEGIN / COMMIT / ROLLBACK / SAVEPOINT
-- DCL (Data Control):        GRANT SELECT ON orders TO readonly_role; REVOKE ...;`,
      },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'A table is an UNORDERED set/bag — never rely on insertion order!',
        body: 'Without an explicit **`ORDER BY`**, SQL databases are legally allowed to return rows in **any** order (and updates, compaction/`VACUUM`, or parallel scans routinely change physical order!). Note also that SQL tables are technically **multisets (bags)** rather than strict mathematical sets — unless you enforce a `PRIMARY KEY` or `UNIQUE` constraint, duplicate rows are allowed.',
      },
      {
        type: 'qa',
        title: 'Self-check: Tables, keys & SQL sublanguages',
        items: [
          {
            question: 'What distinguishes a Candidate Key from a Superkey?',
            answer: 'A Superkey is any set of columns that uniquely identifies a row (it may include extra columns like {id, email}). A Candidate Key is a MINIMAL superkey — removing any column from it breaks uniqueness.',
          },
          {
            question: 'Why is email usually kept as a UNIQUE alternate key instead of the Primary Key?',
            answer: 'Users change their email address. If email were the PK, every foreign key across orders, sessions, and logs would have to update; an immutable surrogate ID keeps references stable.',
          },
          {
            question: 'Which SQL sublanguage contains GRANT and REVOKE vs COMMIT and ROLLBACK?',
            answer: 'GRANT and REVOKE are DCL (Data Control Language, managing permissions). COMMIT, ROLLBACK, and SAVEPOINT are TCL (Transaction Control Language). Note: strict ANSI SQL groups SELECT inside DML, though courses commonly list it separately as DQL.',
          },
          {
            question: 'Why can SELECT * FROM users return rows in a different order after an UPDATE?',
            answer: 'Relations have no inherent row order. Only an explicit ORDER BY clause guarantees deterministic result ordering.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Rows have **no guaranteed order** without `ORDER BY`; enforce row identity with a `PRIMARY KEY`.',
          'Keys: `Superkey` ⊇ `Candidate` → 1 chosen `Primary Key` + remaining `UNIQUE` alternate keys; `Foreign Key` links tables.',
          'Prefer immutable **surrogate PKs** (`BIGINT`/`UUIDv7`) on entity tables and **composite PKs** on pure join tables.',
          '5 sublanguages: **DDL** (schema), **DML** (rows), **DQL** (`SELECT`), **DCL** (`GRANT`/`REVOKE`), **TCL** (`COMMIT`/`ROLLBACK`).',
        ],
      },
    ],
  },

  'sql-2-normalization': {
    chapterId: 'sql-2-normalization',
    summary:
      'Normalization eliminates duplicate facts and the three classic anomalies (insertion, update, deletion). Master functional dependencies, step-by-step decomposition through 1NF, 2NF, 3NF, and BCNF, and when controlled denormalization is smart.',
    readTime: '14 min read',
    javaVersions: 'ANSI SQL · DBMS Core',
    blocks: [
      { type: 'heading', id: 'three-anomalies', text: 'The 3 anomalies of bad table design' },
      {
        type: 'table',
        headers: ['Anomaly', 'What breaks in a flat spreadsheet table', 'Example'],
        rows: [
          ['**Insertion**', 'Cannot record one fact without inventing another', 'Cannot add a brand-new `Product` until at least 1 `Order` buys it!'],
          ['**Update**', 'Same fact repeated in N rows — partial update corrupts truth', 'Alice changes city on 1 row, leaving 4 old order rows showing stale city!'],
          ['**Deletion**', 'Deleting one row accidentally erases unrelated data', 'Deleting the last `Enrollment` wipes out the `Course` title and fee!'],
        ],
      },
      { type: 'heading', id: 'functional-dependencies', text: 'Functional dependencies (X → Y) & 1NF → BCNF' },
      {
        type: 'paragraph',
        text: 'A **functional dependency `X → Y`** means: knowing `X` uniquely determines `Y` (e.g., `zip_code → city` as a classic textbook simplification, though real postal codes can span towns; `order_id → customer_id`). Every normal form simply removes one bad kind of dependency — step through the interactive transformation below!',
      },
      {
        type: 'diagram',
        variant: 'sql-normalization-steps',
        title: 'Interactive 0NF → 1NF → 2NF → 3NF → BCNF Decomposition',
        caption: 'Walk an unnormalized order spreadsheet step by step until every anomaly disappears.',
      },
      { type: 'heading', id: 'normalized-sql-demo', text: 'Decomposed 3NF schema in runnable SQL' },
      {
        type: 'code',
        title: 'Normalized3NF.sql',
        language: 'sql',
        code: `CREATE TABLE zip_codes (
    zip_code VARCHAR(12)  PRIMARY KEY,
    city     VARCHAR(100) NOT NULL,
    state    VARCHAR(60)  NOT NULL
);

CREATE TABLE customers (
    id       BIGINT PRIMARY KEY,
    name     VARCHAR(120) NOT NULL,
    zip_code VARCHAR(12)  NOT NULL,
    CONSTRAINT fk_customers_zip FOREIGN KEY (zip_code) REFERENCES zip_codes(zip_code)
);

CREATE TABLE products (
    id            BIGINT PRIMARY KEY,
    sku           VARCHAR(40) NOT NULL UNIQUE,
    current_price DECIMAL(10, 2) NOT NULL,
    CONSTRAINT chk_products_price CHECK (current_price >= 0)
);

CREATE TABLE orders (
    id          BIGINT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Composite PK (order_id, product_id) + INTENTIONAL unit_price_snapshot!
CREATE TABLE order_items (
    order_id            BIGINT NOT NULL,
    product_id          BIGINT NOT NULL,
    qty                 INT NOT NULL,
    unit_price_snapshot DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (order_id, product_id),
    CONSTRAINT fk_items_order   FOREIGN KEY (order_id)   REFERENCES orders(id),
    CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT chk_items_qty    CHECK (qty > 0),
    CONSTRAINT chk_items_price  CHECK (unit_price_snapshot >= 0)
);

INSERT INTO zip_codes VALUES ('560001', 'Bengaluru', 'KA');
INSERT INTO customers VALUES (1, 'Asha Nair', '560001');
INSERT INTO products  VALUES (10, 'BK-JAVA', 599.00);
INSERT INTO orders    VALUES (100, 1);
INSERT INTO order_items VALUES (100, 10, 2, 599.00);

-- Reconstruct full invoice via joins — zero update anomalies!
SELECT o.id AS order_id, c.name, z.city, p.sku, oi.qty,
       oi.qty * oi.unit_price_snapshot AS line_total
FROM orders o
JOIN customers c   ON c.id = o.customer_id
JOIN zip_codes z   ON z.zip_code = c.zip_code
JOIN order_items oi ON oi.order_id = o.id
JOIN products p    ON p.id = oi.product_id;
-- Output: 100 | Asha Nair | Bengaluru | BK-JAVA | 2 | 1198.00`,
      },
      { type: 'heading', id: 'denormalization', text: '3NF vs BCNF & when denormalization is RIGHT' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Normalize to 3NF/BCNF first — denormalize ONLY with measured proof!',
        body: 'In interviews, know the one-line mnemonic for 3NF: "Every non-key attribute depends on **the key (1NF — atomic values & key)**, **the whole key (2NF)**, and **nothing but the key (3NF)**." **BCNF** tightens this to: for every non-trivial FD `X → Y`, `X` must be a superkey. Decomposition trade-off: **3NF always achieves both lossless-join and dependency preservation**, whereas **BCNF** guarantees lossless-join but may lose dependency preservation (and **4NF** removes independent multivalued dependencies). Two **good** reasons to keep redundant/snapshot columns: **(1) historical facts** (`order_items.unit_price_snapshot` must NOT change when catalog prices rise!) and **(2) measured read bottlenecks** (e.g., caching `order_total_cents`).',
      },
      {
        type: 'qa',
        title: 'Self-check: Normalization (1NF–BCNF)',
        items: [
          {
            question: 'What is a partial dependency, and which normal form removes it?',
            answer: 'A partial dependency occurs when a non-prime attribute depends on only PART of ANY composite candidate key (not only the chosen PK — e.g., product_name depending only on product_id inside (order_id, product_id)). 2NF removes partial dependencies.',
          },
          {
            question: 'What is a transitive dependency, and which normal form removes it?',
            answer: 'When a non-key column determines another non-key column (customer_id -> zip_code -> city). 3NF eliminates transitive dependencies.',
          },
          {
            question: 'Is storing unit_price_snapshot on order_items a normalization mistake?',
            answer: 'No! The price paid AT checkout is a distinct historical fact from products.current_price — they do not share a functional dependency.',
          },
          {
            question: 'How does BCNF differ from 3NF?',
            answer: '3NF allows X -> Y if Y is a prime attribute (part of a candidate key). BCNF forbids that too: for every non-trivial functional dependency X -> Y, X MUST be a superkey.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '**1NF**: atomic single values, no repeating groups/CSV strings.',
          '**2NF**: 1NF + no **partial** dependencies of non-prime attributes on part of **any candidate key**.',
          '**3NF**: 2NF + no **transitive** (`non-key → non-key`) dependencies; **BCNF**: every determinant is a superkey.',
          'Always snapshot **historical values** (prices, tax rates, shipping address) on order/invoice rows!',
        ],
      },
    ],
  },

  'sql-3-relationships': {
    chapterId: 'sql-3-relationships',
    summary:
      'Translate real-world requirements into clean ER models: 1:1, 1:N, and M:N relationships, cardinality & optionality (0..1 vs 1..*), weak entities, join-table PK choices, supertype/subtype inheritance, and self-referencing trees.',
    readTime: '12 min read',
    javaVersions: 'ANSI SQL · PG / MySQL / SQLite',
    blocks: [
      { type: 'heading', id: 'cardinality-fk', text: 'Cardinality, optionality & where the Foreign Key goes' },
      {
        type: 'table',
        headers: ['Relationship', 'Optionality example', 'Where to place the FK'],
        rows: [
          ['**1:1** (`user ↔ user_profile`)', '`1` to `0..1`', 'Put `user_id` as **PK + FK** (or `UNIQUE NOT NULL FK`) on the *optional/child* table (`user_profile`).'],
          ['**1:N** (`customer → orders`)', '`1` to `0..*`', 'Put `customer_id FK` on the **N (many) side** (`orders`). Never store an `order_ids` array on `customers`!'],
          ['**M:N** (`students ↔ courses`)', '`0..*` to `0..*`', 'Create an **associative / join table** (`enrollments`) holding FKs to **both** sides!'],
          ['**Self-referencing** (`employees`)', '`0..1` manager to `0..*` reports', 'Nullable `manager_id REFERENCES employees(id)` (CEO has `NULL`!).'],
        ],
      },
      { type: 'heading', id: 'weak-and-join-pk', text: 'Weak entities & join-table PK choice (composite vs surrogate)' },
      {
        type: 'paragraph',
        text: 'A **weak entity** cannot be uniquely identified without its owner (e.g., `order_items` or `lesson_steps` — step `#2` only makes sense inside a specific lesson!). **Optionality** matters too: `0..1` allows `NULL` (optional manager), while `1..*` **mandatory participation** requires every parent to have at least one child (enforced via transactions or deferred triggers — plain FKs only guarantee the *child* has a parent!). On a pure **join table** (`post_tags(post_id, tag_id)`), use a **composite `PRIMARY KEY (post_id, tag_id)`**. For subtypes, choose between **Single-Table** (nullable subtype cols, fastest reads), **Class-Table** (normalized, shown below), or **Concrete-Table** (separate tables, harder cross-type FKs). Avoid the **polymorphic FK anti-pattern** (`target_type` + `target_id` with zero DB referential integrity!).',
      },
      { type: 'heading', id: 'supertypes-demo', text: 'Supertype / subtype modeling & self-referencing SQL' },
      {
        type: 'code',
        title: 'RelationshipsDemo.sql',
        language: 'sql',
        code: `-- 1:N + Self-referencing tree (CHECK stops 1-hop self-loops; multi-hop cycles need app/trigger!)
CREATE TABLE employees (
    id         BIGINT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    manager_id BIGINT,
    CONSTRAINT chk_emp_not_self CHECK (manager_id <> id),
    CONSTRAINT fk_emp_manager   FOREIGN KEY (manager_id) REFERENCES employees(id)
);

-- M:N join table with payload + composite PK (prevents duplicate tags!)
CREATE TABLE posts (id BIGINT PRIMARY KEY, title VARCHAR(200) NOT NULL);
CREATE TABLE tags  (id BIGINT PRIMARY KEY, slug  VARCHAR(50)  NOT NULL UNIQUE);
CREATE TABLE post_tags (
    post_id   BIGINT NOT NULL,
    tag_id    BIGINT NOT NULL,
    tagged_at TEXT   NOT NULL, -- ISO-8601 UTC (TIMESTAMPTZ in PG)
    PRIMARY KEY (post_id, tag_id),
    CONSTRAINT fk_pt_post FOREIGN KEY (post_id) REFERENCES posts(id),
    CONSTRAINT fk_pt_tag  FOREIGN KEY (tag_id)  REFERENCES tags(id)
);

-- Class-table supertype/subtype with composite FK preventing cross-subtype corruption!
CREATE TABLE payments (
    id           BIGINT PRIMARY KEY,
    amount_cents BIGINT NOT NULL,
    method       VARCHAR(10) NOT NULL,
    CONSTRAINT chk_pay_amt    CHECK (amount_cents > 0),
    CONSTRAINT chk_pay_method CHECK (method IN ('CARD', 'UPI')),
    CONSTRAINT uq_pay_id_meth UNIQUE (id, method)
);
CREATE TABLE card_payments (
    payment_id BIGINT PRIMARY KEY,
    method     VARCHAR(10) NOT NULL DEFAULT 'CARD',
    last4      CHAR(4) NOT NULL,
    CONSTRAINT chk_cp_method CHECK (method = 'CARD'),
    CONSTRAINT fk_cp_payment FOREIGN KEY (payment_id, method) REFERENCES payments(id, method)
);

INSERT INTO employees VALUES (1, 'Maya', NULL), (2, 'Dev', 1), (3, 'Riya', 1);
INSERT INTO posts VALUES (10, 'SQL Keys');
INSERT INTO tags  VALUES (1, 'sql'), (2, 'dbms');
INSERT INTO post_tags VALUES (10, 1, '2026-01-10T09:00:00Z'), (10, 2, '2026-01-10T09:01:00Z');
INSERT INTO payments VALUES (500, 1500, 'CARD');
INSERT INTO card_payments VALUES (500, 'CARD', '4242');

SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;
-- Output: Maya | NULL, Dev | Maya, Riya | Maya`,
      },
      { type: 'heading', id: 'circular-fk-gotcha', text: 'Avoiding circular foreign key traps' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Mutual NOT NULL foreign keys lock you into a chicken-and-egg insert!',
        body: 'If `departments.head_id` is `NOT NULL FK → employees(id)` AND `employees.dept_id` is `NOT NULL FK → departments(id)`, **you can never insert the first row into either table** without deferrable constraints (supported in PostgreSQL/Oracle/SQLite — **NOT** MySQL InnoDB!). Break the cycle cleanly: make `departments.head_id` **nullable** (or store role assignments in a separate `department_heads` link table).',
      },
      {
        type: 'qa',
        title: 'Self-check: ER modeling & relationships',
        items: [
          {
            question: 'In a 1:N relationship between departments and employees, which table holds the foreign key?',
            answer: 'The N (many) side — employees.department_id REFERENCES departments(id). Storing a list of employee IDs inside departments violates 1NF.',
          },
          {
            question: 'When should a join table use a composite PK vs a surrogate id?',
            answer: 'Use a composite PK (a_id, b_id) for pure unique links (like post_tags). Add a surrogate id when other tables reference that join row directly or when duplicate (a_id, b_id) pairs are valid across time/terms.',
          },
          {
            question: 'How do you break a circular NOT NULL foreign-key cycle between two tables?',
            answer: 'Make one side nullable (e.g., departments.head_id NULL) or extract the optional role into a separate associative table.',
          },
          {
            question: 'What is a supertype/subtype (class-table inheritance) schema?',
            answer: 'Shared columns live in a parent table (payments) while subtype-specific columns live in child tables whose PK is also an FK to the parent (card_payments.payment_id).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '**1:1**: FK + `UNIQUE` (or shared PK); **1:N**: FK on N side; **M:N**: join table with both FKs.',
          'Pure join tables → **composite PK `(a_id, b_id)`**; weak entities inherit their owner’s key.',
          'Use **nullable `manager_id`** for trees and break circular `NOT NULL` FK cycles with a separate link table.',
        ],
      },
    ],
  },
};
