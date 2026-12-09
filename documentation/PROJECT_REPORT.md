# Online Internship & Placement Management Portal — Project Report

**Project name:** PlaceHub
**Stack:** React + Vite (web), React Native / Expo (mobile), Node.js + Express (API), MongoDB (database)
**Repository:** <https://github.com/kiruthik-13/Online-Internship-Placement-Management>

---

## 1. Abstract

PlaceHub is a full-stack placement management portal that connects students, recruiters, and placement officers (administrators) in one place. Students can build a profile, upload a resume, search internships and jobs, apply, and track application status. Recruiters can publish opportunities and review or shortlist applicants. Administrators can monitor portal activity, manage users, and moderate job postings.

The system is delivered as a responsive web application and a companion mobile application that consumes the same REST API.

---

## 2. Objectives

1. Replace scattered spreadsheets and email threads with a single placement workflow.
2. Give students a clear view of open opportunities and their application progress.
3. Give recruiters a simple applicant review and status-update process.
4. Give placement officers oversight of users, jobs, and placement outcomes.
5. Provide a reusable REST API shared by web and mobile clients.

---

## 3. Scope

### In scope
- Role-based authentication (student, recruiter, admin) using JWT.
- Student profiles, skills, education, projects, links, and resume upload.
- Job/internship posting, search, filtering, and detail pages.
- Application submission, withdrawal, status workflow, and status history.
- In-app notifications for application and interview events.
- Recruiter applicant review and admin dashboard.
- Interview scheduling API and notification hooks.
- Responsive web UI and mobile screens for the main student/recruiter flows.

### Out of scope / future work
- Email/SMS delivery (notifications are in-app only).
- Payment, messaging/chat, and calendar sync.
- Automated aptitude tests or video interviews.
- Multi-college tenancy.
- Native push notifications (FCM) are not wired yet.

---

## 4. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Web UI | React 18, React Router 7, Vite 6 | Component UI, routing, fast builds |
| Styling | Custom CSS design system | Responsive, accessible layout |
| Charts | Recharts | Admin dashboard visualisations |
| Icons | lucide-react | Consistent iconography |
| HTTP client | Axios | API calls, auth header, 401 handling |
| Mobile | React Native 0.76 + Expo 52 | Android/iOS client |
| API | Node.js, Express 4 | REST endpoints, middleware |
| Database | MongoDB + Mongoose 8 | Documents, validation, indexes |
| Auth | JSON Web Tokens, bcryptjs | Stateless sessions, password hashing |
| Uploads | Multer + Cloudinary (local fallback) | Resume storage |
| Security | Helmet, CORS allow-list, express-rate-limit | HTTP hardening, abuse protection |
| Testing | Vitest + Testing Library (web), Jest + Supertest (API) | Automated tests |

---

## 5. System Architecture

```text
┌──────────────────────┐        ┌──────────────────────┐
│  React web client    │        │  Expo mobile client  │
│  (Vite, port 5173)   │        │  (Android / iOS)     │
└──────────┬───────────┘        └──────────┬───────────┘
           │  HTTPS / JSON (Axios)          │
           └───────────────┬────────────────┘
                           ▼
              ┌──────────────────────────┐
              │  Express REST API :5001  │
              │  JWT auth • validation   │
              │  rate limiting • CORS    │
              └────────────┬─────────────┘
                           ▼
              ┌──────────────────────────┐
              │  MongoDB (Atlas / local) │
              │  Users • Profiles • Jobs │
              │  Applications • Alerts   │
              └──────────────────────────┘
                           │
                  ┌────────┴─────────┐
                  ▼                  ▼
          ┌──────────────┐   ┌──────────────┐
          │  Cloudinary  │   │ Local uploads│
          │  (preferred) │   │  (dev only)  │
          └──────────────┘   └──────────────┘
```

### Request flow (example: applying to a job)
1. Student clicks **Apply** in the web or mobile client.
2. Axios sends `POST /api/applications` with the JWT in the `Authorization` header.
3. Express verifies the token, checks the `student` role, and validates the job.
4. The application is saved with the student's resume and an initial status history entry.
5. A notification is created for the recruiter.
6. The client receives the created application and refreshes the list.

---

## 6. Data Model

```text
User (1) ──── (0..1) StudentProfile
User (1) ──── (0..n) Job                 [recruiter owns jobs]
User (1) ──── (0..n) Application         [student applies]
User (1) ──── (0..n) Notification
Job  (1) ──── (0..n) Application
Application (1) ──── (0..n) Interview
```

| Collection | Key fields |
|---|---|
| `users` | `name`, `email` (unique), `passwordHash`, `role` (`student`/`recruiter`/`admin`), `isVerified` |
| `studentprofiles` | `user`, `phone`, `location`, `department`, `cgpa`, `graduationYear`, `skills[]`, `education[]`, `projects[]`, `certifications[]`, `linkedIn`, `github`, `resumeUrl`, `resumePublicId` |
| `jobs` | `recruiter`, `companyName`, `title`, `description`, `type` (`job`/`internship`), `location`, `mode`, `salaryOrStipend`, `skillsRequired[]`, `eligibility{minCgpa,departments,graduationYear}`, `deadline`, `status` (`open`/`closed`) |
| `applications` | `student`, `job`, `resumeUrl`, `coverNote`, `status`, `statusHistory[]` |
| `notifications` | `user`, `title`, `message`, `type`, `read`, `link` |
| `interviews` | `application`, `job`, `student`, `recruiter`, `scheduledAt`, `mode`, `locationOrLink`, `notes`, `status` |

Notable constraints and indexes:
- Unique index on `users.email`.
- Unique compound index on `applications { student, job }` — prevents duplicate applications.
- Text index on jobs (`title`, `companyName`, `description`, `location`) for search.

---

## 7. Modules and Features

### 7.1 Authentication
- Register as student or recruiter (admin accounts are seeded).
- Passwords hashed with bcrypt; login returns a JWT (7-day expiry).
- `GET /api/auth/me` restores the session on page load.
- Web client clears auth state and redirects to login on any `401` (except login/register).
- Role-based route protection in React and `authorize()` middleware on the API.

### 7.2 Student module
- Dashboard with application summary and quick actions.
- Profile editor with contact details, CGPA, department, graduation year, skills, links.
- Resume upload (PDF/DOC/DOCX, max 2 MB).
- Job search with keyword and type filters, job detail, and apply with an optional cover note.
- Application tracker with status badges and withdrawal for active applications.
- Notifications with unread state and mark-as-read.

### 7.3 Recruiter module
- Dashboard summary of postings and open roles.
- Create, edit, and delete job/internship postings.
- Review applicants per posting, view resumes/cover notes, and update status.
- Notifications for new applications.
- Interview scheduling API integration.

### 7.4 Admin module
- Placement statistics and charts.
- User directory and job moderation (open/close postings).
- Access to applicant views for any posting.

### 7.5 Mobile module
- Login and registration.
- Dashboard with role-aware quick actions and counts.
- Jobs list with search/type filter, job detail, and apply.
- My applications with withdraw.
- Profile view/edit and resume status.
- Notifications with deep links.
- Recruiter postings, post-a-job form, and applicant status updates.

---

## 8. API Overview

Full details are in [`API_REFERENCE.md`](API_REFERENCE.md). Base URL: `/api`.

| Group | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Students | `GET/PUT /students/profile`, `POST /students/profile/resume` |
| Jobs | `GET /jobs`, `GET /jobs/:id`, `GET /jobs/mine`, `POST /jobs`, `PUT /jobs/:id`, `DELETE /jobs/:id` |
| Applications | `POST /applications`, `GET /applications/my`, `GET /applications/job/:jobId`, `PATCH /applications/:id/status`, `PATCH /applications/:id/withdraw` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` |
| Admin | `GET /admin/stats`, `GET /admin/users`, `GET /admin/jobs`, `PATCH /admin/jobs/:id/toggle-status` |
| Interviews | `POST /interviews`, `GET /interviews/my` |
| Health | `GET /health` |

All endpoints except registration, login, and health require `Authorization: Bearer <token>`.

---

## 9. Security

- Passwords are never stored in plain text (bcrypt, 10 rounds).
- JWT secret and database credentials live in environment variables, not in source.
- Helmet sets safe HTTP headers.
- CORS restricts browser access to the configured frontend origin.
- Auth endpoints are rate-limited (100 requests / 15 minutes).
- Uploads are restricted by MIME type and 2 MB size.
- Server-side role checks protect every privileged action.
- The resume upload endpoint sanitises file names and deletes the previous file when replaced.

**Known limitations for production:** the web client stores the JWT in `localStorage`, which is vulnerable to XSS. A hardened deployment should use `httpOnly` cookies with CSRF protection. Cloudinary should be configured in production; local disk storage on ephemeral hosts is for demos only.

---

## 10. Testing

| Suite | Tool | Result |
|---|---|---|
| API integration | Jest + Supertest + mongodb-memory-server | 3 suites / 4 tests passing |
| Web UI | Vitest + Testing Library + jsdom | 6 files / 17 tests passing |
| Production build | Vite | Build succeeds, route-level chunks generated |

Covered web behaviours include the 401 interceptor, auth context restore/logout, protected routing, layout navigation, login flow, and jobs list states. See [`TESTING.md`](TESTING.md).

---

## 11. Screenshots

Screenshots are in [`screenshots/`](screenshots/) and labelled in [`SCREENSHOTS.md`](SCREENSHOTS.md).

| Page | Preview |
|---|---|
| Home | ![Home](screenshots/01-home.png) |
| Student dashboard | ![Student dashboard](screenshots/04-student-dashboard.png) |
| Jobs | ![Jobs](screenshots/05-jobs.png) |
| Admin dashboard | ![Admin dashboard](screenshots/13-admin-dashboard.png) |

---

## 12. Deployment Summary

- **Frontend:** Vercel (static Vite build, SPA rewrite).
- **Backend:** Render web service (`node server.js`).
- **Database:** MongoDB Atlas.
- **Uploads:** Cloudinary in production; local fallback for development.

Step-by-step instructions are in [`DEPLOYMENT.md`](DEPLOYMENT.md). Helper files: [`render.yaml`](../render.yaml) and [`frontend/vercel.json`](../frontend/vercel.json).

---

## 13. Future Enhancements

1. Recruiter verification and account suspension (`isVerified` is modelled but not enforced).
2. Interview scheduling UI and calendar invites.
3. Email and push notifications.
4. Pagination and server-side debounced search for large datasets.
5. TanStack Query for caching and background refetching.
6. Frontend end-to-end tests (Playwright) and CI pipeline.
7. `httpOnly` cookie sessions and refresh tokens.
8. Analytics exports for placement reports.

---

## 14. Conclusion

PlaceHub provides a complete, demonstrable placement workflow across three roles and two client platforms. The web application is responsive, the mobile application covers the main flows, the API is tested, and deployment is documented. With the production checklist in `DEPLOYMENT.md`, the project is ready for a final demonstration and can be hardened for real-world use.
