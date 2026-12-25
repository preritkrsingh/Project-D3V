import type { AppearanceMode, ThemeDefinition } from '../types/notes';

interface ThemeSwatchPreviewProps {
  theme: ThemeDefinition;
  appearance: AppearanceMode;
  wide?: boolean;
}

export function ThemeSwatchPreview({
  theme,
  appearance,
  wide = false,
}: ThemeSwatchPreviewProps) {
  const palette = appearance === 'dark' ? theme.dark : theme.light;
  const r = theme.id === 'minimal' ? '1px' : '4px';
  const isGlass = theme.id === 'liquid-glass' || theme.id === 'aurora';

  return (
    <div
      className={`relative w-full overflow-hidden flex flex-col border ${
        wide ? 'h-22' : 'h-24'
      }`}
      style={{
        backgroundColor: palette.bgCanvas,
        backgroundImage: palette.bgCanvasPattern,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderColor: palette.borderSubtle,
        borderRadius: theme.radiusControl,
      }}
      aria-hidden="true"
    >
      {/* Top chrome */}
      <div
        className="h-5 px-2.5 flex items-center justify-between border-b shrink-0"
        style={{
          backgroundColor: palette.bgHeader,
          borderColor: palette.borderSubtle,
          backdropFilter: isGlass ? 'blur(10px)' : undefined,
        }}
      >
        <div className="flex items-center gap-1.5">
          <div
            className="h-2.5 w-2.5"
            style={{ background: palette.accentGradient, borderRadius: r }}
          />
          <div
            className="h-1.5 w-6 opacity-75"
            style={{ backgroundColor: palette.textPrimary, borderRadius: r }}
          />
        </div>
        <div
          className="h-2.5 w-16 border"
          style={{
            backgroundColor: palette.bgInput,
            borderColor: palette.borderSubtle,
            borderRadius: '9999px',
          }}
        />
        <div
          className="h-2.5 w-7"
          style={{
            background: palette.accentGradient,
            borderRadius: r,
          }}
        />
      </div>

      {/* Sidebar + editorial page */}
      <div className="flex-1 flex min-h-0">
        <div
          className={`${wide ? 'w-[22%]' : 'w-[27%]'} h-full p-2 space-y-1.5 border-r shrink-0`}
          style={{
            backgroundColor: palette.bgSidebar,
            borderColor: palette.borderSubtle,
            backdropFilter: isGlass ? 'blur(8px)' : undefined,
          }}
        >
          <div
            className="h-2 w-full"
            style={{ backgroundColor: palette.accentSoft, borderRadius: r }}
          />
          <div
            className="h-1.5 w-4/5 opacity-45"
            style={{ backgroundColor: palette.textMuted, borderRadius: r }}
          />
          <div
            className="h-1.5 w-3/4 opacity-35"
            style={{ backgroundColor: palette.textMuted, borderRadius: r }}
          />
        </div>

        <div className="flex-1 p-2.5 flex flex-col justify-between min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className="text-[11.5px] font-semibold leading-none truncate"
              style={{
                color: palette.textPrimary,
                fontFamily: theme.fontDisplay,
              }}
            >
              {theme.name}
            </span>
            <span
              className="text-[9px] leading-none shrink-0"
              style={{ color: palette.textMuted, fontFamily: theme.fontMono }}
            >
              {appearance === 'dark' ? 'Dark' : 'Light'}
            </span>
          </div>

          <div
            className={`grid gap-1.5 ${wide ? 'grid-cols-3' : 'grid-cols-2'}`}
          >
            <div
              className="h-8 border px-1.5 py-1.5 flex flex-col justify-between"
              style={{
                backgroundColor: palette.bgSurface,
                backgroundImage: palette.surfaceSheen,
                borderColor: palette.borderSubtle,
                borderRadius: r,
              }}
            >
              <div
                className="h-1.5 w-3/4 opacity-75"
                style={{ backgroundColor: palette.textPrimary, borderRadius: r }}
              />
              <div
                className="h-1 w-1/2 opacity-40"
                style={{ backgroundColor: palette.textSecondary, borderRadius: r }}
              />
            </div>

            <div
              className="h-8 border px-1.5 py-1.5 flex flex-col justify-between"
              style={{
                backgroundColor: palette.bgSurface,
                backgroundImage: palette.surfaceSheen,
                borderColor: palette.borderSubtle,
                borderRadius: r,
              }}
            >
              <div
                className="h-1.5 w-2/3 opacity-75"
                style={{ backgroundColor: palette.textPrimary, borderRadius: r }}
              />
              <div
                className="h-1 w-3/5 opacity-40"
                style={{ backgroundColor: palette.textSecondary, borderRadius: r }}
              />
            </div>

            {wide && (
              <div
                className="h-8 border px-1.5 py-1.5 flex flex-col justify-between"
                style={{
                  backgroundColor: palette.bgCode,
                  borderColor: palette.borderSubtle,
                  borderRadius: r,
                }}
              >
                <div
                  className="h-1.5 w-3/5"
                  style={{ backgroundColor: palette.accent, borderRadius: r }}
                />
                <div
                  className="h-1 w-4/5 opacity-40"
                  style={{ backgroundColor: palette.textSecondary, borderRadius: r }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
