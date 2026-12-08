# Online Internship & Placement Management Portal

Full-stack web app (React + Node.js/Express + MongoDB). Mobile (React Native/Expo) comes in a later phase.

## 1) VS Code Setup (Beginner)
1. Install: **VS Code**, **Node.js LTS**, **Git**.
2. Open VS Code -> `File > Open Folder...` -> select this project folder.
3. Open terminal in VS Code: `Terminal > New Terminal` (PowerShell).
4. Check installs:
   ```powershell
   node -v
   npm -v
   git --version
   ```

## 2) Project Structure
- `frontend/` - React (Vite) web app
- `backend/` - Node.js + Express API
- `mobile/` - React Native (Expo) app (later)
- `documentation/` - report/diagrams

## 3) Configure Environment Variables
### Backend
1. Copy example env:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Edit `backend/.env`:
   - `MONGO_URI` = your MongoDB connection string (Atlas or local)
   - `JWT_SECRET` = a long random secret
   - `CLIENT_URL` = `http://localhost:5173`

### Frontend (optional)
Create `frontend/.env` if needed:
```env
VITE_API_URL=http://localhost:5001/api
```

## 4) Run Locally (2 terminals)
### Terminal A - Backend
```powershell
cd backend
npm install
# set backend/.env first (MONGO_URI, JWT_SECRET)
npm run seed:admin   # optional: creates/updates admin from ADMIN_EMAIL/ADMIN_PASSWORD
npm run dev
```
API health check: `http://localhost:5001/api/health`

### Terminal B - Frontend
```powershell
cd frontend
npm install
npm run dev
```
Web app: `http://localhost:5173`

### Mobile (optional)
```powershell
cd mobile
npm install
npm run start
```
Set API URL in `mobile/src/api/client.js` (emulator: `10.0.2.2`, real phone: your PC LAN IP).

## 5) MongoDB Atlas Quick Setup
1. Create free cluster at https://www.mongodb.com/atlas
2. Database Access: create DB user/password.
3. Network Access: allow your IP (or `0.0.0.0/0` for dev only).
4. Connect -> Drivers -> copy connection string into `backend/.env` as `MONGO_URI`.
   Example: `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/placement_portal?retryWrites=true&w=majority`

## 6) Step-by-Step Build Order
1. **Phase 1 (done):** Project scaffold + health check.
2. **Phase 2:** Auth (register/login/JWT) + User model + roles (student/recruiter/admin).
3. **Phase 3:** Student profile + resume upload (Cloudinary).
4. **Phase 4:** Jobs/internships CRUD + search/filter.
5. **Phase 5:** Applications + status workflow.
6. **Phase 6:** Recruiter dashboard (post jobs, review/shortlist).
7. **Phase 7:** Admin dashboard (verify recruiters, approve jobs, reports).
8. **Phase 8:** Notifications (in-app + FCM) & analytics.
9. **Phase 9:** React Native (Expo) mobile app using same API.
10. **Phase 10:** Testing, security hardening, deployment.

## 7) Deployment
### Backend (Render)
1. Push code to GitHub.
2. Render -> New Web Service -> connect repo.
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add env vars from `backend/.env` (set real values, no secrets in git).
7. Set `CLIENT_URL` to your deployed frontend URL.

### Frontend (Vercel)
1. Vercel -> New Project -> import same GitHub repo.
2. Root directory: `frontend`
3. Build command: `npm run build`
4. Output: `dist`
5. Env var: `VITE_API_URL=https://<your-render-backend>/api`
6. Redeploy after env changes.

### Database
- Use MongoDB Atlas for production (same as dev, with restricted IP/access).

## 8) Git Basics
```powershell
git init
git add .
git commit -m "Initial scaffold"
```
Create a GitHub repo, then push (VS Code Source Control or `git remote add origin ...`).

## Notes
- Never commit `.env` or secrets.
- Backend and mobile/web share the same API.
