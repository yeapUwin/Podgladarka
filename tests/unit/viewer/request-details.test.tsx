import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

describe('RequestDetails', () => {
  it('renders the selected request details', () => {
    render(<RequestDetails record={record} />);

    expect(screen.getByText('POST /api/orders/search')).toBeInTheDocument();
    expect(screen.getByText(/returns pending orders/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /response/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /request payload/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /headers/i })).toBeInTheDocument();
  });
});
