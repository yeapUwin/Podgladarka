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
});
