import type { RoadmapPart } from '../../types/notes';

export const SPRING_BOOT_GROUPS = [
  { label: 'Spring Core', partNumbers: [1, 2, 3] },
  { label: 'Spring Boot Web', partNumbers: [4, 5, 6] },
];

export const SPRING_BOOT_FOCUS_GUIDE = {
  focusFirst: [
    'Constructor DI, Bean lifecycle, proxies & self-invocation rules (Parts 1–2)',
    'Auto-configuration, @ConfigurationProperties records & profiles (Parts 3–4)',
    'Spring MVC + Virtual Threads, DTOs, @Valid & RFC 9457 ProblemDetail (Part 5)',
  ],
  learnNext: [
    'RestClient / @HttpExchange, Jackson customization & graceful shutdown (Part 6)',
    'Writing a small custom starter & reading --debug condition reports (Part 4)',
  ],
  avoid: [
    'Field @Autowired injection or circular bean dependencies',
    'Legacy XML config, RestTemplate, Springfox, or javax.* packages',
    'Using WebFlux/Reactor for ordinary CRUD APIs (prefer MVC + Virtual Threads)',
  ],
};

export const SPRING_BOOT_ROADMAP: RoadmapPart[] = [
  {
    id: 'spb-part-1-ioc',
    partNumber: 1,
    title: 'Part 1 · Spring Core, IoC & Dependency Injection',
    chapters: [
      {
        id: 'spb-1-ioc-container',
        number: 1,
        title: 'IoC, DI & ApplicationContext',
        level: 'Core',
        subtopics: ['Inversion of Control principles', 'BeanFactory vs ApplicationContext', 'BeanDefinition & eager singleton init', 'Circular dependency design smell'],
      },
      {
        id: 'spb-2-injection',
        number: 2,
        title: 'Constructor vs Setter vs Field Injection',
        level: 'Core',
        subtopics: ['Why constructor injection is mandatory', 'Immutability, null-safety & easy tests', '@Qualifier, @Primary & List<Strategy> DI', 'ObjectProvider for lazy resolution'],
      },
      {
        id: 'spb-3-configuration',
        number: 3,
        title: 'Component Scanning & @Configuration',
        level: 'Core',
        subtopics: ['@Component, @Service, @Repository, @Bean', 'Full vs lite mode (proxyBeanMethods)', 'Modular package scanning discipline', 'Bean overriding pitfalls'],
      },
      {
        id: 'spb-4-lifecycle',
        number: 4,
        title: 'Bean Lifecycle & Scopes',
        level: 'Core',
        subtopics: ['Instantiate → Populate → PostProcess → Destroy', '@PostConstruct, @PreDestroy & SmartLifecycle', 'Singleton, prototype, request & session', 'Scoped proxy gotchas'],
      },
    ],
  },
  {
    id: 'spb-part-2-aop',
    partNumber: 2,
    title: 'Part 2 · AOP, Proxies & Cross-Cutting Logic',
    chapters: [
      {
        id: 'spb-5-proxies',
        number: 5,
        title: 'JDK Dynamic Proxies vs CGLIB/ByteBuddy',
        level: 'Intermediate',
        subtopics: ['Interface vs subclass proxy mechanics', 'final class/method limitations', 'How Spring Boot chooses CGLIB default', 'Unwrapping proxies while debugging'],
      },
      {
        id: 'spb-6-aspects',
        number: 6,
        title: '@Aspect, Pointcuts & Advice Order',
        level: 'Intermediate',
        subtopics: ['@Before, @After, @Around, @AfterThrowing', 'Pointcut syntax (execution/@annotation)', '@Order precedence & composition', 'Measuring latency with @Around'],
      },
      {
        id: 'spb-7-self-invocation',
        number: 7,
        title: 'Self-Invocation Bypass & Fixes',
        level: 'Core',
        subtopics: ['Why this.foo() skips @Transactional/@Cacheable', 'Extracting collaborator services', 'Why private methods aren’t proxied', 'Avoiding AopContext.currentProxy hacks'],
      },
      {
        id: 'spb-8-meta-annotations',
        number: 8,
        title: 'Custom Meta-Annotations & Stereotypes',
        level: 'Intermediate',
        subtopics: ['Composing annotations with @AliasFor', 'Domain stereotypes & validation combos', 'Reusable @AuditLog / @RateLimited tags', 'Keeping annotations readable'],
      },
    ],
  },
  {
    id: 'spb-part-3-config-events',
    partNumber: 3,
    title: 'Part 3 · Config, Profiles, Events & Scheduling',
    chapters: [
      {
        id: 'spb-9-config-props',
        number: 9,
        title: '@ConfigurationProperties & Records',
        level: 'Core',
        subtopics: ['Immutable Java record binding', '@Validated fail-fast startup checks', 'Externalized property precedence order', 'YAML vs .properties clarity'],
      },
      {
        id: 'spb-10-profiles-cond',
        number: 10,
        title: 'Profiles & @ConditionalOn* Annotations',
        level: 'Core',
        subtopics: ['@Profile dev/test/prod separation', '@ConditionalOnProperty / Bean / Class', 'Environment & 12-factor env vars', 'Never hardcode prod URLs/secrets'],
      },
      {
        id: 'spb-11-events',
        number: 11,
        title: 'Application Events & TX Listeners',
        level: 'Intermediate',
        subtopics: ['ApplicationEventPublisher decoupling', '@TransactionalEventListener(AFTER_COMMIT)', '@Async event handlers & custom pools', 'In-process events vs Kafka durability'],
      },
      {
        id: 'spb-12-spel-scheduling',
        number: 12,
        title: 'SpEL Safety & @Scheduled Tasks',
        level: 'Intermediate',
        subtopics: ['SimpleEvaluationContext (never untrusted!)', 'fixedRate vs fixedDelay vs cron TZ', 'Preventing duplicate cron (ShedLock)', 'Observing failed scheduled jobs'],
      },
    ],
  },
  {
    id: 'spb-part-4-boot-internals',
    partNumber: 4,
    title: 'Part 4 · Spring Boot Auto-Config & Actuator',
    chapters: [
      {
        id: 'spb-13-autoconfig',
        number: 13,
        title: '@SpringBootApplication & Auto-Config',
        level: 'Core',
        subtopics: ['AutoConfiguration.imports mechanism', 'Reading --debug ConditionEvaluationReport', '@ConditionalOnMissingBean override hooks', 'Excluding unwanted auto-configs'],
      },
      {
        id: 'spb-14-custom-starter',
        number: 14,
        title: 'Starters & Writing a Custom Starter',
        level: 'Intermediate',
        subtopics: ['Starter vs autoconfigure separation', 'IDE metadata JSON generation', 'Testing with ApplicationContextRunner', 'BOM version alignment (Spring Boot parent)'],
      },
      {
        id: 'spb-15-actuator',
        number: 15,
        title: 'Actuator Health, Metrics & Lockdown',
        level: 'Core',
        subtopics: ['Liveness vs readiness health groups', '/actuator/prometheus & /info', 'Separate management port & auth', 'Disabling /env, /beans & /heapdump'],
      },
      {
        id: 'spb-16-startup-aot',
        number: 16,
        title: 'Startup Speed, Graceful Stop & AOT',
        level: 'Modern',
        subtopics: ['server.shutdown=graceful draining', 'Startup metrics & lazy-init caveats', 'Spring AOT & Project Leyden AOT cache', 'Spring Boot 3.4+/4.0 modularization'],
      },
    ],
  },
  {
    id: 'spb-part-5-mvc',
    partNumber: 5,
    title: 'Part 5 · Spring MVC, Validation & Virtual Threads',
    chapters: [
      {
        id: 'spb-17-dispatcher',
        number: 17,
        title: 'DispatcherServlet & Request Flow',
        level: 'Core',
        subtopics: ['HandlerMapping, Adapter & Interceptors', 'HttpMessageConverter (Jackson)', 'Argument resolvers & response writers', 'Filter vs HandlerInterceptor roles'],
      },
      {
        id: 'spb-18-controllers-dtos',
        number: 18,
        title: 'Controllers, DTO Records & MapStruct',
        level: 'Core',
        subtopics: ['@RestController & ResponseEntity', 'Path/query/header/body binding', 'DTO records (never expose DB entities!)', 'Clean MapStruct compile-time mapping'],
      },
      {
        id: 'spb-19-validation-errors',
        number: 19,
        title: 'Bean Validation & ProblemDetail',
        level: 'Core',
        subtopics: ['@Valid, @NotBlank, @Size, custom rules', 'Validation groups & cross-field checks', '@RestControllerAdvice global mapping', 'RFC 9457 ProblemDetail responses'],
      },
      {
        id: 'spb-20-virtual-threads',
        number: 20,
        title: 'Virtual Threads in Spring Boot',
        level: 'Modern',
        subtopics: ['spring.threads.virtual.enabled=true', 'Tomcat & @Async auto-switching', 'Throttling DB/HTTP via pool/Semaphore', 'MVC + Virtual Threads vs WebFlux'],
      },
    ],
  },
  {
    id: 'spb-part-6-clients-modern',
    partNumber: 6,
    title: 'Part 6 · Clients, Jackson, Async & Evolution',
    chapters: [
      {
        id: 'spb-21-restclient',
        number: 21,
        title: 'RestClient & @HttpExchange Clients',
        level: 'Modern',
        subtopics: ['Fluent RestClient (replaces RestTemplate)', 'Declarative HTTP Interface proxies', 'Connect/read timeouts & status handlers', 'Interceptors for auth & trace headers'],
      },
      {
        id: 'spb-22-jackson',
        number: 22,
        title: 'Jackson JSON Configuration & Safety',
        level: 'Core',
        subtopics: ['ISO-8601 dates (no numeric arrays!)', 'Unknown field policy & @JsonView', 'Safe polymorphism (@JsonSubTypes)', 'Jackson 2 → 3 migration readiness'],
      },
      {
        id: 'spb-23-async-resilience',
        number: 23,
        title: '@Async Pools & Resilience4j Basics',
        level: 'Intermediate',
        subtopics: ['Bounded TaskExecutor (never default!)', 'Propagating MDC & SecurityContext', 'Retries + jitter (idempotent only)', 'Circuit breaker & fallback basics'],
      },
      {
        id: 'spb-24-webflux-boot4',
        number: 24,
        title: 'WebFlux Overview & Boot 3 → 4',
        level: 'Modern',
        subtopics: ['When reactive WebFlux truly helps', 'Never .block() on Netty event loops', 'JSpecify + NullAway nullness checks', 'Quarkus / Micronaut comparison note'],
      },
    ],
  },
];
