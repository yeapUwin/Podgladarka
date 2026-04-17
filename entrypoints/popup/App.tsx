export function PopupApp() {
  return (
    <main className="popup-shell">
      <h1>API Traffic Viewer</h1>
      <p>Capture API calls from the active tab.</p>
      <div className="popup-actions">
        <button type="button">Start capture</button>
        <button type="button">Open viewer</button>
      </div>
    </main>
  );
}
