# Deployment Guide

This project deploys as three managed services:

| Service | Platform | Root |
|---|---|---|
| Web frontend | Vercel | `frontend/` |
| REST API | Render (Web Service) | `backend/` |
| Database | MongoDB Atlas | — |

Resume files use Cloudinary when credentials are present. Without Cloudinary the API falls back to local disk, which is fine for development but **not durable on Render** (its filesystem is ephemeral). Configure Cloudinary for production.

---

## 1. Prerequisites

- A GitHub repository containing this project (already set to `origin`).
- A [MongoDB Atlas](https://www.mongodb.com/atlas) account.
- A [Render](https://render.com) account.
- A [Vercel](https://vercel.com) account.
- Optional: a [Cloudinary](https://cloudinary.com) account for durable resume storage.

---

## 2. MongoDB Atlas

1. Create a free **M0** cluster.
2. **Database Access → Add New Database User** with a strong password.
3. **Network Access → Add IP Address**:
   - For the first deploy you can allow `0.0.0.0/0`, then restrict it later.
   - Render outbound IPs are not static on the free plan, so `0.0.0.0/0` is common for demos.
4. **Connect → Drivers** and copy the connection string:
   ```text
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/placement_portal?retryWrites=true&w=majority
   ```
5. URL-encode special characters in the password (for example `@` → `%40`).

---

## 3. Cloudinary (recommended for production)

1. Create a Cloudinary account and open the **Dashboard**.
2. Copy **Cloud name**, **API key**, and **API secret**.
3. Set these on Render:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
4. If `CLOUDINARY_CLOUD_NAME` is missing or still starts with `your_`, the API uses local uploads automatically.

---

## 4. Deploy the API on Render

### Option A — Blueprint (recommended)

The repository includes [`render.yaml`](../render.yaml). On Render:

1. **New → Blueprint** and select the repository.
2. Render reads `render.yaml` and creates the `placehub-api` web service.
3. Fill the environment variables marked `sync: false`:
   - `MONGO_URI`
   - `JWT_SECRET` (long random string, e.g. 40+ characters)
   - `CLIENT_URL` (your Vercel URL, added after the frontend is deployed)
   - `SERVER_URL` (the Render service URL, e.g. `https://placehub-api.onrender.com`)
   - `CLOUDINARY_*` (optional)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_SEED_PASSWORD` (optional)
4. Deploy.

### Option B — Manual web service

1. **New → Web Service** and connect the repository.
2. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add the environment variables from the table below.
4. Deploy and wait for `MongoDB connected` and `Server running on port ...` in the logs.

### Backend environment variables

| Variable | Required | Example / notes |
|---|---|---|
| `MONGO_URI` | yes | Atlas connection string |
| `JWT_SECRET` | yes | Long random secret |
| `JWT_EXPIRES_IN` | no | `7d` |
| `CLIENT_URL` | yes | `https://your-app.vercel.app` |
| `SERVER_URL` | yes for local uploads | `https://placehub-api.onrender.com` |
| `CLOUDINARY_CLOUD_NAME` | no | Real cloud name |
| `CLOUDINARY_API_KEY` | no | |
| `CLOUDINARY_API_SECRET` | no | |
| `ADMIN_EMAIL` | no | Admin seed account |
| `ADMIN_PASSWORD` | no | Admin seed password |
| `DEMO_SEED_PASSWORD` | no | Password for demo accounts |
| `PORT` | no | Render sets this automatically |

> Never commit `.env`. The repository ignores it.

### Seed the admin account (optional)

After the first deploy, open the Render **Shell** (or run locally against the same Atlas database):

```bash
npm run seed:admin
```

`seed:admin` creates or updates the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

### Seed demo data for a presentation (optional)

```bash
npm run seed:demo
```

This resets the demo recruiter's postings and creates:

| Role | Email | Password |
|---|---|---|
| Student | `student@demo.com` | `DEMO_SEED_PASSWORD` |
| Recruiter | `recruiter@demo.com` | `DEMO_SEED_PASSWORD` |
| Admin | `admin@demo.com` | `DEMO_SEED_PASSWORD` |

---

## 5. Deploy the web app on Vercel

1. **Add New → Project** and import the repository.
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Environment variable:
   ```env
   VITE_API_URL=https://placehub-api.onrender.com/api
   ```
4. Deploy.
5. Copy the production URL and set it as `CLIENT_URL` on Render, then redeploy the API.

The included [`frontend/vercel.json`](../frontend/vercel.json) rewrites all routes to `index.html` so deep links such as `/jobs/<id>` work on refresh.

### CORS check

`backend/app.js` allows only `CLIENT_URL` (plus its `localhost` / `127.0.0.1` variants). If the frontend shows network errors after deploy, confirm `CLIENT_URL` exactly matches the Vercel origin, including `https://` and with no trailing slash.

---

## 6. Post-deploy verification

Run through this checklist:

- [ ] `GET https://placehub-api.onrender.com/api/health` returns `{ "status": "ok" }`.
- [ ] Register a new student on the Vercel site.
- [ ] Log in and confirm the session survives a page refresh.
- [ ] Open **Jobs** and a job detail page directly by URL.
- [ ] Upload a resume (Cloudinary `storage: "cloudinary"` in the response).
- [ ] Apply to an open job.
- [ ] Log in as the recruiter and update the application status.
- [ ] Confirm the student receives a notification.
- [ ] Log in as admin and open the dashboard.
- [ ] Run `npm test` in `backend/` and `frontend/` locally.

---

## 7. Production hardening checklist

- [ ] Replace the demo admin password and `DEMO_SEED_PASSWORD`.
- [ ] Use a long, unique `JWT_SECRET`.
- [ ] Restrict Atlas network access where possible.
- [ ] Configure Cloudinary (do not rely on Render's ephemeral disk).
- [ ] Consider `httpOnly` cookie sessions instead of `localStorage` tokens.
- [ ] Add uptime monitoring for `/api/health`.
- [ ] Set up a CI workflow to run both test suites on every push.

---

## 8. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `Not allowed by CORS` | `CLIENT_URL` mismatch | Set exact Vercel origin, redeploy API |
| API crashes on boot | Missing `MONGO_URI` / `JWT_SECRET` | Add variables on Render |
| `MongoServerError: bad auth` | Wrong DB password / unencoded characters | Re-copy connection string, URL-encode password |
| Resumes disappear after redeploy | Local storage on ephemeral disk | Configure Cloudinary |
| Deep links 404 on refresh | Missing SPA rewrite | Ensure `frontend/vercel.json` is deployed |
| `401` immediately after login | Token expired or secret changed | Log in again; keep `JWT_SECRET` stable |
| Render free instance sleeps | Free plan idle timeout | First request after idle is slow; upgrade for demos |

---

## 9. Local production preview

Build and preview the frontend exactly as deployed:

```powershell
cd frontend
npm run build
npm run preview
```

Run the API as production would:

```powershell
cd backend
npm start
```
