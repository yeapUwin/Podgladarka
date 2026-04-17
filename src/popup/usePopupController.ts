import { useCallback, useEffect, useState } from 'react';
import type { SessionSnapshot } from '../shared/capture';

type RuntimeFailureResponse = {
  ok: false;
  error: string;
};

type PopupActionMessage =
  | { type: 'capture/start'; tabId: number }
  | { type: 'capture/stop' }
  | { type: 'viewer/open' };

function isRuntimeFailureResponse(value: unknown): value is RuntimeFailureResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'ok' in value &&
    (value as { ok?: unknown }).ok === false &&
    'error' in value &&
    typeof (value as { error?: unknown }).error === 'string'
  );
}

function isSessionSnapshot(value: unknown): value is SessionSnapshot {
  return (
    typeof value === 'object' &&
    value !== null &&
    'state' in value &&
    typeof (value as { state?: unknown }).state === 'string' &&
    'requests' in value
  );
}

export function usePopupController() {
  const [session, setSession] = useState<SessionSnapshot | null>(null);
  const [error, setError] = useState('');

  const loadSession = useCallback(async () => {
    if (typeof chrome === 'undefined') {
      return;
    }

    const response: unknown = await chrome.runtime.sendMessage({ type: 'capture/status' });
    if (isRuntimeFailureResponse(response)) {
      setError(response.error);
      return;
    }

    if (isSessionSnapshot(response)) {
      setSession(response);
      setError('');
      return;
    }

    setError('Unexpected status response');
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const sendAction = useCallback(async (message: PopupActionMessage) => {
    if (typeof chrome === 'undefined') {
      return false;
    }

    const response: unknown = await chrome.runtime.sendMessage(message);
    if (isRuntimeFailureResponse(response)) {
      setError(response.error);
      return false;
    }
    return true;
  }, []);

  const startCapture = useCallback(async () => {
    if (typeof chrome === 'undefined') {
      return;
    }

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    const started = await sendAction({ type: 'capture/start', tabId: tab.id });
    if (started) {
      await loadSession();
    }
  }, [loadSession, sendAction]);

  const stopCapture = useCallback(async () => {
    const stopped = await sendAction({ type: 'capture/stop' });
    if (stopped) {
      await loadSession();
    }
  }, [loadSession, sendAction]);

  const openViewer = useCallback(async () => {
    await sendAction({ type: 'viewer/open' });
  }, [sendAction]);

  return { session, error, startCapture, stopCapture, openViewer };
}
