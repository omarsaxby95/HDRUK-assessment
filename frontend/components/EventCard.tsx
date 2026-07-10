'use client';

import { useState } from 'react';
import type { Event } from '@/types/event';

interface Props {
  event: Event;
  onRegister: (id: number) => Promise<void>;
  onCancel: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function EventCard({ event, onRegister, onCancel, onDelete }: Props) {
  const [registering, setRegistering] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister() {
    setRegistering(true);
    setError(null);
    try {
      await onRegister(event.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setRegistering(false);
    }
  }

  async function handleCancel() {
    setCancelling(true);
    setError(null);
    try {
      await onCancel(event.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCancelling(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${event.name}"?`)) return;
    setDeleting(true);
    setError(null);
    try {
      await onDelete(event.id);
    } catch (err) {
      setError((err as Error).message);
      setDeleting(false);
    }
  }

  const formattedDate = new Date(event.date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <article
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
      aria-label={`Event: ${event.name}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-gray-900">{event.name}</h2>
          <time
            dateTime={event.date}
            className="mt-1 block text-sm text-gray-500"
          >
            {formattedDate}
          </time>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          aria-label={`Delete ${event.name}`}
          className="shrink-0 rounded-md p-1 text-gray-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
        >
          {deleting ? '…' : '✕'}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700"
          aria-live="polite"
          aria-atomic="true"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9 6a3 3 0 1 1 6 0 3 3 0 0 1-6 0zM17.15 14a2 2 0 0 1-1.12 1.8A13.43 13.43 0 0 1 10 17a13.43 13.43 0 0 1-6.03-1.2A2 2 0 0 1 2.85 14C3.4 11.2 6.42 9 10 9s6.6 2.2 7.15 5z" />
          </svg>
          {event.registration_count}{' '}
          {event.registration_count === 1 ? 'registration' : 'registrations'}
        </span>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCancel}
            disabled={cancelling || event.registration_count === 0}
            aria-label={`Cancel registration for ${event.name}`}
            className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {cancelling ? 'Cancelling…' : 'Cancel Registration'}
          </button>
          <button
            type="button"
            onClick={handleRegister}
            disabled={registering}
            aria-label={`Register for ${event.name}`}
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            {registering ? 'Registering…' : 'Register'}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </article>
  );
}
