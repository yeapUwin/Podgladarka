import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('wxt/utils/define-background', () => ({
  defineBackground: (factory: () => void) => factory,
}));

type MessageListener = (message: unknown, sender: unknown, sendResponse: (response: unknown) => void) => boolean;
type DebuggerEventListener = (source: unknown, method: string, params: any) => void;
type DebuggerDetachListener = (source: { tabId?: number }, reason?: string) => void;

function createChromeMock() {
  const messageListeners: MessageListener[] = [];
  const debuggerEventListeners: DebuggerEventListener[] = [];
  const debuggerDetachListeners: DebuggerDetachListener[] = [];
  const storageState = new Map<string, unknown>();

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
        set: vi.fn(async (value: Record<string, unknown>) => {
          Object.entries(value).forEach(([key, entry]) => {
            storageState.set(key, entry);
          });
        }),
      },
    },
    debugger: {
      attach: vi.fn(async () => undefined),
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
      let response: unknown;
      const sendResponse = (value: unknown) => {
        response = value;
      };

      messageListeners[0]?.(message, {}, sendResponse);
      await Promise.resolve();
      await Promise.resolve();
      return response;
    },
  };
}

describe('background runtime', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('keeps stop flow in stopped state after an intentional detach', async () => {
    const { chromeMock, sendMessage } = createChromeMock();
    vi.stubGlobal('chrome', chromeMock);

    const { default: backgroundFactory } = await import('../../../entrypoints/background');
    backgroundFactory();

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

    const { default: backgroundFactory } = await import('../../../entrypoints/background');
    backgroundFactory();

    await sendMessage({ type: 'capture/start', tabId: 15 });
    await sendMessage({ type: 'capture/start', tabId: 16 });

    const status = await sendMessage({ type: 'capture/status' });

    expect(status).toMatchObject({
      state: 'recording',
      tabId: 16,
      errorMessage: '',
    });
  });
});
