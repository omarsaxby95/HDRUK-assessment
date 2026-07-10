import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import { EventList } from '@/components/EventList';
import * as apiModule from '@/lib/api';
import type { Event } from '@/types/event';

vi.mock('@/lib/api', () => ({
  api: {
    listEvents: vi.fn(),
    register: vi.fn(),
    cancelRegistration: vi.fn(),
    createEvent: vi.fn(),
    deleteEvent: vi.fn(),
  },
}));

const mockApi = apiModule.api as Record<string, ReturnType<typeof vi.fn>>;

const sampleEvents: Event[] = [
  {
    id: 1,
    name: 'Workshop A',
    date: '2026-09-01',
    registration_count: 10,
    created_at: '2026-07-01T00:00:00+00:00',
    updated_at: '2026-07-01T00:00:00+00:00',
  },
  {
    id: 2,
    name: 'Conference B',
    date: '2026-10-15',
    registration_count: 0,
    created_at: '2026-07-01T00:00:00+00:00',
    updated_at: '2026-07-01T00:00:00+00:00',
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  mockApi.listEvents.mockResolvedValue({ data: sampleEvents });
});

describe('EventList', () => {
  it('shows a loading skeleton on initial fetch', () => {
    mockApi.listEvents.mockImplementation(() => new Promise(() => {}));
    render(<EventList />);
    expect(screen.getByRole('status', { name: /loading events/i })).toBeInTheDocument();
  });

  it('renders events after successful fetch', async () => {
    await act(async () => {
      render(<EventList />);
    });
    expect(screen.getByText('Workshop A')).toBeInTheDocument();
    expect(screen.getByText('Conference B')).toBeInTheDocument();
  });

  it('shows an error state when fetch fails', async () => {
    mockApi.listEvents.mockRejectedValue(new Error('API down'));
    await act(async () => {
      render(<EventList />);
    });
    expect(screen.getByRole('alert')).toHaveTextContent('API down');
  });

  it('shows empty state when no events exist', async () => {
    mockApi.listEvents.mockResolvedValue({ data: [] });
    await act(async () => {
      render(<EventList />);
    });
    expect(screen.getByText(/no events yet/i)).toBeInTheDocument();
  });

  it('polls the API every 30 seconds', async () => {
    vi.useFakeTimers();
    try {
      await act(async () => {
        render(<EventList />);
        await vi.runAllTimersAsync();
      });
      expect(mockApi.listEvents).toHaveBeenCalledTimes(1);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(30_000);
      });
      expect(mockApi.listEvents).toHaveBeenCalledTimes(2);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(30_000);
      });
      expect(mockApi.listEvents).toHaveBeenCalledTimes(3);
    } finally {
      vi.useRealTimers();
    }
  });
});
