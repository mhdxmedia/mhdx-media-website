# Cloudflare Pages setup

1. Create a Cloudflare Pages project and connect this GitHub repository.
2. Framework preset: `None`.
3. Build command: leave empty.
4. Build output directory: `dist`.
5. Create a D1 database and bind it to the Pages project as `DB`.
6. Run `migrations/0001_init.sql` in the D1 Console.
7. Create a free Cloudinary account and add these environment variables to the Pages project:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET` (encrypted)
8. Add encrypted environment variables for both Production and Preview:
   - `ADMIN_USERNAME=mhdxmedia`
   - `ADMIN_PASSWORD=mhdxmedia`
   - `SESSION_SECRET=<a long random value>`
9. Redeploy the project.

The public articles page is `/articles/` and the admin panel is `/admin/`.

The requested starter password is intentionally not committed to GitHub. It exists only as an encrypted Cloudflare variable. Change it to a stronger password after the first login.
