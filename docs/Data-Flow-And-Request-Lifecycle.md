# Data Flow and Request Lifecycle

> **Implementation Status:** `Implemented & Verified`
> These flows describe the implemented end-to-end execution paths for the MERN stack.

---

## 1. Standard Request Lifecycle Pattern

```text
React Form / UI Event
  ↓
Axios Request (withCredentials: true + in-memory X-CSRF-Token on mutations)
  ↓
Security Middleware (Helmet, CORS, JSON Parser, Cookie Parser, Rate Limiter)
  ↓
Express Router
  ↓
Authentication & CSRF Middleware (protect JWT cookie + verifyCsrf)
  ↓
Validation Middleware (express-validator + validateRequest)
  ↓
Controller (Business Logic, Field Whitelisting & Ownership Check)
  ↓
Mongoose Model / Aggregation Pipeline
  ↓
MongoDB Atlas (job_tracker)
  ↓
JSON Response
  ↓
React State Update & UI Feedback
```

---

## 2. Implemented Sequence Flows

### 2.1 User Registration & Login
```mermaid
sequenceDiagram
    participant U as User (React)
    participant A as Axios Client
    participant R as Express Auth Router
    participant C as Auth Controller
    participant M as User Model (MongoDB)

    U->>A: Submit Register / Login Form
    A->>R: POST /api/auth/register (or /login)
    R->>C: Validate payload
    C->>M: Create user (hash password) / Find & verify password
    M-->>C: User document
    C-->>A: 201/200 JSON { user, token }
    A-->>U: Save token in AuthContext & redirect to /dashboard
```

### 2.2 Creating an Application
```mermaid
sequenceDiagram
    participant U as User (React)
    participant A as Axios Client
    participant MW as Auth & Validation MW
    participant C as Application Controller
    participant M as Application Model (MongoDB)

    U->>A: Submit Add Application Form
    A->>MW: POST /api/applications (Bearer JWT)
    MW->>MW: Verify JWT -> set req.user
    MW->>C: Validated body
    C->>M: Application.create({ ...body, userId: req.user._id })
    M-->>C: Saved document
    C-->>A: 201 Created { data: application }
    A-->>U: Update list state / redirect to /applications
```

### 2.3 Retrieving, Searching & Filtering Applications
1. User types a search keyword or selects a `status` / `jobType` filter in `ApplicationsPage`.
2. React updates query state and calls `GET /api/applications?status=...&search=...&sort=...`.
3. `protect` middleware verifies JWT and sets `req.user`.
4. Controller builds a MongoDB filter scoped strictly to `{ userId: req.user._id }` plus optional `status`, `jobType`, and case-insensitive regex on `company`/`position`.
5. Mongoose executes the query with `.sort(...)` and returns matching documents.
6. React renders the filtered list or an empty-state message.

### 2.4 Updating & Deleting Applications
1. User clicks **Edit** or **Delete** on an application card/row.
2. React sends `PUT/PATCH /api/applications/:id` or `DELETE /api/applications/:id` with JWT.
3. Backend validates `:id` as a valid `ObjectId`, fetches the record, and verifies `record.userId === req.user._id`.
4. Backend applies the update or deletes the document and returns `200 OK`.
5. React updates local state (or re-fetches) so the UI reflects the change immediately.

### 2.5 Dashboard Statistics
1. User navigates to `/dashboard`.
2. React calls `GET /api/applications/stats`.
3. Controller runs a Mongoose `aggregate()` pipeline matching `{ userId: req.user._id }` and grouping by `$status`.
4. Backend returns total count and per-status counts; React renders summary cards and charts/breakdowns.
