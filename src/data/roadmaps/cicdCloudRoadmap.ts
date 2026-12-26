import type { RoadmapPart } from '../../types/notes';

export const CICD_CLOUD_GROUPS = [
  { label: 'CI/CD & Releases', partNumbers: [1, 2, 3] },
  { label: 'Cloud & Production Ops', partNumbers: [4, 5] },
];

export const CICD_CLOUD_FOCUS_GUIDE = {
  focusFirst: [
    'GitHub Actions CI: build, test, lint, dep caching & PR branch protection (Part 1)',
    'Build-once immutable Docker images, OIDC secrets & rolling/canary deploys (Parts 2–3)',
    'Cloud basics (VPC, managed Postgres/Redis/S3), HTTPS/DNS & zero-downtime ops (Parts 4–5)',
  ],
  learnNext: [
    'Structured JSON logs, Prometheus/Grafana alerts & tested PITR backups (Part 5)',
    'Right-sizing containers + ARM64 instances to slash cloud bills',
  ],
  avoid: [
    'Long-lived static AWS keys inside GitHub Secrets (use OIDC federation!)',
    'Rebuilding different JARs/images per environment (build once, promote SHA!)',
    'Shipping to production with no backups, no timeouts, or no rollback plan',
  ],
};

export const CICD_CLOUD_ROADMAP: RoadmapPart[] = [
  {
    id: 'cc-part-1-ci',
    partNumber: 1,
    title: 'Part 1 · Continuous Integration (GitHub Actions)',
    chapters: [
      {
        id: 'cc-1-workflows',
        number: 1,
        title: 'Workflows, Jobs, Steps & Runners',
        level: 'Core',
        subtopics: ['triggers (pull_request, push, schedule)', 'Jobs, concurrency cancel-in-progress', 'Pinning action versions to SHA digests', 'Minimal GITHUB_TOKEN permissions'],
      },
      {
        id: 'cc-2-java-node-ci',
        number: 2,
        title: 'Full-Stack CI: Java + React Checks',
        level: 'Core',
        subtopics: ['Maven/Gradle test + Spotless + tsc + vitest', 'Running Testcontainers on ubuntu-latest', 'Dependency & npm caching for speed', 'Uploading test/coverage/Playwright artifacts'],
      },
      {
        id: 'cc-3-security-gates',
        number: 3,
        title: 'Security, Secret & Quality Gates',
        level: 'Intermediate',
        subtopics: ['Secret scanning (Gitleaks)', 'SAST / CodeQL & Dependabot / Renovate', 'Trivy filesystem & image CVE checks', 'OpenAPI breaking-change checks'],
      },
      {
        id: 'cc-4-branch-rules',
        number: 4,
        title: 'Branch Protection & Reusable Workflows',
        level: 'Core',
        subtopics: ['Required status checks & PR reviews', 'Matrix builds (Java 21/25, Node LTS)', 'Reusable workflows & composite actions', 'Keeping CI fast (<8 min PR feedback)'],
      },
    ],
  },
  {
    id: 'cc-part-2-cd',
    partNumber: 2,
    title: 'Part 2 · CD, Artifacts & Secrets Security',
    chapters: [
      {
        id: 'cc-5-immutable-builds',
        number: 5,
        title: 'Build Once, Promote Everywhere',
        level: 'Core',
        subtopics: ['Immutable SHA-tagged Docker images', 'Same artifact: dev → staging → prod', 'Externalizing config via env/secrets', 'Why rebuilding per env breaks trust'],
      },
      {
        id: 'cc-6-registries-sbom',
        number: 6,
        title: 'Registries (GHCR/ECR), SBOM & Signing',
        level: 'Intermediate',
        subtopics: ['Pushing multi-arch images cleanly', 'Lifecycle cleanup of old dev tags', 'Attaching CycloneDX SBOM & Cosign sig', 'Verifying signed images on deploy'],
      },
      {
        id: 'cc-7-oidc-secrets',
        number: 7,
        title: 'Keyless OIDC Auth & Environments',
        level: 'Modern',
        subtopics: ['GitHub OIDC → AWS IAM / GCP WIF', 'Zero static cloud keys in CI secrets!', 'GitHub Environments & manual approvals', 'Vault / AWS Secrets Manager sync'],
      },
      {
        id: 'cc-8-gitops-intro',
        number: 8,
        title: 'Push CD vs GitOps (Argo CD / Flux)',
        level: 'Intermediate',
        subtopics: ['Declarative desired state in Git', 'Automatic drift detection & self-heal', 'Audit trail of every prod change', 'Simple PaaS/CLI CD vs GitOps scale'],
      },
    ],
  },
  {
    id: 'cc-part-3-releases',
    partNumber: 3,
    title: 'Part 3 · Release Strategies & Zero-Downtime',
    chapters: [
      {
        id: 'cc-9-deploy-strategies',
        number: 9,
        title: 'Rolling, Blue-Green & Canary Deploys',
        level: 'Core',
        subtopics: ['Rolling update drain & health checks', 'Blue-green instant traffic cutover', 'Canary 5% → 25% → 100% SLO gates', 'Choosing strategy by risk & DB coupling'],
      },
      {
        id: 'cc-10-feature-flags',
        number: 10,
        title: 'Feature Flags & Dark Launches',
        level: 'Intermediate',
        subtopics: ['Decoupling deploy from release', 'Kill switches for risky features', 'Gradual percentage / tenant rollouts', 'Cleaning up stale flags promptly'],
      },
      {
        id: 'cc-11-db-safe-deploys',
        number: 11,
        title: 'Coordinating Flyway + Rolling Deploys',
        level: 'Core',
        subtopics: ['N-1 backward-compatible DB changes', 'Expand → deploy → backfill → contract', 'Running migration job BEFORE rollout', 'Why DB changes rarely "roll back"'],
      },
      {
        id: 'cc-12-smoke-rollback',
        number: 12,
        title: 'Post-Deploy Smoke Tests & Rollbacks',
        level: 'Core',
        subtopics: ['Automated health & critical-path smoke', 'Reverting image tag in <2 minutes', 'Monitoring p99 & 5xx post-release', 'Release notes & deploy notifications'],
      },
    ],
  },
  {
    id: 'cc-part-4-cloud',
    partNumber: 4,
    title: 'Part 4 · Cloud Hosting, Networking & IaC',
    chapters: [
      {
        id: 'cc-13-hosting-options',
        number: 13,
        title: 'Choosing a Hosting Platform',
        level: 'Core',
        subtopics: ['PaaS (Render, Railway, Fly.io) for speed', 'Serverless containers (Cloud Run, ECS Fargate)', 'VMs (EC2/VPS) + Docker Compose', 'Kubernetes (EKS/GKE) when scale demands'],
      },
      {
        id: 'cc-14-cloud-net',
        number: 14,
        title: 'VPC, Subnets, Security Groups & HTTPS',
        level: 'Intermediate',
        subtopics: ['Public LB subnet vs private app/DB', 'Least-privilege firewall / SG rules', 'Custom domains, DNS & auto TLS (ACME)', 'Serving React SPA via CDN (CloudFront/CF)'],
      },
      {
        id: 'cc-15-managed-services',
        number: 15,
        title: 'Managed DB, Redis, S3 & Queues',
        level: 'Core',
        subtopics: ['RDS/Aurora Postgres vs self-hosted', 'ElastiCache / Upstash Redis', 'S3 object storage + presigned URLs', 'Managed SQS/MSK offloading ops burden'],
      },
      {
        id: 'cc-16-iac-finops',
        number: 16,
        title: 'Terraform / OpenTofu & Cloud FinOps',
        level: 'Intermediate',
        subtopics: ['IaC state, modules & PR plan reviews', 'Avoiding manual Console click-ops drift', 'ARM64 (Graviton) ~20–35% savings', 'Billing alerts & cross-AZ egress traps'],
      },
    ],
  },
  {
    id: 'cc-part-5-ops-launch',
    partNumber: 5,
    title: 'Part 5 · Observability, Backups & Launch Ops',
    chapters: [
      {
        id: 'cc-17-logs-metrics',
        number: 17,
        title: 'Production Logs, Metrics & Tracing',
        level: 'Core',
        subtopics: ['Centralized JSON logs + traceId', 'Micrometer → Prometheus → Grafana', 'OpenTelemetry traces (HTTP → DB → Queue)', 'Avoiding high-cardinality metric tags'],
      },
      {
        id: 'cc-18-slos-alerts',
        number: 18,
        title: 'Uptime, SLOs & Actionable Alerts',
        level: 'Intermediate',
        subtopics: ['Golden signals: Rate, Errors, Duration', '99.9% SLO error-budget thinking', 'Alerting on symptoms, not noisy CPU', 'Runbook link inside every page'],
      },
      {
        id: 'cc-19-backups-dr',
        number: 19,
        title: 'Backups, Restores & DR Drills',
        level: 'Core',
        subtopics: ['Automated encrypted DB snapshots', 'Point-In-Time Recovery (WAL archiving)', 'Untested backups ≠ real backups!', 'Defining RPO & RTO targets clearly'],
      },
      {
        id: 'cc-20-launch-incidents',
        number: 20,
        title: 'Production Readiness & Incident Playbook',
        level: 'Core',
        subtopics: ['Pre-launch checklist (timeouts, limits, auth)', 'Mitigate first, investigate root cause second', 'Status comms & calm incident roles', 'Blameless postmortems & follow-ups'],
      },
    ],
  },
];
