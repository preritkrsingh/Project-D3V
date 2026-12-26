export type ThemeId =
  | 'silver'
  | 'platinum'
  | 'titanium'
  | 'obsidian'
  | 'aurora'
  | 'minimal'
  | 'frost'
  | 'liquid-glass';

export type AppearanceMode = 'light' | 'dark';

export type FontScale = 'small' | 'medium' | 'large';

export type ReadingFont = 'theme' | 'sans' | 'serif';

export type ReadingWidth = 'focused' | 'comfortable' | 'wide';

export interface RoadmapChapter {
  id: string;
  number: number;
  title: string;
  level?: 'Core' | 'Intermediate' | 'Advanced' | 'Modern';
  subtopics: string[];
}

export interface RoadmapPart {
  id: string;
  partNumber: number;
  title: string;
  chapters: RoadmapChapter[];
}

export type DiagramVariant =
  | 'jvm-pipeline'
  | 'stack-vs-heap'
  | 'twos-complement-wrap'
  | 'surrogate-pair'
  | 'widening-ladder'
  | 'for-loop-flow'
  | 'array-heap-layout'
  | 'call-stack-frames'
  | 'package-tree'
  | 'object-aliasing'
  | 'init-order-pipeline'
  | 'access-modifiers-matrix'
  | 'dynamic-dispatch'
  | 'jvm-memory-areas'
  | 'inheritance-types'
  | 'autoboxing-cache'
  | 'sealed-adt-tree'
  | 'pattern-switch-flow'
  | 'string-pool-compact'
  | 'stringbuilder-capacity'
  | 'text-block-indent'
  | 'regex-backtracking'
  | 'datetime-types-map'
  | 'exception-hierarchy-tree'
  | 'try-catch-finally-flow'
  | 'twr-suppressed-flow'
  | 'logging-mdc-pipeline'
  | 'generics-variance-matrix'
  | 'pecs-flow'
  | 'type-erasure-pipeline'
  | 'heap-pollution-flow'
  | 'collections-hierarchy-map'
  | 'arraylist-vs-linkedlist'
  | 'hashmap-bucket-tree'
  | 'arraydeque-circular'
  | 'stream-pipeline-fusion'
  | 'collectors-decision-map'
  | 'gatherer-windows'
  | 'io-stream-bridge'
  | 'nio-bytebuffer-states'
  | 'serialization-defense-map'
  | 'thread-lifecycle-states'
  | 'jmm-happens-before'
  | 'threadpool-execution-flow'
  | 'virtual-threads-mounting'
  | 'classloader-delegation'
  | 'object-header-layout'
  | 'tiered-jit-pipeline'
  | 'gc-collector-matrix'
  | 'annotation-retention-pipeline'
  | 'proxy-vs-handles-matrix'
  | 'ffm-arena-lifecycle'
  | 'sql-keys-hierarchy'
  | 'sql-normalization-steps'
  | 'sql-fk-actions';

export type LessonBlock =
  | { type: 'heading'; id: string; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'code'; title?: string; language: string; code: string }
  | { type: 'diagram'; variant: DiagramVariant; title: string; caption?: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | {
      type: 'callout';
      variant: 'note' | 'gotcha' | 'modern' | 'tip';
      title: string;
      body: string;
    }
  | {
      type: 'qa';
      title?: string;
      items: Array<{ question: string; answer: string }>;
    };

export interface ChapterLesson {
  chapterId: string;
  summary: string;
  readTime: string;
  javaVersions: string;
  blocks: LessonBlock[];
}

export interface CodeSyntaxPalette {
  keyword: string;
  type: string;
  string: string;
  number: string;
  comment: string;
  method: string;
  operator: string;
  inline: string;
}

export interface ThemePalette {
  bgCanvas: string;
  bgCanvasPattern: string;
  bgHeader: string;
  bgSidebar: string;
  bgSurface: string;
  bgSurfaceHover: string;
  bgInput: string;
  bgCode: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentGradient: string;
  accentGlow: string;
  accentSoft: string;
  accentText: string;
  surfaceBlur: string;
  surfaceSheen: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  shadowCard: string;
  shadowOverlay: string;
  code: CodeSyntaxPalette;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  subtitle: string;
  description: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
  fontLabel: string;
  displayTracking: string;
  radiusCard: string;
  radiusControl: string;
  borderStyleLabel: string;
  light: ThemePalette;
  dark: ThemePalette;
}

export interface AppSettings {
  themeId: ThemeId;
  appearance: AppearanceMode;
  fontScale: FontScale;
  readingFont: ReadingFont;
  readingWidth: ReadingWidth;
  showLeftSidebar: boolean;
  showRightToc: boolean;
}
