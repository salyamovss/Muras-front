# Мурас

Web client for Aigine Heritage, the digital library of Central Asian cultural, historical and scientific heritage.
The backend lives in [salyamovss/Muras](https://github.com/salyamovss/Muras).

## Stack

React 19, TypeScript, Vite, React Router, TanStack Query, i18next. Styles are plain CSS modules
with design tokens in `src/shared/styles/tokens.css`. Fonts are Cormorant and Inter, bundled
from `@fontsource` so the site works without Google Fonts.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

The backend allows CORS from `http://localhost:3000`, so keep the dev server on that port.

## Environment

| Variable         | Purpose                                                        |
| ---------------- | -------------------------------------------------------------- |
| `VITE_API_URL`   | Backend base URL, e.g. `http://localhost:8080`                 |
| `VITE_API_MOCKS` | `true` serves the API from local fixtures, no backend needed   |

`.env.development` turns mocks on so the site runs right after cloning. To work against a real
backend, create `.env.development.local` with `VITE_API_MOCKS=false`.

`.env.production` leaves `VITE_API_URL` empty: in production the site and the API share one domain
and nginx sends the API paths to the backend (see below). Set `VITE_API_URL` only if the API lives
on another domain; then add the site's address to the backend's allowed CORS origins.

## Running with a local backend

1. In the backend repository start Postgres and MinIO with `docker compose up -d`, then run the
   Spring Boot app (it listens on `http://localhost:8080`).
2. Here: `echo VITE_API_MOCKS=false > .env.development.local` and `npm run dev`.
3. Sign in at `http://localhost:3000/admin/login`. Admins create and send materials, a superadmin
   reviews them in "Запросы на публикацию".

## Production build and deploy

The simplest way is the Docker setup in the backend repository (`Muras/deploy`), it builds this
repository with the `Dockerfile` here and serves it with nginx. The manual way is below.

```bash
npm ci
npm run build      # result in dist/
```

`dist/` is plain static files. On a Linux host:

1. Copy `dist/` to the server, e.g. `rsync -a --delete dist/ server:/var/www/muras/`.
2. Use [`deploy/nginx.conf`](deploy/nginx.conf) as the site config (change `server_name` and the
   paths), then `sudo nginx -t && sudo systemctl reload nginx`. It serves the site, falls back to
   `index.html` for client-side routes and proxies `/api`, `/auth` and `/users` to the backend on
   `127.0.0.1:8080`, with uploads up to 2 GB.
3. Set the backend's allowed origins to the site address, e.g.
   `CORS_ALLOWEDORIGINS=https://aigineheritage.org`. Browsers send an `Origin` header with every POST, and
   the backend rejects origins it doesn't know even on the same domain.
4. For HTTPS, get a certificate with certbot (`sudo certbot --nginx -d aigineheritage.org`).

To release a new version, build again and copy `dist/` over the old one. Old asset files can be
deleted, `index.html` is never cached so visitors get the new version on the next page load.

## Editing site texts

- Interface labels: `src/shared/i18n/locales/{ky,ru,en}.json`.
- About, Contacts, Support and Terms pages: `src/pages/info/content.ts`. The current texts are
  drafts; values in square brackets (email, phone, address) are placeholders to replace.

## Viewing files

PDFs are drawn with pdf.js (the backend forbids embedding its responses in frames). Images, audio
and video use the browser's own players. For "view only" materials the download button is hidden
and the players' download menu is turned off; the file is still sent to the browser to show it, so
this is a deterrent, not protection.

## Scripts

- `npm run dev` starts the dev server
- `npm run build` type-checks and builds into `dist/`
- `npm run preview` serves the built app
- `npm run lint` runs oxlint
- `npm run format` runs Prettier on `src/`

## Project structure

```
src/
  app/          app entry: providers, router, query client
  layouts/      page shells (public site header and footer)
  pages/        one folder per route; page-only components live next to the page
  features/     domain code grouped by entity: API calls, query hooks, types, components
  shared/
    api/        fetch wrapper, Spring page helpers, mock handlers and fixtures
    config/     env variables and route paths
    i18n/       interface translations (ky, ru, en)
    lib/        small helpers
    styles/     design tokens and base styles
    ui/         reusable UI components
```

Rules of thumb:

- Pages compose features; features don't import from pages.
- Every backend call goes through `shared/api/http.ts`, so auth headers, errors and mocks are
  handled in one place.
- Interface text lives in `shared/i18n/locales/*.json`. Material content comes from the API in
  ky, ru and en and is picked by the current interface language with a fallback.

## Mocks

When `VITE_API_MOCKS=true`, requests are answered by `src/shared/api/mock/index.ts` using the
fixtures next to it. Add a handler there when a new endpoint is wired up before the backend has it.
The mock module is loaded lazily, so browsers only download it when mocks are on.
