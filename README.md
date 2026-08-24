# LSESU Effective Altruism — Certificate & Projects Site

A self-hosted certificate verification and cohort-projects site for the AI and
Governance Fellowship, run by LSESU Effective Altruism.

This is a full rebuild of the original Base44 app, with the Base44 platform
removed entirely. It's now a plain **Vite + React** frontend backed by a small
**Node/Express** API, storing data in a JSON file on disk. There are no
external accounts, subscriptions, or hosted services required — it runs
anywhere Node.js runs.

## How it's put together

```
├── server/              Express API (Certificates, Projects, admin auth, uploads)
│   ├── index.js          entrypoint
│   ├── db.js              tiny JSON file "database"
│   ├── auth.js             signed admin session tokens
│   ├── routes/             /api/entities, /api/admin, /api/upload
│   ├── data/db.json        created automatically on first run (gitignored)
│   └── uploads/             uploaded PDFs/images live here (gitignored)
├── src/                  React frontend (Vite)
│   ├── api/base44Client.js   talks to the Express API — same shape as
│   │                          the old Base44 SDK calls, so the rest of the
│   │                          app didn't need rewriting
│   ├── pages/                Home, Verify, CohortProjects, ProjectDetail,
│   │                          Admin, AdminProjects
│   └── components/           certificate/project forms, tables, shadcn/ui
└── public/                lsesu-ea-logo.png goes here (see below)
```

## Prerequisites

- Node.js 18 or later
- npm

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env`:

- `ADMIN_PASSWORD` — the password used to access `/Admin` and `/AdminProjects`.
  **Change this from the default.**
- `ADMIN_TOKEN_SECRET` — a long random string used to sign admin session
  tokens. Generate one with `openssl rand -hex 32`.
- `PORT` — port the API server runs on (default `8787`).
- `PUBLIC_BASE_URL` — the public URL of the API server, used to build links
  to uploaded files (e.g. `https://api.yourdomain.org`).
- `VITE_API_BASE_URL` — the URL the *frontend* uses to reach the API. In
  development this is usually `http://localhost:8787`. In production, point
  it at wherever you deploy the API (see below).

## 3. Add your logo (optional but recommended)

Drop your LSESU EA logo at `public/lsesu-ea-logo.png`. If it's missing, the
header simply omits the image — nothing breaks.

## 4. Run it locally

Two processes: the API server and the Vite dev server.

```bash
npm run dev:all
```

This runs both concurrently (API on `:8787`, frontend on `:5173`). Visit
`http://localhost:5173`.

Or run them separately in two terminals:

```bash
npm run server   # API on :8787
npm run dev      # frontend on :5173
```

## 5. Build for production

```bash
npm run build
```

This outputs static files to `dist/`. Serve that folder with any static file
host (nginx, Caddy, Netlify, etc.) — it's a normal single-page app, so make
sure your host rewrites unknown paths back to `index.html`.

The API server is separate and long-running — deploy it like any Node app:

```bash
npm run server
```

(For real deployment, run it under a process manager such as `pm2` or
`systemd`, and put nginx/Caddy in front of it for TLS.)

Set `VITE_API_BASE_URL` (at build time) to wherever that server is publicly
reachable, and `PUBLIC_BASE_URL` (in the server's `.env`) to the same value,
so uploaded file links resolve correctly.

## How the pieces work

- **Certificates & Projects** are stored in `server/data/db.json`, created
  automatically on first run. It's a flat file — fine for a society's data
  volumes, and there's nothing to install or configure (no database server).
- **Admin login** (`/Admin`, `/AdminProjects`) checks the password against
  `ADMIN_PASSWORD` and, if correct, issues a signed session token (stored in
  the browser's `sessionStorage`). That token is required for anything that
  creates, edits, or deletes data — the public verification and projects
  pages remain read-only and open to everyone, same as before.
- **File uploads** (certificate PDFs, project thumbnails/galleries) are
  saved to `server/uploads/` and served back at `/uploads/<filename>`.
- **Routing** is plain `react-router-dom` — no build-time page registry, just
  the routes listed in `src/App.jsx`.

## Backing up your data

Everything that matters lives in two places:

- `server/data/db.json` — certificates and projects
- `server/uploads/` — uploaded files

Back both of these up regularly (a simple cron job with `rsync` or a nightly
copy to cloud storage is enough for a site this size).

## Migrating from the old Base44 app

If you have certificates/projects already issued on Base44, export them
(Base44's dashboard should offer a CSV/JSON export) and either:

- write a one-off script that POSTs each record to `/api/entities/Certificate`
  and `/api/entities/Project` (include your `ADMIN_TOKEN_SECRET`-signed token
  in the `Authorization: Bearer <token>` header), or
- hand-edit `server/data/db.json` directly before first starting the server —
  it's just `{ "Certificate": [...], "Project": [...] }`.

Existing verification URLs (`/Verify?id=AIGF-...`) will keep working as long
as the `credential_id` values match.
