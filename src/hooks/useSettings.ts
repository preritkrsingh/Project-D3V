import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { DEFAULT_SETTINGS } from '../data/themes';
import type { AppSettings } from '../types/notes';
import {
  getThemeCssVariables,
  loadPersistedSettings,
  savePersistedSettings,
} from '../utils/themeEngine';
import { runThemeTransition, type TransitionOrigin } from '../utils/themeTransition';

function applySettingsToDom(settings: AppSettings) {
  const root = document.documentElement;
  const vars = getThemeCssVariables(
    settings.themeId,
    settings.appearance,
    settings.readingFont
  );

  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }

  root.dataset.theme = settings.themeId;
  root.dataset.appearance = settings.appearance;

  if (settings.appearance === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  savePersistedSettings(settings);
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => loadPersistedSettings());

  useEffect(() => {
    applySettingsToDom(settings);
  }, [settings]);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>, origin?: TransitionOrigin) => {
      const shouldAnimate =
        patch.themeId !== undefined ||
        patch.appearance !== undefined ||
        patch.readingFont !== undefined;

      if (!shouldAnimate) {
        setSettings((prev) => ({ ...prev, ...patch }));
        return;
      }

      runThemeTransition(() => {
        flushSync(() => {
          setSettings((prev) => {
            const next = { ...prev, ...patch };
            applySettingsToDom(next);
            return next;
          });
        });
      }, origin);
    },
    []
  );

  const toggleAppearance = useCallback((origin?: TransitionOrigin) => {
    runThemeTransition(() => {
      flushSync(() => {
        setSettings((prev) => {
          const next = {
            ...prev,
            appearance: prev.appearance === 'dark' ? 'light' : 'dark',
          } as AppSettings;
          applySettingsToDom(next);
          return next;
        });
      });
    }, origin);
  }, []);

  const resetSettings = useCallback((origin?: TransitionOrigin) => {
    runThemeTransition(() => {
      flushSync(() => {
        const next = { ...DEFAULT_SETTINGS };
        applySettingsToDom(next);
        setSettings(next);
      });
    }, origin);
  }, []);

  return {
    settings,
    updateSettings,
    toggleAppearance,
    resetSettings,
  };
}
