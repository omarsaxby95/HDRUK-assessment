'use client';

import { useCallback, useEffect, useReducer } from 'react';
import { api } from '@/lib/api';
import type { Event } from '@/types/event';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; events: Event[] }
  | { status: 'error'; message: string };

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; events: Event[] }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'UPDATE_EVENT'; event: Event }
  | { type: 'ADD_EVENT'; event: Event }
  | { type: 'REMOVE_EVENT'; id: number };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { status: 'loading' };
    case 'FETCH_SUCCESS':
      return { status: 'success', events: action.events };
    case 'FETCH_ERROR':
      return { status: 'error', message: action.message };
    case 'UPDATE_EVENT':
      if (state.status !== 'success') return state;
      return {
        ...state,
        events: state.events.map((e) => (e.id === action.event.id ? action.event : e)),
      };
    case 'ADD_EVENT':
      if (state.status !== 'success') return state;
      return { ...state, events: [...state.events, action.event] };
    case 'REMOVE_EVENT':
      if (state.status !== 'success') return state;
      return { ...state, events: state.events.filter((e) => e.id !== action.id) };
    default:
      return state;
  }
}

const POLL_INTERVAL_MS = 30_000;

export function useEvents() {
  const [state, dispatch] = useReducer(reducer, { status: 'idle' });

  const fetchEvents = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const res = await api.listEvents();
      dispatch({ type: 'FETCH_SUCCESS', events: res.data });
    } catch (err) {
      dispatch({ type: 'FETCH_ERROR', message: (err as Error).message });
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    const id = setInterval(fetchEvents, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchEvents]);

  const register = useCallback(
    async (id: number) => {
      const res = await api.register(id);
      dispatch({ type: 'UPDATE_EVENT', event: res.data });
    },
    [],
  );

  const cancelRegistration = useCallback(
    async (id: number) => {
      const res = await api.cancelRegistration(id);
      dispatch({ type: 'UPDATE_EVENT', event: res.data });
    },
    [],
  );

  const createEvent = useCallback(async (data: Pick<Event, 'name' | 'date'>) => {
    const res = await api.createEvent(data);
    dispatch({ type: 'ADD_EVENT', event: res.data });
  }, []);

  const deleteEvent = useCallback(async (id: number) => {
    await api.deleteEvent(id);
    dispatch({ type: 'REMOVE_EVENT', id });
  }, []);

  return { state, register, cancelRegistration, createEvent, deleteEvent };
}
