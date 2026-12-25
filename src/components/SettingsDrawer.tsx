import { useEffect } from 'react';
import { Check, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { THEME_LIST } from '../data/themes';
import type {
  AppSettings,
  FontScale,
  ReadingFont,
  ReadingWidth,
  ThemeId,
} from '../types/notes';
import { ThemeSwatchPreview } from './ThemeSwatchPreview';
import type { TransitionOrigin } from '../utils/themeTransition';

interface SettingsDrawerProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>, origin?: TransitionOrigin) => void;
  onToggleAppearance: (origin?: TransitionOrigin) => void;
  onResetDefaults: (origin?: TransitionOrigin) => void;
}

function getOrigin(e: React.MouseEvent<HTMLElement>): TransitionOrigin {
  const rect = e.currentTarget.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

export function SettingsDrawer({
  open,
  settings,
  onClose,
  onUpdateSettings,
  onToggleAppearance,
  onResetDefaults,
}: SettingsDrawerProps) {
  const isDark = settings.appearance === 'dark';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const segBtn = (active: boolean) =>
    `px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
      active
        ? 'theme-btn-primary'
        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-drawer-title"
    >
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[2px] animate-backdrop-in"
        aria-hidden="true"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full max-w-xl h-full flex flex-col border-l overflow-hidden theme-chrome-header animate-drawer-right"
        style={{
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-overlay)',
        }}
      >
        {/* Header */}
        <div
          className="px-6 h-14 shrink-0 border-b flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2
            id="settings-drawer-title"
            className="font-display text-[17px] font-semibold text-[var(--text-primary)]"
          >
            Appearance &amp; Themes
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => onResetDefaults(getOrigin(e))}
              className="px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer theme-btn-secondary whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="p-1.5 cursor-pointer theme-btn-ghost shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Dark Mode */}
          <div className="p-4 border flex items-center justify-between gap-4 theme-surface">
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                Dark mode
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isDark
                  ? `Dark palette active across all ${THEME_LIST.length} themes.`
                  : `Light palette active across all ${THEME_LIST.length} themes.`}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {isDark ? (
                <Moon className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              )}
              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label="Toggle dark mode"
                onClick={(e) => onToggleAppearance(getOrigin(e))}
                className="relative w-12 h-7 p-1 transition-all cursor-pointer flex items-center shrink-0"
                style={{
                  background: isDark ? 'var(--accent-gradient)' : 'var(--bg-sidebar)',
                  border: isDark ? '1px solid transparent' : '1px solid var(--border-strong)',
                  boxShadow: isDark ? 'var(--accent-glow)' : 'none',
                  borderRadius: '9999px',
                }}
              >
                <span
                  className="w-5 h-5 rounded-full transition-transform"
                  style={{
                    backgroundColor: isDark ? 'var(--accent-text)' : 'var(--text-primary)',
                    transform: isDark ? 'translateX(20px)' : 'translateX(0px)',
                  }}
                />
              </button>
            </div>
          </div>

          {/* 5 Curated UI Themes */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                UI theme
              </h3>
              <span className="text-xs text-[var(--text-muted)]">
                {THEME_LIST.length} themes · {isDark ? 'Dark' : 'Light'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {THEME_LIST.map((theme) => {
                const isSelected = settings.themeId === theme.id;

                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={(e) =>
                      onUpdateSettings({ themeId: theme.id as ThemeId }, getOrigin(e))
                    }
                    className={`p-3 border text-left flex flex-col gap-2.5 transition-all cursor-pointer h-full theme-surface theme-card-interactive ${
                      isSelected ? 'animate-theme-pop' : ''
                    }`}
                    style={{
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                      boxShadow: isSelected
                        ? '0 0 0 1px var(--accent), var(--shadow-card)'
                        : 'var(--shadow-card)',
                    }}
                  >
                    <ThemeSwatchPreview
                      theme={theme}
                      appearance={settings.appearance}
                    />

                    <div className="flex items-start justify-between gap-3 w-full">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[var(--text-primary)] leading-tight truncate">
                          {theme.name}
                        </div>
                        <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5 truncate">
                          {theme.subtitle}
                        </div>
                        <div className="text-[10.5px] font-mono-tabular text-[var(--text-muted)] opacity-80 mt-0.5 truncate">
                          {theme.fontLabel}
                        </div>
                      </div>
                      {isSelected && (
                        <span
                          className="w-5 h-5 shrink-0 flex items-center justify-center theme-btn-primary"
                          aria-hidden="true"
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reading Preferences */}
          <section
            className="border divide-y overflow-hidden theme-surface"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div
              className="p-4 flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Font size
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Text reading scale
                </div>
              </div>
              <div
                className="flex p-0.5 border gap-0.5"
                style={{
                  backgroundColor: 'var(--bg-sidebar)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {(['small', 'medium', 'large'] as FontScale[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={settings.fontScale === size}
                    onClick={() => onUpdateSettings({ fontScale: size })}
                    className={segBtn(settings.fontScale === size)}
                    style={{ borderRadius: 'calc(var(--radius-control) - 2px)' }}
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="p-4 flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Reading font
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Override prose typeface
                </div>
              </div>
              <div
                className="flex p-0.5 border gap-0.5"
                style={{
                  backgroundColor: 'var(--bg-sidebar)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {(
                  [
                    { id: 'theme', label: 'Theme' },
                    { id: 'sans', label: 'Sans' },
                    { id: 'serif', label: 'Serif' },
                  ] as Array<{ id: ReadingFont; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={settings.readingFont === opt.id}
                    onClick={(e) =>
                      onUpdateSettings({ readingFont: opt.id }, getOrigin(e))
                    }
                    className={segBtn(settings.readingFont === opt.id)}
                    style={{ borderRadius: 'calc(var(--radius-control) - 2px)' }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="p-4 flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Line width
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Maximum content width
                </div>
              </div>
              <div
                className="flex p-0.5 border gap-0.5"
                style={{
                  backgroundColor: 'var(--bg-sidebar)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {(['focused', 'comfortable', 'wide'] as ReadingWidth[]).map((width) => (
                  <button
                    key={width}
                    type="button"
                    aria-pressed={settings.readingWidth === width}
                    onClick={() => onUpdateSettings({ readingWidth: width })}
                    className={segBtn(settings.readingWidth === width)}
                    style={{ borderRadius: 'calc(var(--radius-control) - 2px)' }}
                  >
                    {width.charAt(0).toUpperCase() + width.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="p-4 flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Left chapters sidebar
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Show chapter index on desktop
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showLeftSidebar}
                aria-label="Show left chapters sidebar"
                onClick={() =>
                  onUpdateSettings({ showLeftSidebar: !settings.showLeftSidebar })
                }
                className="relative w-11 h-6 p-0.5 transition-all cursor-pointer flex items-center shrink-0"
                style={{
                  background: settings.showLeftSidebar
                    ? 'var(--accent-gradient)'
                    : 'var(--bg-sidebar)',
                  border: settings.showLeftSidebar
                    ? '1px solid transparent'
                    : '1px solid var(--border-strong)',
                  boxShadow: settings.showLeftSidebar ? 'var(--accent-glow)' : 'none',
                  borderRadius: '9999px',
                }}
              >
                <span
                  className="rounded-full transition-transform"
                  style={{
                    width: '18px',
                    height: '18px',
                    backgroundColor: settings.showLeftSidebar
                      ? 'var(--accent-text)'
                      : 'var(--text-primary)',
                    transform: settings.showLeftSidebar
                      ? 'translateX(20px)'
                      : 'translateX(0px)',
                  }}
                />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Right outline sidebar
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Show page outline on wide screens
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showRightToc}
                aria-label="Show right outline sidebar"
                onClick={() =>
                  onUpdateSettings({ showRightToc: !settings.showRightToc })
                }
                className="relative w-11 h-6 p-0.5 transition-all cursor-pointer flex items-center shrink-0"
                style={{
                  background: settings.showRightToc
                    ? 'var(--accent-gradient)'
                    : 'var(--bg-sidebar)',
                  border: settings.showRightToc
                    ? '1px solid transparent'
                    : '1px solid var(--border-strong)',
                  boxShadow: settings.showRightToc ? 'var(--accent-glow)' : 'none',
                  borderRadius: '9999px',
                }}
              >
                <span
                  className="rounded-full transition-transform"
                  style={{
                    width: '18px',
                    height: '18px',
                    backgroundColor: settings.showRightToc
                      ? 'var(--accent-text)'
                      : 'var(--text-primary)',
                    transform: settings.showRightToc
                      ? 'translateX(20px)'
                      : 'translateX(0px)',
                  }}
                />
              </button>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div
          className="px-6 py-3 border-t text-xs text-[var(--text-muted)] flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span>Preferences save automatically in this browser</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold cursor-pointer theme-btn-primary shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
