import type { RoadmapPart } from '../../types/notes';
import { JAVA_ROADMAP } from '../javaRoadmap';
import { GIT_LINUX_FOCUS_GUIDE, GIT_LINUX_GROUPS, GIT_LINUX_ROADMAP } from './gitLinuxRoadmap';
import { SQL_FOCUS_GUIDE, SQL_ROADMAP, SQL_ROADMAP_GROUPS } from './sqlRoadmap';
import { POSTGRESQL_FOCUS_GUIDE, POSTGRESQL_GROUPS, POSTGRESQL_ROADMAP } from './postgresqlRoadmap';
import { HTTP_JDBC_FOCUS_GUIDE, HTTP_JDBC_GROUPS, HTTP_JDBC_ROADMAP } from './httpJdbcRoadmap';
import { SPRING_BOOT_FOCUS_GUIDE, SPRING_BOOT_GROUPS, SPRING_BOOT_ROADMAP } from './springBootRoadmap';
import { JPA_FLYWAY_FOCUS_GUIDE, JPA_FLYWAY_GROUPS, JPA_FLYWAY_ROADMAP } from './jpaFlywayRoadmap';
import {
  SPRING_SECURITY_FOCUS_GUIDE,
  SPRING_SECURITY_GROUPS,
  SPRING_SECURITY_ROADMAP,
} from './springSecurityRoadmap';
import { REDIS_FOCUS_GUIDE, REDIS_GROUPS, REDIS_ROADMAP } from './redisRoadmap';
import {
  AUTOMATED_TESTING_ROADMAP,
  TESTING_FOCUS_GUIDE,
  TESTING_GROUPS,
} from './automatedTestingRoadmap';
import {
  MESSAGE_QUEUES_FOCUS_GUIDE,
  MESSAGE_QUEUES_GROUPS,
  MESSAGE_QUEUES_ROADMAP,
} from './messageQueuesRoadmap';
import { TAILWIND_FOCUS_GUIDE, TAILWIND_GROUPS, TAILWIND_ROADMAP } from './tailwindRoadmap';
import { TYPESCRIPT_FOCUS_GUIDE, TYPESCRIPT_GROUPS, TYPESCRIPT_ROADMAP } from './typescriptRoadmap';
import { REACT_FOCUS_GUIDE, REACT_GROUPS, REACT_ROADMAP } from './reactRoadmap';
import { DOCKER_FOCUS_GUIDE, DOCKER_GROUPS, DOCKER_ROADMAP } from './dockerRoadmap';
import { CICD_CLOUD_FOCUS_GUIDE, CICD_CLOUD_GROUPS, CICD_CLOUD_ROADMAP } from './cicdCloudRoadmap';

export type RoadmapTrackId =
  | 'java'
  | 'git-linux'
  | 'sql'
  | 'postgresql'
  | 'http-jdbc'
  | 'spring-boot'
  | 'jpa-flyway'
  | 'spring-security'
  | 'redis'
  | 'testing'
  | 'message-queues'
  | 'tailwind'
  | 'typescript'
  | 'react'
  | 'docker'
  | 'cicd-cloud';

export interface CurriculumGroup {
  label: string;
  partNumbers: number[];
}

export interface TrackFocusGuide {
  focusFirst: string[];
  learnNext: string[];
  avoid: string[];
}

export interface RoadmapTrackConfig {
  id: RoadmapTrackId;
  navLabel: string;
  title: string;
  tagline: string;
  parts: RoadmapPart[];
  groups: CurriculumGroup[];
  focusGuide?: TrackFocusGuide;
}

export const JAVA_CURRICULUM_GROUPS: CurriculumGroup[] = [
  { label: 'Core language', partNumbers: [1, 2, 3, 4, 5, 6] },
  { label: 'Data & functional', partNumbers: [7, 8, 9] },
  { label: 'Concurrency & runtime', partNumbers: [10, 11, 12] },
  { label: 'Systems & practice', partNumbers: [13, 14, 15] },
];

/**
 * Exact requested full-stack Java learning sequence:
 * Core Java → Git & Linux → SQL → PostgreSQL → HTTP & JDBC / JdbcClient
 * → Spring Core & Spring Boot → Spring Data JPA, Hibernate & Flyway
 * → Spring Security → Redis → Automated Testing → Message Queues
 * → Tailwind CSS → TypeScript → React → Docker & Docker Compose
 * → CI/CD & Cloud Deploy
 */
export const ROADMAP_TRACKS: RoadmapTrackConfig[] = [
  {
    id: 'java',
    navLabel: 'Core Java',
    title: 'Core Java Notes & Roadmap',
    tagline: 'Java 8–25 LTS · Language internals, concurrency, JVM & core APIs',
    parts: JAVA_ROADMAP,
    groups: JAVA_CURRICULUM_GROUPS,
  },
  {
    id: 'git-linux',
    navLabel: 'Git & Linux',
    title: 'Git & Linux Roadmap',
    tagline: 'Git DAG · Branching/Rebase · PR Workflows · Permissions · Shell & Debugging CLI',
    parts: GIT_LINUX_ROADMAP,
    groups: GIT_LINUX_GROUPS,
    focusGuide: GIT_LINUX_FOCUS_GUIDE,
  },
  {
    id: 'sql',
    navLabel: 'SQL',
    title: 'SQL Roadmap',
    tagline: 'Normalization · Constraints · 3VL NULLs · JOINs · CTEs · Window Functions & ACID',
    parts: SQL_ROADMAP,
    groups: SQL_ROADMAP_GROUPS,
    focusGuide: SQL_FOCUS_GUIDE,
  },
  {
    id: 'postgresql',
    navLabel: 'PostgreSQL',
    title: 'PostgreSQL Roadmap',
    tagline: 'Types · UUIDv7/JSONB · B-Tree/GIN/Partial Indexes · EXPLAIN · MVCC · PgBouncer & PITR',
    parts: POSTGRESQL_ROADMAP,
    groups: POSTGRESQL_GROUPS,
    focusGuide: POSTGRESQL_FOCUS_GUIDE,
  },
  {
    id: 'http-jdbc',
    navLabel: 'HTTP & JDBC',
    title: 'HTTP & JDBC / JdbcClient Roadmap',
    tagline: 'HTTP/1–3 · REST & OpenAPI · Servlets/CORS · DataSource · HikariCP & Spring JdbcClient',
    parts: HTTP_JDBC_ROADMAP,
    groups: HTTP_JDBC_GROUPS,
    focusGuide: HTTP_JDBC_FOCUS_GUIDE,
  },
  {
    id: 'spring-boot',
    navLabel: 'Spring Boot',
    title: 'Spring Core & Spring Boot Roadmap',
    tagline: 'IoC/DI · Lifecycle · AOP Proxies · Auto-Config · MVC + Virtual Threads · RestClient',
    parts: SPRING_BOOT_ROADMAP,
    groups: SPRING_BOOT_GROUPS,
    focusGuide: SPRING_BOOT_FOCUS_GUIDE,
  },
  {
    id: 'jpa-flyway',
    navLabel: 'JPA & Flyway',
    title: 'Spring Data JPA, Hibernate & Flyway Roadmap',
    tagline: 'Lifecycle · OSIV · LAZY & equals() · N+1 · @Transactional · Locking & Zero-Downtime DDL',
    parts: JPA_FLYWAY_ROADMAP,
    groups: JPA_FLYWAY_GROUPS,
    focusGuide: JPA_FLYWAY_FOCUS_GUIDE,
  },
  {
    id: 'spring-security',
    navLabel: 'Security',
    title: 'Spring Security Roadmap',
    tagline: 'Filter Chain · Argon2/BCrypt · Cookies & JWT Rotation · OAuth2/PKCE · RBAC/IDOR & OWASP',
    parts: SPRING_SECURITY_ROADMAP,
    groups: SPRING_SECURITY_GROUPS,
    focusGuide: SPRING_SECURITY_FOCUS_GUIDE,
  },
  {
    id: 'redis',
    navLabel: 'Redis',
    title: 'Redis Roadmap',
    tagline: 'Cache-Aside · Stampede & Invalidation · Structures/Lua · Caffeine L1+L2 & Rate Limiting',
    parts: REDIS_ROADMAP,
    groups: REDIS_GROUPS,
    focusGuide: REDIS_FOCUS_GUIDE,
  },
  {
    id: 'testing',
    navLabel: 'Testing',
    title: 'Automated Testing Roadmap',
    tagline: 'JUnit 5/AssertJ/Mockito · Slice Tests · Testcontainers · WireMock · ArchUnit & PIT',
    parts: AUTOMATED_TESTING_ROADMAP,
    groups: TESTING_GROUPS,
    focusGuide: TESTING_FOCUS_GUIDE,
  },
  {
    id: 'message-queues',
    navLabel: 'Message Queues',
    title: 'Message Queues Roadmap',
    tagline: 'RabbitMQ/SQS/PG Queues · Kafka KRaft · Consumers · DLQs · Outbox & Debezium CDC',
    parts: MESSAGE_QUEUES_ROADMAP,
    groups: MESSAGE_QUEUES_GROUPS,
    focusGuide: MESSAGE_QUEUES_FOCUS_GUIDE,
  },
  {
    id: 'tailwind',
    navLabel: 'Tailwind CSS',
    title: 'Tailwind CSS Roadmap',
    tagline: 'Tailwind v4 @theme · Flex/Grid · Responsive · OKLCH/Dark Mode · States/A11y & CVA',
    parts: TAILWIND_ROADMAP,
    groups: TAILWIND_GROUPS,
    focusGuide: TAILWIND_FOCUS_GUIDE,
  },
  {
    id: 'typescript',
    navLabel: 'TypeScript',
    title: 'TypeScript Roadmap',
    tagline: 'Strict Mode · Unions/Narrowing · Generics/Utilities · Zod · OpenAPI Codegen & Branded IDs',
    parts: TYPESCRIPT_ROADMAP,
    groups: TYPESCRIPT_GROUPS,
    focusGuide: TYPESCRIPT_FOCUS_GUIDE,
  },
  {
    id: 'react',
    navLabel: 'React',
    title: 'React Roadmap',
    tagline: 'Hooks · Forms/Zod · Router/A11y · TanStack Query · Spring Auth · Vitest & Playwright',
    parts: REACT_ROADMAP,
    groups: REACT_GROUPS,
    focusGuide: REACT_FOCUS_GUIDE,
  },
  {
    id: 'docker',
    navLabel: 'Docker',
    title: 'Docker & Docker Compose Roadmap',
    tagline: 'Multi-Stage Java & React · Volumes/Networks · Compose Stack · JVM Tuning & Trivy',
    parts: DOCKER_ROADMAP,
    groups: DOCKER_GROUPS,
    focusGuide: DOCKER_FOCUS_GUIDE,
  },
  {
    id: 'cicd-cloud',
    navLabel: 'CI/CD & Cloud',
    title: 'CI/CD & Cloud Deploy Roadmap',
    tagline: 'GitHub Actions · OIDC · Blue-Green/Canary · VPC/Managed Cloud · Alerts & Backups',
    parts: CICD_CLOUD_ROADMAP,
    groups: CICD_CLOUD_GROUPS,
    focusGuide: CICD_CLOUD_FOCUS_GUIDE,
  },
];

export function getTrackById(id: RoadmapTrackId): RoadmapTrackConfig {
  return ROADMAP_TRACKS.find((t) => t.id === id) ?? ROADMAP_TRACKS[0];
}
