# AirVault

MERN foundation for the AirVault omnichannel HVAC and refrigeration trade parts platform for Advanced Air Parts Pty Ltd.

## Project structure

- `frontend/` — React, React Router, Tailwind CSS public website, user panel, web admin starter workspace, and shared UI (`Header`, `Footer`, `Button`, `Input`, `Modal`).
- `backend/` — Express REST API, MongoDB connection and `User` model, JWT authentication, CORS, rate limiting, and health endpoint.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and a running MongoDB instance.

1. Ensure dependencies are installed in both `backend/` and `frontend/` (`npm install`), and copy `backend/.env.example` → `backend/.env` (with a 32+ char `JWT_SECRET`) and `frontend/.env.example` → `frontend/.env`.
2. Start both frontend and backend together in one terminal from the root folder:

   ```bash
   npm run dev
   ```

   Or run them in separate terminals (`cd backend && npm run dev` and `cd frontend && npm run dev`).

The frontend runs at `http://localhost:5173` (pointing to `http://localhost:5000/api`); the API runs at `http://localhost:5000`. The health endpoint is `GET /api/health`.

## Authentication endpoints

- `POST /api/auth/register` — create a trade account. Public registration cannot assign the admin role.
- `POST /api/auth/login` — return a signed JWT and user profile.
- `GET /api/auth/me` — return the signed-in profile (`Authorization: Bearer <token>`).

The admin workspace is at `/admin` and requires a user whose MongoDB role is `admin`. Create or promote admin accounts through a trusted database/admin process; there is no public admin registration route.
