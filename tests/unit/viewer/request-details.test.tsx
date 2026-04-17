import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { CaptureRecord } from '../../../src/shared/capture';
import { RequestDetails } from '../../../src/viewer/components/RequestDetails';

const record: CaptureRecord = {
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
  requestHeaders: { 'content-type': 'application/json' },
  requestBodyText: '{"status":"pending"}',
  requestBodyTruncated: false,
  responseHeaders: { 'content-type': 'application/json' },
  responseBodyText: '{\n  "items": []\n}',
  responseBodyTruncated: false,
  contentType: 'application/json',
  isJson: true,
  isBinary: false,
  hasError: false,
  errorText: '',
  summaryText: 'Zwraca oczekujące wyniki',
};

afterEach(() => {
  cleanup();
});

describe('RequestDetails', () => {
  it('renders the selected request details', () => {
    render(<RequestDetails record={record} />);

    expect(screen.getByText('POST /api/orders/search')).toBeInTheDocument();
    expect(screen.getByText(/zwraca oczekujące wyniki/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /odpowiedź/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /payload żądania/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /nagłówki/i })).toBeInTheDocument();
  });

  it('shows readable empty states for missing headers', () => {
    render(
      <RequestDetails
        record={{
          ...record,
          requestHeaders: {},
          responseHeaders: {},
        }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /nagłówki/i }));

    expect(screen.getByText(/brak zapisanych nagłówków żądania/i)).toBeInTheDocument();
    expect(screen.getByText(/brak zapisanych nagłówków odpowiedzi/i)).toBeInTheDocument();
  });

  it('shows request flags and error text when a request failed', () => {
    render(
      <RequestDetails
        record={{
          ...record,
          hasError: true,
          errorText: 'net::ERR_FAILED',
          requestBodyTruncated: true,
          responseBodyTruncated: true,
          isBinary: true,
        }}
      />,
    );

    expect(screen.getByText(/obcięte/i)).toBeInTheDocument();
    expect(screen.getByText(/binarne/i)).toBeInTheDocument();
    expect(screen.getByText(/błąd/i)).toBeInTheDocument();
    expect(screen.getByText(/net::err_failed/i)).toBeInTheDocument();
  });
});
