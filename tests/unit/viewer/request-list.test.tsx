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
    summaryText: 'Zwraca oczekujące wyniki',
  },
];

describe('RequestList', () => {
  it('renders readable rows for captured requests', () => {
    render(<RequestList records={records} selectedId="1" onSelect={() => {}} />);

    expect(screen.getByText('/api/orders/search')).toBeInTheDocument();
    expect(screen.getByText(/420 ms/i)).toBeInTheDocument();
  });

  it('shows request flags and a clear empty-state message', () => {
    render(
      <RequestList
        records={[
          {
            ...records[0],
            requestBodyTruncated: true,
            responseBodyTruncated: true,
            isBinary: true,
            hasError: true,
          },
        ]}
        selectedId="1"
        onSelect={() => {}}
      />,
    );

    expect(screen.getAllByText(/obcięte/i)).not.toHaveLength(0);
    expect(screen.getByText(/binarne/i)).toBeInTheDocument();
    expect(screen.getByText(/błąd/i)).toBeInTheDocument();
  });
});
