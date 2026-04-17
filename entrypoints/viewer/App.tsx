export function ViewerApp() {
  return (
    <main className="viewer-shell">
      <header className="viewer-toolbar">
        <input
          aria-label="Search captured requests"
          placeholder="Search endpoint, JSON field, payload..."
          type="search"
        />
      </header>
      <section className="viewer-empty-state">
        <h1>No captured session yet</h1>
        <p>Start capture from the extension popup, then come back here.</p>
      </section>
    </main>
  );
}
