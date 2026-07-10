import type { ApiResponse, Event } from '@/types/event';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message ?? 'Request failed');
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  listEvents(): Promise<ApiResponse<Event[]>> {
    return request('/events');
  },

  createEvent(data: Pick<Event, 'name' | 'date'>): Promise<ApiResponse<Event>> {
    return request('/events', { method: 'POST', body: JSON.stringify(data) });
  },

  updateEvent(id: number, data: Partial<Pick<Event, 'name' | 'date'>>): Promise<ApiResponse<Event>> {
    return request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },

  deleteEvent(id: number): Promise<void> {
    return request(`/events/${id}`, { method: 'DELETE' });
  },

  register(id: number): Promise<ApiResponse<Event>> {
    return request(`/events/${id}/register`, { method: 'POST' });
  },

  cancelRegistration(id: number): Promise<ApiResponse<Event>> {
    return request(`/events/${id}/register`, { method: 'DELETE' });
  },
};
