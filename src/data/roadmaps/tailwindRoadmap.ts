import type { RoadmapPart } from '../../types/notes';

export const TAILWIND_GROUPS = [
  { label: 'Core & Layout', partNumbers: [1, 2, 3] },
  { label: 'States & Components', partNumbers: [4, 5] },
];

export const TAILWIND_FOCUS_GUIDE = {
  focusFirst: [
    'CSS fundamentals (box model, flex/grid, specificity) + Tailwind v4 CSS-first @theme (Part 1)',
    'Responsive mobile-first layout, Grid/Flexbox & container queries (Part 2)',
    'Semantic tokens, dark mode, contrast, focus-visible & component variants (Parts 3–5)',
  ],
  learnNext: [
    'Using clsx + tailwind-merge + cva for clean, reusable React UI primitives (Part 5)',
    'Using prefers-reduced-motion & accessible form styling consistently (Part 4)',
  ],
  avoid: [
    'Copy-pasting 40-class utility strings across 15 components instead of extracting primitives',
    'Hardcoding random hex colors like bg-[#3f7a9c] instead of semantic design tokens',
    'Constructing dynamic class names via string interpolation (`bg-${color}-500` — purged!)',
  ],
};

export const TAILWIND_ROADMAP: RoadmapPart[] = [
  {
    id: 'tw-part-1-foundations',
    partNumber: 1,
    title: 'Part 1 · CSS Fundamentals & Tailwind v4 Setup',
    chapters: [
      {
        id: 'tw-1-css-core',
        number: 1,
        title: 'CSS Essentials Under the Hood',
        level: 'Core',
        subtopics: ['Box model & border-box', 'Block, inline, flex & grid formatting', 'Cascade layers (@layer) & specificity', 'rem vs em vs px vs clamp()'],
      },
      {
        id: 'tw-2-v4-setup',
        number: 2,
        title: 'Tailwind v4 CSS-First Configuration',
        level: 'Modern',
        subtopics: ['@import "tailwindcss" & @tailwindcss/vite', '@theme design tokens (replaces config.js)', 'Automatic content detection', 'Arbitrary values & custom utilities'],
      },
      {
        id: 'tw-3-utility-mindset',
        number: 3,
        title: 'Utility-First Workflow & Mental Model',
        level: 'Core',
        subtopics: ['Why utilities stop dead CSS bloat', 'Spacing scale & consistent rhythm', 'Avoiding premature @apply overuse', 'IntelliSense sorting & autocomplete'],
      },
      {
        id: 'tw-4-purge-safety',
        number: 4,
        title: 'Static Class Scanning & Safelisting',
        level: 'Core',
        subtopics: ['Why dynamic `bg-${c}-500` gets dropped!', 'Mapping props to complete class strings', 'Tiny production CSS bundle output', 'Debugging generated styles in DevTools'],
      },
    ],
  },
  {
    id: 'tw-part-2-layout',
    partNumber: 2,
    title: 'Part 2 · Flexbox, Grid & Responsive Layout',
    chapters: [
      {
        id: 'tw-5-flexbox',
        number: 5,
        title: 'Flexbox Patterns & Overflow Fixes',
        level: 'Core',
        subtopics: ['flex, flex-col, items/justify, gap', 'flex-1, shrink-0 & grow control', 'Why min-w-0 fixes truncate/overflow!', 'Sticky sidebars & full-height shells'],
      },
      {
        id: 'tw-6-grid',
        number: 6,
        title: 'CSS Grid & Auto-Fit Card Layouts',
        level: 'Core',
        subtopics: ['grid-cols-*, col-span-* & subgrid', 'Responsive auto-fit / minmax() grids', 'App shells (header, sidebar, main, TOC)', 'gap vs margin rhythm'],
      },
      {
        id: 'tw-7-responsive',
        number: 7,
        title: 'Mobile-First Breakpoints & Container Queries',
        level: 'Core',
        subtopics: ['Unprefixed = mobile; sm:/md:/lg:/xl:', 'Container queries (@container, @md:)', 'Fluid typography & aspect-video', 'Testing 375px → 1440px viewports'],
      },
      {
        id: 'tw-8-positioning',
        number: 8,
        title: 'Positioning, Stacking & Scroll',
        level: 'Intermediate',
        subtopics: ['relative, absolute, fixed & sticky', 'z-index & stacking contexts (isolate)', 'scroll-mt-* for sticky header anchors', 'overscroll & custom scrollbar hiding'],
      },
    ],
  },
  {
    id: 'tw-part-3-visuals',
    partNumber: 3,
    title: 'Part 3 · Typography, Color & Dark Mode',
    chapters: [
      {
        id: 'tw-9-typography',
        number: 9,
        title: 'Typography Scale & Readability',
        level: 'Core',
        subtopics: ['Display, body & monospace font vars', 'leading-relaxed, tracking & measure (max-w-prose)', 'tabular-nums for stats & prices', 'text-balance on headings & truncate'],
      },
      {
        id: 'tw-10-colors-tokens',
        number: 10,
        title: 'OKLCH Colors, Semantic Tokens & Contrast',
        level: 'Core',
        subtopics: ['Tailwind OKLCH perceptual palettes', 'Semantic CSS vars (--bg-surface, --accent)', 'WCAG AA 4.5:1 contrast checking', 'Opacity modifiers (bg-accent/15)'],
      },
      {
        id: 'tw-11-dark-mode',
        number: 11,
        title: 'Dark Mode & Multi-Theme Systems',
        level: 'Intermediate',
        subtopics: ['@custom-variant dark (.dark / data-theme)', 'Preventing flash of wrong theme (FOUC)', 'Designing true dark surfaces (not pure #000)', 'Switching themes cleanly via CSS vars'],
      },
      {
        id: 'tw-12-surfaces-depth',
        number: 12,
        title: 'Borders, Shadows, Blur & Gradients',
        level: 'Intermediate',
        subtopics: ['Hairline borders vs heavy drop shadows', 'ring vs outline vs border', 'backdrop-blur glassmorphism (sparingly)', 'Subtle radial/linear gradient accents'],
      },
    ],
  },
  {
    id: 'tw-part-4-states-a11y',
    partNumber: 4,
    title: 'Part 4 · Interactive States, Motion & Forms',
    chapters: [
      {
        id: 'tw-13-states',
        number: 13,
        title: 'Hover, Focus-Visible, Active & Disabled',
        level: 'Core',
        subtopics: ['focus-visible rings (never outline-none alone!)', 'disabled & aria-disabled styling', 'data-[state=open] & aria-pressed variants', 'touch-friendly tap targets (44px+)'],
      },
      {
        id: 'tw-14-group-peer-has',
        number: 14,
        title: 'group, peer & Modern has-* Selectors',
        level: 'Intermediate',
        subtopics: ['Parent-hover child shifts (group-hover)', 'Named groups (group/card) for nesting', 'Sibling state validation (peer-invalid)', 'Styling parents cleanly with has-[:checked]'],
      },
      {
        id: 'tw-15-transitions',
        number: 15,
        title: 'Transitions, Keyframes & Reduced Motion',
        level: 'Intermediate',
        subtopics: ['GPU-friendly transform & opacity only', 'transition-colors / duration / ease', '@keyframes in CSS & animate-*', 'motion-safe / motion-reduce a11y rule'],
      },
      {
        id: 'tw-16-forms-tables',
        number: 16,
        title: 'Accessible Forms, Inputs & Data Tables',
        level: 'Core',
        subtopics: ['Inputs, selects, checkboxes & error states', 'sr-only labels & focus rings', 'Responsive horizontal overflow tables', 'Zero layout shift validation feedback'],
      },
    ],
  },
  {
    id: 'tw-part-5-architecture',
    partNumber: 5,
    title: 'Part 5 · Component Patterns & Production UI',
    chapters: [
      {
        id: 'tw-17-clsx-merge',
        number: 17,
        title: 'clsx, tailwind-merge & cn() Helper',
        level: 'Core',
        subtopics: ['Conditional class composition', 'Resolving conflicting overrides (p-2 vs p-4)', 'Building a clean cn() utility', 'Safe consumer className overrides'],
      },
      {
        id: 'tw-18-cva-variants',
        number: 18,
        title: 'Typed Variants with CVA',
        level: 'Intermediate',
        subtopics: ['class-variance-authority for Button/Badge', 'Compound variants & default variants', 'Sharing tokens across primitives', 'Zero runtime style-object overhead'],
      },
      {
        id: 'tw-19-radix-shadcn',
        number: 19,
        title: 'Headless Primitives (Radix / shadcn/ui)',
        level: 'Modern',
        subtopics: ['Unstyled accessible dialogs/menus/tabs', 'Focus trapping & Escape keyboard rules', 'Owning copy-pasted Tailwind components', 'Consistent icon sizing (lucide-react)'],
      },
      {
        id: 'tw-20-audit-perf',
        number: 20,
        title: 'Print, RTL, Auditing & Bundle Hygiene',
        level: 'Intermediate',
        subtopics: ['Logical properties (ps-/pe-/ms-/me-)', 'print: classes for printable docs', 'Checking final gzip CSS size (<50 KB)', 'Visual polish checklist before shipping'],
      },
    ],
  },
];
