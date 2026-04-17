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

    expect(styles).toMatch(/\.viewer-header\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*5;/s);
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
});
