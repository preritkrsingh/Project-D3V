import type { RoadmapPart } from '../../types/notes';

export const SPRING_SECURITY_GROUPS = [
  { label: 'Core & AuthN', partNumbers: [1, 2, 3] },
  { label: 'OAuth2, AuthZ & Hardening', partNumbers: [4, 5] },
];

export const SPRING_SECURITY_FOCUS_GUIDE = {
  focusFirst: [
    'SecurityFilterChain architecture, Virtual Threads & stateless API setup (Part 1)',
    'Argon2id/BCrypt hashing, HttpOnly cookie sessions & JWT rotation (Parts 2–3)',
    'RBAC, ownership checks (IDOR/BOLA defense) & OWASP API Top 10 (Part 5)',
  ],
  learnNext: [
    'OAuth 2.0 Auth Code + PKCE & Spring OAuth2 Resource Server (Part 4)',
    'Writing negative 401/403 & cross-user IDOR tests for every endpoint',
  ],
  avoid: [
    'Rolling custom crypto/JWT verification or storing passwords in SHA-256/MD5',
    'Putting long-lived JWTs in browser localStorage',
    'Trusting client-sent userId/role or exposing /actuator/env publicly',
  ],
};

export const SPRING_SECURITY_ROADMAP: RoadmapPart[] = [
  {
    id: 'sec-part-1-filter-chain',
    partNumber: 1,
    title: 'Part 1 · Filter Chain Architecture',
    chapters: [
      {
        id: 'sec-1-delegating',
        number: 1,
        title: 'DelegatingFilterProxy & FilterChain',
        level: 'Core',
        subtopics: ['Servlet → Spring Security bridge', 'Key built-in filters & exact order', 'SecurityContextHolder & Virtual Threads', 'ExceptionTranslationFilter (401 vs 403)'],
      },
      {
        id: 'sec-2-multi-chain',
        number: 2,
        title: 'Ordered SecurityFilterChain Beans',
        level: 'Core',
        subtopics: ['Separate API, UI & actuator chains', 'Default-deny authorizeHttpRequests()', 'SessionCreationPolicy.STATELESS', 'Custom ProblemDetail 401/403 writers'],
      },
      {
        id: 'sec-3-auth-providers',
        number: 3,
        title: 'AuthenticationManager & UserDetails',
        level: 'Core',
        subtopics: ['AuthenticationProvider pipeline', 'UserDetailsService & custom principals', 'Avoid putting JPA entities in principal', 'Login throttling & generic error text'],
      },
      {
        id: 'sec-4-sec-testing',
        number: 4,
        title: 'Testing Security Rules Reliably',
        level: 'Core',
        subtopics: ['@WebMvcTest + @WithMockUser / jwt()', 'Testing unauthenticated (401) routes', 'Testing role-forbidden (403) routes', 'Catching accidentally public endpoints'],
      },
    ],
  },
  {
    id: 'sec-part-2-passwords-sessions',
    partNumber: 2,
    title: 'Part 2 · Passwords & Cookie Sessions',
    chapters: [
      {
        id: 'sec-5-password-hashing',
        number: 5,
        title: 'Argon2id, BCrypt & Password Hygiene',
        level: 'Core',
        subtopics: ['Why MD5/SHA-256 fail for passwords', 'Salted adaptive Argon2id vs BCrypt', 'DelegatingPasswordEncoder upgrades', 'Constant-time comparison rules'],
      },
      {
        id: 'sec-6-cookie-sessions',
        number: 6,
        title: 'Stateful Sessions & Cookie Flags',
        level: 'Core',
        subtopics: ['HttpOnly, Secure & SameSite=Lax/Strict', 'Session fixation & concurrent limits', 'Spring Session backed by Redis', 'BFF cookies beat localStorage JWTs!'],
      },
      {
        id: 'sec-7-csrf-cors',
        number: 7,
        title: 'CSRF & CORS Exact Configuration',
        level: 'Core',
        subtopics: ['CSRF ON for cookies, OFF for header JWT', 'SPA CookieCsrfTokenRepository flow', 'Explicit CORS origins (no * + creds!)', 'Remember: CORS is NOT authorization'],
      },
      {
        id: 'sec-8-mfa-recovery',
        number: 8,
        title: 'MFA, TOTP & Account Recovery',
        level: 'Intermediate',
        subtopics: ['TOTP enrollment & single-use backup codes', 'Step-up auth for sensitive changes', 'Time-limited hashed reset tokens', 'Invalidating sessions on password reset'],
      },
    ],
  },
  {
    id: 'sec-part-3-jwt',
    partNumber: 3,
    title: 'Part 3 · JWT Lifecycle & Token Rotation',
    chapters: [
      {
        id: 'sec-9-jwt-anatomy',
        number: 9,
        title: 'JWT Structure, Claims & Pitfalls',
        level: 'Core',
        subtopics: ['Signed (JWS), NOT encrypted (no secrets!)', 'iss, aud, sub, exp, iat, jti claims', 'Validating alg explicitly (reject none)', 'HS256 vs RS256 / ES256 trade-offs'],
      },
      {
        id: 'sec-10-key-rotation',
        number: 10,
        title: 'Key Rotation & JWKS Endpoints',
        level: 'Intermediate',
        subtopics: ['kid header & overlapping key windows', 'Publishing public keys via /.well-known/jwks.json', 'Zero-downtime signing key rollover', 'Storing private keys in KMS/Vault'],
      },
      {
        id: 'sec-11-refresh-rotation',
        number: 11,
        title: 'Short Access + Refresh Token Rotation',
        level: 'Intermediate',
        subtopics: ['5–15 min access tokens', 'Hashed opaque refresh tokens in DB', 'Single-use rotation & reuse detection', 'Revoking compromised token families'],
      },
      {
        id: 'sec-12-revocation',
        number: 12,
        title: 'Revocation & Logout Strategies',
        level: 'Intermediate',
        subtopics: ['Stateless JWT logout paradox', 'User token-version epoch in Redis', 'Short-lived jti deny-list', 'Opaque tokens + introspection option'],
      },
    ],
  },
  {
    id: 'sec-part-4-oauth2-oidc',
    partNumber: 4,
    title: 'Part 4 · OAuth 2.0, OIDC & Passkeys',
    chapters: [
      {
        id: 'sec-13-auth-code-pkce',
        number: 13,
        title: 'Authorization Code + PKCE Flow',
        level: 'Intermediate',
        subtopics: ['Why Implicit & ROPC flows are dead', 'code_verifier, code_challenge, state, nonce', 'ID Token vs Access Token roles', 'Exact redirect URI allowlisting'],
      },
      {
        id: 'sec-14-resource-server',
        number: 14,
        title: 'Spring OAuth2 Resource Server',
        level: 'Core',
        subtopics: ['Built-in JwtDecoder vs custom filters', 'Validating iss, aud & clock skew', 'JwtAuthenticationConverter roles/scopes', 'Client Credentials for S2S calls'],
      },
      {
        id: 'sec-15-idp-sso',
        number: 15,
        title: 'Keycloak / Auth0 / Spring Auth Server',
        level: 'Intermediate',
        subtopics: ['Build vs buy IdP decision', 'OIDC Discovery & back-channel logout', 'Enterprise SSO (OIDC / SAML) basics', 'Multi-tenant issuer validation'],
      },
      {
        id: 'sec-16-passkeys',
        number: 16,
        title: 'Passkeys (WebAuthn / FIDO2)',
        level: 'Modern',
        subtopics: ['Phishing-resistant public-key login', 'Registration & assertion ceremonies', 'Spring Security 6.4+ WebAuthn support', 'Synced passkeys & recovery UX'],
      },
    ],
  },
  {
    id: 'sec-part-5-authz-owasp',
    partNumber: 5,
    title: 'Part 5 · Authorization & OWASP API Top 10',
    chapters: [
      {
        id: 'sec-17-rbac-method',
        number: 17,
        title: 'RBAC, Permissions & Method Security',
        level: 'Core',
        subtopics: ['Roles vs fine-grained authorities', '@PreAuthorize / @PostAuthorize guards', 'Default-deny service boundaries', 'ABAC / OPA policy-as-code intro'],
      },
      {
        id: 'sec-18-idor-bola',
        number: 18,
        title: 'IDOR / BOLA & Multi-Tenant Isolation',
        level: 'Core',
        subtopics: ['Derive owner/tenant from token only!', 'Scoping every DB query by owner/tenant', '404 vs 403 existence-leak trade-off', 'Why UUIDs alone never prevent IDOR'],
      },
      {
        id: 'sec-19-owasp-api',
        number: 19,
        title: 'OWASP API Top 10 Defenses',
        level: 'Core',
        subtopics: ['SQLi, XSS & mass assignment prevention', 'SSRF defense (block 169.254.169.254!)', 'Safe file uploads & path traversal check', 'API rate limiting & BFLA checks'],
      },
      {
        id: 'sec-20-headers-audit',
        number: 20,
        title: 'Security Headers, Secrets & Audit Logs',
        level: 'Core',
        subtopics: ['CSP, HSTS, X-Frame/Content-Type opts', 'PII/token masking in logs', 'Tamper-evident audit trail events', 'Dependency CVE scanning & rotation'],
      },
    ],
  },
];
