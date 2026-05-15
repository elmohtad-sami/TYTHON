# TicketFlow Pro

TicketFlow Pro is a MERN-style support dashboard with JWT authentication, protected routes, ticket listing, and ticket status updates.

## Project Structure

- `client/` - React + Vite frontend
- `server/` - Express + PostgreSQL backend

## Prerequisites

- Node.js 18 or newer
- PostgreSQL database or Supabase Postgres connection

## Installation

Install dependencies for both apps:

```bash
npm install
cd client
npm install
cd ..\server
npm install
```

## Environment Variables

Create a `.env` file in `server/` with your database and JWT values.

Example:

```env
PORT=5000
JWT_SECRET=your_super_secret_key
DATABASE_URL=your_postgres_connection_string
```

If you prefer individual database fields, `server/config/db.js` also supports:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=ticketflow
DB_PASSWORD=your_password
DB_PORT=5432
```

## Seed the Database

From the `server/` folder, run:

```bash
node seed.js
```

The seed script creates default users and sets the default password to `admin123`.

## Start the Servers

Run the backend:

```bash
cd server
npm start
```

Run the frontend:

```bash
cd client
npm run dev
```

## Available Scripts

From the repository root:

```bash
npm run dev
npm run start
```

These commands proxy to the frontend and backend package scripts defined in the root `package.json`.

## Authentication

- Login stores a JWT token in `localStorage`.
- Protected dashboard routes redirect to `/login` when no token is present.
- Logging out clears the stored token and user data.

## API Overview

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/tickets`
- `PATCH /api/tickets/:id`
