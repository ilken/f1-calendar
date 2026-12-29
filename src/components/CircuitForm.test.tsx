import { fireEvent, render, screen } from '@testing-library/react';
import { CircuitForm, type FormRow } from './CircuitForm';

const row = (id: string, ranked = true): FormRow => ({
  id,
  name: id,
  flag: '',
  starts: ranked ? 5 : 1,
  finishes: 1,
  ranked,
  score: 50,
  scores: { practice: 50, qualifying: 50, race: 50, gains: 50, finishing: 20, pitStops: null },
  facts: { practice: 10, qualifying: 10, race: 10, gains: 0, finishing: 0.2, pitStops: null },
});
const pressed = () =>
  screen.getAllByRole('button', { pressed: true }).map((button) => button.textContent);

describe('CircuitForm', () => {
  beforeEach(() => {
    render(<CircuitForm rows={[row('Ann'), row('Ben'), row('Cat', false)]} />);
  });

  it('starts with the top two and swaps the second on a new pick', () => {
    expect(pressed()).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: /Cat/ }));
    expect(pressed()).toEqual([expect.stringContaining('Ann'), expect.stringContaining('Cat')]);
  });

  it('always keeps one driver on the hexagon', () => {
    fireEvent.click(screen.getByRole('button', { name: /Ann/ }));
    fireEvent.click(screen.getByRole('button', { name: /Ben/ }));
    expect(pressed()).toEqual([expect.stringContaining('Ben')]);
  });

  it('says when a driver has too few races to rank', () => {
    expect(screen.getByText('Too few races here to rank')).toBeTruthy();
  });
});
