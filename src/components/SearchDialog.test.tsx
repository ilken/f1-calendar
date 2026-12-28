import { fireEvent, render, screen } from '@testing-library/react';
import { SearchDialog } from './SearchDialog';

const push = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const ITEMS = [
  { kind: 'Driver', title: 'Ayrton Senna', detail: '3× world champion', href: '/drivers/a/' },
  { kind: 'Driver', title: 'Bruno Senna', detail: 'Brazil', href: '/drivers/b/' },
];

describe('SearchDialog', () => {
  beforeEach(() => {
    push.mockClear();
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ITEMS });
  });

  it('opens with the shortcut and goes to the chosen result', async () => {
    render(<SearchDialog />);
    fireEvent.keyDown(window, { key: 'k', metaKey: true });

    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'senna' } });
    await screen.findByRole('option', { name: /Ayrton Senna/ });

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: /Bruno Senna/ })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(push).toHaveBeenCalledWith('/drivers/b/');
  });

  it('says so when the index cannot load', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('offline'));
    render(<SearchDialog />);
    fireEvent.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByText(/could not load/)).toBeInTheDocument();
  });
});
