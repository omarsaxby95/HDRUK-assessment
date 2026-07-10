import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventCard } from '@/components/EventCard';
import type { Event } from '@/types/event';

const mockEvent: Event = {
  id: 1,
  name: 'Tech Summit',
  date: '2026-09-15',
  registration_count: 5,
  created_at: '2026-07-01T00:00:00+00:00',
  updated_at: '2026-07-01T00:00:00+00:00',
};

function renderCard(overrides?: Partial<Event>, handlers?: {
  onRegister?: () => Promise<void>;
  onCancel?: () => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const event = { ...mockEvent, ...overrides };
  return render(
    <EventCard
      event={event}
      onRegister={handlers?.onRegister ?? vi.fn().mockResolvedValue(undefined)}
      onCancel={handlers?.onCancel ?? vi.fn().mockResolvedValue(undefined)}
      onDelete={handlers?.onDelete ?? vi.fn().mockResolvedValue(undefined)}
    />,
  );
}

describe('EventCard', () => {
  it('renders event name and date', () => {
    renderCard();
    expect(screen.getByText('Tech Summit')).toBeInTheDocument();
    expect(screen.getByText(/15 September 2026/i)).toBeInTheDocument();
  });

  it('displays the registration count', () => {
    renderCard({ registration_count: 7 });
    expect(screen.getByText(/7 registrations/i)).toBeInTheDocument();
  });

  it('uses singular for 1 registration', () => {
    renderCard({ registration_count: 1 });
    expect(screen.getByText(/1 registration$/i)).toBeInTheDocument();
  });

  it('calls onRegister when Register button is clicked', async () => {
    const onRegister = vi.fn().mockResolvedValue(undefined);
    renderCard({}, { onRegister });

    await userEvent.click(screen.getByRole('button', { name: /register for tech summit/i }));

    expect(onRegister).toHaveBeenCalledWith(1);
  });

  it('calls onCancel when Cancel Registration is clicked', async () => {
    const onCancel = vi.fn().mockResolvedValue(undefined);
    renderCard({ registration_count: 3 }, { onCancel });

    await userEvent.click(screen.getByRole('button', { name: /cancel registration for tech summit/i }));

    expect(onCancel).toHaveBeenCalledWith(1);
  });

  it('disables Cancel Registration when count is 0', () => {
    renderCard({ registration_count: 0 });
    const cancelBtn = screen.getByRole('button', { name: /cancel registration/i });
    expect(cancelBtn).toBeDisabled();
  });

  it('disables Register button while request is in flight', async () => {
    let resolve!: () => void;
    const onRegister = vi.fn().mockImplementation(() => new Promise<void>((r) => { resolve = r; }));
    renderCard({}, { onRegister });

    const registerBtn = screen.getByRole('button', { name: /^register for/i });
    fireEvent.click(registerBtn);

    await waitFor(() => expect(registerBtn).toBeDisabled());
    resolve();
  });

  it('shows an error message when registration fails', async () => {
    const onRegister = vi.fn().mockRejectedValue(new Error('Network error'));
    renderCard({}, { onRegister });

    await userEvent.click(screen.getByRole('button', { name: /register for tech summit/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
  });

  it('calls onDelete with confirmation', async () => {
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
    const onDelete = vi.fn().mockResolvedValue(undefined);
    renderCard({}, { onDelete });

    await userEvent.click(screen.getByRole('button', { name: /delete tech summit/i }));

    expect(onDelete).toHaveBeenCalledWith(1);
    vi.unstubAllGlobals();
  });

  it('does not call onDelete when confirmation is cancelled', async () => {
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false));
    const onDelete = vi.fn();
    renderCard({}, { onDelete });

    await userEvent.click(screen.getByRole('button', { name: /delete tech summit/i }));

    expect(onDelete).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
