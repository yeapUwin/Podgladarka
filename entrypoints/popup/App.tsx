import { usePopupController } from '../../src/popup/usePopupController';
import { appCopy, formatSessionStatus } from '../../src/shared/copy';
import { useThemePreference } from '../../src/shared/useThemePreference';

export function PopupApp() {
  useThemePreference();
  const { session, error, isPending, startCapture, stopCapture, openViewer } = usePopupController();
  const isRecording = session?.state === 'recording';
  const statusText = formatSessionStatus(session);

  return (
    <main className="popup-shell">
      <section className="popup-card">
        <header className="popup-header">
          <p className="popup-eyebrow">{appCopy.popup.eyebrow}</p>
          <h1>{appCopy.popup.title}</h1>
          <p className="popup-copy">{appCopy.popup.intro}</p>
        </header>
        <section className="popup-panel" aria-label={appCopy.popup.panelTitle}>
          <div className="popup-panel-heading">
            <h2>{appCopy.popup.panelTitle}</h2>
            <p className="popup-status">{statusText}</p>
          </div>
          {error ? <p className="popup-error">{error}</p> : null}
          <div className="popup-actions">
            <button type="button" disabled={isRecording || isPending} onClick={() => void startCapture()}>
              {appCopy.popup.start}
            </button>
            <button type="button" disabled={!isRecording || isPending} onClick={() => void stopCapture()}>
              {appCopy.popup.stop}
            </button>
            <button type="button" onClick={() => void openViewer()}>
              {appCopy.popup.openViewer}
            </button>
          </div>
        </section>
        <p className="popup-note">{appCopy.popup.debuggerNote}</p>
      </section>
    </main>
  );
}
