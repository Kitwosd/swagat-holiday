# Deployment & Update Guide — cPanel

This project has two parts:

| Part | Local folder | Lives on cPanel at | Served as |
|---|---|---|---|
| Frontend | `Travels/` | `public_html/` (or the domain/subdomain document root) | Static React/Vite `dist` files |
| Backend | `TravelBackend/` | A cPanel **Node.js App** directory (e.g. `/home/USER/travelbackend`) | Express API at `/api/...` |
| Database | — | cPanel MySQL database | Connected by Sequelize |

> **You already have both deployed.** Follow **Part 2 — Updating an existing deployment** for normal updates. Part 1 is only for reference/first install.

---

## 0. Read this first — the 5 rules that cause most failures

1. **Frontend env is build-time only.** `import.meta.env.VITE_API_URL` is replaced while running `npm run build` on your computer. Changing `.env` on cPanel does **not** change the already-built JavaScript.
2. **`Travels/.env.production` overrides `Travels/.env`** during `npm run build`. If you edit only `.env` and rebuild, production still uses the old value.
3. **Upload the contents of `Travels/dist`, not the `dist` folder itself**, and not `frontend.zip`/`backend.zip` from this repo (those archives were made on Windows and include `node_modules`). `index.html` must be directly in `public_html`.
4. **Never overwrite the server `.env` with your local `.env`.** Local DB settings are XAMPP/`localhost`; production must use the cPanel MySQL user/password.
5. The backend reads **`SECRET_KEY`**, not `JWT_SECRET`. Your local `TravelBackend/.env` uses `JWT_SECRET`, so that variable is ignored and a default JWT secret is used.

Also keep this SPA rewrite in `public_html/.htaccess`, or direct links like `/admin/login` and `/trip/...` will 404:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

---

## Part 1 — First-time setup (reference only)

### 1.1 MySQL database

cPanel → **MySQL Databases**:

1. Create database, e.g. `USER_travels`.
2. Create a database user with a strong password.
3. Add the user to the database with **ALL PRIVILEGES**.
4. Use `DB_HOST=localhost`, `DB_PORT=3306`.

### 1.2 Node.js application

cPanel → **Setup Node.js App** (Node.js Selector):

- Node version: **20 or 22**
- Application mode: **Production**
- Application root: `/home/USER/travelbackend`
- Application URL: your API subdomain/path (ideally `api.yourdomain.com`)
- Startup file: `server.js`
- Create, then **Run npm install**.

Upload the backend source (not `node_modules`, not your local `.env`) plus this seed-data folder, because `scripts/seed.js` imports it:

```text
/home/USER/Travels/package.json          <- must contain "type": "module"
/home/USER/Travels/src/data/tripsData.js
/home/USER/Travels/src/data/destinationsData.js
/home/USER/Travels/src/data/activitiesData.js
```

Without those files, seeding is skipped and the site has no trips/content.

### 1.3 Frontend

Build locally, upload `dist/*` into `public_html/`, keep `.htaccess`, enable SSL.

---

## Part 2 — Updating an existing deployment

### Step 1 — Pre-flight (do this before changing anything)

1. Note the live URLs:
   - Frontend: `https://www.yourdomain.com`
   - API health: `https://api.yourdomain.com/api/health` (or whatever your app URL is)
2. Open the live frontend, DevTools → Network, and note which API host the JS calls.
3. **Backups in cPanel:**
   - **Frontend:** File Manager → `public_html` → select all → **Compress** → download the zip. Keep a copy of `.htaccess`.
   - **Backend:** File Manager → your Node app folder → Compress → download.
   - **Database:** phpMyAdmin → select the DB → **Export** → Quick → download `.sql`.
   - **Env:** download/copy `/home/USER/travelbackend/.env` to a safe place.

> There is no true zero-downtime update on shared cPanel. Do this in a low-traffic window.

---

### Step 2 — Build the new frontend locally

On Windows PowerShell:

```powershell
cd E:\swagat-holiday-bidhya\swagat-holiday-bidhya\Travels
```

Check `Travels\.env.production` first:

```env
VITE_API_URL=https://api.swagattravel.com/api
```

- It **must include `/api`** because `src/services/api.js` appends `/auth/login`, `/trips`, etc.
- Use `.env.production` for production. `.env` alone is not enough.

Then build:

```powershell
npm ci
npm run build
```

> If `npm ci` fails because the lockfile is out of sync, run `npm install` once and commit the updated `package-lock.json`, then use `npm ci`.

Verify the built JavaScript contains the correct API URL:

```powershell
Select-String -Path dist\assets\index-*.js -Pattern 'api\.swagattravel\.com'
```

You should see a minified line containing `https://api.swagattravel.com/api`. If it shows `localhost:5000` or the old host, fix `.env.production` and rebuild.

---

### Step 3 — Upload the new frontend

1. cPanel File Manager → `public_html`.
2. **Keep** `.htaccess`. If you want a clean deploy, delete the other old files and folders, then upload the **contents** of `Travels/dist` and extract here.
3. Result must look like:

   ```text
   public_html/
     index.html
     .htaccess
     favicon.svg
     icons.svg
     nepal-map.webp
     assets/
       index-<new-hash>.js
       index-<new-hash>.css
       logo-<hash>.jpeg
       ...
   ```

4. Do **not** upload `Travels/frontend.zip` from this repo — it is ~56 MB and contains `node_modules`, not just `dist`.
5. If you uploaded over the old files instead of deleting first, after verifying the site works, remove stale hashed files under `assets/` that are not referenced by the new `index.html`.
6. Browser: hard refresh (`Ctrl+F5`) or test in incognito. Hash-named files mean old JS/CSS can otherwise stay cached.

---

### Step 4 — Upload the new backend source

1. cPanel File Manager → go to your Node app root, e.g. `/home/USER/travelbackend`.
2. Upload/overwrite these from `TravelBackend/`:

   ```text
   server.js
   package.json
   package-lock.json
   config/
   controllers/
   middlewares/
   models/
   routes/
   services/
   utils/
   scripts/
   ```

3. **Do not** overwrite the existing `.env` on the server.
4. **Do not** upload local `node_modules` — they were installed on Windows and must be installed on Linux by cPanel.
5. Update the seed-data sibling folder too (`/home/USER/Travels/package.json` and `src/data/*.js`) if trip/destination/activity data changed.

---

### Step 5 — Install dependencies and restart the Node app

If `package.json` or `package-lock.json` changed:

- cPanel → **Setup Node.js App** → your app → **Run npm install**, or
- SSH:

  ```bash
  cd ~/travelbackend
  npm ci --omit=dev
  ```

Then click **Restart** in the Node app UI. On startup `server.js` runs:

- `connectDB()`
- `sequelize.sync()`
- `seedDatabase()` → this calls `sequelize.sync({ alter: true })`, so new model columns are added
- seed data import from `../Travels/src/data/*.js`

If seeding fails, open the app logs. If the error is about importing `../../Travels/src/data/...`, fix the sibling folder from Step 4 and run manually:

```bash
cd ~/travelbackend
node scripts/seed.js
```

---

### Step 6 — Update environment variables correctly

Use cPanel **Node.js App → Environment Variables** and also keep the app-root `.env` in sync. Set production values only:

```env
NODE_ENV=production
PORT=<leave as cPanel assigns, or the port cPanel gave you>
DB_HOST=localhost
DB_PORT=3306
DB_USER=<cpanel_mysql_user>
DB_PASSWORD=<cpanel_mysql_password>
DB_NAME=<cpanel_mysql_database>
SECRET_KEY=<long-random-production-string>
JWT_EXPIRES_IN=7d
CLIENT_URL=https://www.yourdomain.com
CLOUDINARY_CLOUD_NAME=<needed only for admin image uploads>
CLOUDINARY_API_KEY=<needed only for admin image uploads>
CLOUDINARY_API_SECRET=<needed only for admin image uploads>
```

Important:

- Use `SECRET_KEY`. `JWT_SECRET` is ignored by `config/jwt.js`.
- Changing values in the cPanel UI requires **Restart**.
- `dotenv` does not override variables already set by cPanel, so the UI values win. That is fine — just make both match.
- `config/db.js` prints `DB_HOST`, `DB_USER`, `DB_NAME` on startup; use the log to confirm the app sees the right database.
- `CORS` is currently `origin: '*'`, so you do not need to whitelist the frontend, but both sites must be HTTPS.

---

### Step 7 — Verify after the update

Check all of these:

1. `https://api.yourdomain.com/api/health` returns `{"status":"ok",...}`.
2. Frontend `https://www.yourdomain.com/` loads with no blank page.
3. Direct link `/admin/login` works after refresh (proves `.htaccess` is correct).
4. DevTools Network: no `404` for `/assets/...`, no CORS errors, API calls go to the intended host.
5. Admin login works; try one small create/update/delete.
6. Submit one contact/inquiry form.
7. If Cloudinary is configured, test an admin image upload.
8. Check Node app logs for errors after a few real requests.

Default seeded admin accounts (change passwords after login):

```text
admin@travels.com      / adminpassword123
admin@swagatholidays.com / adminpassword123
admin@agaaman.com      / admin123456
```

---

### Step 8 — Rollback if something breaks

1. Frontend: restore the `public_html` zip from Step 1, including the old `.htaccess`.
2. Backend: restore the backend zip and the saved `.env`.
3. Database: import the `.sql` export only if data was damaged.
4. Restart the Node app and hard-refresh the browser.

---

## Part 3 — Environment variable reference

### Frontend (`Travels/.env.production`)

| Variable | Example | Notes |
|---|---|---|
| `VITE_API_URL` | `https://api.swagattravel.com/api` | Include `/api`. Baked at build time. `.env.production` wins over `.env`. |

### Backend (cPanel Node app UI + `/home/USER/travelbackend/.env`)

| Variable | Required | Notes |
|---|---|---|
| `NODE_ENV` | Yes | `production` on server |
| `PORT` | Usually injected | Use the port cPanel assigns; do not hardcode a random one |
| `DB_HOST` | Yes | Usually `localhost` |
| `DB_PORT` | Yes | `3306` |
| `DB_USER` | Yes | cPanel MySQL user |
| `DB_PASSWORD` | Yes | cPanel MySQL password — not the local empty password |
| `DB_NAME` | Yes | cPanel database name |
| `SECRET_KEY` | Yes | JWT signing secret. **`JWT_SECRET` is ignored** |
| `JWT_EXPIRES_IN` | No | Defaults to `7d` |
| `CLIENT_URL` | No | Currently unused by code, keep for consistency |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Needed by `POST /api/upload` |
| `CLOUDINARY_API_KEY` | For uploads | Needed by `POST /api/upload` |
| `CLOUDINARY_API_SECRET` | For uploads | Needed by `POST /api/upload` |

---

## Part 4 — Troubleshooting

| Problem | Fix |
|---|---|
| Blank frontend / assets 404 | `index.html` must be at `public_html` root; check `base: '/'` in `vite.config.js`; re-upload `dist/*` |
| Deep link 404 on refresh | Restore `.htaccess` SPA rewrite |
| Frontend still calls old API | You edited `.env`, not `.env.production`, or forgot to rebuild/re-upload `dist` |
| Env changed on cPanel but no effect | Restart Node app; for frontend, rebuild locally |
| Backend DB connection fails | Check cPanel MySQL user privileges and that `.env` is not still the local XAMPP version |
| Admin login works locally but not server | Check `SECRET_KEY`; tokens signed with different secrets across deploys |
| API 404 at `/api/health` | Your cPanel app may expose a path prefix; test the exact app URL and align `VITE_API_URL` or configure a reverse proxy/subdomain |
| Seeding skipped / empty site | Upload `/home/USER/Travels/package.json` (`"type": "module"`) and `src/data/*.js`; run `node scripts/seed.js` |
| `npm install` fails on cPanel | Select Node 20/22; delete Windows `node_modules`; use cPanel's install button or SSH `npm ci --omit=dev` |
| Local `npm install` fails with `ERESOLVE` about `vite-plugin-cloudflare-tunnel` | That plugin only supports Vite 4/5/7. Remove it from `Travels/package.json` and remove `cloudflareTunnel()` from `vite.config.js`, then run `npm install` and rebuild. Do not use `--force`/`--legacy-peer-deps`. |
| `npm ci` fails with `EPERM unlink ...cloudflared.exe` | A dev tunnel is still running. Stop the `cloudflared` process, delete `Travels/node_modules/.cloudflared-*`, then rerun `npm ci`. |
| Mixed content / CORS in browser | Use HTTPS for both frontend and API; confirm health endpoint over HTTPS |

---

## Part 5 — Command cheat sheet

Local (Windows PowerShell):

```powershell
cd E:\swagat-holiday-bidhya\swagat-holiday-bidhya\Travels
npm ci
npm run build
Select-String -Path dist\assets\index-*.js -Pattern 'api\.swagattravel\.com'
```

Server (SSH, after uploading backend):

```bash
cd ~/travelbackend
npm ci --omit=dev
node scripts/seed.js
# then Restart the app in cPanel
```

Quick health test:

```bash
curl https://api.swagattravel.com/api/health
```
