'use client';

import { useEvents } from '@/hooks/useEvents';
import { EventCard } from '@/components/EventCard';
import { CreateEventForm } from '@/components/CreateEventForm';

export function EventList() {
  const { state, register, cancelRegistration, createEvent, deleteEvent } = useEvents();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Event Registrations</h1>
          <p className="mt-1 text-sm text-gray-500">Register or cancel your place at upcoming events.</p>
        </div>
      </div>

      <div className="mb-6">
        <CreateEventForm onCreate={createEvent} />
      </div>

      {state.status === 'loading' && (
        <div role="status" aria-label="Loading events" className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700"
        >
          <p className="font-semibold">Failed to load events</p>
          <p className="mt-1">{state.message}</p>
        </div>
      )}

      {state.status === 'success' && state.events.length === 0 && (
        <p className="py-16 text-center text-gray-400">No events yet. Create one above.</p>
      )}

      {state.status === 'success' && state.events.length > 0 && (
        <ul className="space-y-4">
          {state.events.map((event) => (
            <li key={event.id}>
              <EventCard
                event={event}
                onRegister={register}
                onCancel={cancelRegistration}
                onDelete={deleteEvent}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
