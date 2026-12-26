# CT News

Hindi/English news platform with a React frontend, Express API, MongoDB, and a protected editorial workspace.

## Local development

Requires Node 20+ and MongoDB.

```sh
docker compose up -d
cd backend && cp .env.example .env && npm ci && npm run dev
cd frontend && npm ci && npm run dev
```

Set a unique `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 16 characters), and `JWT_SECRET` (at least 32 random characters) in `backend/.env`. The first API start creates the administrator. Do not run `npm run seed` against a production database: it replaces demo articles.

## Production deployment

The included production stack runs the public site behind nginx. MongoDB and the API are private Docker services; only nginx is exposed on `127.0.0.1:8080` for a host-level TLS proxy such as Caddy, nginx, or your cloud load balancer.

1. Provision a Linux host with Docker Compose and configure HTTPS/TLS at your public edge.
2. Copy `.env.production.example` to `.env.production`; use a password manager or secret manager to generate every value. Keep this file private. Database values must use only letters, numbers, hyphens, and underscores because they are embedded in the MongoDB connection URL.
3. Start the stack:

   ```sh
   docker compose --env-file .env.production -f docker-compose.production.yml up -d --build
   ```

4. Point your TLS proxy at `http://127.0.0.1:8080`, then verify `https://your-domain/healthz` and `https://your-domain/readyz`.
5. Sign in at `/wp-admin/login`, remove all demo articles, and publish real editorial content.

The production compose file uses durable Docker volumes for MongoDB and uploads. Back up both volumes off-host before launch and test restoring them. For high availability, replace the self-hosted MongoDB and upload volume with managed database and object-storage services.

## Operations checklist

- Configure DNS, HTTPS, firewall rules, and external uptime/error monitoring.
- Back up MongoDB and uploaded media daily; periodically perform a restore drill.
- Rotate `JWT_SECRET`, database credentials, and the admin password according to your security policy.
- Apply dependency and image updates regularly; the GitHub Actions workflow verifies builds, syntax, tests, and dependency advisories on every change.
- Keep the API private behind the included proxy. The production stack expects one TLS edge proxy plus nginx (`TRUST_PROXY_HOPS=2`); change this only if your proxy topology differs.

## Verification

```sh
cd backend && npm test && npm audit --audit-level=high
cd frontend && npm run build && npm audit --audit-level=high
docker compose --env-file .env.production -f docker-compose.production.yml config
```

Public API: `GET /api/news` (with category, state, district, country, world, format, media, cursor), `/breaking`, `/trending`, `/featured`, and `/:slug`.

### Separate frontend and API hosts

If the frontend and API are deployed to different domains (for example, two Render services), set `FRONTEND_ORIGIN` on the API to the exact frontend origin, such as `https://ct-news-frontend.onrender.com`. The API then permits credentialed requests only from that origin. Set `VITE_API_URL` during the frontend build to the API origin (for example `https://ct-news-backend.onrender.com`); see `frontend/.env.production.example`. Deploy both services with HTTPS.

Uploaded images are stored under `/uploads` on the API. When frontend and API use separate domains, `VITE_API_URL` is required so the frontend loads these images from the API rather than its own static host. The included Render Blueprint uses `UPLOAD_DIR=/var/data/uploads` with a persistent backend disk, so uploads survive redeploys. For an existing Render service, add a persistent disk mounted at `/var/data` and set that environment variable manually.

### Render and React Router

For a Render Static Site, add a **Rewrite** rule—not a redirect—from `/*` to `/index.html`. This is required for direct links and refreshes of routes such as `/wp-admin/login`. The included `render.yaml` configures this automatically for a Blueprint deployment.
