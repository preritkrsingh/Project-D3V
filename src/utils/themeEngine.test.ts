import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, THEMES, THEME_LIST } from '../data/themes';
import { getThemeCssVariables, normalizeSettings } from './themeEngine';

test('eight themes are configured with Aurora, Silver-family metallic themes, and distinct light/dark palettes', () => {
  assert.equal(THEME_LIST.length, 8);
  const ids = THEME_LIST.map((t) => t.id);
  assert.deepEqual(ids, [
    'aurora',
    'silver',
    'platinum',
    'titanium',
    'obsidian',
    'minimal',
    'frost',
    'liquid-glass',
  ]);
  assert.equal(DEFAULT_SETTINGS.themeId, 'aurora');
  assert.equal(DEFAULT_SETTINGS.appearance, 'light');
  assert.equal(DEFAULT_SETTINGS.readingFont, 'theme');

  const lightCanvasSet = new Set(THEME_LIST.map((t) => t.light.bgCanvas));
  const darkCanvasSet = new Set(THEME_LIST.map((t) => t.dark.bgCanvas));
  const accentSet = new Set(THEME_LIST.map((t) => t.light.accent));
  const lightGradientSet = new Set(THEME_LIST.map((t) => t.light.accentGradient));

  assert.equal(lightCanvasSet.size, 8);
  assert.equal(darkCanvasSet.size, 8);
  assert.equal(accentSet.size, 8);
  assert.equal(lightGradientSet.size, 8);
});

test('getThemeCssVariables exports blur, sheen, gradient, glow, and readingFont overrides cleanly', () => {
  const glassLight = getThemeCssVariables('liquid-glass', 'light');
  const auroraDark = getThemeCssVariables('aurora', 'dark');
  const minimalDark = getThemeCssVariables('minimal', 'dark');
  const serifOverride = getThemeCssVariables('aurora', 'light', 'serif');
  const sansOverride = getThemeCssVariables('liquid-glass', 'light', 'sans');

  assert.equal(glassLight['--surface-blur'], THEMES['liquid-glass'].light.surfaceBlur);
  assert.equal(auroraDark['--accent-gradient'], THEMES.aurora.dark.accentGradient);
  assert.ok(auroraDark['--accent-gradient'].startsWith('linear-gradient'));
  assert.equal(minimalDark['--shadow-card'], 'none');
  assert.equal(minimalDark['--surface-blur'], '0px');
  assert.equal(minimalDark['--accent-glow'], 'none');
  assert.ok(serifOverride['--font-body'].includes('Source Serif 4'));
  assert.ok(sansOverride['--font-body'].includes('DM Sans'));

  const auroraLight = getThemeCssVariables('aurora', 'light');
  assert.ok(
    auroraLight['--bg-canvas-pattern'].includes('pearl-gradient-backdrop-with-holographic-nacre-shine')
  );
  assert.ok(
    auroraLight['--bg-canvas-pattern'].includes('radial-gradient(')
  );
  assert.ok(
    auroraDark['--bg-canvas-pattern'].includes('pearl-gradient-backdrop-with-holographic-nacre-shine')
  );
  assert.ok(
    auroraDark['--bg-canvas-pattern'].includes('radial-gradient(')
  );

  const codeVars = [
    '--code-keyword',
    '--code-type',
    '--code-string',
    '--code-number',
    '--code-comment',
    '--code-method',
    '--code-operator',
    '--code-inline',
  ];
  for (const theme of THEME_LIST) {
    for (const mode of ['light', 'dark'] as const) {
      const vars = getThemeCssVariables(theme.id, mode);
      for (const v of codeVars) {
        assert.ok(vars[v]?.startsWith('#'), `Missing ${v} for ${theme.id} ${mode}`);
      }
      const distinctShades = new Set(codeVars.map((v) => vars[v]));
      assert.ok(distinctShades.size >= 5, `Expected multi-shade code palette for ${theme.id} ${mode}`);
    }
  }
});

test('normalizeSettings maps legacy prism and nebula to aurora and falls back removed themes to default', () => {
  const legacyPrism = normalizeSettings({
    themeId: 'prism',
    appearance: 'dark',
    fontScale: 'large',
    readingFont: 'serif',
    readingWidth: 'wide',
    showLeftSidebar: false,
    showRightToc: true,
  });
  assert.equal(legacyPrism.themeId, 'aurora');
  assert.equal(legacyPrism.appearance, 'dark');
  assert.equal(legacyPrism.readingFont, 'serif');

  const legacyNebula = normalizeSettings({ themeId: 'nebula' });
  assert.equal(legacyNebula.themeId, 'aurora');

  const removed = normalizeSettings({
    themeId: 'pearl',
    appearance: 'sepia',
    fontScale: 'huge',
    readingFont: 'comic',
    readingWidth: 'tiny',
    showLeftSidebar: 'yes',
    showRightToc: 0,
  });
  assert.deepEqual(removed, DEFAULT_SETTINGS);
});
