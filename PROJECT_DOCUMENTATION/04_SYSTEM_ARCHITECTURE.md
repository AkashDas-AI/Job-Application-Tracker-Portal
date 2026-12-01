# 04 — System Architecture

> **Implementation Status:** `Phase 0 — Planned Architecture`
> This document describes the target 3-tier MERN architecture. No application code exists yet.

---

## 1. Overall Application Architecture

The **Job Application Tracker Portal** follows a decoupled **3-tier client-server architecture**:

1. **Presentation Layer (Frontend):** React.js SPA responsible for UI rendering, client-side routing, local/context state, and HTTP communication.
2. **Application Layer (Backend):** Node.js + Express.js REST API responsible for authentication, authorization, validation, business logic, and error handling.
3. **Data Layer (Database):** MongoDB (local or MongoDB Atlas) accessed via Mongoose ODM for persistent storage and aggregation.

---

## 2. Planned Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Presentation Layer (React SPA)"]
        UI["Pages & Components"]
        State["Auth & App Context"]
        HTTP["Axios API Client"]
        UI --> State --> HTTP
    end

    subgraph Server["Application Layer (Node.js + Express)"]
        MW["CORS / Helmet / JSON Parser"]
        Routes["Express Routers"]
        AuthMW["JWT Auth & Ownership Middleware"]
        ValMW["Validation Middleware"]
        Ctrl["Controllers & Business Logic"]
        ErrMW["Central Error Handler"]
        MW --> Routes --> AuthMW --> ValMW --> Ctrl --> ErrMW
    end

    subgraph DB["Data Layer (MongoDB)"]
        Mongoose["Mongoose ODM Models"]
        Mongo[("MongoDB Collections\n(users, applications)")]
        Mongoose <--> Mongo
    end

    HTTP <-->|"HTTPS / JSON (REST API + Bearer JWT)"| MW
    Ctrl <--> Mongoose
```

---

## 3. Layer Responsibilities (Planned)

### 3.1 Frontend Layer
- Renders views (`Login`, `Register`, `Dashboard`, `Applications`, `ApplicationForm`).
- Attaches JWT `Authorization: Bearer <token>` header to protected API requests.
- Handles `401 Unauthorized` responses by clearing stale session state and redirecting to Login.

### 3.2 Backend Layer
- Exposes versioned or structured REST endpoints under `/api/auth` and `/api/applications`.
- Verifies JWT signatures before allowing access to protected routes.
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
