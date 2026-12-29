# AirVault API

Express API backed by MongoDB. Copy `.env.example` to `.env`, set a unique `JWT_SECRET`, configure `MONGODB_URI`, then run `npm install` and `npm run dev`.

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer JWT)

Public registration always creates a `trade` user. Admin role assignment must happen through a trusted database/admin process.
