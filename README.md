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

## Project image uploads

The Projects form in the Admin Dashboard accepts either an image link or an uploaded file. Uploads go to `POST /api/images` (multipart field `image`, requires `Authorization: Bearer <token>`). The API accepts JPG, PNG, WebP or GIF files up to 5 MB, checks the file's real contents (not just its extension), fixes rotation, scales the longest side down to 1600 px, strips EXIF metadata, converts it to WebP, and stores it in MongoDB's `images` collection. The project's `image` field then holds the relative path `/api/images/<id>`, which is served publicly with long-lived cache headers.

Images are stored in the database rather than on disk because hosts like Render use an ephemeral filesystem. When a project's image is replaced or removed, or the project is deleted, its uploaded image is deleted too. Pasted external links are left untouched.
