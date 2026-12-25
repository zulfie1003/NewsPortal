# Bharat Drishti (demo content only)
Needs Node 20+ and MongoDB (`docker compose up -d`).

    cd backend && npm install && cp .env.example .env && npm run seed && npm run dev
    cd frontend && npm install && npm run dev      # http://127.0.0.1:5173

`npm run seed` deletes and recreates demo articles only.

API: GET /api/news (category, state, district, country, world=1, cursor),
/api/news/breaking, /trending, /featured, /:slug

The API runs on port 5001 by default (port 5000 is commonly reserved by AirPlay on macOS).
To use another API address, set `VITE_API_PROXY_TARGET` in `frontend/.env`.

Test: open http://127.0.0.1:5001/api/news/breaking, then the site.

## Admin login

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 10 characters), and a random `JWT_SECRET` (at least 32 characters) in `backend/.env` before starting the API. The first API start creates that admin account. Open `/wp-admin/login` to sign in. Change the example password before deploying.

Authenticated admins can manage articles at `/wp-admin/articles`: create, edit, save drafts, publish, unpublish, and delete posts. They can upload featured images and galleries (JPG, PNG, WebP, GIF; 50 MB maximum), and can attach YouTube, Instagram, or Facebook links for videos, shorts, and live posts. All writing and image-upload endpoints require an admin token; public visitors can only read published articles.

Not built yet: search, geolocation,
preferences, language switch, weather, district selector, SEO/sitemap, caching.
