import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_IMPORTANT_FILTER_SETTINGS,
  normalizeImportantFilterSettings,
  type ImportantFilterSettingKey,
  type ImportantFilterSettings,
} from '../shared/search';
import { IMPORTANT_FILTER_SETTINGS_KEY } from '../shared/storageKeys';

export function useImportantFilterSettings() {
  const [settings, setSettings] = useState<ImportantFilterSettings>(DEFAULT_IMPORTANT_FILTER_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);
  const hasSettledInitialValue = useRef(false);

  useEffect(() => {
    if (typeof chrome === 'undefined') {
      setIsHydrated(true);
      return;
    }

    let active = true;

    const commitSettings = (value: unknown) => {
      hasSettledInitialValue.current = true;
      setSettings(normalizeImportantFilterSettings(value));
      setIsHydrated(true);
    };

    void Promise.resolve(chrome.storage.local.get(IMPORTANT_FILTER_SETTINGS_KEY)).then((result) => {
      if (!active || hasSettledInitialValue.current) {
        return;
      }

      const nextValue =
        result && typeof result === 'object'
          ? (result as Record<string, unknown>)[IMPORTANT_FILTER_SETTINGS_KEY]
          : undefined;

      commitSettings(nextValue);
    });

    const handleChange: Parameters<typeof chrome.storage.onChanged.addListener>[0] = (changes, areaName) => {
      if (areaName !== 'local' || !(IMPORTANT_FILTER_SETTINGS_KEY in changes)) {
        return;
      }

      commitSettings(changes[IMPORTANT_FILTER_SETTINGS_KEY]?.newValue);
    };

    chrome.storage.onChanged.addListener(handleChange);

    return () => {
      active = false;
      chrome.storage.onChanged.removeListener(handleChange);
    };
  }, []);

  function updateSetting(key: ImportantFilterSettingKey, enabled: boolean) {
    hasSettledInitialValue.current = true;
    setIsHydrated(true);
    setSettings((current) => {
      const nextSettings = { ...current, [key]: enabled };

      if (typeof chrome !== 'undefined') {
        void chrome.storage.local.set({
          [IMPORTANT_FILTER_SETTINGS_KEY]: nextSettings,
        });
      }

      return nextSettings;
    });
  }

  return {
    settings,
    isHydrated,
    updateSetting,
  };
}
