import type { RoadmapPart } from '../../types/notes';

export const TYPESCRIPT_GROUPS = [
  { label: 'Core Types & Narrowing', partNumbers: [1, 2] },
  { label: 'Generics, Runtime & Strictness', partNumbers: [3, 4, 5] },
];

export const TYPESCRIPT_FOCUS_GUIDE = {
  focusFirst: [
    'Strict mode, inference, unions, unknown vs any & literal/as const types (Part 1)',
    'Structural typing, narrowing, discriminated unions & exhaustive never checks (Part 2)',
    'Generics, utility types (Partial/Pick/Omit/Record) & Zod API validation (Parts 3–4)',
  ],
  learnNext: [
    'Generating TS types directly from Spring Boot OpenAPI 3.1 specs (Part 4)',
    'Branded IDs & clean tsconfig.json project hygiene (Part 5)',
  ],
  avoid: [
    'Sprinkling `any`, `@ts-ignore`, or blind `as MyType` casts to silence errors',
    'Assuming TypeScript validates API JSON at runtime (types are erased!)',
    'Using runtime TypeScript enums when union literals or `as const` suffice',
  ],
};

export const TYPESCRIPT_ROADMAP: RoadmapPart[] = [
  {
    id: 'ts-part-1-core',
    partNumber: 1,
    title: 'Part 1 · Core Types, Inference & Safety',
    chapters: [
      {
        id: 'ts-1-js-erasure',
        number: 1,
        title: 'Static Types, Erasure & Inference',
        level: 'Core',
        subtopics: ['Compile-time checking → JS output', 'Let inference work (don’t over-annotate)', 'Primitives, arrays, tuples & readonly', 'Type-only imports (`import type`)'],
      },
      {
        id: 'ts-2-unions-literals',
        number: 2,
        title: 'Unions, Intersections & Literal Types',
        level: 'Core',
        subtopics: ['Union types (`A | B`) & intersections', 'String/number literal unions', 'Type widening & `as const` freezing', 'Why `as const` beats TS enums'],
      },
      {
        id: 'ts-3-top-bottom',
        number: 3,
        title: 'unknown vs any vs never vs void',
        level: 'Core',
        subtopics: ['Why `any` disables all safety', '`unknown` forces narrowing first', '`never` for impossible/exhaustive states', '`void` callback return subtlety'],
      },
      {
        id: 'ts-4-satisfies',
        number: 4,
        title: 'The `satisfies` Operator & Null Safety',
        level: 'Modern',
        subtopics: ['strictNullChecks (`null` vs `undefined`)', 'Optional chaining (?.) & nullish (??)', '`satisfies` validates without widening', 'Avoiding non-null `!` assertions'],
      },
    ],
  },
  {
    id: 'ts-part-2-narrowing',
    partNumber: 2,
    title: 'Part 2 · Objects, Functions & Narrowing',
    chapters: [
      {
        id: 'ts-5-structural',
        number: 5,
        title: 'Structural Typing, interface vs type',
        level: 'Core',
        subtopics: ['Duck typing vs Java nominal classes', 'Excess property checks on literals', 'interface (extensible) vs type (unions)', 'Optional & readonly properties'],
      },
      {
        id: 'ts-6-functions',
        number: 6,
        title: 'Function Signatures & Overloads',
        level: 'Core',
        subtopics: ['Callbacks, rest params & defaults', 'Parameter destructuring types', 'Function overloads vs union args', 'No implicit `this` traps'],
      },
      {
        id: 'ts-7-narrowing',
        number: 7,
        title: 'Control-Flow Narrowing & Type Guards',
        level: 'Core',
        subtopics: ['typeof, instanceof, in & equality checks', 'Custom type predicates (`x is User`)', 'Assertion functions (`asserts x`)', 'Array.filter(Boolean) narrowing in TS 5.5+'],
      },
      {
        id: 'ts-8-discriminated',
        number: 8,
        title: 'Discriminated Unions & Exhaustiveness',
        level: 'Core',
        subtopics: ['Tag field (`kind` / `status`) modeling', 'Modeling idle | loading | error | data', 'Exhaustive switch with `never` check', 'Eliminating impossible flag combos'],
      },
    ],
  },
  {
    id: 'ts-part-3-generics',
    partNumber: 3,
    title: 'Part 3 · Generics & Type-Level Programming',
    chapters: [
      {
        id: 'ts-9-generics',
        number: 9,
        title: 'Generic Functions, Interfaces & Constraints',
        level: 'Intermediate',
        subtopics: ['Type parameters `<T>` & inference', 'Constraints (`T extends { id: string }`)', 'Default generic parameters', 'Avoiding unnecessary single-use generics'],
      },
      {
        id: 'ts-10-keyof-indexed',
        number: 10,
        title: 'keyof, typeof & Indexed Access Types',
        level: 'Intermediate',
        subtopics: ['Extracting union keys via `keyof T`', 'Value-to-type via `typeof config`', 'Lookup types (`User["role"]`)', 'Template literal types (`on${string}`)'],
      },
      {
        id: 'ts-11-utility-types',
        number: 11,
        title: 'Built-In Utility Types Mastery',
        level: 'Core',
        subtopics: ['Partial, Required, Readonly, Record', 'Pick, Omit, Exclude & Extract', 'ReturnType, Parameters & Awaited', 'NonNullable for clean narrowing'],
      },
      {
        id: 'ts-12-mapped-conditional',
        number: 12,
        title: 'Mapped & Conditional Types Basics',
        level: 'Advanced',
        subtopics: ['`[K in keyof T]: ...` transforms', '`T extends U ? X : Y` branching', 'Inferring inner types with `infer`', 'Knowing when to stop (readability!)'],
      },
    ],
  },
  {
    id: 'ts-part-4-async-runtime',
    partNumber: 4,
    title: 'Part 4 · Async, API Contracts & Runtime Validation',
    chapters: [
      {
        id: 'ts-13-promises-errors',
        number: 13,
        title: 'Async/Await, Promises & Typed Errors',
        level: 'Core',
        subtopics: ['Promise<T> & Promise.all / allSettled', 'catch (err: unknown) narrowing!', 'Result<T, E> discriminated returns', 'AbortController cancellation typing'],
      },
      {
        id: 'ts-14-zod-validation',
        number: 14,
        title: 'Runtime Validation with Zod',
        level: 'Core',
        subtopics: ['Why `res.json() as User` is unsafe!', 'Parsing unknown API payloads at boundary', 'z.infer<typeof Schema> single source', 'Sharing schemas with React Hook Form'],
      },
      {
        id: 'ts-15-openapi-codegen',
        number: 15,
        title: 'Spring Boot OpenAPI → TypeScript',
        level: 'Modern',
        subtopics: ['openapi-typescript generated client types', 'Catching Java DTO renames at compile time', 'ProblemDetail error typing', 'Automating spec regen in CI'],
      },
      {
        id: 'ts-16-react-ts',
        number: 16,
        title: 'TypeScript Patterns for React',
        level: 'Core',
        subtopics: ['Props, children (ReactNode) & events', 'Generic Table/Select components', 'Polymorphic & ComponentProps<\"button\">', 'Typing useState, useRef & Context'],
      },
    ],
  },
  {
    id: 'ts-part-5-tooling',
    partNumber: 5,
    title: 'Part 5 · Strict Config, Modules & Design Patterns',
    chapters: [
      {
        id: 'ts-17-tsconfig',
        number: 17,
        title: 'tsconfig.json Strict Flags',
        level: 'Core',
        subtopics: ['strict: true, noUncheckedIndexedAccess', 'noEmit with Vite / bundler mode', 'skipLibCheck & isolatedModules', 'exactOptionalPropertyTypes trade-off'],
      },
      {
        id: 'ts-18-modules',
        number: 18,
        title: 'ESM Modules, Resolution & d.ts Files',
        level: 'Intermediate',
        subtopics: ['moduleResolution: bundler vs NodeNext', 'Declaration files (.d.ts) & @types/*', 'Path aliases synced with Vite', 'Handling third-party untyped libs'],
      },
      {
        id: 'ts-19-branded-ids',
        number: 19,
        title: 'Branded Types & Nominal Safety',
        level: 'Intermediate',
        subtopics: ['Preventing swapping UserId & OrderId', 'Branded Currency/Email validated types', 'Pairing brands with Zod constructors', 'Zero runtime overhead'],
      },
      {
        id: 'ts-20-lint-perf',
        number: 20,
        title: 'ESLint, Typecheck Speed & Migration',
        level: 'Intermediate',
        subtopics: ['typescript-eslint type-aware rules', 'Banning explicit any & floating promises', 'tsc --noEmit in CI pipelines', 'Incremental JS → TS migration'],
      },
    ],
  },
];
