import { useEffect, useMemo, useRef, useState } from 'react';
import { THEME_PREFERENCE_KEY } from './storageKeys';
import {
  DEFAULT_THEME_PREFERENCE,
  normalizeThemePreference,
  resolveThemePreference,
  type ThemePreference,
} from './theme';

function getSystemPrefersDark() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function useThemePreference() {
  const [preference, setPreference] = useState<ThemePreference>(DEFAULT_THEME_PREFERENCE);
  const [isHydrated, setIsHydrated] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState(getSystemPrefersDark);
  const hasSettledInitialValue = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    setSystemPrefersDark(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage?.local || !chrome.storage?.onChanged) {
      setIsHydrated(true);
      return;
    }

    let active = true;

    const commitPreference = (value: unknown) => {
      hasSettledInitialValue.current = true;
      setPreference(normalizeThemePreference(value));
      setIsHydrated(true);
    };

    void Promise.resolve(chrome.storage.local.get(THEME_PREFERENCE_KEY)).then((result) => {
      if (!active || hasSettledInitialValue.current) {
        return;
      }

      const nextValue =
        result && typeof result === 'object'
          ? (result as Record<string, unknown>)[THEME_PREFERENCE_KEY]
          : undefined;

      commitPreference(nextValue);
    });

    const handleChange: Parameters<typeof chrome.storage.onChanged.addListener>[0] = (changes, areaName) => {
      if (areaName !== 'local' || !(THEME_PREFERENCE_KEY in changes)) {
        return;
      }

      commitPreference(changes[THEME_PREFERENCE_KEY]?.newValue);
    };

    chrome.storage.onChanged.addListener(handleChange);

    return () => {
      active = false;
      chrome.storage.onChanged.removeListener(handleChange);
    };
  }, []);

  const resolvedTheme = useMemo(
    () => resolveThemePreference(preference, systemPrefersDark),
    [preference, systemPrefersDark],
  );

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  function updatePreference(nextPreference: ThemePreference) {
    hasSettledInitialValue.current = true;
    setIsHydrated(true);
    setPreference(nextPreference);

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      void chrome.storage.local.set({
        [THEME_PREFERENCE_KEY]: nextPreference,
      });
    }
  }

  return {
    preference,
    resolvedTheme,
    isHydrated,
    updatePreference,
  };
}
