# Мурас

Web client for Muras, the digital library of Central Asian cultural, historical and scientific heritage.
The backend lives in [salyamovss/Muras](https://github.com/salyamovss/Muras).

## Stack

React 19, TypeScript, Vite, React Router, TanStack Query, i18next. Styles are plain CSS modules
with design tokens in `src/shared/styles/tokens.css`. Fonts are Playfair Display and Inter, bundled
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
backend, create `.env.development.local` with `VITE_API_MOCKS=false`. Copy `.env.example` to
`.env.production.local` (or set the variables in CI) before `npm run build`.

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
