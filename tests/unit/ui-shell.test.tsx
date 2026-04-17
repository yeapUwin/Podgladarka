import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PopupApp } from '../../entrypoints/popup/App';
import { ViewerApp } from '../../entrypoints/viewer/App';

describe('extension shells', () => {
  it('renders popup controls', () => {
    render(<PopupApp />);

    expect(screen.getByRole('button', { name: /start capture/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open viewer/i })).toBeInTheDocument();
  });

  it('renders viewer search shell', () => {
    render(<ViewerApp />);

    expect(screen.getByPlaceholderText(/search endpoint, json field, payload/i)).toBeInTheDocument();
    expect(screen.getByText(/no captured session yet/i)).toBeInTheDocument();
  });
});
