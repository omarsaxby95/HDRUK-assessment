# Event Registration — Full Stack Application

A full-stack event registration tool built with **Laravel 13** (API) and **Next.js 16** (SPA).
Internal users can view events, register for them, and cancel registrations in real time.

---

## Prerequisites

| Tool | Version |
|------|---------|
| PHP | 8.2+ |
| Composer | 2.x |
| Node.js | 18+ |
| npm | 9+ |

---

---

## Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Generate app key (first time only)
php artisan key:generate

# Run migrations
php artisan migrate

# (Optional) Seed with sample data
php artisan db:seed

# Start the API server
php artisan serve
```

API runs at: `http://localhost:8000`

---

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
node_modules/.bin/next dev --webpack
```

Frontend runs at: `http://localhost:3000`

---

## API Reference

### Events

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/events` | List all events (ordered by date) |
| `POST` | `/api/events` | Create a new event |
| `GET` | `/api/events/{id}` | Get a single event |
| `PUT/PATCH` | `/api/events/{id}` | Update an event |
| `DELETE` | `/api/events/{id}` | Delete an event |
| `POST` | `/api/events/{id}/register` | Increment registration count |
| `DELETE` | `/api/events/{id}/register` | Decrement registration count (min 0) |

### Request Body — Create/Update Event

```json
{
  "name": "Tech Summit",
  "date": "2026-09-15"
}
```
