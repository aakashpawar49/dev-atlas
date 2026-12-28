# 0006 — Hosting on GitHub Pages

Date: 2026-12-28
Status: accepted

## Context

Vercel (decision 0003) is blocked for us. The site is a static build, so any static host works. GitHub Pages is free for public repositories and needs no account or secret beyond the repository itself.

## Decisions

- The site is served at https://aakashpawar49.github.io/dev-atlas/. `npm run build:pages` builds it with the base path `/dev-atlas/`; `npm run build` still builds for the root of a domain.
- The `deploy` job in `.github/workflows/ci.yml` runs on pushes to `main`, after every check passes.
- Pages has no rewrites. The build copies `index.html` to `404.html`, so deep links such as `/dev-atlas/web-fundamentals/cors/14` load the app.
- Pages cannot send custom headers. The build puts the Content-Security-Policy and referrer policy from `vercel.json` into `<meta>` tags. `vercel.json` stays the source of truth, and `tests/deploy/headers.test.ts` still checks it.

## Consequences

- Deep links render normally but return HTTP status 404, so search engines and link previews may skip them.
- These headers are lost, because no `<meta>` form exists: `frame-ancestors`, `X-Content-Type-Options`, `Cross-Origin-Opener-Policy`, `Permissions-Policy` and the one-year `Cache-Control`. The site has no login or user data. A lesson that needs one of them needs a host with header support, such as Cloudflare Pages or Netlify.
- All project sites under `aakashpawar49.github.io` share one origin, and so share `localStorage`. The app's keys start with `dev-atlas:`.
- There are no preview deployments for branches.
