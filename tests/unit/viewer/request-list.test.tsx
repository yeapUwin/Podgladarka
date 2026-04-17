import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { CaptureRecord } from '../../../src/shared/capture';
import { RequestList } from '../../../src/viewer/components/RequestList';

const records: CaptureRecord[] = [
  {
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
  },
];

describe('RequestList', () => {
  it('renders readable rows for captured requests', () => {
    render(<RequestList records={records} selectedId="1" onSelect={() => {}} />);

    expect(screen.getByText('/api/orders/search')).toBeInTheDocument();
    expect(screen.getByText(/420 ms/i)).toBeInTheDocument();
  });
});
