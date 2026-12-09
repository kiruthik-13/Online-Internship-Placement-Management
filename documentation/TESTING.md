# Testing Guide

## Automated tests

### Web (frontend)

```powershell
cd frontend
npm test
```

Tools: **Vitest**, **@testing-library/react**, **jsdom**.

Current result: **6 test files, 17 tests passing**.

| File | Covers |
|---|---|
| `src/api/client.test.js` | 401 response interceptor: clears token and emits `auth:unauthorized`; ignores login/register and non-401 errors |
| `src/context/AuthContext.test.jsx` | Session restore from stored token, logout on unauthorized event, signed-out start |
| `src/components/ProtectedRoute.test.jsx` | Loading state, guest redirect, wrong-role redirect, authorised render |
| `src/components/Layout.test.jsx` | Guest navigation, authenticated navigation, logout button |
| `src/pages/Login.test.jsx` | Successful login redirect and failed-login error message |
| `src/pages/Jobs.test.jsx` | Rendering jobs from the API, empty state, API error state |

Run once without watch mode (the default used by `npm test`):

```powershell
npx vitest run
```

### API (backend)

```powershell
cd backend
npm test
```

Tools: **Jest**, **Supertest**, **mongodb-memory-server** (the tests do not need a real MongoDB instance).

Current result: **3 test suites, 4 tests passing**.

| File | Covers |
|---|---|
| `tests/health.test.js` | `/api/health` responds with status `ok` |
| `tests/auth.test.js` | Register and login flows |
| `tests/application.test.js` | Applying to a job and related authorization |

### Production build check

```powershell
cd frontend
npm run build
```

Confirms the app compiles and emits route-level chunks under `dist/`.

---

## Manual test checklist

Use the demo data (`npm run seed:demo` in `backend/`) and verify:

### Student
- [ ] Register a new student account.
- [ ] Log in, refresh the page, and confirm the session persists.
- [ ] Edit the profile and save.
- [ ] Upload a PDF resume; confirm the response `storage` value.
- [ ] Search jobs by keyword and filter by type.
- [ ] Open a job detail page directly by URL.
- [ ] Apply with a cover note; confirm the application appears in **My applications**.
- [ ] Try applying again; confirm the duplicate message.
- [ ] Withdraw an active application.
- [ ] Open **Notifications** and mark all as read.

### Recruiter
- [ ] Log in as `recruiter@demo.com`.
- [ ] Create a job posting with a deadline.
- [ ] Confirm the posting appears in **My job postings** and in the student job list.
- [ ] Open applicants for a posting and change a status.
- [ ] Confirm the student receives a status notification.
- [ ] Delete a test posting.

### Admin
- [ ] Log in as `admin@demo.com`.
- [ ] Confirm dashboard counts and charts load.
- [ ] Toggle a job between open and closed.
- [ ] Confirm the user list loads without password hashes.

### Cross-cutting
- [ ] Expire or corrupt the token; confirm the app redirects to login.
- [ ] Resize to mobile width; confirm navigation and cards remain usable.
- [ ] Confirm no console errors on the main pages.

---

## Reset demo data

```powershell
cd backend
npm run seed:demo
```

This removes and recreates the demo recruiter's postings, the demo student's applications, and the related notifications. Existing non-demo users are left untouched.

Demo accounts (password = `DEMO_SEED_PASSWORD`):

| Role | Email |
|---|---|
| Student | `student@demo.com` |
| Recruiter | `recruiter@demo.com` |
| Admin | `admin@demo.com` |
