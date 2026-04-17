import { useEffect, useMemo, useState } from 'react';
import { RequestDetails } from '../../src/viewer/components/RequestDetails';
import { RequestList } from '../../src/viewer/components/RequestList';
import { appCopy } from '../../src/shared/copy';
import { useSessionSnapshot } from '../../src/viewer/useSessionSnapshot';
import { isImportantCall, matchesQuery } from '../../src/shared/search';

export function ViewerApp() {
  const session = useSessionSnapshot();
  const [query, setQuery] = useState('');
  const [importantOnly, setImportantOnly] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);

  const visibleRequests = useMemo(() => {
    if (!session) {
      return [];
    }

    return session.requests.filter(
      (record) => matchesQuery(record, query) && (!importantOnly || isImportantCall(record)),
    );
  }, [importantOnly, query, session]);

  useEffect(() => {
    if (!session) {
      setSelectedId(null);
      return;
    }

    setSelectedId((current) => {
      if (current && visibleRequests.some((record) => record.id === current)) {
        return current;
      }

      return visibleRequests[0]?.id ?? null;
    });
  }, [session, visibleRequests]);

  const selectedRecord = visibleRequests.find((record) => record.id === selectedId) ?? null;
  const hasInterruptedSession = session?.state === 'error' && session.requests.length === 0;
  const hasSessionError = session?.state === 'error' && session.errorMessage;

  async function clearView() {
    if (typeof chrome === 'undefined' || !session?.requests.length || isClearing) {
      return;
    }

    setIsClearing(true);
    try {
      await chrome.runtime.sendMessage({ type: 'viewer/clear' });
      setSelectedId(null);
      setQuery('');
    } finally {
      setIsClearing(false);
    }
  }

  return (
    <main className="viewer-shell">
      <header className="viewer-toolbar">
        <input
          aria-label={appCopy.viewer.searchLabel}
          placeholder={appCopy.viewer.searchPlaceholder}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="viewer-filters" role="group" aria-label={appCopy.viewer.filtersLabel}>
          <button
            type="button"
            className={importantOnly ? 'viewer-filter' : 'viewer-filter viewer-filter-active'}
            aria-pressed={!importantOnly}
            onClick={() => setImportantOnly(false)}
          >
            {appCopy.viewer.allCalls}
          </button>
          <button
            type="button"
            className={importantOnly ? 'viewer-filter viewer-filter-active' : 'viewer-filter'}
            aria-pressed={importantOnly}
            onClick={() => setImportantOnly(true)}
          >
            {appCopy.viewer.importantOnly}
          </button>
        </div>
        <button
          type="button"
          className="viewer-filter viewer-clear"
          disabled={!session?.requests.length || isClearing}
          onClick={() => void clearView()}
        >
          {appCopy.viewer.clearView}
        </button>
      </header>

      {!session ? (
        <section className="viewer-empty-state">
          <h1>{appCopy.viewer.noSessionTitle}</h1>
          <p>{appCopy.viewer.noSessionBody}</p>
        </section>
      ) : hasInterruptedSession ? (
        <section className="viewer-empty-state viewer-empty-state-error">
          <h1>{appCopy.viewer.interruptedTitle}</h1>
          <p>{session.errorMessage}</p>
          <p>{appCopy.viewer.interruptedBody}</p>
        </section>
      ) : session.requests.length === 0 ? (
        <section className="viewer-empty-state">
          <h1>{appCopy.viewer.noRequestsTitle}</h1>
          <p>{appCopy.viewer.noRequestsBody}</p>
        </section>
      ) : (
        <section className="viewer-workspace" aria-label={appCopy.viewer.workspaceLabel}>
          {hasSessionError ? (
            <div className="viewer-session-banner" role="status" aria-live="polite">
              {session.errorMessage}
            </div>
          ) : null}
          <aside className="viewer-list-pane">
            <RequestList
              records={session.requests}
              selectedId={selectedId}
              onSelect={setSelectedId}
              query={query}
              importantOnly={importantOnly}
            />
          </aside>
          <section className="viewer-details-pane">
            {visibleRequests.length ? (
              <RequestDetails record={selectedRecord} />
            ) : (
              <section className="request-details request-details-empty" aria-label={appCopy.requestDetails.label}>
                <h2>{appCopy.viewer.noMatchesTitle}</h2>
                <p>{appCopy.viewer.noMatchesBody}</p>
              </section>
            )}
          </section>
        </section>
      )}
    </main>
  );
}
