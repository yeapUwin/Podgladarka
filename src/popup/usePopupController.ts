import { useCallback, useEffect, useState } from 'react';
import type { SessionSnapshot } from '../shared/capture';

export function usePopupController() {
  const [session, setSession] = useState<SessionSnapshot | null>(null);

  useEffect(() => {
    if (typeof chrome === 'undefined') {
      return;
    }

    void chrome.runtime.sendMessage({ type: 'capture/status' }).then((snapshot: SessionSnapshot) => {
      setSession(snapshot);
    });
  }, []);

  const startCapture = useCallback(async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    await chrome.runtime.sendMessage({ type: 'capture/start', tabId: tab.id });
  }, []);

  const stopCapture = useCallback(async () => {
    await chrome.runtime.sendMessage({ type: 'capture/stop' });
  }, []);

  const openViewer = useCallback(async () => {
    await chrome.runtime.sendMessage({ type: 'viewer/open' });
  }, []);

  return { session, startCapture, stopCapture, openViewer };
}
