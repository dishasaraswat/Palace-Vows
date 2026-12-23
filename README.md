# Palace Vows — Plan • Cherish

Rajasthan-only wedding venue and vendor discovery.

## Demo Data
Running `npm run seed` populates idempotent demo users (`demo1@example.com`–`demo4@example.com`, password `Demo@12345`, with `demo4@example.com` blocked), enquiries, contact messages, and vendor applications. Demo data can be removed from the `/admin` panel or by deleting records with demo emails (`demo*@example.com`).

## Bulk Venue Import
Place venue image folders under `server/seed-images/<city-folder>/<Venue Name>/*.webp|jpg|jpeg|png` and run:
- `npm run import:venues -- --dry-run` (in PowerShell: `npm run import:venues "--" --dry-run`)
- Optional flags: `--city=jaipur`, `--limit=N`, `--dry-run`
- Also runnable via `npm run import:venues --prefix server` or `node server/src/scripts/importVenues.js`.
Images upload to Cloudinary (or `server/uploads` if Cloudinary env vars are unset) with up to 5 concurrent uploads, 1 retry on failure, and `importedFiles[]` tracking so re-runs skip already uploaded files.

## Share via ngrok (Single Port 5000)
1. Build the client bundle (`VITE_API_URL=/api`): `npm run build`
2. Start the single-port production server on port 5000:
   - PowerShell: `$env:NODE_ENV='production'; npm start`
   - Bash: `NODE_ENV=production npm start`
3. Expose port 5000 with ngrok: `ngrok http 5000`
`trust proxy` and CORS for `*.ngrok-free.app` / `*.ngrok.app` are enabled automatically.

## Security & Code Protection Note
Production client builds disable source maps, strip comments and console logs, minify/mangle JS, and guard against right-click/devtools shortcuts on public routes. However, front-end code delivered to a browser can never be fully hidden—all real secrets, API keys, and sensitive logic stay on the server.
