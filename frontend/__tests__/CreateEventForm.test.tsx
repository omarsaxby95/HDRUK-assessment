import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreateEventForm } from '@/components/CreateEventForm';

function renderForm(onCreate = vi.fn().mockResolvedValue(undefined)) {
  return { onCreate, ...render(<CreateEventForm onCreate={onCreate} />) };
}

describe('CreateEventForm', () => {
  it('shows a "+ New Event" button by default', () => {
    renderForm();
    expect(screen.getByRole('button', { name: /new event/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/name/i)).not.toBeInTheDocument();
  });

  it('reveals the form when the button is clicked', async () => {
    renderForm();
    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    expect(screen.getByRole('form', { name: /create new event/i })).toBeInTheDocument();
  });

  it('calls onCreate with name and date on submit', async () => {
    const { onCreate } = renderForm();
    await userEvent.click(screen.getByRole('button', { name: /new event/i }));

    await userEvent.type(screen.getByLabelText(/name/i), 'My Event');
    await userEvent.type(screen.getByLabelText(/date/i), '2026-11-01');

    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith({ name: 'My Event', date: '2026-11-01' }),
    );
  });

  it('hides the form after successful creation', async () => {
    renderForm();
    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    await userEvent.type(screen.getByLabelText(/name/i), 'Test');
    await userEvent.type(screen.getByLabelText(/date/i), '2026-11-01');
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() =>
      expect(screen.queryByRole('form')).not.toBeInTheDocument(),
    );
  });

  it('shows an error if onCreate rejects', async () => {
    const onCreate = vi.fn().mockRejectedValue(new Error('Server error'));
    render(<CreateEventForm onCreate={onCreate} />);
    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    await userEvent.type(screen.getByLabelText(/name/i), 'Broken');
    await userEvent.type(screen.getByLabelText(/date/i), '2026-11-01');
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error');
  });

  it('closes the form without submitting when Cancel is clicked', async () => {
    const { onCreate } = renderForm();
    await userEvent.click(screen.getByRole('button', { name: /new event/i }));
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));

    expect(screen.queryByRole('form')).not.toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });
});
