import { useState } from 'react';
import type { CaptureRecord } from '../../shared/capture';
import { appCopy } from '../../shared/copy';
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
      <section className="request-details request-details-empty" aria-label={appCopy.requestDetails.label}>
        <h2>{appCopy.requestDetails.emptyTitle}</h2>
        <p>{appCopy.requestDetails.emptyBody}</p>
      </section>
    );
  }

  const pathname = getPathname(record.url);

  return (
    <section className="request-details" aria-label={appCopy.requestDetails.label}>
      <header className="request-details-header">
        <div>
          <p className="request-details-method">{record.method}</p>
          <h2>{`${record.method} ${pathname}`}</h2>
          <p className="request-details-url">{record.url}</p>
          <p className="request-details-summary">{record.summaryText}</p>
          <div className="request-details-badges" aria-label={appCopy.requestDetails.flagsLabel}>
            {record.requestBodyTruncated || record.responseBodyTruncated ? (
              <span className="request-badge request-badge-warning">{appCopy.requestList.truncatedBadge}</span>
            ) : null}
            {record.isBinary ? <span className="request-badge request-badge-muted">{appCopy.requestList.binaryBadge}</span> : null}
            {record.hasError ? <span className="request-badge request-badge-error">{appCopy.requestList.errorBadge}</span> : null}
          </div>
        </div>
        <dl className="request-details-stats">
          <div>
            <dt>{appCopy.requestDetails.status}</dt>
            <dd>{record.hasError ? record.errorText || appCopy.requestDetails.unknownError : `${record.statusCode} ${record.statusText}`}</dd>
          </div>
          <div>
            <dt>{appCopy.requestDetails.duration}</dt>
            <dd>{record.durationMs} ms</dd>
          </div>
          <div>
            <dt>{appCopy.requestDetails.type}</dt>
            <dd>{record.resourceType}</dd>
          </div>
        </dl>
      </header>

      <div className="request-details-tabs" aria-label={appCopy.requestDetails.tabsLabel}>
        <button
          type="button"
          aria-selected={tab === 'response'}
          className={tab === 'response' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('response')}
        >
          {appCopy.requestDetails.responseTab}
        </button>
        <button
          type="button"
          aria-selected={tab === 'request'}
          className={tab === 'request' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('request')}
        >
          {appCopy.requestDetails.requestTab}
        </button>
        <button
          type="button"
          aria-selected={tab === 'headers'}
          className={tab === 'headers' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('headers')}
        >
          {appCopy.requestDetails.headersTab}
        </button>
      </div>

      <div className="request-details-panel">
        {tab === 'response' ? (
          <JsonBlock
            title={appCopy.requestDetails.responseBodyTitle}
            value={record.responseBodyText}
            emptyMessage={appCopy.requestDetails.responseBodyEmpty}
          />
        ) : null}

        {tab === 'request' ? (
          <JsonBlock
            title={appCopy.requestDetails.requestPayloadTitle}
            value={record.requestBodyText}
            emptyMessage={appCopy.requestDetails.requestPayloadEmpty}
          />
        ) : null}

        {tab === 'headers' ? (
          <div className="request-headers-grid">
            <JsonBlock
              title={appCopy.requestDetails.requestHeadersTitle}
              value={record.requestHeaders}
              emptyMessage={appCopy.requestDetails.requestHeadersEmpty}
            />
            <JsonBlock
              title={appCopy.requestDetails.responseHeadersTitle}
              value={record.responseHeaders}
              emptyMessage={appCopy.requestDetails.responseHeadersEmpty}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
