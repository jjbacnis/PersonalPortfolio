# PersonalPortfolio

## Authentication

Set `SECRETKEY` in the backend environment to a long, random secret before starting the API.
Do not commit the secret. The backend accepts new accounts at `POST /api/users` with matching
`password` and `confirmPassword` values, and signs users
in at `POST /api/auth/signin`; sign-in returns a short-lived JWT in the `token` response field.
The frontend stores that token in browser `localStorage` under `authToken`.

Creating, editing, or deleting projects, references, or services requires
`Authorization: Bearer <token>`. Editing or deleting users also requires this header;
user sign-up and read endpoints remain public. The frontend protects the Admin Dashboard,
adds the token to its API requests, and signs users out when their token expires.

New records store their creator's user ID, and the backend permits edits and deletes when
the signed-in user matches that ID or has the admin role. A public sign-up owns its own
user record. Existing records without a stored creator remain readable but can only be
edited or deleted by an admin; creator ownership cannot be inferred retroactively.

During local development, the Vite server proxies `/api` requests to `http://localhost:3000`.
Production builds use `VITE_API_URL` when the API is hosted on a different origin.

