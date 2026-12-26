import type { RoadmapPart } from '../../types/notes';

export const MESSAGE_QUEUES_GROUPS = [
  { label: 'Foundations & Queues', partNumbers: [1, 2] },
  { label: 'Kafka & Reliability', partNumbers: [3, 4, 5] },
];

export const MESSAGE_QUEUES_FOCUS_GUIDE = {
  focusFirst: [
    'Async decoupling, Queue vs Log & at-least-once duplicate reality (Part 1)',
    'RabbitMQ / SQS / Postgres SKIP LOCKED vs Kafka decision rules (Parts 2–3)',
    'Idempotent consumers, retry topics, DLQs & Transactional Outbox (Parts 4–5)',
  ],
  learnNext: [
    'Schema Registry backward/forward compatibility & claim-check payloads (Part 5)',
    'Testing publish → consume + duplicate redelivery with Testcontainers & Awaitility',
  ],
  avoid: [
    'Deploying Kafka when a Postgres SKIP LOCKED queue handles 10 jobs/sec',
    'Assuming global ordering in Kafka (ordering is per-partition ONLY!)',
    'Writing DB commit + broker.send() without handling dual-write failure',
  ],
};

export const MESSAGE_QUEUES_ROADMAP: RoadmapPart[] = [
  {
    id: 'mq-part-1-basics',
    partNumber: 1,
    title: 'Part 1 · Async Messaging Fundamentals',
    chapters: [
      {
        id: 'mq-1-sync-vs-async',
        number: 1,
        title: 'Sync HTTP vs Async Queues & Events',
        level: 'Core',
        subtopics: ['Decoupling slow side effects (email/PDF)', 'Load leveling & spike absorption', 'Commands vs Events vs Queries', 'When sync HTTP is simpler'],
      },
      {
        id: 'mq-2-queue-vs-log',
        number: 2,
        title: 'Task Queues vs Replayable Event Logs',
        level: 'Core',
        subtopics: ['Smart broker / delete-on-ack (Rabbit/SQS)', 'Append-only log / replay (Kafka)', 'Competing consumers vs pub/sub fan-out', 'Throughput & retention trade-offs'],
      },
      {
        id: 'mq-3-delivery',
        number: 3,
        title: 'At-Most-Once, At-Least-Once & EOS',
        level: 'Core',
        subtopics: ['Why retries guarantee duplicates', 'At-least-once + idempotency gold rule', 'Broker EOS vs end-to-end reality', 'Ack timing before vs after processing'],
      },
      {
        id: 'mq-4-event-design',
        number: 4,
        title: 'Clean Message & Event Design',
        level: 'Core',
        subtopics: ['eventId, type, occurredAt, traceId', 'Past-tense naming (OrderPaid)', 'Fat state-transfer vs thin ID events', 'Additive backward-compatible evolution'],
      },
    ],
  },
  {
    id: 'mq-part-2-brokers',
    partNumber: 2,
    title: 'Part 2 · RabbitMQ, SQS & Postgres Queues',
    chapters: [
      {
        id: 'mq-5-rabbitmq',
        number: 5,
        title: 'RabbitMQ Exchanges, Bindings & Queues',
        level: 'Intermediate',
        subtopics: ['Direct, topic, fanout & headers exchanges', 'Prefetch QoS & manual ack/nack', 'Quorum queues & durability', 'Spring AMQP listener basics'],
      },
      {
        id: 'mq-6-sqs-sns',
        number: 6,
        title: 'AWS SQS & SNS Fan-Out',
        level: 'Intermediate',
        subtopics: ['Standard vs FIFO queues', 'Visibility timeout & heartbeat extend', 'Long polling cuts cost & latency', 'SNS → multiple SQS fan-out pattern'],
      },
      {
        id: 'mq-7-pg-queue',
        number: 7,
        title: 'Postgres SKIP LOCKED Job Queues',
        level: 'Core',
        subtopics: ['SELECT ... FOR UPDATE SKIP LOCKED', 'Atomic claim + status + retry_at', 'Zero extra infra for moderate volume', 'When to outgrow to SQS/Kafka'],
      },
      {
        id: 'mq-8-broker-choice',
        number: 8,
        title: 'Choosing the Right Queue / Broker',
        level: 'Core',
        subtopics: ['PG Queue vs SQS vs RabbitMQ vs Kafka', 'Ops burden, replay & ordering matrix', 'Redpanda / Pulsar brief context', 'Avoiding resume-driven architecture'],
      },
    ],
  },
  {
    id: 'mq-part-3-kafka-core',
    partNumber: 3,
    title: 'Part 3 · Apache Kafka Core & KRaft',
    chapters: [
      {
        id: 'mq-9-topics-partitions',
        number: 9,
        title: 'Topics, Partitions & Partition Keys',
        level: 'Core',
        subtopics: ['Offset-indexed immutable segment log', 'Per-partition ordering ONLY', 'Key choice & hot-partition skew', 'Zero-copy sendfile() throughput'],
      },
      {
        id: 'mq-10-replication-isr',
        number: 10,
        title: 'Brokers, Leaders, Followers & ISR',
        level: 'Intermediate',
        subtopics: ['In-Sync Replicas & high watermark', 'Unclean leader election risk', 'Rack-aware placement & RF=3', 'Broker disk & throughput sizing'],
      },
      {
        id: 'mq-11-kraft',
        number: 11,
        title: 'KRaft Mode (No ZooKeeper)',
        level: 'Modern',
        subtopics: ['Raft metadata log quorum', 'Controller vs broker roles', 'Faster failover & partition scaling', 'Kafka 3.x → 4.0 KRaft-only'],
      },
      {
        id: 'mq-12-retention',
        number: 12,
        title: 'Retention, Compaction & Tiered Storage',
        level: 'Intermediate',
        subtopics: ['Delete retention vs key compaction', 'Tombstone (null value) deletes', 'S3 tiered storage economics', 'Replayability for new services'],
      },
    ],
  },
  {
    id: 'mq-part-4-spring-kafka',
    partNumber: 4,
    title: 'Part 4 · Producers, Consumers & Spring Integration',
    chapters: [
      {
        id: 'mq-13-producers',
        number: 13,
        title: 'Producers, Durability & Batching',
        level: 'Intermediate',
        subtopics: ['acks=all + min.insync.replicas=2', 'enable.idempotence=true default', 'batch.size, linger.ms & lz4/zstd', 'Callback errors & trace headers'],
      },
      {
        id: 'mq-14-consumer-groups',
        number: 14,
        title: 'Consumer Groups, Offsets & Lag',
        level: 'Core',
        subtopics: ['1 partition → max 1 consumer in group', 'Idle pods when consumers > partitions', '__consumer_offsets & time/record lag', 'Monitoring lag alerts'],
      },
      {
        id: 'mq-15-rebalancing',
        number: 15,
        title: 'Rebalancing & KIP-848',
        level: 'Intermediate',
        subtopics: ['Eager vs cooperative sticky rebalance', 'KIP-848 server-side protocol', 'Static membership reduces churn', 'max.poll.interval.ms eviction traps'],
      },
      {
        id: 'mq-16-spring-listeners',
        number: 16,
        title: 'Spring Kafka @KafkaListener Mastery',
        level: 'Intermediate',
        subtopics: ['Manual AckMode & batch listeners', 'ErrorHandlingDeserializer (bad JSON!)', 'Pause/resume backpressure', 'Virtual threads & graceful drain'],
      },
    ],
  },
  {
    id: 'mq-part-5-reliability',
    partNumber: 5,
    title: 'Part 5 · Outbox, Retries, DLQs & Schemas',
    chapters: [
      {
        id: 'mq-17-idempotency',
        number: 17,
        title: 'Idempotent Consumers & Poison Pills',
        level: 'Core',
        subtopics: ['processed_events(event_id) unique PK', 'Business write + dedup in 1 DB TX', 'Skipping corrupt poison messages safely', 'Replay without double side effects'],
      },
      {
        id: 'mq-18-retries-dlq',
        number: 18,
        title: 'Retry Topics, Backoff & DLQs',
        level: 'Intermediate',
        subtopics: ['Transient vs permanent error split', 'Exponential backoff + jitter', '@RetryableTopic non-blocking tiers', 'DLQ alerting & redrive runbooks'],
      },
      {
        id: 'mq-19-outbox-cdc',
        number: 19,
        title: 'Dual-Write, Outbox & Debezium CDC',
        level: 'Advanced',
        subtopics: ['Why DB + broker send fails atomically', 'Transactional Outbox table + poller', 'Debezium Postgres WAL CDC intro', 'WAL disk-bloat guard if connector stops'],
      },
      {
        id: 'mq-20-schemas-claimcheck',
        number: 20,
        title: 'Schema Registry & Claim-Check',
        level: 'Intermediate',
        subtopics: ['Avro/Protobuf backward & forward compat', 'Confluent / Apicurio registry CI gates', 'Claim-check: >1 MB payload in S3 + ref', 'Kafka Streams / Flink brief context'],
      },
    ],
  },
];
