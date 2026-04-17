import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SessionSnapshot } from '../../../src/shared/capture';
import { LATEST_SESSION_KEY } from '../../../src/shared/storageKeys';

type MessageListener = (message: unknown, sender: unknown, sendResponse: (response: unknown) => void) => boolean;
type DebuggerSource = { tabId?: number };
type DebuggerEventListener = (source: DebuggerSource, method: string, params?: object) => void;
type DebuggerDetachListener = (source: { tabId?: number }, reason?: string) => void;

function createStoredSession(overrides: Partial<SessionSnapshot> = {}): SessionSnapshot {
  return {
    sessionId: 'session-1',
    tabId: 15,
    startedAt: 100,
    stoppedAt: null,
    state: 'recording',
    errorMessage: '',
    requests: [],
    ...overrides,
  };
}

function createChromeMock(options: { initialSession?: SessionSnapshot; failAttach?: boolean } = {}) {
  const messageListeners: MessageListener[] = [];
  const debuggerEventListeners: DebuggerEventListener[] = [];
  const debuggerDetachListeners: DebuggerDetachListener[] = [];
  const storageState = new Map<string, unknown>();

  if (options.initialSession) {
    storageState.set(LATEST_SESSION_KEY, options.initialSession);
  }

  const chromeMock = {
    runtime: {
      onMessage: {
        addListener(listener: MessageListener) {
          messageListeners.push(listener);
        },
      },
      getURL(path: string) {
        return `chrome-extension://${path}`;
      },
    },
    tabs: {
      create: vi.fn(async () => undefined),
    },
    storage: {
      local: {
        get: vi.fn(async (key: string) => ({
          [key]: storageState.get(key),
        })),
        set: vi.fn(async (value: Record<string, unknown>) => {
          Object.entries(value).forEach(([key, entry]) => {
            storageState.set(key, entry);
          });
        }),
      },
    },
    debugger: {
      attach: vi.fn(async () => {
        if (options.failAttach) {
          throw new Error('attach failed');
        }
      }),
      sendCommand: vi.fn(async (_target, method) => {
        if (method === 'Network.enable') {
          return {};
        }

        return {};
      }),
      detach: vi.fn(async (target: { tabId: number }) => {
        debuggerDetachListeners.forEach((listener) => listener(target, 'canceled_by_user'));
      }),
      onEvent: {
        addListener(listener: DebuggerEventListener) {
          debuggerEventListeners.push(listener);
        },
      },
      onDetach: {
        addListener(listener: DebuggerDetachListener) {
          debuggerDetachListeners.push(listener);
        },
      },
    },
  };

  return {
    chromeMock,
    async sendMessage(message: unknown) {
      return await new Promise<unknown>((resolve) => {
        const sendResponse = (value: unknown) => {
          resolve(value);
        };

        messageListeners[0]?.(message, {}, sendResponse);
      });
    },
    emitDebuggerEvent(source: DebuggerSource, method: string, params?: object) {
      debuggerEventListeners.forEach((listener) => listener(source, method, params));
    },
    emitDebuggerDetach(source: DebuggerSource, reason = 'target_closed') {
      debuggerDetachListeners.forEach((listener) => listener(source, reason));
    },
  };
}

describe('background runtime', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
  });

  it('keeps stop flow in stopped state after an intentional detach', async () => {
    const { chromeMock, sendMessage } = createChromeMock();
    vi.stubGlobal('chrome', chromeMock);

    const { default: background } = await import('../../../entrypoints/background');
    background.main();

    await sendMessage({ type: 'capture/start', tabId: 15 });
    await sendMessage({ type: 'capture/stop' });

    const status = await sendMessage({ type: 'capture/status' });

    expect(status).toMatchObject({
      state: 'stopped',
      errorMessage: '',
    });
  });

  it('does not mark the replacement start flow as an error after an intentional detach', async () => {
    const { chromeMock, sendMessage } = createChromeMock();
    vi.stubGlobal('chrome', chromeMock);

    const { default: background } = await import('../../../entrypoints/background');
    background.main();

    await sendMessage({ type: 'capture/start', tabId: 15 });
    await sendMessage({ type: 'capture/start', tabId: 16 });

    const status = await sendMessage({ type: 'capture/status' });

    expect(status).toMatchObject({
      state: 'recording',
      tabId: 16,
      errorMessage: '',
    });
  });

  it('hydrates the latest persisted session before responding to status', async () => {
    const storedSession = createStoredSession({
      sessionId: 'persisted-session',
      state: 'stopped',
      stoppedAt: 250,
    });
    const { chromeMock, sendMessage } = createChromeMock({ initialSession: storedSession });
    vi.stubGlobal('chrome', chromeMock);

    const { default: background } = await import('../../../entrypoints/background');
    background.main();

    const status = await sendMessage({ type: 'capture/status' });

    expect(status).toMatchObject({
      sessionId: 'persisted-session',
      state: 'stopped',
      stoppedAt: 250,
    });
  });

  it('returns a failure response and leaves the session non-recording when attach fails', async () => {
    const { chromeMock, sendMessage } = createChromeMock({ failAttach: true });
    vi.stubGlobal('chrome', chromeMock);

    const { default: background } = await import('../../../entrypoints/background');
    background.main();

    const response = await sendMessage({ type: 'capture/start', tabId: 15 });
    const status = await sendMessage({ type: 'capture/status' });

    expect(response).toEqual({
      ok: false,
      error: 'attach failed',
    });
    expect(status).toMatchObject({
      state: 'error',
      errorMessage: 'attach failed',
    });
  });

  it('ignores debugger events from tabs outside the active capture target', async () => {
    const { chromeMock, sendMessage, emitDebuggerEvent } = createChromeMock();
    vi.stubGlobal('chrome', chromeMock);

    const { default: background } = await import('../../../entrypoints/background');
    background.main();

    await sendMessage({ type: 'capture/start', tabId: 15 });

    emitDebuggerEvent(
      { tabId: 99 },
      'Network.requestWillBeSent',
      {
        requestId: 'r1',
        request: {
          url: 'https://example.test/api/orders/search',
          method: 'GET',
          headers: {},
        },
        timestamp: 1,
        type: 'XHR',
      },
    );
    emitDebuggerEvent(
      { tabId: 99 },
      'Network.loadingFailed',
      {
        requestId: 'r1',
        timestamp: 2,
        errorText: 'net::ERR_FAILED',
      },
    );

    const status = await sendMessage({ type: 'capture/status' });

    expect(status).toMatchObject({
      state: 'recording',
      requests: [],
    });
  });

  it('clears the active runtime after an unexpected detach so stale events are ignored', async () => {
    const { chromeMock, sendMessage, emitDebuggerDetach, emitDebuggerEvent } = createChromeMock();
    vi.stubGlobal('chrome', chromeMock);

    const { default: background } = await import('../../../entrypoints/background');
    background.main();

    await sendMessage({ type: 'capture/start', tabId: 15 });
    emitDebuggerDetach({ tabId: 15 });
    emitDebuggerEvent(
      { tabId: 15 },
      'Network.loadingFailed',
      {
        requestId: 'r1',
        timestamp: 2,
        errorText: 'net::ERR_FAILED',
      },
    );

    const status = await sendMessage({ type: 'capture/status' });

    expect(status).toMatchObject({
      state: 'error',
      requests: [],
    });
  });
});
