import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PopupApp } from '../../../entrypoints/popup/App';

const sendMessage = vi.fn();
const query = vi.fn();

beforeEach(() => {
  sendMessage.mockReset().mockResolvedValue({ ok: true });
  query.mockReset().mockResolvedValue([{ id: 42 }]);
  vi.stubGlobal('chrome', {
    runtime: { sendMessage },
    tabs: { query },
  });
});

afterEach(() => {
  cleanup();
});

describe('PopupApp', () => {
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
      expect(screen.getByText('State: idle')).toBeInTheDocument();
    });

    const startButton = screen.getByRole('button', { name: /start capture/i });
    const stopButton = screen.getByRole('button', { name: /stop capture/i });

    expect(startButton).not.toBeDisabled();
    expect(stopButton).toBeDisabled();

    fireEvent.click(startButton);

    await waitFor(() => {
      expect(query).toHaveBeenCalled();
      expect(sendMessage).toHaveBeenCalledWith({ type: 'capture/start', tabId: 42 });
      expect(screen.getByText('State: recording')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /start capture/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /stop capture/i })).not.toBeDisabled();
  });

  it('shows an error when status load fails', async () => {
    sendMessage.mockResolvedValue({ ok: false, error: 'background unavailable' });

    render(<PopupApp />);

    await waitFor(() => {
      expect(screen.getByText(/background unavailable/i)).toBeInTheDocument();
    });
  });

  it('starts capture on the active tab', async () => {
    render(<PopupApp />);

    fireEvent.click(screen.getByRole('button', { name: /start capture/i }));

    await waitFor(() => {
      expect(query).toHaveBeenCalled();
      expect(sendMessage).toHaveBeenCalledWith({ type: 'capture/start', tabId: 42 });
    });
  });
});
