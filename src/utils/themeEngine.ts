import { DEFAULT_SETTINGS, THEMES } from '../data/themes';
import type {
  AppSettings,
  AppearanceMode,
  FontScale,
  ReadingFont,
  ReadingWidth,
  ThemeId,
} from '../types/notes';

export const SETTINGS_STORAGE_KEY = 'folio.docs.settings.v4';

const VALID_THEME_IDS: ThemeId[] = [
  'aurora',
  'silver',
  'platinum',
  'titanium',
  'obsidian',
  'minimal',
  'frost',
  'liquid-glass',
];
const VALID_APPEARANCES: AppearanceMode[] = ['light', 'dark'];
const VALID_FONT_SCALES: FontScale[] = ['small', 'medium', 'large'];
const VALID_READING_FONTS: ReadingFont[] = ['theme', 'sans', 'serif'];
const VALID_WIDTHS: ReadingWidth[] = ['focused', 'comfortable', 'wide'];

const LEGACY_THEME_MAP: Record<string, ThemeId> = {
  nebula: 'aurora',
  prism: 'aurora',
};

export function normalizeSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const obj = raw as Partial<Record<keyof AppSettings, unknown>>;
  const rawTheme = typeof obj.themeId === 'string' ? obj.themeId : '';
  const mappedTheme = (LEGACY_THEME_MAP[rawTheme] ?? rawTheme) as ThemeId;

  return {
    themeId: VALID_THEME_IDS.includes(mappedTheme)
      ? mappedTheme
      : DEFAULT_SETTINGS.themeId,
    appearance: VALID_APPEARANCES.includes(obj.appearance as AppearanceMode)
      ? (obj.appearance as AppearanceMode)
      : DEFAULT_SETTINGS.appearance,
    fontScale: VALID_FONT_SCALES.includes(obj.fontScale as FontScale)
      ? (obj.fontScale as FontScale)
      : DEFAULT_SETTINGS.fontScale,
    readingFont: VALID_READING_FONTS.includes(obj.readingFont as ReadingFont)
      ? (obj.readingFont as ReadingFont)
      : DEFAULT_SETTINGS.readingFont,
    readingWidth: VALID_WIDTHS.includes(obj.readingWidth as ReadingWidth)
      ? (obj.readingWidth as ReadingWidth)
      : DEFAULT_SETTINGS.readingWidth,
    showLeftSidebar:
      typeof obj.showLeftSidebar === 'boolean'
        ? obj.showLeftSidebar
        : DEFAULT_SETTINGS.showLeftSidebar,
    showRightToc:
      typeof obj.showRightToc === 'boolean'
        ? obj.showRightToc
        : DEFAULT_SETTINGS.showRightToc,
  };
}

export function getThemeCssVariables(
  themeId: ThemeId,
  appearance: AppearanceMode,
  readingFont: ReadingFont = 'theme'
): Record<string, string> {
  const theme = THEMES[themeId] ?? THEMES.aurora;
  const palette = appearance === 'dark' ? theme.dark : theme.light;

  const fontDisplay =
    readingFont === 'serif'
      ? "'Fraunces', Georgia, serif"
      : readingFont === 'sans'
        ? "'Plus Jakarta Sans', system-ui, sans-serif"
        : theme.fontDisplay;

  const fontBody =
    readingFont === 'serif'
      ? "'Source Serif 4', Georgia, serif"
      : readingFont === 'sans'
        ? "'DM Sans', system-ui, sans-serif"
        : theme.fontBody;

  const displayTracking =
    readingFont === 'serif' ? '-0.018em' : readingFont === 'sans' ? '-0.026em' : theme.displayTracking;

  return {
    '--font-display': fontDisplay,
    '--font-body': fontBody,
    '--font-mono': theme.fontMono,
    '--display-tracking': displayTracking,
    '--bg-canvas': palette.bgCanvas,
    '--bg-canvas-pattern': palette.bgCanvasPattern,
    '--bg-header': palette.bgHeader,
    '--bg-sidebar': palette.bgSidebar,
    '--bg-surface': palette.bgSurface,
    '--bg-surface-hover': palette.bgSurfaceHover,
    '--bg-input': palette.bgInput,
    '--bg-code': palette.bgCode,
    '--border-subtle': palette.borderSubtle,
    '--border-strong': palette.borderStrong,
    '--text-primary': palette.textPrimary,
    '--text-secondary': palette.textSecondary,
    '--text-muted': palette.textMuted,
    '--accent': palette.accent,
    '--accent-hover': palette.accentHover,
    '--accent-gradient': palette.accentGradient,
    '--accent-glow': palette.accentGlow,
    '--accent-soft': palette.accentSoft,
    '--accent-text': palette.accentText,
    '--surface-blur': palette.surfaceBlur,
    '--surface-sheen': palette.surfaceSheen,
    '--badge-bg': palette.badgeBg,
    '--badge-text': palette.badgeText,
    '--badge-border': palette.badgeBorder,
    '--radius-card': theme.radiusCard,
    '--radius-control': theme.radiusControl,
    '--shadow-card': palette.shadowCard,
    '--shadow-overlay': palette.shadowOverlay,
    '--code-keyword': palette.code.keyword,
    '--code-type': palette.code.type,
    '--code-string': palette.code.string,
    '--code-number': palette.code.number,
    '--code-comment': palette.code.comment,
    '--code-method': palette.code.method,
    '--code-operator': palette.code.operator,
    '--code-inline': palette.code.inline,
  };
}

export function loadPersistedSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function savePersistedSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
