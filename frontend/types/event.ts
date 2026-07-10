export interface Event {
  id: number;
  name: string;
  date: string;
  registration_count: number;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
