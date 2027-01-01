# AirVault API

Express API backed by MongoDB. Copy `.env.example` to `.env`, set a unique `JWT_SECRET`, configure `MONGODB_URI`, then run `npm install` and `npm run dev`.

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer JWT)
- `PATCH /api/auth/me` (Bearer JWT)
- `GET /api/admin/users` (Admin Bearer JWT)
- `PATCH /api/admin/users/:id` (Admin Bearer JWT)

Run tests with `npm test`. Public registration always creates a `trade` user. Run `npm run seed:admin` (or `npm run seed:admin -- user@example.com`) locally to create or promote an admin account.
