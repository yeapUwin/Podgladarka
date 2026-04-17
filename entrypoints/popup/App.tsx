import { usePopupController } from '../../src/popup/usePopupController';

export function PopupApp() {
  const { session, error, isPending, startCapture, stopCapture, openViewer } = usePopupController();
  const isRecording = session?.state === 'recording';

  return (
    <main className="popup-shell">
      <h1>API Traffic Viewer</h1>
      <p className="popup-copy">
        Capture API calls from the active Chrome tab. Recording starts only after you click Start.
      </p>
      <p className="popup-status">State: {session?.state ?? 'idle'}</p>
      {error ? <p className="popup-error">{error}</p> : null}
      <div className="popup-actions">
        <button type="button" disabled={isRecording || isPending} onClick={() => void startCapture()}>
          Start capture
        </button>
        <button type="button" disabled={!isRecording || isPending} onClick={() => void stopCapture()}>
          Stop capture
        </button>
        <button type="button" onClick={() => void openViewer()}>
          Open viewer
        </button>
      </div>
      <p className="popup-note">
        Chrome will show a debugger permission warning because the extension reads request and response data only for the tab you choose.
      </p>
    </main>
  );
}
