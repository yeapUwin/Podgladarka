import { defineBackground } from 'wxt/utils/define-background';
import { attachDebugger, detachDebugger, getRequestPostData, getResponseBody } from '../src/background/debuggerAdapter';
import { createRequestAssembler } from '../src/background/requestAssembler';
import { createEmptySession, sessionReducer } from '../src/background/sessionStore';
import type { SessionSnapshot } from '../src/shared/capture';
import { appCopy, localizeRuntimeErrorMessage } from '../src/shared/copy';
import type { ExtensionMessage } from '../src/shared/messages';
import { LATEST_SESSION_KEY } from '../src/shared/storageKeys';

type RequestAssembler = ReturnType<typeof createRequestAssembler>;
type RequestWillBeSentEvent = Parameters<RequestAssembler['onRequestWillBeSent']>[0];
type ResponseReceivedEvent = Parameters<RequestAssembler['onResponseReceived']>[0];
type LoadingFinishedEvent = Parameters<RequestAssembler['onLoadingFinished']>[0];
type LoadingFailedEvent = Parameters<RequestAssembler['onLoadingFailed']>[0];
type MessageResponse = SessionSnapshot | { ok: true } | { ok: false; error: string };
const BODY_LIMIT = 50_000;

export default defineBackground(() => {
  let session = createEmptySession();
  let assembler: RequestAssembler | null = null;
  let intentionalDetachTabId: number | null = null;
  const hydrationPromise = hydrateSession();

  async function persistSession() {
    await chrome.storage.local.set({ [LATEST_SESSION_KEY]: session });
  }

  async function hydrateSession() {
    const stored = await chrome.storage.local.get(LATEST_SESSION_KEY);
    const snapshot = stored[LATEST_SESSION_KEY];

    if (isSessionSnapshot(snapshot)) {
      session = normalizeHydratedSession(snapshot);
    }
  }

  async function ensureHydrated() {
    await hydrationPromise;
  }

  function deactivateRuntime() {
    assembler = null;
  }

  function isActiveRuntime(tabId: number, candidate: RequestAssembler) {
    return session.state === 'recording' && session.tabId === tabId && assembler === candidate;
  }

  async function setSessionError(message: string) {
    session = sessionReducer(session, {
      type: 'session/error',
      message,
    });
    deactivateRuntime();
    await persistSession();
  }

  async function startCapture(tabId: number) {
    await ensureHydrated();

    if (session.state === 'recording' && session.tabId !== null) {
      deactivateRuntime();
      intentionalDetachTabId = session.tabId;

      try {
        await detachDebugger(session.tabId);
      } catch (error) {
        intentionalDetachTabId = null;
        await setSessionError(toErrorMessage(error));
        throw error;
      }
    }

    const sessionId = `session-${Date.now()}`;
    const nextSession = sessionReducer(session, {
      type: 'session/started',
      sessionId,
      tabId,
      startedAt: Date.now(),
    });
    const nextAssembler = createRequestAssembler({ sessionId, tabId, bodyLimit: BODY_LIMIT });

    try {
      await attachDebugger(tabId);
      session = nextSession;
      assembler = nextAssembler;
      await persistSession();
    } catch (error) {
      await setSessionError(toErrorMessage(error));
      throw error;
    }
  }

  async function stopCapture() {
    await ensureHydrated();

    if (session.tabId !== null) {
      deactivateRuntime();
      intentionalDetachTabId = session.tabId;
      try {
        await detachDebugger(session.tabId);
      } catch (error) {
        intentionalDetachTabId = null;
        await setSessionError(toErrorMessage(error));
        throw error;
      }
    }
    session = sessionReducer(session, { type: 'session/stopped', stoppedAt: Date.now() });
    await persistSession();
  }

  async function clearViewerSession() {
    await ensureHydrated();
    if (session.state === 'recording' && session.tabId !== null) {
      assembler = createRequestAssembler({
        sessionId: session.sessionId,
        tabId: session.tabId,
        bodyLimit: BODY_LIMIT,
      });
    }
    session = sessionReducer(session, { type: 'session/cleared' });
    await persistSession();
  }

  chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
    void (async () => {
      try {
        let response: MessageResponse = { ok: true };

        if (message.type === 'capture/status') {
          await ensureHydrated();
          response = session;
        } else if (message.type === 'capture/start') {
          await startCapture(message.tabId);
        } else if (message.type === 'capture/stop') {
          await stopCapture();
        } else if (message.type === 'viewer/clear') {
          await clearViewerSession();
        } else if (message.type === 'viewer/open') {
          await chrome.tabs.create({ url: chrome.runtime.getURL('/viewer.html') });
        }

        sendResponse(response);
      } catch (error) {
        sendResponse({
          ok: false,
          error: toErrorMessage(error),
        } satisfies MessageResponse);
      }
    })();

    return true;
  });

  chrome.debugger.onEvent.addListener((source, method, params) => {
    if (
      !assembler
      || session.state !== 'recording'
      || session.tabId === null
      || source.tabId !== session.tabId
    ) {
      return;
    }

    const activeAssembler = assembler;
    const activeTabId = session.tabId;

    void (async () => {
      try {
        if (method === 'Network.requestWillBeSent' && isRequestWillBeSentEvent(params)) {
          activeAssembler.onRequestWillBeSent(params);
          const requestBody = await getRequestPostData(activeTabId, params.requestId);

          if (!isActiveRuntime(activeTabId, activeAssembler)) {
            return;
          }

          activeAssembler.onRequestBody(params.requestId, requestBody);
        }

        if (method === 'Network.responseReceived' && isResponseReceivedEvent(params)) {
          activeAssembler.onResponseReceived(params);
        }

        if (method === 'Network.loadingFinished' && isLoadingFinishedEvent(params)) {
          const responseBody = await getResponseBody(activeTabId, params.requestId);

          if (!isActiveRuntime(activeTabId, activeAssembler)) {
            return;
          }

          activeAssembler.onResponseBody(params.requestId, responseBody);
          const record = activeAssembler.onLoadingFinished(params);

          if (!isActiveRuntime(activeTabId, activeAssembler)) {
            return;
          }

          session = sessionReducer(session, { type: 'session/request-recorded', record });
          await persistSession();
        }

        if (method === 'Network.loadingFailed' && isLoadingFailedEvent(params)) {
          const record = activeAssembler.onLoadingFailed(params);

          if (!isActiveRuntime(activeTabId, activeAssembler)) {
            return;
          }

          session = sessionReducer(session, { type: 'session/request-recorded', record });
          await persistSession();
        }
      } catch {
        return;
      }
    })();
  });

  chrome.debugger.onDetach.addListener((source) => {
    if (source.tabId === intentionalDetachTabId) {
      intentionalDetachTabId = null;
      return;
    }

    if (source.tabId !== session.tabId) {
      return;
    }

    deactivateRuntime();
    void setSessionError(appCopy.runtime.debuggerDetached);
  });
});

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return localizeRuntimeErrorMessage(error.message);
  }

  return appCopy.runtime.unknownBackgroundError;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isHeaderMap(value: unknown) {
  return isObject(value) && Object.values(value).every((entry) => typeof entry === 'string');
}

function isRequestWillBeSentEvent(value: unknown): value is RequestWillBeSentEvent {
  if (!isObject(value) || typeof value.requestId !== 'string' || typeof value.timestamp !== 'number' || typeof value.type !== 'string') {
    return false;
  }

  const request = value.request;
  return isObject(request)
    && typeof request.url === 'string'
    && typeof request.method === 'string'
    && isHeaderMap(request.headers);
}

function isResponseReceivedEvent(value: unknown): value is ResponseReceivedEvent {
  if (!isObject(value) || typeof value.requestId !== 'string' || typeof value.timestamp !== 'number') {
    return false;
  }

  const response = value.response;
  return isObject(response)
    && typeof response.status === 'number'
    && typeof response.statusText === 'string'
    && typeof response.mimeType === 'string'
    && isHeaderMap(response.headers);
}

function isLoadingFinishedEvent(value: unknown): value is LoadingFinishedEvent {
  return isObject(value)
    && typeof value.requestId === 'string'
    && typeof value.timestamp === 'number';
}

function isLoadingFailedEvent(value: unknown): value is LoadingFailedEvent {
  return isObject(value)
    && typeof value.requestId === 'string'
    && typeof value.timestamp === 'number'
    && typeof value.errorText === 'string';
}

function isCaptureRecord(value: unknown) {
  return isObject(value)
    && typeof value.id === 'string'
    && typeof value.sessionId === 'string'
    && typeof value.tabId === 'number'
    && typeof value.requestId === 'string'
    && typeof value.url === 'string'
    && typeof value.method === 'string'
    && typeof value.statusCode === 'number'
    && typeof value.statusText === 'string'
    && typeof value.resourceType === 'string'
    && typeof value.startedAt === 'number'
    && typeof value.endedAt === 'number'
    && typeof value.durationMs === 'number'
    && isHeaderMap(value.requestHeaders)
    && typeof value.requestBodyText === 'string'
    && typeof value.requestBodyTruncated === 'boolean'
    && isHeaderMap(value.responseHeaders)
    && typeof value.responseBodyText === 'string'
    && typeof value.responseBodyTruncated === 'boolean'
    && typeof value.contentType === 'string'
    && typeof value.isJson === 'boolean'
    && typeof value.isBinary === 'boolean'
    && typeof value.hasError === 'boolean'
    && typeof value.errorText === 'string'
    && typeof value.summaryText === 'string';
}

function isSessionSnapshot(value: unknown): value is SessionSnapshot {
  return isObject(value)
    && typeof value.sessionId === 'string'
    && (typeof value.tabId === 'number' || value.tabId === null)
    && (typeof value.startedAt === 'number' || value.startedAt === null)
    && (typeof value.stoppedAt === 'number' || value.stoppedAt === null)
    && ['idle', 'recording', 'stopped', 'error'].includes(String(value.state))
    && typeof value.errorMessage === 'string'
    && Array.isArray(value.requests)
    && value.requests.every((record) => isCaptureRecord(record));
}

function normalizeHydratedSession(snapshot: SessionSnapshot): SessionSnapshot {
  if (snapshot.state !== 'recording') {
    return snapshot;
  }

  return {
    ...snapshot,
    stoppedAt: snapshot.stoppedAt ?? Date.now(),
    state: 'error',
    errorMessage: appCopy.runtime.captureInterrupted,
  };
}
