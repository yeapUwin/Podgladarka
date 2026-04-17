import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PopupApp } from '../../../entrypoints/popup/App';

const sendMessage = vi.fn();
const query = vi.fn();

beforeEach(() => {
  sendMessage.mockReset().mockResolvedValue({ ok: true });
  query.mockReset().mockResolvedValue([{ id: 42 }]);
  vi.stubGlobal('chrome', {
    runtime: { sendMessage },
    tabs: { query },
  });
});

describe('PopupApp', () => {
  it('starts capture on the active tab', async () => {
    render(<PopupApp />);

    fireEvent.click(screen.getByRole('button', { name: /start capture/i }));

    await waitFor(() => {
      expect(query).toHaveBeenCalled();
      expect(sendMessage).toHaveBeenCalledWith({ type: 'capture/start', tabId: 42 });
    });
  });
});
