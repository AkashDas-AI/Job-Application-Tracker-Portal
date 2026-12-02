# System Architecture

> **Implementation Status:** `Implemented & Verified (Phases 1–10 Complete; Not Deployed)`
> This document describes the implemented 3-tier MERN architecture of the Job Application Tracker Portal.

---

## 1. Overall Application Architecture

The **Job Application Tracker Portal** follows a decoupled **3-tier client-server architecture**:

1. **Presentation Layer (Frontend):** React.js SPA responsible for UI rendering, client-side routing, local/context state, and HTTP communication.
2. **Application Layer (Backend):** Node.js + Express.js REST API responsible for authentication, authorization, validation, business logic, and error handling.
3. **Data Layer (Database):** MongoDB (local or MongoDB Atlas) accessed via Mongoose ODM for persistent storage and aggregation.

---

## 2. Implemented Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Presentation Layer (React 19 + Vite 8 SPA)"]
        UI["Pages & Components"]
        State["AuthContext & Page State"]
        HTTP["Axios Client (withCredentials + CSRF Interceptor)"]
        UI --> State --> HTTP
    end

    subgraph Server["Application Layer (Node.js 22 + Express 5)"]
        MW["Helmet / CORS / Rate Limit / JSON / Cookies"]
        Routes["Express Routers (/api/*)"]
        AuthMW["JWT Cookie Auth (protect) & CSRF (verifyCsrf)"]
        ValMW["express-validator & validateRequest"]
        Ctrl["Controllers & Ownership Checks"]
        ErrMW["Central Error Handler"]
        MW --> Routes --> AuthMW --> ValMW --> Ctrl --> ErrMW
    end

    subgraph DB["Data Layer (MongoDB Atlas)"]
        Mongoose["Mongoose 9 ODM Models"]
        Mongo[("MongoDB Collections\n(users, jobapplications)")]
        Mongoose <--> Mongo
    end

    HTTP <-->|"HTTP/HTTPS JSON (HttpOnly Cookie JWT + X-CSRF-Token)"| MW
    Ctrl <--> Mongoose
```

---

## 3. Layer Responsibilities (Implemented)

### 3.1 Frontend Layer (`client/`)
- Renders views (`LoginPage`, `RegisterPage`, `DashboardPage`, `ApplicationsPage`, `ApplicationFormPage`, `NotFoundPage`).
- Uses `withCredentials: true` on `apiClient` so the browser automatically sends the `HttpOnly` `access_token` cookie, and caches the `X-CSRF-Token` in memory for mutating requests.
- Hydrates session state via `GET /api/auth/me` in `AuthContext` and enforces `ProtectedRoute` / `GuestRoute` redirects.

### 3.2 Backend Layer (`server/`)
- Exposes REST endpoints under `/api/health`, `/api/auth`, `/api/applications`, and `/api/dashboard`.
- Verifies `HS256` JWTs from `HttpOnly` cookies (including database user-existence check) and Signed Double-Submit Cookie CSRF tokens before executing controllers.
- Enforces user ownership (`application.userId === req.user.id`) on single-resource operations.
- Normalizes error responses into a consistent JSON structure.

### 3.3 Database Layer
- Stores `users` and `applications` collections.
- Enforces schema constraints, required fields, enums, and unique indexes (e.g., `User.email`).
- Executes aggregation pipelines for dashboard status statistics.

---

## 4. Client-Server Communication

- **Protocol:** HTTP/HTTPS with JSON payloads (`Content-Type: application/json`).
- **Authentication:** Stateless JWT passed via `Authorization: Bearer <token>`.
- **CORS:** Configured on the Express server to allow requests only from the authorized frontend origin.

---

## 5. External Services & Integrations (Planned)

| Service | Purpose | Phase |
| :--- | :--- | :--- |
| **MongoDB Atlas** | Managed cloud MongoDB cluster for production (and optional dev) | Phase 2 / Phase 10 |
| **Frontend Hosting (e.g., Vercel / Netlify)** | Static SPA hosting for React build | Phase 10 |
| **Backend Hosting (e.g., Render / Railway)** | Node.js/Express API hosting | Phase 10 |

---

## 6. Key Architectural Decisions

| Decision | Choice | Rationale |
| :--- | :--- | :--- |
| **API Style** | RESTful JSON API | Simple, predictable CRUD semantics well-suited for resource-centric job tracking |
| **Auth Mechanism** | Stateless JWT | Decouples frontend/backend deployments without server-side session stores |
| **Code Organization** | Separate `client/` and `server/` directories | Clean dependency isolation and independent build/deploy pipelines |
| **Data Isolation** | Per-document `userId` reference + middleware/controller check | Prevents horizontal privilege escalation (IDOR) between users |
