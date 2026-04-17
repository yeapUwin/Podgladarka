import { useEffect, useMemo, useState } from 'react';
import { RequestDetails } from '../../src/viewer/components/RequestDetails';
import { RequestList } from '../../src/viewer/components/RequestList';
import { ImportantFilterSettings } from '../../src/viewer/components/ImportantFilterSettings';
import { appCopy, formatSessionSummary } from '../../src/shared/copy';
import { useThemePreference } from '../../src/shared/useThemePreference';
import { useSessionSnapshot } from '../../src/viewer/useSessionSnapshot';
import { useImportantFilterSettings } from '../../src/viewer/useImportantFilterSettings';
import { isImportantCall, matchesQuery } from '../../src/shared/search';

export function ViewerApp() {
  const session = useSessionSnapshot();
  const {
    settings: importantFilterSettings,
    isHydrated: importantFilterHydrated,
    updateSetting,
  } = useImportantFilterSettings();
  const { preference: themePreference, updatePreference: updateThemePreference } = useThemePreference();
  const [query, setQuery] = useState('');
  const [importantOnly, setImportantOnly] = useState(true);
  const [importantSettingsOpen, setImportantSettingsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const isImportantFilterLoading = Boolean(session) && !importantFilterHydrated;

  const visibleRequests = useMemo(() => {
    if (!session || isImportantFilterLoading) {
      return [];
    }

    return session.requests.filter(
      (record) =>
        matchesQuery(record, query) &&
        (!importantOnly || isImportantCall(record, importantFilterSettings)),
    );
  }, [importantFilterSettings, importantOnly, isImportantFilterLoading, query, session]);

  useEffect(() => {
    if (!session || isImportantFilterLoading) {
      setSelectedId(null);
      return;
    }

    setSelectedId((current) => {
      if (current && visibleRequests.some((record) => record.id === current)) {
        return current;
      }

      return visibleRequests[0]?.id ?? null;
    });
  }, [isImportantFilterLoading, session, visibleRequests]);

  const selectedRecord = visibleRequests.find((record) => record.id === selectedId) ?? null;
  const hasInterruptedSession = session?.state === 'error' && session.requests.length === 0;
  const hasSessionError = session?.state === 'error' && session.errorMessage;
  const sessionSummary = formatSessionSummary(session?.requests.length ?? null);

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
      <section className="viewer-frame">
        <header className="viewer-header">
          <div className="viewer-heading">
            <p className="viewer-eyebrow">{appCopy.viewer.eyebrow}</p>
            <h1>{appCopy.viewer.title}</h1>
            <p className="viewer-heading-copy">{sessionSummary}</p>
          </div>
          <div className="viewer-toolbar">
            <div className="viewer-search-shell">
              <input
                aria-label={appCopy.viewer.searchLabel}
                placeholder={appCopy.viewer.searchPlaceholder}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="viewer-toolbar-group">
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
              <ImportantFilterSettings
                isOpen={importantSettingsOpen}
                settings={importantFilterSettings}
                themePreference={themePreference}
                onToggleOpen={() => setImportantSettingsOpen((current) => !current)}
                onSettingChange={updateSetting}
                onThemeChange={updateThemePreference}
              />
              <button
                type="button"
                className="viewer-filter viewer-clear"
                title={appCopy.viewer.clearViewHint}
                disabled={!session?.requests.length || isClearing}
                onClick={() => void clearView()}
              >
                {appCopy.viewer.clearView}
              </button>
            </div>
          </div>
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
              {isImportantFilterLoading ? (
                <section className="request-list request-list-empty" aria-label={appCopy.requestList.label}>
                  <h2>{appCopy.viewer.importantSettingsLoadingTitle}</h2>
                  <p>{appCopy.viewer.importantSettingsLoadingBody}</p>
                </section>
              ) : (
                <RequestList
                  records={session.requests}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  query={query}
                  importantOnly={importantOnly}
                  importantFilterSettings={importantFilterSettings}
                />
              )}
            </aside>
            <section className="viewer-details-pane">
              {isImportantFilterLoading ? (
                <section className="request-details request-details-empty" aria-label={appCopy.requestDetails.label}>
                  <h2>{appCopy.viewer.importantSettingsLoadingTitle}</h2>
                  <p>{appCopy.viewer.importantSettingsLoadingBody}</p>
                </section>
              ) : visibleRequests.length ? (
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
      </section>
    </main>
  );
}
