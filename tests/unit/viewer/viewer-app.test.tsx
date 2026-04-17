import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ViewerApp } from '../../../entrypoints/viewer/App';
import { LATEST_SESSION_KEY } from '../../../src/shared/storageKeys';
import type { CaptureRecord, SessionSnapshot } from '../../../src/shared/capture';

const get = vi.fn();
const addListener = vi.fn();
const removeListener = vi.fn();
const sendMessage = vi.fn();

function createRecord(overrides: Partial<CaptureRecord>): CaptureRecord {
  return {
    id: '1',
    sessionId: 'session-1',
    tabId: 22,
    requestId: 'request-1',
    url: 'https://example.test/api/orders/search',
    method: 'POST',
    statusCode: 200,
    statusText: 'OK',
    resourceType: 'XHR',
    startedAt: 1,
    endedAt: 2,
    durationMs: 420,
    requestHeaders: {},
    requestBodyText: '{"status":"pending"}',
    requestBodyTruncated: false,
    responseHeaders: {},
    responseBodyText: '{"items":[]}',
    responseBodyTruncated: false,
    contentType: 'application/json',
    isJson: true,
    isBinary: false,
    hasError: false,
    errorText: '',
    summaryText: 'Returns pending orders',
    ...overrides,
  };
}

function createSessionSnapshot(requests: CaptureRecord[]): SessionSnapshot {
  return {
    sessionId: 'session-1',
    tabId: 22,
    startedAt: 100,
    stoppedAt: 200,
    state: 'stopped',
    errorMessage: '',
    requests,
  };
}

beforeEach(() => {
  get.mockReset();
  addListener.mockReset();
  removeListener.mockReset();
  sendMessage.mockReset().mockResolvedValue({ ok: true });
  vi.stubGlobal('chrome', {
    runtime: {
      sendMessage,
    },
    storage: {
      local: {
        get,
      },
      onChanged: {
        addListener,
        removeListener,
      },
    },
  });
});

afterEach(() => {
  cleanup();
});

describe('ViewerApp', () => {
  it('defaults to important calls only on first render', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([
        createRecord({ id: 'important', url: 'https://example.test/api/orders/search', isJson: true }),
        createRecord({
          id: 'noise',
          requestId: 'request-2',
          url: 'https://example.test/api/ping',
          responseBodyText: '',
          contentType: 'text/plain',
          isJson: false,
          summaryText: 'Health check ping',
        }),
      ]),
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText('/api/orders/search')).toBeInTheDocument();
    });

    expect(screen.queryByText('/api/ping')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /important only/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows a dedicated empty state for sessions without captured requests', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([]),
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText(/no api calls captured yet/i)).toBeInTheDocument();
    });

    expect(screen.queryByText(/no calls match this view/i)).not.toBeInTheDocument();
  });

  it('shows a capture interrupted state for hydrated error sessions without requests', async () => {
    get.mockResolvedValueOnce({
      [LATEST_SESSION_KEY]: {
        ...createSessionSnapshot([]),
        state: 'error',
        errorMessage: 'Capture interrupted. Start capture again to continue.',
      },
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /capture interrupted/i })).toBeInTheDocument();
    });

    expect(screen.getByText(/start a new capture from the popup/i)).toBeInTheDocument();
  });

  it('clears the visible session when the clear button is pressed', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([
        createRecord({ id: 'important', url: 'https://example.test/api/orders/search', isJson: true }),
      ]),
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText('/api/orders/search')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /clear view/i }));

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith({ type: 'viewer/clear' });
    });
  });
});
