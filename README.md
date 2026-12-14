# MHDX Media website

Bilingual MHDX Media website with a Cloudflare-powered article CMS.

## Structure

- `dist/` — public website, articles index and admin UI
- `functions/` — Cloudflare Pages Functions API and article pages
- `migrations/` — D1 database schema and starter articles

## Cloudflare bindings

- D1 binding: `DB`
- R2 binding: `MEDIA`
- Secrets: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET`

Deploy with Cloudflare Pages using `dist` as the build output directory. No build command is required.
