# API Reference

Base URL: `http://localhost:5001/api` (development) or `https://<your-render-service>/api` (production).

All request and response bodies are JSON. Protected endpoints require:

```http
Authorization: Bearer <jwt>
```

Roles: `student`, `recruiter`, `admin`.

Common error shape:

```json
{ "message": "Human readable explanation" }
```

Validation errors add an `errors` array:

```json
{ "message": "Validation failed", "errors": [{ "path": "email", "msg": "Valid email is required" }] }
```

---

## Health

### `GET /health`
Public. Returns service status.

```json
{ "status": "ok", "service": "placement-portal-api" }
```

---

## Auth

### `POST /auth/register`
Public. Creates a student or recruiter account.

Body:
```json
{ "name": "Aarav Sharma", "email": "aarav@example.com", "password": "secret123", "role": "student" }
```
- `name` required
- `email` valid, unique
- `password` minimum 6 characters
- `role` optional: `student` (default) or `recruiter`

Response `201`:
```json
{ "token": "<jwt>", "user": { "id": "...", "name": "Aarav Sharma", "email": "aarav@example.com", "role": "student" } }
```

### `POST /auth/login`
Public. Body: `{ "email", "password" }`.

Response `200`: same shape as register. Errors: `401 Invalid email or password`.

### `GET /auth/me`
Protected. Returns the current user.

```json
{ "user": { "id": "...", "name": "...", "email": "...", "role": "student", "isVerified": false } }
```

---

## Student profile
All routes require the `student` role.

### `GET /students/profile`
Creates an empty profile on first access and returns it.

```json
{ "profile": { "_id": "...", "user": { "name": "...", "email": "...", "role": "student" }, "skills": [], "education": [], "projects": [], "resumeUrl": "" } }
```

### `PUT /students/profile`
Upserts profile fields. Arrays may be sent as arrays or comma-separated strings.

```json
{
  "phone": "+91 98765 43210",
  "location": "Bengaluru, India",
  "department": "Computer Science & Engineering",
  "cgpa": "8.7",
  "graduationYear": "2027",
  "skills": ["React", "Node.js"],
  "education": [{ "degree": "B.E.", "institution": "XYZ College", "year": "2027", "score": "8.7" }],
  "projects": [{ "title": "PlaceHub", "description": "Placement portal", "link": "https://github.com/..." }],
  "certifications": ["AWS Cloud Practitioner"],
  "linkedIn": "https://linkedin.com/in/...",
  "github": "https://github.com/..."
}
```

Response: `{ "profile": { ... } }`.

### `POST /students/profile/resume`
Multipart form-data with field `resume` (PDF/DOC/DOCX, max 2 MB).

Response:
```json
{ "message": "Resume uploaded", "resumeUrl": "https://...", "storage": "cloudinary", "profile": { ... } }
```
`storage` is `cloudinary` when credentials are configured, otherwise `local`.

---

## Jobs
All routes are protected. Students/recruiters/admins can read; only recruiters can write.

### `GET /jobs`
Query parameters (all optional):

| Param | Values | Notes |
|---|---|---|
| `q` | text | Matches title, company, description, skills |
| `type` | `job` / `internship` | |
| `mode` | `onsite` / `remote` / `hybrid` | |
| `location` | text | Case-insensitive partial match |
| `status` | `open` / `closed` | Defaults to `open` |

Response: `{ "jobs": [ ... ] }` with recruiter `name`/`email` populated.

### `GET /jobs/mine`
Recruiter only. Returns jobs owned by the current recruiter.

### `GET /jobs/:id`
Returns `{ "job": { ... } }` or `404`.

### `POST /jobs`
Recruiter only. Required: `companyName`, `title`, `description`, `type`, `deadline` (ISO 8601).

```json
{
  "companyName": "Nimbus Labs",
  "title": "Frontend Developer Intern",
  "description": "Build responsive interfaces in React.",
  "type": "internship",
  "location": "Remote",
  "mode": "remote",
  "salaryOrStipend": "₹25,000 / month",
  "skillsRequired": ["React", "CSS"],
  "eligibility": { "minCgpa": "7.0", "departments": ["CSE", "IT"], "graduationYear": "2027" },
  "deadline": "2027-01-31T00:00:00.000Z"
}
```

Response `201`: `{ "job": { ... } }`.

### `PUT /jobs/:id`
Recruiter owner only. Same body as create. Response: `{ "job": { ... } }`.

### `DELETE /jobs/:id`
Recruiter owner only. Response: `{ "message": "Job deleted" }`.

---

## Applications

### `POST /applications`
Student only. Body: `{ "jobId": "...", "coverNote": "optional" }`.

Rules: job must be open, deadline not passed, no duplicate application.

Response `201`: `{ "application": { ... } }`. Errors: `409` duplicate, `400` closed/expired.

### `GET /applications/my`
Student only. Returns applications with the related job populated.

```json
{ "applications": [{ "_id": "...", "status": "Under Review", "job": { "title": "...", "companyName": "...", "recruiter": { "name": "...", "email": "..." } }, "statusHistory": [ ... ] }] }
```

### `GET /applications/job/:jobId`
Recruiter owner or admin. Returns:

```json
{ "applications": [ ... ], "job": { "id": "...", "title": "...", "companyName": "..." } }
```
Each application has `student` populated with `name` and `email`.

### `PATCH /applications/:id/status`
Recruiter owner or admin. Body: `{ "status": "Shortlisted", "note": "optional" }`.

Allowed statuses: `Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`.

Creates a notification for the student. Response: `{ "application": { ... } }`.

### `PATCH /applications/:id/withdraw`
Student owner only. Not allowed after `Selected`, `Rejected`, or `Withdrawn`.

Response: `{ "application": { ... } }`.

---

## Notifications
All routes protected.

### `GET /notifications`
Returns the current user's notifications, newest first.

```json
{ "notifications": [{ "_id": "...", "title": "...", "message": "...", "type": "status", "read": false, "link": "/student/applications" }] }
```

### `PATCH /notifications/:id/read`
Marks one notification as read. Response: `{ "notification": { ... } }`.

### `PATCH /notifications/read-all`
Marks every notification for the user as read. Response: `{ "message": "All notifications marked as read" }`.

---

## Admin
All routes require the `admin` role.

### `GET /admin/stats`
```json
{
  "stats": { "students": 12, "recruiters": 4, "jobs": 9, "openJobs": 7, "applications": 31, "selected": 3 },
  "applicationsByStatus": { "Applied": 12, "Under Review": 8, "Selected": 3 },
  "recentApplications": [ ... ]
}
```

### `GET /admin/users`
Returns up to 100 users (without password hashes).

### `GET /admin/jobs`
Returns up to 100 jobs with recruiter `name`/`email`.

### `PATCH /admin/jobs/:id/toggle-status`
Flips a job between `open` and `closed`. Response: `{ "job": { ... } }`.

---

## Interviews
All routes protected.

### `POST /interviews`
Recruiter or admin. Body:

```json
{
  "applicationId": "...",
  "scheduledAt": "2027-02-01T10:00:00.000Z",
  "mode": "online",
  "locationOrLink": "https://meet.example.com/abc",
  "notes": "Bring your portfolio"
}
```

Sets the application status to `Interview Scheduled`, records status history, and notifies the student. Response `201`: `{ "interview": { ... } }`.

### `GET /interviews/my`
Returns interviews for the current user: recruiters see interviews they scheduled; students see interviews for their applications.

```json
{ "interviews": [{ "scheduledAt": "...", "mode": "online", "job": { "title": "...", "companyName": "..." } }] }
```

---

## Static files

### `GET /uploads/resumes/:filename`
Public. Serves locally stored resumes when Cloudinary is not configured. In production, prefer Cloudinary because many hosts use ephemeral disks.
