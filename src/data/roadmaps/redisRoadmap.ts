import type { RoadmapPart } from '../../types/notes';

export const REDIS_GROUPS = [
  { label: 'Caching & Resilience', partNumbers: [1, 2] },
  { label: 'Internals, Spring & Patterns', partNumbers: [3, 4, 5] },
];

export const REDIS_FOCUS_GUIDE = {
  focusFirst: [
    'Cache-aside, TTLs with jitter, eviction & hit-ratio measurement (Part 1)',
    'Stampede, penetration, hot keys, dual-write races & fail-open outages (Part 2)',
    'Data structures, Lua atomicity, Spring Data Redis & rate limiters (Parts 3–5)',
  ],
  learnNext: [
    'Layering L1 Caffeine + L2 Redis with Pub/Sub invalidation (Part 4)',
    'Testcontainers Redis tests verifying TTLs, Lua scripts & DB-hit savings',
  ],
  avoid: [
    'Caching data with NO TTL or running KEYS * on production Redis',
    'Using Java native Serializable blobs in Redis (prefer compact JSON)',
    'Letting a Redis outage crash your entire API instead of falling back',
  ],
};

export const REDIS_ROADMAP: RoadmapPart[] = [
  {
    id: 'red-part-1-strategy',
    partNumber: 1,
    title: 'Part 1 · Caching Strategy & Trade-Offs',
    chapters: [
      {
        id: 'red-1-patterns',
        number: 1,
        title: 'Cache-Aside, Read/Write-Through & Behind',
        level: 'Core',
        subtopics: ['Cache-aside (lazy load) default', 'Read-through & write-through flows', 'Write-behind durability trade-off', 'Measure DB bottleneck before caching!'],
      },
      {
        id: 'red-2-ttl-eviction',
        number: 2,
        title: 'TTLs, Jitter & Eviction Policies',
        level: 'Core',
        subtopics: ['Domain-appropriate TTL lifetimes', 'Random jitter stops mass expiration', 'LRU vs LFU vs volatile/allkeys policy', 'Memory budgeting & overhead math'],
      },
      {
        id: 'red-3-key-design',
        number: 3,
        title: 'Key Namespaces & Value Sizing',
        level: 'Core',
        subtopics: ['Structured names (app:v2:user:42)', 'Versioned keys for rolling deploys', 'Avoiding multi-MB mega values', 'Compression threshold trade-offs'],
      },
      {
        id: 'red-4-metrics',
        number: 4,
        title: 'Hit Ratio & Cache Economics',
        level: 'Core',
        subtopics: ['Hit/miss ratio & eviction metrics', 'Measuring DB p99 & CPU drop', 'Big-key & hot-key diagnostics', 'When indexing beats caching'],
      },
    ],
  },
  {
    id: 'red-part-2-failures',
    partNumber: 2,
    title: 'Part 2 · Failure Modes & Invalidation',
    chapters: [
      {
        id: 'red-5-stampede',
        number: 5,
        title: 'Cache Stampede & Avalanche',
        level: 'Intermediate',
        subtopics: ['Thundering herd on expired hot keys', 'Per-key mutex / singleflight coalescing', 'Early refresh (XFetch) & refresh-ahead', 'Jitter stops synchronized mass expiry'],
      },
      {
        id: 'red-6-penetration',
        number: 6,
        title: 'Cache Penetration & Hot Keys',
        level: 'Intermediate',
        subtopics: ['Short-TTL null/empty sentinel values', 'Bloom filters for non-existent IDs', 'Mitigating viral keys with L1 RAM', 'Protecting DB from bot scans'],
      },
      {
        id: 'red-7-invalidation',
        number: 7,
        title: 'Invalidation & Dual-Write Races',
        level: 'Intermediate',
        subtopics: ['Delete-after-commit vs update-in-place', 'Concurrent stale-write race window', 'Delayed double-delete & versioning', 'Event-driven invalidation via Outbox'],
      },
      {
        id: 'red-8-degradation',
        number: 8,
        title: 'Cache-Off Degradation & Warms',
        level: 'Core',
        subtopics: ['Tight timeouts (50–200 ms) + breaker', 'Fail-open reads vs fail-closed auth', 'Cold-start DB storm prevention', 'Pre-warming critical read datasets'],
      },
    ],
  },
  {
    id: 'red-part-3-internals',
    partNumber: 3,
    title: 'Part 3 · Redis Data Structures & Internals',
    chapters: [
      {
        id: 'red-9-structures',
        number: 9,
        title: 'Strings, Hashes, Lists, Sets & ZSets',
        level: 'Core',
        subtopics: ['Strings (counters, JSON, tokens)', 'Hashes (compact objects/sessions)', 'Sets & Sorted Sets (leaderboards/windows)', 'Bitmaps & HyperLogLog uniques'],
      },
      {
        id: 'red-10-streams-pubsub',
        number: 10,
        title: 'Redis Pub/Sub vs Streams',
        level: 'Intermediate',
        subtopics: ['Fire-and-forget Pub/Sub drops', 'Durable Streams & consumer groups', 'When Redis Streams beats Kafka', 'L1 cache invalidation fan-out'],
      },
      {
        id: 'red-11-event-loop',
        number: 11,
        title: 'Single-Threaded Loop & O(N) Traps',
        level: 'Intermediate',
        subtopics: ['RAM + epoll multiplexing speed', 'Why KEYS * freezes prod (use SCAN!)', 'Avoiding huge LRANGE/SMEMBERS', 'UNLINK async delete vs blocking DEL'],
      },
      {
        id: 'red-12-pipeline-lua',
        number: 12,
        title: 'Pipelining, MULTI/EXEC & Lua Scripts',
        level: 'Intermediate',
        subtopics: ['Pipelining slashes RTT overhead', 'Transactions & optimistic WATCH', 'Atomic Lua scripts (EVALSHA)', 'Keeping Lua execution sub-ms'],
      },
    ],
  },
  {
    id: 'red-part-4-spring-caffeine',
    partNumber: 4,
    title: 'Part 4 · Spring Data Redis & Caffeine',
    chapters: [
      {
        id: 'red-13-lettuce',
        number: 13,
        title: 'Lettuce vs Jedis & Serializers',
        level: 'Core',
        subtopics: ['Lettuce Netty multiplexing default', 'StringRedisTemplate + JSON codec', 'Banning JDK serialization in Redis', 'Connection timeouts & pool config'],
      },
      {
        id: 'red-14-spring-cache',
        number: 14,
        title: 'Spring @Cacheable & Proxy Traps',
        level: 'Core',
        subtopics: ['@Cacheable, @CachePut, @CacheEvict', 'sync=true singleflight coalescing', 'Custom RedisCacheManager per-cache TTL', 'Self-invocation bypass caveat'],
      },
      {
        id: 'red-15-caffeine',
        number: 15,
        title: 'Caffeine L1 Local Caching',
        level: 'Core',
        subtopics: ['Window TinyLFU superior hit rates', 'maximumSize, Weigher & expireAfterWrite', 'AsyncLoadingCache & refreshAfterWrite', 'Exporting stats to Micrometer'],
      },
      {
        id: 'red-16-l1-l2',
        number: 16,
        title: 'L1 (Caffeine) + L2 (Redis) Layering',
        level: 'Advanced',
        subtopics: ['Ultra-low latency for hot lookups', 'Cross-pod invalidation via Pub/Sub', 'Short L1 TTL safety net', 'Monitoring L1 vs L2 hit breakdown'],
      },
    ],
  },
  {
    id: 'red-part-5-patterns-ops',
    partNumber: 5,
    title: 'Part 5 · Practical Patterns & Redis Ops',
    chapters: [
      {
        id: 'red-17-rate-limiter',
        number: 17,
        title: 'Distributed Rate Limiting Patterns',
        level: 'Intermediate',
        subtopics: ['Fixed window boundary burst flaw', 'Sliding window ZSET & counter', 'Token bucket in 1 atomic Lua script', 'Returning 429 + Retry-After headers'],
      },
      {
        id: 'red-18-locks-idemp',
        number: 18,
        title: 'Locks, Sessions & Idempotency Store',
        level: 'Intermediate',
        subtopics: ['SET key token NX EX + Lua unlock', 'GC pause caveat & fencing tokens', 'Spring Session / token blocklists', 'Short-TTL Idempotency-Key cache'],
      },
      {
        id: 'red-19-persistence-ha',
        number: 19,
        title: 'RDB vs AOF, Sentinel & Cluster',
        level: 'Advanced',
        subtopics: ['RDB forks vs AOF append log', 'Pure cache (no disk) vs durable state', 'Sentinel HA vs Cluster 16384 slots', 'Hash tags {tenant}:key locality'],
      },
      {
        id: 'red-20-testing',
        number: 20,
        title: 'Testing Redis with Testcontainers',
        level: 'Core',
        subtopics: ['Real Redis container in CI tests', 'Verifying TTL, eviction & Lua scripts', 'Asserting cache hit skips Postgres', 'Isolating keys per test run'],
      },
    ],
  },
];
