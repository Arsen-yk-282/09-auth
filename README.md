# 09-auth — NoteHub authentication and user profile

Next.js App Router project extending the previous NoteHub homework with cookie-based authentication, protected routes, user profile management, and note management.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment example:

```bash
cp .env.example .env.local
```

3. Set the application URL in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

4. Start the development server:

```bash
npm run dev
```

## Vercel environment variable

Add `NEXT_PUBLIC_API_URL` to the Vercel project settings. Its value must be the public URL of this deployed NoteHub application, for example:

```env
NEXT_PUBLIC_API_URL=https://your-09-auth-project.vercel.app
```

Redeploy after adding or changing the variable.

## Features

- Sign up and sign in through the NoteHub authentication API.
- Access and refresh cookies are handled by Next.js Route Handlers under `app/api`.
- Protected routes for `/notes` and `/profile`, with public routes for `/sign-in` and `/sign-up`.
- Session synchronization through AuthProvider and Zustand.
- Profile page and username editing.
- Notes list, filtering, search, pagination, note creation, and note preview.
- Note drafts persisted to localStorage with Zustand persist.
- Server API and client API modules are separated under `lib/api`.

The application uses the cookie-based backend at https://notehub-api.goit.study. The previous token-based NoteHub backend is not used in this homework.
