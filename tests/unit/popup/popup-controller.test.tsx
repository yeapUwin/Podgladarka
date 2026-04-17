import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PopupApp } from '../../../entrypoints/popup/App';
import { THEME_PREFERENCE_KEY } from '../../../src/shared/storageKeys';

const sendMessage = vi.fn();
const query = vi.fn();
const get = vi.fn();
const addListener = vi.fn();
const removeListener = vi.fn();

beforeEach(() => {
  sendMessage.mockReset().mockResolvedValue({ ok: true });
  query.mockReset().mockResolvedValue([{ id: 42 }]);
  get.mockReset().mockResolvedValue({});
  addListener.mockReset();
  removeListener.mockReset();
  vi.stubGlobal('chrome', {
    runtime: { sendMessage },
    tabs: { query },
    storage: {
      local: { get },
      onChanged: {
        addListener,
        removeListener,
      },
    },
  });
});

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.theme;
});

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolver) => {
    resolve = resolver;
  });

  return { promise, resolve };
}

describe('PopupApp', () => {
  it('hydrates the saved dark theme preference', async () => {
    get.mockResolvedValue({
      [THEME_PREFERENCE_KEY]: 'dark',
    });

    render(<PopupApp />);

    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('dark');
    });
  });

  it('loads status and refreshes after start', async () => {
    sendMessage.mockImplementation(async (message: { type: string }) => {
      if (message.type === 'capture/status') {
        return statusResponses.shift();
      }

      return { ok: true };
    });

    const idleSnapshot = {
      sessionId: 'session-1',
      tabId: null,
      startedAt: null,
      stoppedAt: null,
      state: 'idle',
      errorMessage: '',
      requests: [],
    } as const;
    const recordingSnapshot = {
      ...idleSnapshot,
      sessionId: 'session-2',
      tabId: 42,
      startedAt: 100,
      state: 'recording',
    } as const;
    const statusResponses = [idleSnapshot, recordingSnapshot];

    render(<PopupApp />);

    await waitFor(() => {
      expect(screen.getByText('Stan: gotowe')).toBeInTheDocument();
    });

    const startButton = screen.getByRole('button', { name: /rozpocznij nasłuch/i });
    const stopButton = screen.getByRole('button', { name: /zatrzymaj nasłuch/i });

    expect(startButton).not.toBeDisabled();
    expect(stopButton).toBeDisabled();

    fireEvent.click(startButton);

    await waitFor(() => {
      expect(query).toHaveBeenCalled();
      expect(sendMessage).toHaveBeenCalledWith({ type: 'capture/start', tabId: 42 });
      expect(screen.getByText('Stan: nasłuchiwanie')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /rozpocznij nasłuch/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /zatrzymaj nasłuch/i })).not.toBeDisabled();
  });

  it('shows an error when status load fails', async () => {
    sendMessage.mockResolvedValue({ ok: false, error: 'background unavailable' });

    render(<PopupApp />);

    await waitFor(() => {
      expect(screen.getByText(/background unavailable/i)).toBeInTheDocument();
    });
  });

  it('renders the session error message in the status line', async () => {
    sendMessage.mockResolvedValue({
      sessionId: 'session-1',
      tabId: 42,
      startedAt: 100,
      stoppedAt: 200,
      state: 'error',
      errorMessage: 'Nasłuch został przerwany. Rozpocznij go ponownie, aby kontynuować.',
      requests: [],
    });

    render(<PopupApp />);

    await waitFor(() => {
      expect(
        screen.getByText(/stan: błąd - nasłuch został przerwany\. rozpocznij go ponownie, aby kontynuować\./i),
      ).toBeInTheDocument();
    });
  });

  it('starts capture on the active tab', async () => {
    render(<PopupApp />);

    fireEvent.click(screen.getByRole('button', { name: /rozpocznij nasłuch/i }));

    await waitFor(() => {
      expect(query).toHaveBeenCalled();
      expect(sendMessage).toHaveBeenCalledWith({ type: 'capture/start', tabId: 42 });
    });
  });

  it('disables capture controls while start is in flight', async () => {
    const idleSnapshot = {
      sessionId: 'session-1',
      tabId: null,
      startedAt: null,
      stoppedAt: null,
      state: 'idle',
      errorMessage: '',
      requests: [],
    } as const;
    const recordingSnapshot = {
      ...idleSnapshot,
      sessionId: 'session-2',
      tabId: 42,
      startedAt: 100,
      state: 'recording',
    } as const;
    const startRequest = createDeferred<{ ok: true }>();

    sendMessage.mockImplementation(async (message: { type: string }) => {
      if (message.type === 'capture/status') {
        return idleSnapshot;
      }

      if (message.type === 'capture/start') {
        return startRequest.promise;
      }

      return { ok: true };
    });

    render(<PopupApp />);

    await waitFor(() => {
      expect(screen.getByText('Stan: gotowe')).toBeInTheDocument();
    });

    const startButton = screen.getByRole('button', { name: /rozpocznij nasłuch/i });
    const stopButton = screen.getByRole('button', { name: /zatrzymaj nasłuch/i });

    fireEvent.click(startButton);

    await waitFor(() => {
      expect(startButton).toBeDisabled();
      expect(stopButton).toBeDisabled();
    });

    fireEvent.click(startButton);
    expect(sendMessage).toHaveBeenCalledTimes(2);

    sendMessage.mockImplementation(async (message: { type: string }) => {
      if (message.type === 'capture/status') {
        return recordingSnapshot;
      }

      return { ok: true };
    });
    startRequest.resolve({ ok: true });

    await waitFor(() => {
      expect(screen.getByText('Stan: nasłuchiwanie')).toBeInTheDocument();
    });
  });

  it('disables capture controls while stop is in flight', async () => {
    const recordingSnapshot = {
      sessionId: 'session-2',
      tabId: 42,
      startedAt: 100,
      stoppedAt: null,
      state: 'recording',
      errorMessage: '',
      requests: [],
    } as const;
    const stoppedSnapshot = {
      ...recordingSnapshot,
      stoppedAt: 200,
      state: 'stopped',
    } as const;
    const stopRequest = createDeferred<{ ok: true }>();

    sendMessage.mockImplementation(async (message: { type: string }) => {
      if (message.type === 'capture/status') {
        return recordingSnapshot;
      }

      if (message.type === 'capture/stop') {
        return stopRequest.promise;
      }

      return { ok: true };
    });

    render(<PopupApp />);

    await waitFor(() => {
      expect(screen.getByText('Stan: nasłuchiwanie')).toBeInTheDocument();
    });

    const startButton = screen.getByRole('button', { name: /rozpocznij nasłuch/i });
    const stopButton = screen.getByRole('button', { name: /zatrzymaj nasłuch/i });

    fireEvent.click(stopButton);

    await waitFor(() => {
      expect(startButton).toBeDisabled();
      expect(stopButton).toBeDisabled();
    });

    fireEvent.click(stopButton);
    expect(sendMessage).toHaveBeenCalledTimes(2);

    sendMessage.mockImplementation(async (message: { type: string }) => {
      if (message.type === 'capture/status') {
        return stoppedSnapshot;
      }

      return { ok: true };
    });
    stopRequest.resolve({ ok: true });

    await waitFor(() => {
      expect(screen.getByText('Stan: zatrzymano')).toBeInTheDocument();
    });
  });
});
