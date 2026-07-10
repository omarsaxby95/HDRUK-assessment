import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from '@/lib/api';

const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

function mockOk(body: unknown, status = 200) {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status,
    json: () => Promise.resolve(body),
  });
}

function mockError(body: unknown, status = 422) {
  mockFetch.mockResolvedValueOnce({
    ok: false,
    status,
    statusText: 'Unprocessable Entity',
    json: () => Promise.resolve(body),
  });
}

beforeEach(() => {
  mockFetch.mockReset();
});

describe('api.listEvents', () => {
  it('calls GET /events and returns the response', async () => {
    const payload = { data: [{ id: 1, name: 'Test', date: '2026-09-01', registration_count: 5 }] };
    mockOk(payload);

    const result = await api.listEvents();

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/events'),
      expect.objectContaining({ headers: expect.objectContaining({ Accept: 'application/json' }) }),
    );
    expect(result).toEqual(payload);
  });
});

describe('api.createEvent', () => {
  it('calls POST /events with the payload', async () => {
    const created = { data: { id: 2, name: 'New', date: '2026-10-01', registration_count: 0 } };
    mockOk(created, 201);

    const result = await api.createEvent({ name: 'New', date: '2026-10-01' });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/events'),
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ name: 'New', date: '2026-10-01' }) }),
    );
    expect(result).toEqual(created);
  });

  it('throws an error on non-ok response', async () => {
    mockError({ message: 'Validation failed' });

    await expect(api.createEvent({ name: '', date: '' })).rejects.toThrow('Validation failed');
  });
});

describe('api.register', () => {
  it('calls POST /events/:id/register', async () => {
    const updated = { data: { id: 1, registration_count: 6 } };
    mockOk(updated);

    await api.register(1);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/events/1/register'),
      expect.objectContaining({ method: 'POST' }),
    );
  });
});

describe('api.cancelRegistration', () => {
  it('calls DELETE /events/:id/register', async () => {
    const updated = { data: { id: 1, registration_count: 4 } };
    mockOk(updated);

    await api.cancelRegistration(1);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/events/1/register'),
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});

describe('api.deleteEvent', () => {
  it('calls DELETE /events/:id and handles 204', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, status: 204 });

    const result = await api.deleteEvent(1);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/events/1'),
      expect.objectContaining({ method: 'DELETE' }),
    );
    expect(result).toBeUndefined();
  });
});
