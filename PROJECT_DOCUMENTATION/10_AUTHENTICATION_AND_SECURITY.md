# 10 — Authentication and Security

> **Implementation Status:** `Phase 1 — Planned Security Architecture (Not Yet Implemented)`
> No authentication routes, middleware, cookies, or security packages have been installed or implemented yet. All controls below define the **planned** architecture for Phase 3 and Phase 5.

---

## 1. Planned Authentication Workflows

### 1.1 User Registration
1. Client submits `{ name, email, password }` to `POST /api/auth/register`.
2. `express-validator` validates name length, email format, and password strength.
3. Backend checks whether `email` is already registered (`409 Conflict` if duplicate).
4. Password is hashed with `bcryptjs` (salt rounds `>= 10`) before saving the `User` document.
5. Server signs a JWT and issues it via a secure **HTTP-only cookie** (returning safe user metadata only, never the password hash).

### 1.2 User Login
1. Client submits `{ email, password }` to `POST /api/auth/login`.
2. Backend looks up the user by `email` (explicitly selecting `+password`).
3. `bcryptjs.compare()` verifies the password against the stored hash.
4. On success, server generates a signed JWT (`{ id: user._id }`) using `JWT_SECRET` and `JWT_EXPIRES_IN` and sets it in an **HTTP-only cookie**.

### 1.3 User Logout
- Client calls `POST /api/auth/logout`; server clears the auth cookie with matching cookie attributes (`httpOnly`, `sameSite`, `secure`) and returns `200 OK`.

---

## 2. JWT & Secure HTTP-Only Cookie Strategy (Planned)

- **Why HTTP-only Cookies:** Unlike `localStorage`, `httpOnly: true` cookies cannot be read by JavaScript (`document.cookie`), protecting the JWT from exfiltration via XSS attacks.
- **Cookie Flags (Planned):**
  - `httpOnly: true` — Blocks client-side script access.
  - `secure: true` (in production HTTPS; controlled via `COOKIE_SECURE` env var in dev) — Ensures cookie is sent only over HTTPS.
  - `sameSite: 'lax'` (or `'none'` with `secure: true` when frontend/backend are on separate domains like Vercel + Render).
- **Axios Configuration (Frontend):** Configured with `withCredentials: true` so the browser automatically sends the HTTP-only cookie to the Express API.

---

## 3. CSRF Protection Considerations (Planned)

Because browsers automatically attach cookies on cross-origin requests, cookie-based authentication must defend against Cross-Site Request Forgery (CSRF):
- **Primary Defense:** Enforce strict `CORS` (`origin` allowlist via `CLIENT_URL` + `credentials: true`) and `SameSite` cookie attributes.
- **Additional CSRF Protection:** Implement an explicit CSRF token mechanism (such as a double-submit CSRF cookie + custom `X-CSRF-Token` header on state-changing `POST`/`PUT`/`PATCH`/`DELETE` requests) where cross-site `SameSite=None` cookies are required in production.

---

## 4. Protected Routes, Middleware & Ownership Checks (Planned)

- **Backend Authentication Middleware (`protect`):** Reads the JWT from `req.cookies` (or fallback Bearer header if configured), verifies it via `jsonwebtoken.verify()`, loads the user without `password`, and attaches `req.user`. Rejects missing/invalid/expired tokens with `401 Unauthorized`.
- **Protected Frontend Routes:** React `ProtectedRoute` checks `AuthContext` state (hydrated via `/api/auth/me`) and redirects unauthenticated visitors to `/login`.
- **Authorization & User Ownership Checks:** Every single-resource endpoint (`GET/PUT/PATCH/DELETE /api/applications/:id`) must verify `application.userId.toString() === req.user._id.toString()`. Requests targeting another user's record are rejected (`403 Forbidden` or `404 Not Found`).

---

## 5. Defense-in-Depth Security Controls (Planned)

| Control | Mechanism | Purpose |
| :--- | :--- | :--- |
| **HTTP Security Headers** | `helmet()` | Sets protective headers (`X-Content-Type-Options`, `X-Frame-Options`, etc.) |
| **CORS Policy** | `cors({ origin: CLIENT_URL, credentials: true })` | Restricts API access to the authorized frontend origin |
| **Rate Limiting** | `express-rate-limit` | Throttles repeated requests on `/api/auth/*` and API routes to mitigate brute-force attacks |
| **Input Validation** | `express-validator` + Mongoose validation | Rejects malformed payloads, invalid `ObjectId`s, and unexpected types |
| **Environment Variable Protection** | Local `.env` + `.gitignore` + `.env.example` | Keeps `MONGO_URI` and `JWT_SECRET` out of source control and documentation |
