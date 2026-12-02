# 09 — API Documentation

> **Implementation Status:** `Phase 7 — Health, Auth, Application CRUD/Query & Dashboard Analytics Implemented`
> - **Implemented & Verified:** `GET /api/health`, `/api/auth/*`, `/api/applications/*` (CRUD + search, status filter, allowlisted sort, pagination), and `GET /api/dashboard/stats` (`$facet` aggregation)

---

## 1. Base URL & Conventions

- **Local Base URL:** `http://localhost:5000/api`
- **Content-Type:** `application/json`
- **Authentication:** `HttpOnly` `access_token` JWT cookie (`withCredentials: true`) + Signed Double-Submit Cookie CSRF (`csrf_token` cookie + `X-CSRF-Token` header on mutating requests)

### Standard Response Envelope
- **Success:** `{ "success": true, ... }` (`user`, `application`, `applications` + `pagination`, or `stats` + `monthlyActivity` + `recentApplications` + `upcomingDeadlines`)
- **Error:** `{ "success": false, "message": "...", "errors": [...] }`

---

## 2. Planned Endpoints Summary

| Domain | Method | Endpoint | Auth Required | Purpose | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health` | No | Server health check | **Implemented & Verified** |
| **Auth** | `GET` | `/api/auth/csrf-token` | No | Issue signed CSRF cookie & token | **Implemented & Mock-Tested** |
| **Auth** | `POST` | `/api/auth/register` | No (CSRF) | Register user & set HTTP-only cookie | **Implemented & Mock-Tested** |
| **Auth** | `POST` | `/api/auth/login` | No (CSRF) | Authenticate user & set HTTP-only cookie | **Implemented & Mock-Tested** |
| **Auth** | `GET` | `/api/auth/me` | Yes (Cookie) | Get authenticated user profile | **Implemented & Mock-Tested** |
| **Auth** | `POST` | `/api/auth/logout` | No (CSRF) | Clear HTTP-only auth cookie | **Implemented & Mock-Tested** |
| **Dashboard** | `GET` | `/api/dashboard/stats` | Yes (Cookie) | Get `$facet` status counts, monthly UTC activity, recent apps, and upcoming deadlines | **Implemented & Verified** |
| **Applications** | `GET` | `/api/applications` | Yes (Cookie) | List authenticated user's applications (`search`, `status`, `sort`, `page`, `limit`) | **Implemented & Verified** |
| **Applications** | `GET` | `/api/applications/:id` | Yes (Cookie) | Get single application by ID (owner only) | **Implemented & Verified** |
| **Applications** | `POST` | `/api/applications` | Yes (Cookie + CSRF) | Create a new job application | **Implemented & Verified** |
| **Applications** | `PATCH` | `/api/applications/:id` | Yes (Cookie + CSRF) | Update an existing application (owner only) | **Implemented & Verified** |
| **Applications** | `DELETE` | `/api/applications/:id` | Yes (Cookie + CSRF) | Delete an application (owner only) | **Implemented & Verified** |

---

## 3. Authentication Endpoints

### 3.1 `POST /api/auth/register`
- **Purpose:** Create a new user account and set `HttpOnly` `access_token` cookie.
- **Auth:** Public + CSRF (`verifyCsrf`) + `authLimiter`.
- **Request Body:** `{ "name": "Akash Das", "email": "akash@example.com", "password": "<password>" }`
- **Status Codes:** `201 Created`, `400 Bad Request` (validation error), `403 Forbidden` (CSRF), `409 Conflict` (email already exists).

### 3.2 `POST /api/auth/login`
- **Purpose:** Verify credentials and set `HttpOnly` `access_token` JWT cookie.
- **Auth:** Public + CSRF (`verifyCsrf`) + `authLimiter`.
- **Request Body:** `{ "email": "akash@example.com", "password": "<password>" }`
- **Status Codes:** `200 OK`, `400 Bad Request`, `401 Unauthorized` (invalid credentials), `403 Forbidden` (CSRF).

### 3.3 `GET /api/auth/me`
- **Purpose:** Return the authenticated user's profile (excluding `passwordHash`).
- **Auth:** `HttpOnly` `access_token` cookie (`protect`).
- **Status Codes:** `200 OK`, `401 Unauthorized`.

---

## 4. Job Application Endpoints (Planned)

### 4.1 `GET /api/applications`
- **Purpose:** Retrieve all applications owned by `req.user.id`.
- **Auth:** Bearer JWT required.
- **Query Parameters (Planned):**
  - `status` (e.g., `Applied`, `Interviewing`, `Offer`, `Rejected`, `Withdrawn`)
  - `jobType` (e.g., `Full-Time`, `Internship`, `Remote`)
  - `search` (keyword matched against `company` and `position`)
  - `sort` (e.g., `newest`, `oldest`, `company_asc`)
- **Expected Status Codes:** `200 OK`, `401 Unauthorized`.

### 4.2 `GET /api/applications/stats`
- **Purpose:** Return total count and status-wise breakdown for the logged-in user.
- **Auth:** Bearer JWT required.
- **Expected Status Codes:** `200 OK`, `401 Unauthorized`.

### 4.3 `GET /api/applications/:id`
- **Purpose:** Retrieve a single application by `ObjectId`.
- **Auth:** Bearer JWT required + ownership check (`application.userId === req.user.id`).
- **Expected Status Codes:** `200 OK`, `400 Invalid ID`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

### 4.4 `POST /api/applications`
- **Purpose:** Create a new job application linked to `req.user.id`.
- **Auth:** Bearer JWT required.
- **Expected Status Codes:** `201 Created`, `400 Bad Request`, `401 Unauthorized`.

### 4.5 `PUT / PATCH /api/applications/:id`
- **Purpose:** Update fields of an existing application owned by `req.user.id`.
- **Auth:** Bearer JWT required + ownership check.
- **Expected Status Codes:** `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

### 4.6 `DELETE /api/applications/:id`
- **Purpose:** Permanently delete an application owned by `req.user.id`.
- **Auth:** Bearer JWT required + ownership check.
- **Expected Status Codes:** `200 OK`, `400 Invalid ID`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.
