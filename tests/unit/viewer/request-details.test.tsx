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
  summaryText: 'Returns pending orders',
};

afterEach(() => {
  cleanup();
});

describe('RequestDetails', () => {
  it('renders the selected request details', () => {
    render(<RequestDetails record={record} />);

    expect(screen.getByText('POST /api/orders/search')).toBeInTheDocument();
    expect(screen.getByText(/returns pending orders/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /response/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /request payload/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /headers/i })).toBeInTheDocument();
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

    fireEvent.click(screen.getByRole('button', { name: /headers/i }));

    expect(screen.getByText(/no request headers captured/i)).toBeInTheDocument();
    expect(screen.getByText(/no response headers captured/i)).toBeInTheDocument();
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

    expect(screen.getByText(/truncated/i)).toBeInTheDocument();
    expect(screen.getByText(/binary/i)).toBeInTheDocument();
    expect(screen.getByText(/error/i)).toBeInTheDocument();
    expect(screen.getByText(/net::err_failed/i)).toBeInTheDocument();
  });
});
