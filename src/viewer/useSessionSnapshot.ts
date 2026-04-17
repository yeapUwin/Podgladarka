import { useEffect, useState } from 'react';
import type { SessionSnapshot } from '../shared/capture';
import { LATEST_SESSION_KEY } from '../shared/storageKeys';

function isSessionSnapshot(value: unknown): value is SessionSnapshot {
  return (
    typeof value === 'object' &&
    value !== null &&
    'state' in value &&
    typeof (value as { state?: unknown }).state === 'string' &&
    'requests' in value &&
    Array.isArray((value as { requests?: unknown }).requests)
  );
}

export function useSessionSnapshot() {
  const [session, setSession] = useState<SessionSnapshot | null>(null);

  useEffect(() => {
    if (typeof chrome === 'undefined') {
      return;
    }

    let active = true;

    void chrome.storage.local.get(LATEST_SESSION_KEY).then((result) => {
      if (!active) {
        return;
      }

      const snapshot = result[LATEST_SESSION_KEY];
      setSession(isSessionSnapshot(snapshot) ? snapshot : null);
    });

    const handleChange: Parameters<typeof chrome.storage.onChanged.addListener>[0] = (changes, areaName) => {
      if (areaName !== 'local' || !(LATEST_SESSION_KEY in changes)) {
        return;
      }

      const nextValue = changes[LATEST_SESSION_KEY]?.newValue;
      setSession(isSessionSnapshot(nextValue) ? nextValue : null);
    };

    chrome.storage.onChanged.addListener(handleChange);

    return () => {
      active = false;
      chrome.storage.onChanged.removeListener(handleChange);
    };
  }, []);

  return session;
}
