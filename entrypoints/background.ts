import { defineBackground } from 'wxt/utils/define-background';
import { attachDebugger, detachDebugger, getRequestPostData, getResponseBody } from '../src/background/debuggerAdapter';
import { createRequestAssembler } from '../src/background/requestAssembler';
import { createEmptySession, sessionReducer } from '../src/background/sessionStore';
import type { ExtensionMessage } from '../src/shared/messages';
import { LATEST_SESSION_KEY } from '../src/shared/storageKeys';

export default defineBackground(() => {
  let session = createEmptySession();
  let assembler: ReturnType<typeof createRequestAssembler> | null = null;
  let intentionalDetachTabId: number | null = null;

  async function persistSession() {
    await chrome.storage.local.set({ [LATEST_SESSION_KEY]: session });
  }

  async function startCapture(tabId: number) {
    if (session.state === 'recording' && session.tabId !== null) {
      intentionalDetachTabId = session.tabId;
      await detachDebugger(session.tabId);
    }

    const sessionId = `session-${Date.now()}`;
    session = sessionReducer(session, {
      type: 'session/started',
      sessionId,
      tabId,
      startedAt: Date.now(),
    });
    assembler = createRequestAssembler({ sessionId, tabId, bodyLimit: 50_000 });
    await attachDebugger(tabId);
    await persistSession();
  }

  async function stopCapture() {
    if (session.tabId !== null) {
      intentionalDetachTabId = session.tabId;
      await detachDebugger(session.tabId);
    }
    session = sessionReducer(session, { type: 'session/stopped', stoppedAt: Date.now() });
    await persistSession();
  }

  chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
    void (async () => {
      if (message.type === 'capture/status') {
        sendResponse(session);
        return;
      }

      if (message.type === 'capture/start') {
        await startCapture(message.tabId);
      }
      if (message.type === 'capture/stop') {
        await stopCapture();
      }
      if (message.type === 'viewer/open') {
        await chrome.tabs.create({ url: chrome.runtime.getURL('/viewer.html') });
      }

      sendResponse({ ok: true });
    })();

    return true;
  });

  chrome.debugger.onEvent.addListener((_source, method, params) => {
    if (!assembler || session.tabId === null) {
      return;
    }

    void (async () => {
      if (method === 'Network.requestWillBeSent') {
        assembler.onRequestWillBeSent(params);
        const requestBody = await getRequestPostData(session.tabId!, params.requestId);
        assembler.onRequestBody(params.requestId, requestBody);
      }

      if (method === 'Network.responseReceived') {
        assembler.onResponseReceived(params);
      }

      if (method === 'Network.loadingFinished') {
        const responseBody = await getResponseBody(session.tabId!, params.requestId);
        assembler.onResponseBody(params.requestId, responseBody);
        const record = assembler.onLoadingFinished(params);
        session = sessionReducer(session, { type: 'session/request-recorded', record });
        await persistSession();
      }

      if (method === 'Network.loadingFailed') {
        const record = assembler.onLoadingFailed(params);
        session = sessionReducer(session, { type: 'session/request-recorded', record });
        await persistSession();
      }
    })();
  });

  chrome.debugger.onDetach.addListener((source) => {
    if (source.tabId === intentionalDetachTabId) {
      intentionalDetachTabId = null;
      return;
    }

    session = sessionReducer(session, {
      type: 'session/error',
      message: 'Debugger detached. Start capture again to continue.',
    });
    void persistSession();
  });
});
