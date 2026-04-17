import type { CaptureRecord } from '../../shared/capture';
import { isImportantCall, matchesQuery } from '../../shared/search';

type RequestListProps = {
  records: CaptureRecord[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  query?: string;
  importantOnly?: boolean;
};

function getPathname(url: string) {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

export function RequestList({
  records,
  selectedId,
  onSelect,
  query = '',
  importantOnly = false,
}: RequestListProps) {
  const visibleRecords = records.filter(
    (record) =>
      matchesQuery(record, query) && (!importantOnly || isImportantCall(record)),
  );

  if (!visibleRecords.length) {
    return (
      <section className="request-list request-list-empty" aria-label="Captured requests">
        <h2>No calls match this view</h2>
        <p>Clear the search or switch to all calls to widen the list.</p>
      </section>
    );
  }

  return (
    <section className="request-list" aria-label="Captured requests">
      {visibleRecords.map((record) => {
        const selected = record.id === selectedId;
        const pathname = getPathname(record.url);

        return (
          <button
            key={record.id}
            type="button"
            className={`request-row${selected ? ' request-row-selected' : ''}`}
            aria-pressed={selected}
            onClick={() => onSelect(record.id)}
          >
            <div className="request-row-topline">
              <span className="request-method">{record.method}</span>
              <span className="request-status">{record.statusCode || (record.hasError ? 'ERR' : '—')}</span>
            </div>
            <div className="request-row-path">{pathname}</div>
            <div className="request-row-meta">
              <span>{record.durationMs} ms</span>
              {isImportantCall(record) ? <span className="request-badge">Important</span> : null}
              {record.requestBodyTruncated || record.responseBodyTruncated ? (
                <span className="request-badge request-badge-warning">Truncated</span>
              ) : null}
              {record.isBinary ? <span className="request-badge request-badge-muted">Binary</span> : null}
              {record.hasError ? <span className="request-badge request-badge-error">Error</span> : null}
            </div>
          </button>
        );
      })}
    </section>
  );
}
