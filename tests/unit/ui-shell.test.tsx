import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PopupApp } from '../../entrypoints/popup/App';
import { ViewerApp } from '../../entrypoints/viewer/App';

describe('extension shells', () => {
  it('renders popup controls', () => {
    render(<PopupApp />);

    expect(screen.getByRole('button', { name: /rozpocznij nasłuch/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /otwórz podgląd/i })).toBeInTheDocument();
  });

  it('renders viewer search shell', () => {
    render(<ViewerApp />);

    expect(screen.getByPlaceholderText(/szukaj endpointu, pola json, payloadu/i)).toBeInTheDocument();
    expect(screen.getByText(/brak zapisanej sesji/i)).toBeInTheDocument();
  });

  it('defines explicit popup page sizing hooks for the browser widget', () => {
    const popupHtml = readFileSync(
      join(process.cwd(), 'entrypoints/popup/index.html'),
      'utf8',
    );
    const styles = readFileSync(
      join(process.cwd(), 'src/ui/styles.css'),
      'utf8',
    );

    expect(popupHtml).toContain('<body class="popup-page">');
    expect(styles).toMatch(/body\.popup-page\s*\{[^}]*width:\s*380px;[^}]*min-width:\s*380px;/s);
    expect(styles).toMatch(/\.popup-shell\s*\{[^}]*min-height:\s*0;/s);
  });

  it('keeps viewer settings overlays above the request workspace', () => {
    const styles = readFileSync(
      join(process.cwd(), 'src/ui/styles.css'),
      'utf8',
    );

    expect(styles).toMatch(/\.viewer-header\s*\{[^}]*position:\s*sticky;[^}]*z-index:\s*5;/s);
    expect(styles).toMatch(/\.viewer-settings-panel\s*\{[^}]*z-index:\s*20;/s);
  });

  it('uses a compact viewer header and toolbar layout', () => {
    const styles = readFileSync(
      join(process.cwd(), 'src/ui/styles.css'),
      'utf8',
    );

    expect(styles).toMatch(/\.viewer-header\s*\{[^}]*grid-template-columns:\s*minmax\(220px,\s*260px\)\s+minmax\(0,\s*1fr\);/s);
    expect(styles).toMatch(/\.viewer-header\s*\{[^}]*gap:\s*14px;[^}]*padding:\s*14px\s+16px;/s);
    expect(styles).toMatch(/\.viewer-heading\s*\{[^}]*gap:\s*2px;/s);
    expect(styles).toMatch(/\.viewer-heading h1\s*\{[^}]*font-size:\s*clamp\(22px,\s*3vw,\s*28px\);/s);
    expect(styles).toMatch(/\.viewer-toolbar\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+auto;[^}]*gap:\s*10px;/s);
  });

  it('prevents the viewer frame from stretching vertically like a hero section', () => {
    const styles = readFileSync(
      join(process.cwd(), 'src/ui/styles.css'),
      'utf8',
    );

    expect(styles).toMatch(/\.viewer-shell\s*\{[^}]*align-items:\s*flex-start;/s);
    expect(styles).toMatch(/\.viewer-frame\s*\{[^}]*align-content:\s*start;/s);
  });

  it('keeps all-calls rows compact for long technical urls', () => {
    const styles = readFileSync(
      join(process.cwd(), 'src/ui/styles.css'),
      'utf8',
    );

    expect(styles).toMatch(/\.request-list\s*\{[^}]*align-content:\s*start;/s);
    expect(styles).toMatch(/\.request-row-path\s*\{[^}]*-webkit-line-clamp:\s*2;[^}]*overflow:\s*hidden;/s);
    expect(styles).toMatch(/\.request-row-summary\s*\{[^}]*-webkit-line-clamp:\s*2;[^}]*overflow:\s*hidden;/s);
    expect(styles).toMatch(/\.request-details-url\s*\{[^}]*overflow-wrap:\s*anywhere;[^}]*word-break:\s*break-word;/s);
  });

  it('keeps request details visible while the left list scrolls on desktop', () => {
    const styles = readFileSync(
      join(process.cwd(), 'src/ui/styles.css'),
      'utf8',
    );

    expect(styles).toMatch(/\.viewer-frame\s*\{[^}]*min-height:\s*calc\(100vh - 36px\);[^}]*grid-template-rows:\s*auto\s+minmax\(0,\s*1fr\);/s);
    expect(styles).toMatch(/\.viewer-workspace\s*\{[^}]*min-height:\s*0;/s);
    expect(styles).toMatch(/\.viewer-list-pane\s*\{[^}]*overflow:\s*auto;/s);
    expect(styles).toMatch(/\.viewer-details-pane\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0;[^}]*max-height:\s*100%;[^}]*overflow:\s*auto;/s);
  });

  it('keeps the full viewer toolbar sticky on desktop while preserving mobile fallback', () => {
    const styles = readFileSync(
      join(process.cwd(), 'src/ui/styles.css'),
      'utf8',
    );

    expect(styles).toMatch(/\.viewer-header\s*\{[^}]*position:\s*sticky;[^}]*top:\s*18px;[^}]*z-index:\s*5;/s);
    expect(styles).toMatch(/@media\s*\(max-width:\s*1024px\)\s*\{[\s\S]*?\.viewer-header\s*\{[^}]*position:\s*static;[^}]*top:\s*auto;/s);
  });
});
