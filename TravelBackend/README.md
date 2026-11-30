# TravelBackend

Express + Sequelize + MySQL API for the Swagat Holidays frontend.

> **Deploying or updating on cPanel?** See [`../DEPLOYMENT.md`](../DEPLOYMENT.md) for the full frontend/backend deployment and update guide.

## Local development

```powershell
cd E:\swagat-holiday-bidhya\swagat-holiday-bidhya\TravelBackend
npm install
npm run dev
```

The local `.env` uses XAMPP MySQL settings. Do not upload it to the server — use the production values documented in `DEPLOYMENT.md` (especially `SECRET_KEY`, not `JWT_SECRET`).

Useful commands:

```powershell
npm start          # node server.js
npm run seed       # node scripts/seed.js
```

Health check: `GET /api/health`.
