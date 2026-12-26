import type { RoadmapPart } from '../../types/notes';

export const TESTING_GROUPS = [
  { label: 'Unit & Spring Slices', partNumbers: [1, 2] },
  { label: 'Integration, Contracts & Gates', partNumbers: [3, 4, 5] },
];

export const TESTING_FOCUS_GUIDE = {
  focusFirst: [
    'JUnit 5, AssertJ, Mockito & Spring slice tests (@WebMvcTest, @DataJpaTest) (Parts 1–2)',
    'Testcontainers with real Postgres/Redis/Kafka + @ServiceConnection (Part 3)',
    'WireMock HTTP fault tests, Awaitility async checks & killing flakes (Parts 4–5)',
  ],
  learnNext: [
    'ArchUnit layer rules, NullAway/Spotless & contract testing (Parts 4–5)',
    'Frontend testing bridge: Vitest, React Testing Library & Playwright (Part 4)',
  ],
  avoid: [
    'Mocking your own JPA repository instead of testing against real Postgres',
    'Using Thread.sleep() in async tests (always use Awaitility!)',
    'Spinning up 30 unshared @SpringBootTest contexts that slow CI to a crawl',
  ],
};

export const AUTOMATED_TESTING_ROADMAP: RoadmapPart[] = [
  {
    id: 'at-part-1-unit',
    partNumber: 1,
    title: 'Part 1 · Strategy & Unit Testing',
    chapters: [
      {
        id: 'at-1-strategy',
        number: 1,
        title: 'Testing Trophy vs Pyramid & Test Design',
        level: 'Core',
        subtopics: ['Right balance: unit vs slice vs IT vs E2E', 'Test behavior, not private internals', 'Arrange-Act-Assert readability', 'Fast CI feedback budgets'],
      },
      {
        id: 'at-2-junit5',
        number: 2,
        title: 'JUnit 5 Lifecycle & Parameterized Tests',
        level: 'Core',
        subtopics: ['@BeforeEach, @Nested, @DisplayName', '@ParameterizedTest (@ValueSource/@CsvSource)', 'Custom extensions & tags', 'Injecting java.time.Clock deterministically'],
      },
      {
        id: 'at-3-assertj',
        number: 3,
        title: 'AssertJ Fluent Assertions & Builders',
        level: 'Core',
        subtopics: ['Expressive failure diagnostics', 'assertThatThrownBy exception checks', 'Recursive record/collection assertions', 'Test data builders vs huge fixtures'],
      },
      {
        id: 'at-4-mockito',
        number: 4,
        title: 'Mockito Doubles & Over-Mocking Traps',
        level: 'Core',
        subtopics: ['Stub, mock, spy & ArgumentCaptor', 'verify() sparingly (avoid brittle tests)', 'Never mock value objects/DTOs/DBs', 'Strict stubbing hygiene'],
      },
    ],
  },
  {
    id: 'at-part-2-slices',
    partNumber: 2,
    title: 'Part 2 · Spring Boot Slice & Security Tests',
    chapters: [
      {
        id: 'at-5-webmvctest',
        number: 5,
        title: '@WebMvcTest & API Contract Checks',
        level: 'Core',
        subtopics: ['MockMvc / MockMvcTester assertions', 'Testing @Valid, 400 & ProblemDetail', 'Testing serialization & status codes', 'Skipping full DB boot for speed'],
      },
      {
        id: 'at-6-datajpatest',
        number: 6,
        title: '@DataJpaTest & Query-Count Tests',
        level: 'Core',
        subtopics: ['Real Postgres (AutoConfigureTestDatabase.NONE)', 'Testing custom JPQL/native queries', 'Asserting SQL counts to block N+1', 'Verifying UNIQUE & FK constraints'],
      },
      {
        id: 'at-7-json-security',
        number: 7,
        title: '@JsonTest & Security Authorization Tests',
        level: 'Core',
        subtopics: ['JSON field names, dates & unknown policy', '401 vs 403 matrix tests (@WithMockUser/jwt)', 'Negative cross-tenant IDOR tests', 'Ensuring no accidentally open routes'],
      },
      {
        id: 'at-8-context-cache',
        number: 8,
        title: 'Focused @SpringBootTest & Context Caching',
        level: 'Intermediate',
        subtopics: ['Why Spring caches test contexts', 'Avoiding @MockBean cache-busting', 'One shared base IT configuration', 'Measuring context startup time'],
      },
    ],
  },
  {
    id: 'at-part-3-testcontainers',
    partNumber: 3,
    title: 'Part 3 · Testcontainers Integration Suites',
    chapters: [
      {
        id: 'at-9-real-deps',
        number: 9,
        title: 'Why Real Postgres Beats H2',
        level: 'Core',
        subtopics: ['Dialect, JSONB & partial index parity', 'Running real Flyway migrations', 'Catching lock & constraint bugs early', 'LocalStack for S3/SQS emulation'],
      },
      {
        id: 'at-10-service-connection',
        number: 10,
        title: '@ServiceConnection & Spring Boot 3.1+',
        level: 'Modern',
        subtopics: ['Zero-boilerplate JDBC/Redis/Kafka wiring', '@TestConfiguration container definitions', 'SpringApplication.from() local dev run', 'Replacing @DynamicPropertySource'],
      },
      {
        id: 'at-11-reuse-cleanup',
        number: 11,
        title: 'Container Speed & State Isolation',
        level: 'Intermediate',
        subtopics: ['Singleton container lifecycle pattern', 'withReuse(true) local acceleration', 'Fast TRUNCATE / TX rollback cleanup', 'Ryuk cleanup & CI Docker hygiene'],
      },
      {
        id: 'at-12-messaging-it',
        number: 12,
        title: 'Testing Kafka, Redis & Outbox E2E',
        level: 'Intermediate',
        subtopics: ['Verifying publish → consume end-to-end', 'Testing duplicate-event idempotency', 'Verifying cache hit/miss & TTL expiry', 'Testing DLQ routing on poison pills'],
      },
    ],
  },
  {
    id: 'at-part-4-stubs-contracts',
    partNumber: 4,
    title: 'Part 4 · WireMock, Async, Contracts & FE Tests',
    chapters: [
      {
        id: 'at-13-wiremock',
        number: 13,
        title: 'WireMock HTTP Stubs & Fault Injection',
        level: 'Core',
        subtopics: ['Matching URLs, headers & JSON bodies', 'Simulating 500s, resets & slow timeouts', 'Stateful retry scenarios', 'Testing Resilience4j circuit breakers'],
      },
      {
        id: 'at-14-awaitility',
        number: 14,
        title: 'Deterministic Async Tests (Awaitility)',
        level: 'Core',
        subtopics: ['Polling with bounded timeouts', 'Zero Thread.sleep() flakiness', 'Testing @Async & scheduled workflows', 'Clear failure diagnostics'],
      },
      {
        id: 'at-15-contracts',
        number: 15,
        title: 'Contract Testing (Pact & OpenAPI)',
        level: 'Intermediate',
        subtopics: ['Consumer-driven Pact workflows', 'Spring Cloud Contract overview', 'Validating responses vs OpenAPI 3.1', 'Schema Registry CI compat checks'],
      },
      {
        id: 'at-16-fe-testing-bridge',
        number: 16,
        title: 'Frontend Testing Bridge (Vitest & Playwright)',
        level: 'Intermediate',
        subtopics: ['Vitest + React Testing Library roles', 'MSW network mocking parity', 'Minimal Playwright critical-path E2E', 'Running full-stack smoke vs Compose'],
      },
    ],
  },
  {
    id: 'at-part-5-gates-ci',
    partNumber: 5,
    title: 'Part 5 · Architecture Gates, Mutation & CI',
    chapters: [
      {
        id: 'at-17-archunit',
        number: 17,
        title: 'ArchUnit & Modular Boundaries',
        level: 'Intermediate',
        subtopics: ['Banning layer violations & cycles', 'Enforcing constructor DI / no field @Autowired', 'Preventing entities leaking to controllers', 'Spring Modulith verification checks'],
      },
      {
        id: 'at-18-static-analysis',
        number: 18,
        title: 'Spotless, Error Prone & NullAway',
        level: 'Intermediate',
        subtopics: ['Automated formatting in CI (Spotless)', 'Compile-time bug checks (Error Prone)', 'JSpecify + NullAway null safety', 'Checkstyle / SpotBugs essentials'],
      },
      {
        id: 'at-19-property-mutation',
        number: 19,
        title: 'Property-Based (jqwik) & Mutation (PIT)',
        level: 'Advanced',
        subtopics: ['JaCoCo limits vs PIT mutant killing', 'Finding weak/assertion-free tests', 'jqwik edge-case generation & shrinking', 'Scoping PIT to core domain packages'],
      },
      {
        id: 'at-20-flaky-ci',
        number: 20,
        title: 'Parallel & Flake-Free CI Suites',
        level: 'Core',
        subtopics: ['Eliminating time, port & order flakes', 'JUnit 5 parallel execution safety', 'Unit vs Integration CI job split', 'Sharding & build caching speedups'],
      },
    ],
  },
];
