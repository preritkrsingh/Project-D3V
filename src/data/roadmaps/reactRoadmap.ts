import type { RoadmapPart } from '../../types/notes';

export const REACT_GROUPS = [
  { label: 'Core & Hooks', partNumbers: [1, 2, 3] },
  { label: 'Data, Perf & Production', partNumbers: [4, 5, 6] },
];

export const REACT_FOCUS_GUIDE = {
  focusFirst: [
    'Pure rendering, props/composition, immutable useState & derived state (Parts 1–2)',
    'When NOT to use useEffect, React Hook Form + Zod & React Router (Parts 2–3)',
    'TanStack Query server state, Spring Security auth flow & loading/error UX (Part 4)',
  ],
  learnNext: [
    'Feature-based architecture, Error Boundaries & code splitting (Part 5)',
    'Vitest + React Testing Library, MSW mocking & Playwright E2E (Part 6)',
  ],
  avoid: [
    'Fetching API data with raw useEffect + useState (use TanStack Query!)',
    'Putting derived values in useState or using array index as key on mutable lists',
    'Installing Redux for a standard CRUD app when local state + TanStack Query fits',
  ],
};

export const REACT_ROADMAP: RoadmapPart[] = [
  {
    id: 'rx-part-1-components',
    partNumber: 1,
    title: 'Part 1 · Components, JSX & Mental Model',
    chapters: [
      {
        id: 'rx-1-render-model',
        number: 1,
        title: 'UI = f(state) & Virtual DOM',
        level: 'Core',
        subtopics: ['Declarative vs imperative DOM updates', 'Reconciliation & pure render rule', 'Trigger → Render → Commit phases', 'React 19 strict mode double-checks'],
      },
      {
        id: 'rx-2-props-composition',
        number: 2,
        title: 'JSX, Props & Composition',
        level: 'Core',
        subtopics: ['JSX expressions & fragments', 'children & slot composition (no prop drilling!)', 'Keeping components small & focused', 'Colocating props & types'],
      },
      {
        id: 'rx-3-lists-keys',
        number: 3,
        title: 'Conditional Rendering & List Keys',
        level: 'Core',
        subtopics: ['Stable ID keys (avoid index keys!)', 'Why keys reset/preserve state', 'Pitfall: `{count && <X/>}` renders `0`!', 'Empty & loading states from day 1'],
      },
      {
        id: 'rx-4-events',
        number: 4,
        title: 'Event Handling & Controlled UI',
        level: 'Core',
        subtopics: ['Synthetic events & typing handlers', 'Preventing default & bubbling', 'Lifting state up only as high as needed', 'Passing callbacks cleanly'],
      },
    ],
  },
  {
    id: 'rx-part-2-hooks',
    partNumber: 2,
    title: 'Part 2 · State, Effects & Hooks Mastery',
    chapters: [
      {
        id: 'rx-5-usestate-reducer',
        number: 5,
        title: 'useState, Batching & useReducer',
        level: 'Core',
        subtopics: ['Immutable object/array updates', 'Functional updater (`prev => prev + 1`)', 'Automatic state batching', 'useReducer for complex state machines'],
      },
      {
        id: 'rx-6-useeffect',
        number: 6,
        title: 'useEffect & When NOT to Use It',
        level: 'Core',
        subtopics: ['Effects sync with EXTERNAL systems only', 'Compute derived values during render!', 'Cleanup functions & AbortController races', 'Exhaustive dependency array rules'],
      },
      {
        id: 'rx-7-refs-context',
        number: 7,
        title: 'useRef, useId & Context API',
        level: 'Core',
        subtopics: ['DOM focus/scroll & mutable non-render refs', 'useId for accessible form labels', 'Context for theme/auth/i18n (not high-freq!)', 'Splitting state & dispatch contexts'],
      },
      {
        id: 'rx-8-custom-hooks',
        number: 8,
        title: 'Custom Hooks & React 19 Hooks',
        level: 'Modern',
        subtopics: ['Extracting reusable hooks (`useDebounce`)', 'Returning clean typed tuples/objects', 'useOptimistic, useActionState & `use()`', 'Rules of Hooks enforcement'],
      },
    ],
  },
  {
    id: 'rx-part-3-forms-routing',
    partNumber: 3,
    title: 'Part 3 · Forms, Routing & Accessibility',
    chapters: [
      {
        id: 'rx-9-forms-zod',
        number: 9,
        title: 'Forms: React Hook Form + Zod',
        level: 'Core',
        subtopics: ['Controlled vs uncontrolled inputs', 'Schema validation matching Spring @Valid', 'Mapping RFC 9457 field errors to inputs', 'Preventing double-submit while pending'],
      },
      {
        id: 'rx-10-routing',
        number: 10,
        title: 'React Router & Protected Routes',
        level: 'Core',
        subtopics: ['Nested layouts & `<Outlet />`', 'URL searchParams as state (filters/paging!)', 'Protected routes & auth redirects', '404 fallback & lazy route loading'],
      },
      {
        id: 'rx-11-accessibility',
        number: 11,
        title: 'Semantic HTML, ARIA & Focus',
        level: 'Core',
        subtopics: ['button vs div onClick trap', 'Labels, aria-invalid & live regions', 'Keyboard navigation & modal focus trap', 'Skipping unnecessary ARIA'],
      },
      {
        id: 'rx-12-client-state',
        number: 12,
        title: 'Client State (Zustand vs Context)',
        level: 'Intermediate',
        subtopics: ['Server state ≠ client UI state!', 'Lightweight Zustand stores & selectors', 'URL state for shareable filters', 'When Redux Toolkit is still justified'],
      },
    ],
  },
  {
    id: 'rx-part-4-server-state',
    partNumber: 4,
    title: 'Part 4 · Server State & Spring Boot Integration',
    chapters: [
      {
        id: 'rx-13-tanstack-query',
        number: 13,
        title: 'TanStack Query Core',
        level: 'Core',
        subtopics: ['Query keys, staleTime & gcTime', 'Automatic dedup, retries & focus refetch', 'Dependent & parallel queries', 'Infinite / cursor pagination'],
      },
      {
        id: 'rx-14-mutations',
        number: 14,
        title: 'Mutations & Optimistic Updates',
        level: 'Intermediate',
        subtopics: ['useMutation + invalidateQueries', 'Optimistic update + rollback on error', 'Handling Idempotency-Key retries', 'Toast/inline error feedback'],
      },
      {
        id: 'rx-15-auth-spring',
        number: 15,
        title: 'Auth Flow with Spring Security',
        level: 'Core',
        subtopics: ['HttpOnly cookies + CSRF token header', 'Or short access token + refresh interceptor', 'Silent refresh queueing on 401', 'CORS credentials config & logout wipe'],
      },
      {
        id: 'rx-16-api-client',
        number: 16,
        title: 'Typed API Client Layer & Zod',
        level: 'Core',
        subtopics: ['Central fetch/ky/axios wrapper', 'Validating JSON responses with Zod', 'Timeouts, AbortSignal & baseURL env', 'Real-time SSE/WebSocket hook updates'],
      },
    ],
  },
  {
    id: 'rx-part-5-perf-arch',
    partNumber: 5,
    title: 'Part 5 · Performance & Scalable Architecture',
    chapters: [
      {
        id: 'rx-17-rerenders',
        number: 17,
        title: 'Re-Render Mechanics & Profiling',
        level: 'Intermediate',
        subtopics: ['Why state updates re-render subtrees', 'Pushing state down & composition trick', 'React DevTools Profiler flame graphs', 'Spotting wasted renders before memoizing'],
      },
      {
        id: 'rx-18-memo-compiler',
        number: 18,
        title: 'useMemo, useCallback & React Compiler',
        level: 'Modern',
        subtopics: ['When memoization helps vs hurts', 'React.memo referential equality trap', 'React Compiler automatic memoization', 'useTransition & useDeferredValue UX'],
      },
      {
        id: 'rx-19-splitting-errors',
        number: 19,
        title: 'Code Splitting, Suspense & Error Boundaries',
        level: 'Intermediate',
        subtopics: ['React.lazy route-level bundles', 'Skeleton fallbacks & zero CLS', 'Class ErrorBoundary / react-error-boundary', 'Virtualizing 10k-row lists'],
      },
      {
        id: 'rx-20-folder-arch',
        number: 20,
        title: 'Feature-Based Folder Architecture',
        level: 'Core',
        subtopics: ['Colocating api, hooks, schemas & UI per feature', 'Clean public barrel boundaries', 'Separating smart containers vs presentational', 'Avoiding giant 600-line components'],
      },
    ],
  },
  {
    id: 'rx-part-6-testing-build',
    partNumber: 6,
    title: 'Part 6 · Testing, Vite Builds & Polish',
    chapters: [
      {
        id: 'rx-21-vitest-rtl',
        number: 21,
        title: 'Vitest & React Testing Library',
        level: 'Core',
        subtopics: ['Query by role/label (like real users!)', 'userEvent over fireEvent', 'Testing loading, success & error states', 'Avoiding testing implementation details'],
      },
      {
        id: 'rx-22-msw',
        number: 22,
        title: 'Mocking APIs Cleanly with MSW',
        level: 'Intermediate',
        subtopics: ['Intercepting fetch at network layer', 'Reusing handlers in tests & dev', 'Simulating 401/500 & slow responses', 'Keeping MSW aligned with OpenAPI'],
      },
      {
        id: 'rx-23-playwright',
        number: 23,
        title: 'Playwright Critical-Path E2E',
        level: 'Intermediate',
        subtopics: ['Testing login → CRUD → logout flow', 'Auto-waiting locators (zero flakes!)', 'Running against Docker Compose backend', 'Traces & screenshots on CI failure'],
      },
      {
        id: 'rx-24-vite-cwv',
        number: 24,
        title: 'Vite Build, Env Vars & Core Web Vitals',
        level: 'Core',
        subtopics: ['VITE_* vars are PUBLIC (never secrets!)', 'Bundle analyzer & chunk splitting', 'Optimizing LCP, INP & CLS', 'Serving SPA safely with Nginx fallback'],
      },
    ],
  },
];
