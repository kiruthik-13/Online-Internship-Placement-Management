# PlaceHub — Online Internship & Placement Management Portal

A full-stack placement portal for **students**, **recruiters**, and **placement officers (admins)**.

- **Web:** React 18 + Vite + React Router
- **Mobile:** React Native + Expo
- **API:** Node.js + Express + JWT
- **Database:** MongoDB + Mongoose
- **Uploads:** Cloudinary (local disk fallback for development)

Students build a profile, upload a resume, search internships/jobs, apply, track status, and receive notifications. Recruiters post opportunities, review applicants, and update statuses. Admins monitor stats, users, and job moderation.

| | |
|---|---|
| Project report | [documentation/PROJECT_REPORT.md](documentation/PROJECT_REPORT.md) |
| API reference | [documentation/API_REFERENCE.md](documentation/API_REFERENCE.md) |
| Deployment guide | [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) |
| Testing guide | [documentation/TESTING.md](documentation/TESTING.md) |
| Screenshots | [documentation/SCREENSHOTS.md](documentation/SCREENSHOTS.md) |

![Student dashboard](documentation/screenshots/04-student-dashboard.png)

---

## Project structure

```text
.
├── frontend/          React (Vite) web app
├── backend/           Express REST API
├── mobile/            React Native (Expo) app
├── documentation/     Report, API reference, deployment, testing, screenshots
├── render.yaml        Render blueprint for the API
└── .env.example       Root environment template
```

---

## Quick start

### 1. Install

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

### 2. Configure the backend

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env`:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/placement_portal
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5001

# Optional — when omitted, resumes are stored locally in backend/uploads/
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change_this_admin_password
DEMO_SEED_PASSWORD=change_this_demo_password
```

Use MongoDB Atlas for a cloud database, or a local MongoDB instance.

### 3. Seed data (optional but recommended for demos)

```powershell
cd backend
npm run seed:admin   # create/update admin from ADMIN_EMAIL + ADMIN_PASSWORD
npm run seed:demo    # demo users, jobs, applications, notifications
```

Demo accounts (password = `DEMO_SEED_PASSWORD`, default `change_this_demo_password`):

| Role | Email |
|---|---|
| Student | `student@demo.com` |
| Recruiter | `recruiter@demo.com` |
| Admin | `admin@demo.com` |

### 4. Run

Terminal A — API:

```powershell
cd backend
npm run dev
```

Health check: <http://localhost:5001/api/health>

Terminal B — web:

```powershell
cd frontend
npm run dev
```

App: <http://localhost:5173>

### 5. Mobile (optional)

```powershell
cd mobile
npm install
npm run start
```

Set the API base URL in `mobile/src/api/client.js`:

- Android emulator: `http://10.0.2.2:5001/api`
- Physical phone: `http://<your-PC-LAN-IP>:5001/api`

The mobile app includes login/register, a role-aware dashboard, jobs + search + apply, applications + withdraw, profile, notifications, recruiter postings, posting a job, and applicant status updates.

---

## Testing

```powershell
cd backend
npm test          # Jest + Supertest  → 3 suites / 4 tests

cd ..\frontend
npm test          # Vitest + Testing Library → 6 files / 17 tests
```

Production build:

```powershell
cd frontend
npm run build
npm run preview
```

The build uses route-level code splitting, so each page loads as its own chunk.

See [documentation/TESTING.md](documentation/TESTING.md) for the full manual test checklist.

---

## Main features

- **Auth:** register/login, JWT, role-based routing, automatic `401` logout and redirect.
- **Student:** profile + resume upload, job search/filter, apply, application tracker, notifications.
- **Recruiter:** job CRUD, applicant review, status workflow, interview scheduling API, notifications.
- **Admin:** statistics and charts, user directory, job open/close moderation.
- **Mobile:** dashboard, jobs, applications, profile, notifications, recruiter and applicant screens.
- **UX:** responsive design system, loading states, empty states, accessible focus styles.
- **Security:** bcrypt hashes, Helmet, CORS allow-list, auth rate limiting, upload validation.

---

## Deployment

Ready-to-use configuration:

- [render.yaml](render.yaml) — Render blueprint for the API
- [frontend/vercel.json](frontend/vercel.json) — SPA rewrite for Vercel

Short version:

1. **MongoDB Atlas** — create a cluster and connection string.
2. **Render** — New → Blueprint → select this repo → set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `SERVER_URL`, and optional Cloudinary/admin values.
3. **Vercel** — import the repo, root `frontend`, build `npm run build`, output `dist`, set `VITE_API_URL=https://<render-api>/api`.
4. Set `CLIENT_URL` on Render to the Vercel URL and redeploy.

Full instructions, verification checklist, and troubleshooting: [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md).

> Cloudinary is recommended in production. Render's disk is ephemeral, so local resume uploads are for development and demos only.

---

## Environment variables

### Backend

| Variable | Required | Description |
|---|---|---|
| `MONGO_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Long random secret |
| `JWT_EXPIRES_IN` | no | Token lifetime, default `7d` |
| `CLIENT_URL` | yes | Frontend origin allowed by CORS |
| `SERVER_URL` | production | Public API URL for locally stored resume links |
| `CLOUDINARY_CLOUD_NAME` | no | Enables Cloudinary uploads |
| `CLOUDINARY_API_KEY` | no | |
| `CLOUDINARY_API_SECRET` | no | |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | no | Admin seed |
| `DEMO_SEED_PASSWORD` | no | Demo account password |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL, e.g. `http://localhost:5001/api` |

---

## Notes

- Never commit `.env` or secrets. The repository already ignores `.env` and `uploads/`.
- MongoDB Atlas setup: create a DB user, allow your IP, and copy the driver connection string.
- `GET /api/health` is exposed for uptime checks.
- The web client stores the JWT in `localStorage`; for higher-security production use, migrate to `httpOnly` cookie sessions.
