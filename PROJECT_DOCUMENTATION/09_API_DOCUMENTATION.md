# 09 — API Documentation

> **Implementation Status:** `Phase 0 — Planned API Specification`
> **Implemented Endpoints:** `0` (None implemented yet).
> All endpoints below are **planned** for Phases 3–5 and will be updated with exact request/response payloads and verified status codes as they are built.

---

## 1. Base URL & Conventions (Planned)

- **Local Base URL:** `http://localhost:5000/api` *(tentative)*
- **Content-Type:** `application/json`
- **Authentication Header (Protected Routes):** `Authorization: Bearer <jwt_token>`

### Standard Response Envelope (Planned)
- **Success:** `{ "success": true, "data": ... }`
- **Error:** `{ "success": false, "message": "...", "errors": [...] }`

---

## 2. Planned Endpoints Summary

| Domain | Method | Endpoint | Auth Required | Purpose | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health` | No | Server health check | Planned |
| **Auth** | `POST` | `/api/auth/register` | No | Register a new user account | Planned |
| **Auth** | `POST` | `/api/auth/login` | No | Authenticate user and issue JWT | Planned |
| **Auth** | `GET` | `/api/auth/me` | Yes | Get currently authenticated user profile | Planned |
| **Applications** | `GET` | `/api/applications` | Yes | List user's applications (with search/filter/sort) | Planned |
| **Applications** | `GET` | `/api/applications/stats` | Yes | Get aggregated application counts by status | Planned |
| **Applications** | `GET` | `/api/applications/:id` | Yes | Get single application by ID (owner only) | Planned |
| **Applications** | `POST` | `/api/applications` | Yes | Create a new job application | Planned |
| **Applications** | `PUT` / `PATCH` | `/api/applications/:id` | Yes | Update an existing application (owner only) | Planned |
| **Applications** | `DELETE` | `/api/applications/:id` | Yes | Delete an application (owner only) | Planned |

---

## 3. Authentication Endpoints (Planned)

### 3.1 `POST /api/auth/register`
- **Purpose:** Create a new user account.
- **Auth:** Public.
- **Request Body (Planned):** `{ "name": "Akash Das", "email": "akash@example.com", "password": "<password>" }`
- **Expected Status Codes:** `201 Created`, `400 Bad Request` (validation error), `409 Conflict` (email already exists).

### 3.2 `POST /api/auth/login`
- **Purpose:** Verify credentials and return a signed JWT.
- **Auth:** Public.
- **Request Body (Planned):** `{ "email": "akash@example.com", "password": "<password>" }`
- **Expected Status Codes:** `200 OK`, `400 Bad Request`, `401 Unauthorized` (invalid credentials).

### 3.3 `GET /api/auth/me`
- **Purpose:** Return the authenticated user's profile (excluding password).
- **Auth:** Bearer JWT required.
- **Expected Status Codes:** `200 OK`, `401 Unauthorized`.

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
