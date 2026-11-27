# PersonalPortfolio

## Authentication

Set `SECRETKEY` in the backend environment to a long, random secret before starting the API.
Do not commit the secret. The backend accepts new accounts at `POST /api/users` and signs users
in at `POST /api/auth/signin`; sign-in returns a short-lived JWT in the `token` response field.
The frontend stores that token in browser `localStorage` under `authToken`.

During local development, the Vite server proxies `/api` requests to `http://localhost:3000`.
Production builds use `VITE_API_URL` when the API is hosted on a different origin.

