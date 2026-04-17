import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ViewerApp } from '../../../entrypoints/viewer/App';
import {
  IMPORTANT_FILTER_SETTINGS_KEY,
  LATEST_SESSION_KEY,
  THEME_PREFERENCE_KEY,
} from '../../../src/shared/storageKeys';
import type { CaptureRecord, SessionSnapshot } from '../../../src/shared/capture';

const get = vi.fn();
const set = vi.fn();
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
    summaryText: 'Zwraca oczekujące wyniki',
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

function createDeferredResult<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((nextResolve) => {
    resolve = nextResolve;
  });

  return { promise, resolve };
}

beforeEach(() => {
  get.mockReset();
  set.mockReset().mockResolvedValue(undefined);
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
        set,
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
  delete document.documentElement.dataset.theme;
});

describe('ViewerApp', () => {
  it('defaults to important calls only on first render using JSON, errors, and mutating methods', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([
        createRecord({
          id: 'json-get',
          method: 'GET',
          url: 'https://example.test/api/orders/form-config',
          summaryText: 'Konfiguracja formularza',
        }),
        createRecord({
          id: 'patch-call',
          requestId: 'request-2',
          method: 'PATCH',
          url: 'https://example.test/api/orders/84511',
          responseBodyText: 'OK',
          contentType: 'text/plain',
          isJson: false,
          summaryText: 'Aktualizacja zamówienia',
        }),
        createRecord({
          id: 'error-call',
          requestId: 'request-3',
          method: 'GET',
          url: 'https://example.test/api/pricing/recalculate',
          statusCode: 500,
          statusText: 'Server Error',
          responseBodyText: '',
          contentType: 'text/plain',
          isJson: false,
          hasError: true,
          errorText: 'pricing failed',
          summaryText: 'Błąd kalkulacji',
        }),
        createRecord({
          id: 'noise',
          requestId: 'request-4',
          method: 'GET',
          url: 'https://example.test/api/ping',
          responseBodyText: '',
          contentType: 'text/plain',
          isJson: false,
          summaryText: 'Ping techniczny',
        }),
      ]),
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText('/api/orders/form-config')).toBeInTheDocument();
    });

    expect(screen.getByText('/api/orders/84511')).toBeInTheDocument();
    expect(screen.getByText('/api/pricing/recalculate')).toBeInTheDocument();
    expect(screen.queryByText('/api/ping')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /tylko ważne/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('hydrates custom important filter settings from local storage', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([
        createRecord({
          id: 'json-get',
          method: 'GET',
          url: 'https://example.test/api/orders/form-config',
          summaryText: 'Konfiguracja formularza',
        }),
        createRecord({
          id: 'patch-call',
          requestId: 'request-2',
          method: 'PATCH',
          url: 'https://example.test/api/orders/84511',
          responseBodyText: 'OK',
          contentType: 'text/plain',
          isJson: false,
          summaryText: 'Aktualizacja zamówienia',
        }),
      ]),
      [IMPORTANT_FILTER_SETTINGS_KEY]: {
        json: true,
        errors: true,
        post: true,
        put: true,
        patch: false,
        delete: true,
      },
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText('/api/orders/form-config')).toBeInTheDocument();
    });

    expect(screen.queryByText('/api/orders/84511')).not.toBeInTheDocument();
  });

  it('waits for important filter settings before rendering the request list', async () => {
    const settingsGet = createDeferredResult<Record<string, unknown>>();

    get.mockImplementation(async (key: string) => {
      if (key === LATEST_SESSION_KEY) {
        return {
          [LATEST_SESSION_KEY]: createSessionSnapshot([
            createRecord({
              id: 'json-get',
              method: 'GET',
              url: 'https://example.test/api/orders/form-config',
              summaryText: 'Konfiguracja formularza',
            }),
            createRecord({
              id: 'patch-call',
              requestId: 'request-2',
              method: 'PATCH',
              url: 'https://example.test/api/orders/84511',
              responseBodyText: 'OK',
              contentType: 'text/plain',
              isJson: false,
              summaryText: 'Aktualizacja zamówienia',
            }),
          ]),
        };
      }

      if (key === IMPORTANT_FILTER_SETTINGS_KEY) {
        return settingsGet.promise;
      }

      return {};
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getAllByText(/ładowanie filtra ważne/i)).toHaveLength(2);
    });

    settingsGet.resolve({
      [IMPORTANT_FILTER_SETTINGS_KEY]: {
        json: true,
        errors: true,
        post: true,
        put: true,
        patch: false,
        delete: true,
      },
    });

    await waitFor(() => {
      expect(screen.getByText('/api/orders/form-config')).toBeInTheDocument();
    });

    expect(screen.queryByText('/api/orders/84511')).not.toBeInTheDocument();
  });

  it('shows a dedicated empty state for sessions without captured requests', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([]),
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText(/brak zarejestrowanych wywołań api/i)).toBeInTheDocument();
    });

    expect(screen.queryByText(/brak wyników dla tego widoku/i)).not.toBeInTheDocument();
  });

  it('shows a capture interrupted state for hydrated error sessions without requests', async () => {
    get.mockResolvedValueOnce({
      [LATEST_SESSION_KEY]: {
        ...createSessionSnapshot([]),
        state: 'error',
        errorMessage: 'Nasłuch został przerwany. Rozpocznij go ponownie, aby kontynuować.',
      },
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /przechwytywanie przerwane/i })).toBeInTheDocument();
    });

    expect(screen.getByText(/rozpocznij nowy nasłuch w oknie rozszerzenia/i)).toBeInTheDocument();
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

    fireEvent.click(screen.getByRole('button', { name: /wyczyść widok/i }));

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith({ type: 'viewer/clear' });
    });
  });

  it('persists important filter changes after toggling a checkbox in settings', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([
        createRecord({
          id: 'json-get',
          method: 'GET',
          url: 'https://example.test/api/orders/form-config',
          summaryText: 'Konfiguracja formularza',
        }),
        createRecord({
          id: 'patch-call',
          requestId: 'request-2',
          method: 'PATCH',
          url: 'https://example.test/api/orders/84511',
          responseBodyText: 'OK',
          contentType: 'text/plain',
          isJson: false,
          summaryText: 'Aktualizacja zamówienia',
        }),
      ]),
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText('/api/orders/84511')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /ustawienia widoku/i }));
    fireEvent.click(screen.getByLabelText('PATCH'));

    await waitFor(() => {
      expect(set).toHaveBeenCalledWith({
        [IMPORTANT_FILTER_SETTINGS_KEY]: {
          json: true,
          errors: true,
          post: true,
          put: true,
          patch: false,
          delete: true,
        },
      });
    });

    expect(screen.queryByText('/api/orders/84511')).not.toBeInTheDocument();
  });

  it('persists theme changes from the settings panel and applies the dark theme', async () => {
    get.mockResolvedValue({
      [LATEST_SESSION_KEY]: createSessionSnapshot([
        createRecord({
          id: 'json-get',
          method: 'GET',
          url: 'https://example.test/api/orders/form-config',
          summaryText: 'Konfiguracja formularza',
        }),
      ]),
    });

    render(<ViewerApp />);

    await waitFor(() => {
      expect(screen.getByText('/api/orders/form-config')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /ustawienia widoku/i }));
    fireEvent.click(screen.getByRole('button', { name: /ciemny/i }));

    await waitFor(() => {
      expect(set).toHaveBeenCalledWith({
        [THEME_PREFERENCE_KEY]: 'dark',
      });
    });

    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('does not let late hydration overwrite a local important filter change', async () => {
    const settingsGet = createDeferredResult<Record<string, unknown>>();

    get.mockImplementation(async (key: string) => {
      if (key === LATEST_SESSION_KEY) {
        return {
          [LATEST_SESSION_KEY]: createSessionSnapshot([
            createRecord({
              id: 'json-get',
              method: 'GET',
              url: 'https://example.test/api/orders/form-config',
              summaryText: 'Konfiguracja formularza',
            }),
            createRecord({
              id: 'patch-call',
              requestId: 'request-2',
              method: 'PATCH',
              url: 'https://example.test/api/orders/84511',
              responseBodyText: 'OK',
              contentType: 'text/plain',
              isJson: false,
              summaryText: 'Aktualizacja zamówienia',
            }),
          ]),
        };
      }

      if (key === IMPORTANT_FILTER_SETTINGS_KEY) {
        return settingsGet.promise;
      }

      return {};
    });

    render(<ViewerApp />);

    fireEvent.click(screen.getByRole('button', { name: /ustawienia widoku/i }));
    fireEvent.click(screen.getByLabelText('PATCH'));

    await waitFor(() => {
      expect(set).toHaveBeenCalledWith({
        [IMPORTANT_FILTER_SETTINGS_KEY]: {
          json: true,
          errors: true,
          post: true,
          put: true,
          patch: false,
          delete: true,
        },
      });
    });

    await waitFor(() => {
      expect(screen.queryByText('/api/orders/84511')).not.toBeInTheDocument();
    });

    settingsGet.resolve({
      [IMPORTANT_FILTER_SETTINGS_KEY]: {
        json: true,
        errors: true,
        post: true,
        put: true,
        patch: true,
        delete: true,
      },
    });

    await waitFor(() => {
      expect(screen.queryByText('/api/orders/84511')).not.toBeInTheDocument();
    });
  });
});
