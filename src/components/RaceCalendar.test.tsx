import { fireEvent, render, screen, within } from '@testing-library/react';
import { CALENDAR_DATA } from '@/data/calendar.data';
import { RaceCalendar } from './RaceCalendar';

const cardOf = (name: string) =>
  screen.getByRole('link', { name }).closest('article') as HTMLElement;

describe('RaceCalendar', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // Rounds 1-11 finished, Belgium (round 12) is next
    jest.setSystemTime(new Date('2027-07-14T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('links every race to its circuit page', () => {
    render(<RaceCalendar />);

    CALENDAR_DATA.forEach((race) => {
      expect(screen.getByRole('link', { name: race.name })).toHaveAttribute(
        'href',
        expect.stringContaining(`/circuits/${race.circuitId}`)
      );
      expect(screen.getByText(`#${race.round}`)).toBeInTheDocument();
    });
  });

  it('dims finished races and marks the next one', () => {
    render(<RaceCalendar />);

    expect(cardOf('Australia')).toHaveClass('race-finished');
    expect(screen.getAllByText(/🏁 Finished/)).toHaveLength(11);
    expect(cardOf('Belgium')).toHaveClass('next-race-card');
    expect(cardOf('Belgium')).not.toHaveClass('race-finished');
  });

  it('badges the ten sprint weekends', () => {
    render(<RaceCalendar />);

    expect(screen.getAllByText(/⚡ SPRINT/)).toHaveLength(10);
  });

  it('shows the sprint, qualifying and race times', () => {
    render(<RaceCalendar />);

    const silverstone = within(cardOf('Great Britain'));
    expect(silverstone.getByText('Sat 3 Jul, 12:00')).toBeInTheDocument();
    expect(silverstone.getByText('Sat 3 Jul, 16:00')).toBeInTheDocument();
    expect(silverstone.getByText('Sun 4 Jul 2027, 15:00')).toBeInTheDocument();
    expect(within(cardOf('Austria')).queryByText('Sprint')).not.toBeInTheDocument();
  });

  it('shows the winner of a past race', () => {
    render(
      <RaceCalendar
        winners={{ 1: { name: 'Kimi Antonelli', flag: '🇮🇹', href: '/drivers/kimi-antonelli/' } }}
      />
    );

    expect(within(cardOf('Bahrain')).getByRole('link', { name: 'Kimi Antonelli' })).toBeVisible();
    expect(cardOf('Bahrain')).not.toHaveClass('race-finished');
  });

  it('downloads an ics file for a race', () => {
    render(<RaceCalendar />);

    const clickSpy = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation();
    URL.createObjectURL = jest.fn(() => 'blob:mock');
    URL.revokeObjectURL = jest.fn();

    fireEvent.click(
      screen.getByRole('button', { name: 'Add Belgian Grand Prix to your calendar' })
    );

    expect(clickSpy).toHaveBeenCalled();
    clickSpy.mockRestore();
  });
});
