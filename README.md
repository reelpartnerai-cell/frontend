# ReelPartner.ai — Frontend

Next.js (App Router) · TypeScript strict · Tailwind · TanStack Query · React Hook Form + Zod. Deployed independently (e.g. Vercel); talks to the backend repo (`../backend`) over REST.

## Run
```bash
pnpm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
pnpm dev                     # http://localhost:3000   (admin: /admin/login)
```
Scripts: `lint`, `typecheck`, `test` (vitest), `build`, `start`.

## Notes
- Auth cookies are httpOnly and set by the API; the client only echoes the CSRF cookie in `X-CSRF-Token`. The admin guard in the UI is UX only — the API enforces access.
- Optional env: `NEXT_PUBLIC_BOOKING_URL` (shows "Book a meeting"), analytics IDs (each loaded only when set).
- Production: set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_APP_URL`; add the frontend origin to the backend `CORS_ORIGINS`; for subdomain cookies use `COOKIE_DOMAIN=.yourdomain` on the API.
- `/privacy` and `/terms` are templates — have them reviewed before launch.

## Not verified
Playwright browser e2e was not run (no browser available in this session); the flows were verified against the real API over HTTP and with component tests.
