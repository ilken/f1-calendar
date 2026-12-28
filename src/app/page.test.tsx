import { render, screen } from '@testing-library/react';
import { SEASON } from '@/data/calendar.data';
import Home from './page';

describe('Home', () => {
  it('shows the season and its size', () => {
    render(<Home />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(`F1 Schedule ${SEASON}`);
    expect(screen.getByText(/24 races and 10 Sprints/)).toBeInTheDocument();
  });

  it('links to the past season', () => {
    render(<Home />);

    expect(screen.getByRole('link', { name: '2026' })).toBeInTheDocument();
  });
});
