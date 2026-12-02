# Project Requirements

> **Implementation Status:** `Implemented & Verified (Phases 1–10 Complete)`
> Core functional and non-functional requirements below are implemented and verified, with specific scope notes where applicable.

---

## 1. Functional Requirements

### 1.1 User Management & Authentication
- **FR-01:** Users must be able to register a new account using name, email, and password.
- **FR-02:** Email addresses must be unique across all registered accounts.
- **FR-03:** Registered users must be able to log in using email and password.
- **FR-04:** Authenticated users must be able to retrieve their own profile information and log out.

### 1.2 Job Application Management
- **FR-05:** Authenticated users must be able to create a new job application record.
- **FR-06:** Authenticated users must be able to view a list of their own job applications.
- **FR-07:** Authenticated users must be able to view detailed information for a single application they own.
- **FR-08:** Authenticated users must be able to update any field of an existing application they own (including status transitions).
- **FR-09:** Authenticated users must be able to delete an application they own.

### 1.3 Search, Filtering & Sorting
- **FR-10:** Users can filter applications by status (`Applied`, `Under Review`, `Shortlisted`, `Interview`, `Offer`, `Rejected`).
- **FR-11:** Applications store and display `jobType` (`Full-Time`, `Part-Time`, `Internship`, `Contract`, `Remote`); server-side query filtering is implemented for `status` and keyword `search` (`jobType` query filtering is not implemented).
- **FR-12:** Users must be able to search applications by company name or job title/position.
- **FR-13:** Users must be able to sort applications (e.g., newest first, oldest first, alphabetical).

### 1.4 Dashboard & Statistics
- **FR-14:** The dashboard must display total application counts and counts grouped by application status for the logged-in user.
- **FR-15:** The dashboard must display recent applications or status trends to give quick visibility into job search progress.

---

## 2. Non-Functional Requirements (Planned)

- **NFR-01 (Security):** Passwords must never be stored in plaintext; they must be hashed using `bcryptjs` (or `bcrypt`). Protected endpoints must require a valid JWT.
- **NFR-02 (Authorization):** Strict data isolation — users must only be able to read, modify, or delete their own applications (ownership check on `userId`).
- **NFR-03 (Validation):** Both client-side and server-side validation must reject malformed inputs and return clear, structured error messages.
- **NFR-04 (Usability):** Responsive UI supporting desktop and mobile screens with clear loading, empty, and error states.
- **NFR-05 (Maintainability):** Modular codebase with clear separation of routes, controllers, models, middleware, and React components.
- **NFR-06 (Performance):** Database queries for user applications should be indexed on `userId` and commonly filtered fields.
- **NFR-07 (Reliability):** Centralized backend error handling middleware so unhandled exceptions do not crash the server or leak stack traces in production.

---

## 3. User Roles

| Role | Description | Permissions (Planned) |
| :--- | :--- | :--- |
| **Guest (Unauthenticated)** | Visitor without a valid session token | Can access Landing, Login, and Register pages only |
| **Authenticated User** | Registered job seeker with valid JWT | Full CRUD on their own applications, view personal dashboard stats, manage own session |

---

## 4. Core Use Cases (Planned)

1. **UC-01: Register Account** — New user submits name, email, and password → server validates, hashes password, creates user, and returns JWT.
2. **UC-02: Login** — Returning user submits credentials → server verifies password hash and issues JWT → client redirects to Dashboard.
3. **UC-03: Log a New Application** — User fills "Add Application" form → client sends `POST` request with JWT → server validates and saves record linked to `req.user.id`.
4. **UC-04: Track & Update Status** — User moves an application from `Applied` to `Interviewing` → client sends `PATCH`/`PUT` → server verifies ownership and updates record.
5. **UC-05: Filter & Search Applications** — User selects `Interviewing` filter and searches `"Google"` → client sends query parameters → server returns matching user-owned records.
6. **UC-06: Review Dashboard Analytics** — User opens Dashboard → client requests aggregated stats → server computes status counts via MongoDB aggregation.
7. **UC-07: Delete Application** — User deletes an outdated or duplicate entry → server verifies ownership and removes the document.

---

## 5. Future Enhancements (Post-MVP Backlog)

- Resume/cover letter version tracking or attachment links per application.
- Interview round timeline and reminder notifications.
- Export applications to CSV/JSON.
- Dark/light theme toggle.
- Email verification and password reset flow.
