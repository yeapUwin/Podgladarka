import type { CaptureRecord } from '../../shared/capture';
import { appCopy } from '../../shared/copy';
import {
  DEFAULT_IMPORTANT_FILTER_SETTINGS,
  isImportantCall,
  matchesQuery,
  type ImportantFilterSettings,
} from '../../shared/search';

type RequestListProps = {
  records: CaptureRecord[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  query?: string;
  importantOnly?: boolean;
  importantFilterSettings?: ImportantFilterSettings;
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
  importantFilterSettings = DEFAULT_IMPORTANT_FILTER_SETTINGS,
}: RequestListProps) {
  const visibleRecords = records.filter(
    (record) =>
      matchesQuery(record, query) && (!importantOnly || isImportantCall(record, importantFilterSettings)),
  );

  if (!visibleRecords.length) {
    return (
      <section className="request-list request-list-empty" aria-label={appCopy.requestList.label}>
        <h2>{appCopy.requestList.emptyTitle}</h2>
        <p>{appCopy.requestList.emptyBody}</p>
      </section>
    );
  }

  return (
    <section className="request-list" aria-label={appCopy.requestList.label}>
      {visibleRecords.map((record) => {
        const selected = record.id === selectedId;
        const pathname = getPathname(record.url);

        return (
          <button
            key={record.id}
            type="button"
            className={`request-row${selected ? ' request-row-selected' : ''}`}
            aria-pressed={selected}
            title={record.url}
            onClick={() => onSelect(record.id)}
          >
            <div className="request-row-topline">
              <span className="request-method">{record.method}</span>
              <span className="request-status">{record.statusCode || (record.hasError ? appCopy.requestList.errorStatus : '—')}</span>
            </div>
            <div className="request-row-path">{pathname}</div>
            <p className="request-row-summary">{record.summaryText}</p>
            <div className="request-row-meta">
              <span>{record.durationMs} ms</span>
              {isImportantCall(record, importantFilterSettings) ? (
                <span className="request-badge">{appCopy.requestList.importantBadge}</span>
              ) : null}
              {record.requestBodyTruncated || record.responseBodyTruncated ? (
                <span className="request-badge request-badge-warning">{appCopy.requestList.truncatedBadge}</span>
              ) : null}
              {record.isBinary ? <span className="request-badge request-badge-muted">{appCopy.requestList.binaryBadge}</span> : null}
              {record.hasError ? <span className="request-badge request-badge-error">{appCopy.requestList.errorBadge}</span> : null}
            </div>
          </button>
        );
      })}
    </section>
  );
}
