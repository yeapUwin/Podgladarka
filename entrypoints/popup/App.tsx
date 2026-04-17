import { usePopupController } from '../../src/popup/usePopupController';
import { appCopy, formatSessionStatus } from '../../src/shared/copy';

export function PopupApp() {
  const { session, error, isPending, startCapture, stopCapture, openViewer } = usePopupController();
  const isRecording = session?.state === 'recording';
  const statusText = formatSessionStatus(session);

  return (
    <main className="popup-shell">
      <h1>{appCopy.popup.title}</h1>
      <p className="popup-copy">{appCopy.popup.intro}</p>
      <p className="popup-status">{statusText}</p>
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
      <p className="popup-note">{appCopy.popup.debuggerNote}</p>
    </main>
  );
}
