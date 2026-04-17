import { useState } from 'react';
import type { CaptureRecord } from '../../shared/capture';
import { JsonBlock } from './JsonBlock';

type RequestDetailsProps = {
  record: CaptureRecord | null;
};

type DetailsTab = 'response' | 'request' | 'headers';

function getPathname(url: string) {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

export function RequestDetails({ record }: RequestDetailsProps) {
  const [tab, setTab] = useState<DetailsTab>('response');

  if (!record) {
    return (
      <section className="request-details request-details-empty" aria-label="Request details">
        <h2>Select a request</h2>
        <p>Choose a call from the list to inspect the payload, response, and headers.</p>
      </section>
    );
  }

  const pathname = getPathname(record.url);

  return (
    <section className="request-details" aria-label="Request details">
      <header className="request-details-header">
        <div>
          <p className="request-details-method">{record.method}</p>
          <h2>{`${record.method} ${pathname}`}</h2>
          <p className="request-details-summary">{record.summaryText}</p>
          <div className="request-details-badges" aria-label="Request flags">
            {record.requestBodyTruncated || record.responseBodyTruncated ? (
              <span className="request-badge request-badge-warning">Truncated</span>
            ) : null}
            {record.isBinary ? <span className="request-badge request-badge-muted">Binary</span> : null}
            {record.hasError ? <span className="request-badge request-badge-error">Error</span> : null}
          </div>
        </div>
        <dl className="request-details-stats">
          <div>
            <dt>Status</dt>
            <dd>{record.hasError ? record.errorText || 'Error' : `${record.statusCode} ${record.statusText}`}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{record.durationMs} ms</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{record.resourceType}</dd>
          </div>
        </dl>
      </header>

      <div className="request-details-tabs" aria-label="Request detail sections">
        <button
          type="button"
          aria-selected={tab === 'response'}
          className={tab === 'response' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('response')}
        >
          Response
        </button>
        <button
          type="button"
          aria-selected={tab === 'request'}
          className={tab === 'request' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('request')}
        >
          Request payload
        </button>
        <button
          type="button"
          aria-selected={tab === 'headers'}
          className={tab === 'headers' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('headers')}
        >
          Headers
        </button>
      </div>

      <div className="request-details-panel">
        {tab === 'response' ? (
          <JsonBlock
            title="Response body"
            value={record.responseBodyText}
            emptyMessage="No response body captured."
          />
        ) : null}

        {tab === 'request' ? (
          <JsonBlock
            title="Request payload"
            value={record.requestBodyText}
            emptyMessage="No request body captured."
          />
        ) : null}

        {tab === 'headers' ? (
          <div className="request-headers-grid">
            <JsonBlock title="Request headers" value={record.requestHeaders} emptyMessage="No request headers captured." />
            <JsonBlock
              title="Response headers"
              value={record.responseHeaders}
              emptyMessage="No response headers captured."
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
