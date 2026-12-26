import type { ChapterLesson } from '../../types/notes';

export const SQL_PART1_4_5: Record<string, ChapterLesson> = {
  'sql-4-constraints': {
    chapterId: 'sql-4-constraints',
    summary:
      'Application validation alone breaks under race conditions, scripts, and multiple services. Let the database guard invariants permanently using NOT NULL, UNIQUE, CHECK, DEFAULT, and safe foreign-key ON DELETE actions — plus soft-delete uniqueness fixes.',
    readTime: '12 min read',
    javaVersions: 'ANSI SQL · PG / MySQL / SQLite',
    blocks: [
      { type: 'heading', id: 'why-db-constraints', text: 'Why DB constraints beat app-only validation' },
      {
        type: 'paragraph',
        text: 'Two concurrent HTTP requests checking `if (repo.findByEmail(email).isEmpty())` **both pass** and insert duplicate users! Admin scripts, batch jobs, and future microservices also bypass your Java validation. **Database constraints are the final atomic line of defense** — enforce `NOT NULL`, `UNIQUE`, `CHECK` (note: passes on `TRUE` **or `UNKNOWN`/`NULL`**, and cannot run subqueries or cross-row checks!), `FOREIGN KEY` (both `ON DELETE` and `ON UPDATE`!), and map violations cleanly to `409 Conflict` / `400 Bad Request`. **Portability note:** MySQL ≤ 8.4 silently ignores *inline* column `REFERENCES` (always use table-level `CONSTRAINT ... FOREIGN KEY`!), MySQL < 8.0.16 ignores `CHECK`, and **SQLite disables FKs by default** until you run `PRAGMA foreign_keys = ON;` on every connection! Also watch case sensitivity: `UNIQUE (email)` is case-sensitive in PG/SQLite, but case-insensitive under MySQL’s default `utf8mb4_0900_ai_ci` collation.',
      },
      { type: 'heading', id: 'fk-on-delete', text: 'Foreign key ON DELETE referential actions' },
      {
        type: 'diagram',
        variant: 'sql-fk-actions',
        title: 'Interactive Foreign Key ON DELETE Simulator',
        caption: 'Compare RESTRICT/NO ACTION, CASCADE, SET NULL, and SET DEFAULT when deleting a parent row.',
      },
      { type: 'heading', id: 'constraints-demo', text: 'Defensive table constraints in action' },
      {
        type: 'code',
        title: 'ConstraintsDemo.sql',
        language: 'sql',
        code: `CREATE TABLE accounts (
    id            BIGINT PRIMARY KEY,
    email         VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'USER',
    balance_cents BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uq_accounts_email   UNIQUE (email),
    CONSTRAINT chk_accounts_role   CHECK (role IN ('USER', 'ADMIN')),
    CONSTRAINT chk_accounts_bal    CHECK (balance_cents >= 0)
);

CREATE TABLE sessions (
    token_hash CHAR(64) PRIMARY KEY,
    account_id BIGINT NOT NULL,
    CONSTRAINT fk_sessions_account FOREIGN KEY (account_id)
        REFERENCES accounts(id) ON DELETE CASCADE -- Owned ephemeral data
);

CREATE TABLE invoices (
    id           BIGINT PRIMARY KEY,
    account_id   BIGINT NOT NULL,
    start_date   DATE NOT NULL,
    end_date     DATE NOT NULL,
    amount_cents BIGINT NOT NULL,
    CONSTRAINT fk_invoices_account FOREIGN KEY (account_id)
        REFERENCES accounts(id) ON DELETE RESTRICT, -- Protect financial history!
    CONSTRAINT chk_invoices_amount CHECK (amount_cents > 0),
    CONSTRAINT chk_invoices_dates  CHECK (end_date >= start_date)
);

INSERT INTO accounts (id, email, balance_cents) VALUES (1, 'nina@example.com', 5000);
INSERT INTO sessions VALUES ('abc123', 1);
INSERT INTO invoices VALUES (10, 1, '2026-01-01', '2026-01-31', 1200);

SELECT id, email, role, balance_cents FROM accounts;
-- Output: 1 | nina@example.com | USER | 5000`,
      },
      { type: 'heading', id: 'soft-delete-unique', text: 'The soft-delete + UNIQUE trap (and how to fix it)' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'A plain UNIQUE (email) breaks re-registration after soft delete!',
        body: 'If you mark a deleted user with `deleted_at = NOW()`, plain `UNIQUE (email)` **blocks that user from ever signing up again** — AND in standard SQL, **`UNIQUE` treats `NULL`s as distinct** (so `UNIQUE (email, deleted_at)` allows *duplicate active users* where `deleted_at IS NULL`!!). **Clean fix (PG/SQLite):** partial unique index `CREATE UNIQUE INDEX uq_active_email ON accounts(email) WHERE deleted_at IS NULL;`. **MySQL 8.0+ (no partial indexes):** use a functional unique index `CREATE UNIQUE INDEX uq_active_email ON accounts ((CASE WHEN deleted_at IS NULL THEN email END));` (or a generated column). Note: PG 15+ `UNIQUE NULLS NOT DISTINCT` is great for nullable scopes like `(tenant_id, slug)`, NOT soft deletes — two bulk soft deletes sharing the same timestamp would collide!',
      },
      {
        type: 'qa',
        title: 'Self-check: Data integrity & constraints',
        items: [
          {
            question: 'Why does checking "does email exist?" in Java before INSERT still allow duplicates?',
            answer: 'Check-then-act race condition: two concurrent requests can both observe zero rows before either commits. A database UNIQUE constraint enforces uniqueness atomically.',
          },
          {
            question: 'What happens if you add UNIQUE (email, deleted_at) and insert two active rows with deleted_at = NULL?',
            answer: 'In standard SQL (and default PostgreSQL/MySQL/SQLite), NULL != NULL inside UNIQUE constraints, so BOTH duplicate active rows are allowed! Use a partial unique index WHERE deleted_at IS NULL instead.',
          },
          {
            question: 'Why should invoices.account_id use ON DELETE RESTRICT instead of CASCADE?',
            answer: 'CASCADE would silently wipe out legally required financial history if someone deletes an account row.',
          },
          {
            question: 'Does a CHECK constraint reject a row when the check expression evaluates to UNKNOWN (because a column is NULL)?',
            answer: 'No! CHECK constraints pass on TRUE OR UNKNOWN — they only fail on FALSE. Combine CHECK with NOT NULL when a value is required.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'Enforce **`NOT NULL`, `UNIQUE`, `CHECK`, and `FOREIGN KEY`** in the database (race-proof final guard!).',
          '**Name constraints** (`uq_accounts_email`, `chk_balance`) for clean debugging & migrations.',
          'Remember: `CHECK` allows `NULL`/`UNKNOWN`; `ON DELETE CASCADE` is for owned ephemeral rows — **protect financial rows with `RESTRICT`**.',
          'Fix soft-delete uniqueness with a **partial unique index** (`WHERE deleted_at IS NULL`).',
        ],
      },
    ],
  },

  'sql-5-schema-patterns': {
    chapterId: 'sql-5-schema-patterns',
    summary:
      'Bridge textbook normalization to real backend schemas. Design four interview- and production-classic patterns from scratch: Auth Accounts/Roles, Immutable Order Snapshots, Booking Intervals, and a Double-Entry Payments Ledger with Audit Trails.',
    readTime: '14 min read',
    javaVersions: 'ANSI SQL · PG / MySQL / SQLite',
    blocks: [
      { type: 'heading', id: 'pattern-catalog', text: 'The 4 backend schema patterns you will build repeatedly' },
      {
        type: 'table',
        headers: ['Domain', 'Core tables', 'Key invariant to lock down'],
        rows: [
          ['**Users & Auth**', '`users`, `user_identities`, `roles`, `user_roles`, `refresh_tokens`', 'Store **hashed** tokens/passwords only; `UNIQUE (provider, provider_sub)` for OAuth'],
          ['**E-Commerce Orders**', '`products`, `orders`, `order_items`', '**Snapshot** `title`, `unit_price_cents` & `shipping_address` at checkout (never join mutable catalog!)'],
          ['**Bookings / Schedules**', '`resources`, `bookings (start_at, end_at, status)`', '`CHECK (end_at > start_at)` + overlap guard (`EXCLUDE USING gist` in PG with `btree_gist`, excluding `CANCELLED`; locking/range check in MySQL/SQLite)'],
          ['**Double-Entry Ledger**', '`ledger_accounts`, `journal_entries`, `ledger_lines`', 'Append-only (revoke `UPDATE`/`DELETE`!); every entry’s debits == credits **per `(entry_id, currency)`**'],
          ['**Multi-Tenant SaaS**', '`tenants`, scoped tables w/ `tenant_id`', 'Include `tenant_id` in **composite FKs `(tenant_id, ref_id)`** so Tenant A can never link Tenant B’s rows!'],
        ],
      },
      { type: 'heading', id: 'ledger-and-orders-demo', text: 'Immutable order snapshot + double-entry ledger SQL' },
      {
        type: 'code',
        title: 'RealWorldSchemas.sql',
        language: 'sql',
        code: `-- 1. Order snapshot: copy title & unit_price_cents at checkout (immune to catalog edits!)
CREATE TABLE orders (
    id              BIGINT PRIMARY KEY,
    currency        CHAR(3) NOT NULL,
    shipping_city   VARCHAR(100) NOT NULL,
    placed_at       TEXT NOT NULL -- ISO-8601 UTC (TIMESTAMPTZ in PG, DATETIME in MySQL)
);
CREATE TABLE order_items (
    order_id         BIGINT NOT NULL,
    sku_snapshot     VARCHAR(40) NOT NULL,
    title_snapshot   VARCHAR(150) NOT NULL,
    unit_price_cents BIGINT NOT NULL,
    qty              INT NOT NULL,
    PRIMARY KEY (order_id, sku_snapshot),
    CONSTRAINT chk_oi_qty_price CHECK (qty > 0 AND unit_price_cents >= 0),
    CONSTRAINT fk_oi_ord   FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE RESTRICT
);

-- 2. Double-entry ledger: append-only lines (revoke UPDATE/DELETE in prod!)
--    NOTE: SQL CHECK cannot sum across rows — enforce balance via tx gate, deferred trigger, + reconciliation job!
CREATE TABLE ledger_accounts (
    id       BIGINT PRIMARY KEY,
    code     VARCHAR(40) NOT NULL UNIQUE,
    currency CHAR(3)     NOT NULL
);

CREATE TABLE journal_entries (
    id              BIGINT PRIMARY KEY,
    idempotency_key VARCHAR(100) NOT NULL UNIQUE, -- blocks duplicate retries!
    description     VARCHAR(255) NOT NULL,
    posted_at       TEXT NOT NULL -- ISO-8601 UTC (TIMESTAMPTZ in PG, DATETIME in MySQL)
);

CREATE TABLE ledger_lines (
    id            BIGINT PRIMARY KEY,
    entry_id      BIGINT NOT NULL,
    account_id    BIGINT NOT NULL,
    currency      CHAR(3) NOT NULL,
    -- Signed minor units: +credit / -debit (SUM per (entry_id, currency) MUST equal 0!)
    amount_cents  BIGINT NOT NULL,
    CONSTRAINT chk_ll_nonzero CHECK (amount_cents <> 0),
    CONSTRAINT fk_ll_entry    FOREIGN KEY (entry_id)   REFERENCES journal_entries(id) ON DELETE RESTRICT,
    CONSTRAINT fk_ll_account  FOREIGN KEY (account_id) REFERENCES ledger_accounts(id) ON DELETE RESTRICT
);
-- Also create an index on ledger_lines(entry_id) in PG/SQLite (FKs are NOT auto-indexed there!)

INSERT INTO orders VALUES (42, 'INR', 'Bengaluru', '2026-02-01T12:00:00Z');
INSERT INTO order_items VALUES (42, 'BK-JAVA', 'Core Java Guide', 750, 2);

INSERT INTO ledger_accounts VALUES (1, 'USER:ALICE', 'INR'), (2, 'PLATFORM:ESCROW', 'INR');
INSERT INTO journal_entries VALUES (1000, 'idem-checkout-99', 'Order #42 payment', '2026-02-01T12:00:00Z');
INSERT INTO ledger_lines VALUES
    (1, 1000, 1, 'INR', -1500), -- debit Alice Rs 15.00
    (2, 1000, 2, 'INR',  1500); -- credit Escrow Rs 15.00

-- Reconciliation query: every (entry_id, currency) balances to 0!
SELECT entry_id, currency, SUM(amount_cents) AS net_cents
FROM ledger_lines
GROUP BY entry_id, currency;
-- Output: 1000 | INR | 0

-- Current balance of any account = SUM of its immutable lines
SELECT a.code, SUM(l.amount_cents) AS balance_cents
FROM ledger_accounts a
JOIN ledger_lines l ON l.account_id = a.id
GROUP BY a.code
ORDER BY a.code;
-- Output: PLATFORM:ESCROW | 1500, USER:ALICE | -1500`,
      },
      { type: 'heading', id: 'booking-overlaps', text: 'Preventing double-bookings & designing audit logs' },
      {
        type: 'paragraph',
        text: 'For **bookings** (hotels, clinics, meeting rooms), store half-open UTC intervals **`[start_at, end_at)`** so `10:00–11:00` and `11:00–12:00` sit cleanly back-to-back without overlapping! Two intervals `[s1, e1)` and `[s2, e2)` overlap **if and only if `s1 < e2 AND s2 < e1`**. For **audit logs**, append immutable rows capturing `actor_id`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, and `occurred_at` — **never overwrite** the history!',
      },
      { type: 'heading', id: 'schema-pitfalls', text: '3 schema design mistakes interviewers catch instantly' },
      {
        type: 'callout',
        variant: 'modern',
        title: 'Store money in minor units, timestamps in UTC, and idempotency keys uniquely!',
        body: '1. **Never use `FLOAT`/`DOUBLE` for money** — use `BIGINT` minor units (watch ISO 4217 currencies with 0 or 3 decimals like `JPY` or `BHD`!) + `currency CHAR(3)`, or `DECIMAL(19, 4)`. 2. **Store past/fixed instants in UTC** — exception: *future recurring local wall-clock schedules* (e.g., 09:00 `America/New_York` alarms/flights) need local time + IANA zone ID because DST rules change! 3. **Always enforce `UNIQUE (idempotency_key)`** on payment/order tables so network retries never double-charge. 4. Avoid **EAV (`entity, attr, val`)** and **polymorphic FKs** when structured columns or JSONB fit cleanly.',
      },
      {
        type: 'qa',
        title: 'Self-check: Real-world schema design patterns',
        items: [
          {
            question: 'Why does a production orders table copy unit_price_cents into order_items instead of reading products.price?',
            answer: 'Because catalog prices change later. Historical invoices must always reflect the exact price paid at checkout.',
          },
          {
            question: 'Why is a double-entry append-only ledger safer than a single mutable accounts.balance column?',
            answer: 'Every transfer is auditable, reversible via compensating entries (never destructive edits), verifiable (SUM per journal entry == 0), and immune to silent drift bugs.',
          },
          {
            question: 'What condition checks whether two half-open booking intervals [s1, e1) and [s2, e2) overlap?',
            answer: 's1 < e2 AND s2 < e1. Using half-open intervals lets back-to-back slots (10:00–11:00 and 11:00–12:00) coexist cleanly without conflict.',
          },
          {
            question: 'What prevents a payment retry from creating two duplicate ledger entries?',
            answer: 'A UNIQUE constraint on journal_entries.idempotency_key checked atomically inside the database transaction.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          '**Auth:** hashed creds + `UNIQUE (provider, provider_sub)`; **Orders:** snapshot price/title/address.',
          '**Ledger:** append-only `journal_entries` + `ledger_lines` summing to `0` + `UNIQUE (idempotency_key)`.',
          '**Bookings:** half-open UTC `[start_at, end_at)` + overlap rule `s1 < e2 AND s2 < e1`.',
          '**Money:** `BIGINT` minor units or `DECIMAL` + explicit `currency CHAR(3)` — never `FLOAT`!',
        ],
      },
    ],
  },
};
