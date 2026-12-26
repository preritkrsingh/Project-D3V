import type { RoadmapPart } from '../../types/notes';

export const DOCKER_GROUPS = [
  { label: 'Images & Dockerfiles', partNumbers: [1, 2] },
  { label: 'Networking, Compose & Ops', partNumbers: [3, 4, 5] },
];

export const DOCKER_FOCUS_GUIDE = {
  focusFirst: [
    'Containers vs VMs, layers, caching & multi-stage Java/React Dockerfiles (Parts 1–2)',
    'Named volumes, bridge DNS networking & .env secret hygiene (Part 3)',
    '1-command full-stack docker compose up with healthchecks + JVM tuning (Parts 4–5)',
  ],
  learnNext: [
    'Distroless/non-root hardening, Trivy CVE scans & pinning image digests (Parts 2 & 5)',
    'Jib / Cloud Native Buildpacks daemonless Spring Boot builds (Part 5)',
  ],
  avoid: [
    'Using :latest mutable tags or running containers as root',
    'Baking .env secrets into Docker images or COPYing node_modules/target blindly',
    'Setting -Xmx to 100% of container memory limit (triggers OOM exit code 137!)',
  ],
};

export const DOCKER_ROADMAP: RoadmapPart[] = [
  {
    id: 'dk-part-1-core',
    partNumber: 1,
    title: 'Part 1 · Container Fundamentals',
    chapters: [
      {
        id: 'dk-1-vs-vms',
        number: 1,
        title: 'Containers vs VMs, Namespaces & Cgroups',
        level: 'Core',
        subtopics: ['Shared Linux kernel isolation', 'PID, net, mount & user namespaces', 'Cgroups CPU/memory enforcement', 'Fast startup vs VM overhead'],
      },
      {
        id: 'dk-2-images-layers',
        number: 2,
        title: 'Images, Layers, Tags & Registries',
        level: 'Core',
        subtopics: ['Immutable union-FS layers', 'Content-addressable SHA-256 digests', 'Docker Hub / GHCR / ECR registries', 'Never ship `:latest` in production'],
      },
      {
        id: 'dk-3-cli-lifecycle',
        number: 3,
        title: 'Essential Docker CLI & Debugging',
        level: 'Core',
        subtopics: ['build, run, ps, stop, rm, logs -f', 'exec -it sh, inspect & stats', 'docker system df / prune disk cleanup', 'Copying files & checking exit codes'],
      },
      {
        id: 'dk-4-dockerignore',
        number: 4,
        title: 'Build Context & .dockerignore',
        level: 'Core',
        subtopics: ['Why context size slows every build', 'Excluding .git, node_modules, target, .env', 'BuildKit features & cache mounts', 'Reproducible multi-arch (amd64/arm64)'],
      },
    ],
  },
  {
    id: 'dk-part-2-dockerfiles',
    partNumber: 2,
    title: 'Part 2 · Production Dockerfiles (Java & React)',
    chapters: [
      {
        id: 'dk-5-multistage-java',
        number: 5,
        title: 'Multi-Stage Spring Boot Dockerfiles',
        level: 'Core',
        subtopics: ['JDK build stage → slim JRE runtime', 'Spring Boot layertools JAR extraction', 'Caching Maven/Gradle dependencies', 'Shrinking 800 MB → ~180 MB images'],
      },
      {
        id: 'dk-6-multistage-react',
        number: 6,
        title: 'Multi-Stage Vite / React + Nginx',
        level: 'Core',
        subtopics: ['npm ci + vite build stage', 'Serving static dist/ via Nginx', 'try_files fallback for SPA routing', 'Caching hashed assets + index no-cache'],
      },
      {
        id: 'dk-7-base-images',
        number: 7,
        title: 'Slim Debian vs Alpine vs Distroless',
        level: 'Intermediate',
        subtopics: ['glibc vs musl native-lib pitfalls', 'Eclipse Temurin JRE images', 'Distroless minimal attack surface', 'Custom jlink minimal JVM runtimes'],
      },
      {
        id: 'dk-8-nonroot-exec',
        number: 8,
        title: 'Non-Root USER, ENTRYPOINT & Signals',
        level: 'Core',
        subtopics: ['Exec form `["java", "-jar", ...]` (NOT shell!)', 'Why shell form eats SIGTERM signals', 'Creating non-root UID/GID user', 'read-only root FS + /tmp mount'],
      },
    ],
  },
  {
    id: 'dk-part-3-storage-net',
    partNumber: 3,
    title: 'Part 3 · Volumes, Networks & Config',
    chapters: [
      {
        id: 'dk-9-volumes',
        number: 9,
        title: 'Named Volumes, Bind Mounts & tmpfs',
        level: 'Core',
        subtopics: ['Why container FS writes are ephemeral', 'Named volumes for Postgres/Redis data', 'Bind mounts for local live dev', 'tmpfs for sensitive/ephemeral files'],
      },
      {
        id: 'dk-10-networking',
        number: 10,
        title: 'Bridge Networks, DNS & Ports',
        level: 'Core',
        subtopics: ['Service-name DNS inside user bridges', '-p host:container vs EXPOSE', 'Why localhost ≠ sibling container!', 'Isolating DB network from public edge'],
      },
      {
        id: 'dk-11-env-secrets',
        number: 11,
        title: 'Env Vars, Build Args & Secrets',
        level: 'Core',
        subtopics: ['ARG (build-time) vs ENV (runtime)', 'Never pass secrets in ARG/ENV layers', 'BuildKit `--mount=type=secret`', '.env.example template discipline'],
      },
      {
        id: 'dk-12-logging-tz',
        number: 12,
        title: 'Stdout Logging, UTC & Restart Policies',
        level: 'Core',
        subtopics: ['Log JSON to stdout/stderr (12-factor)', 'Log driver rotation (`max-size`)', 'Running containers in UTC timezone', 'restart: unless-stopped vs on-failure'],
      },
    ],
  },
  {
    id: 'dk-part-4-compose',
    partNumber: 4,
    title: 'Part 4 · Full-Stack Docker Compose',
    chapters: [
      {
        id: 'dk-13-fullstack-stack',
        number: 13,
        title: 'Spring Boot + Postgres + Redis + React',
        level: 'Core',
        subtopics: ['Wiring full stack with 1 command', 'Shared env config & clean ports', 'Seeding schema via Flyway on boot', 'Adding RabbitMQ/Kafka KRaft cleanly'],
      },
      {
        id: 'dk-14-healthchecks',
        number: 14,
        title: 'Healthchecks & Startup Ordering',
        level: 'Core',
        subtopics: ['Why depends_on alone isn’t enough', 'condition: service_healthy (pg_isready)', 'interval, timeout, retries & start_period', 'App /actuator/health readiness probe'],
      },
      {
        id: 'dk-15-profiles-dev',
        number: 15,
        title: 'Profiles, Overrides & Live Dev Loop',
        level: 'Intermediate',
        subtopics: ['compose.yaml + compose.override.yaml', 'Optional services via profiles (kafka, tools)', 'Compose watch hot-reload workflows', 'Running Testcontainers alongside Compose'],
      },
      {
        id: 'dk-16-debug-compose',
        number: 16,
        title: 'Troubleshooting Compose Stacks',
        level: 'Core',
        subtopics: ['docker compose logs -f api', 'Checking exit codes & DB connection refusals', 'Clean reset (`down -v` destroys volumes!)', 'Port-in-use & DNS mismatch fixes'],
      },
    ],
  },
  {
    id: 'dk-part-5-ops-security',
    partNumber: 5,
    title: 'Part 5 · JVM Tuning, Security & Buildpacks',
    chapters: [
      {
        id: 'dk-17-jvm-memory',
        number: 17,
        title: 'JVM Memory Math & Exit Code 137',
        level: 'Core',
        subtopics: ['-XX:MaxRAMPercentage=70–75%', 'Headroom for Metaspace/Stacks/Direct/GC', 'Container CPU limits & CFS throttling', 'Detecting Linux OOM-killer kills'],
      },
      {
        id: 'dk-18-graceful-stop',
        number: 18,
        title: 'SIGTERM Draining & Startup Speed',
        level: 'Core',
        subtopics: ['server.shutdown=graceful + stop_grace_period', 'Closing DB pools & Kafka consumers', 'AppCDS / Leyden AOT cache inside image', 'Compact Object Headers (Java 25)'],
      },
      {
        id: 'dk-19-security-scans',
        number: 19,
        title: 'Image Scanning, SBOMs & Signing',
        level: 'Intermediate',
        subtopics: ['Scanning OS + JAR CVEs with Trivy', 'Generating CycloneDX SBOMs', 'Signing images via Cosign', 'Patching base images routinely'],
      },
      {
        id: 'dk-20-jib-buildpacks',
        number: 20,
        title: 'Daemonless Builds: Jib & Buildpacks',
        level: 'Modern',
        subtopics: ['Google Jib Maven/Gradle plugin', 'Cloud Native Buildpacks (bootBuildImage)', 'Zero-Dockerfile reproducible layers', 'Choosing Dockerfile vs Jib vs Buildpacks'],
      },
    ],
  },
];
