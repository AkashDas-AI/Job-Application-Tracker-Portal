# 10 — Authentication and Security

> **Implementation Status:** `Phase 5 — Authentication & Security Implemented & Live-Verified (Atlas + Browser E2E)`
> - **Implemented:** Registration (`POST /api/auth/register`), login (`POST /api/auth/login`), logout (`POST /api/auth/logout`), current user (`GET /api/auth/me`), CSRF token issuance (`GET /api/auth/csrf-token`), `bcryptjs` (`12` rounds), `HS256` JWT in `HttpOnly` cookies, Signed Double-Submit Cookie CSRF, `helmet`, credentialed `cors`, `authLimiter`, `express-validator`, and frontend `AuthContext` + `ProtectedRoute` / `GuestRoute`.
> - **Planned (Phase 6):** Per-user application ownership authorization checks on `/api/applications/:id`.

---

## 1. Implemented Authentication Workflows

### 1.1 Registration (`POST /api/auth/register`)
1. `authLimiter` (20 req / 15 min) + `verifyCsrf` + `registerValidation` (`name` 2–100 chars, valid `email`, `password` >= 8 chars with letter + number).
2. Normalizes email and checks for existing user (`409 Conflict`).
3. Hashes password using `bcryptjs` (`BCRYPT_SALT_ROUNDS = 12`).
4. Creates `User` document and catches concurrent duplicate-key `11000` errors (`409 Conflict`).
5. Signs `HS256` JWT (`{ sub: user._id }`) and sets it in an `HttpOnly` cookie (`access_token`), returning `{ success: true, user }` without `passwordHash` or raw JWT in JSON.

### 1.2 Login (`POST /api/auth/login`)
1. `authLimiter` + `verifyCsrf` + `loginValidation`.
2. Queries `User.findOne({ email }).select('+passwordHash')` and compares via `bcryptjs.compare()`.
3. Returns generic `401 Invalid email or password.` on any failure (prevents email enumeration).
4. Sets `HttpOnly` `access_token` cookie and returns `{ success: true, user }`.

### 1.3 Logout (`POST /api/auth/logout`)
- Protected by `verifyCsrf`; clears `access_token` cookie using matching `httpOnly`, `secure`, `sameSite`, and `path` attributes.
- **Stateless JWT Limitation:** Clearing the cookie ends the browser session; because no token blacklist is maintained, a previously copied raw JWT remains cryptographically valid until `JWT_EXPIRES_IN` expires.

---

## 2. JWT & HTTP-Only Cookie Strategy

- **Signing & Verification (`server/src/utils/jwt.js`):** Explicit `HS256` algorithm only (`algorithms: ['HS256']`), rejecting `alg: none` or mismatched algorithms.
- **Cookie Flags (`server/src/utils/cookies.js`):**
  - `httpOnly: true` — Inaccessible to `document.cookie` / XSS scripts.
  - `secure`: `true` in production (`NODE_ENV=production` or `COOKIE_SECURE=true`), `false` for local HTTP dev.
  - `sameSite`: `'none'` in production (supports cross-origin Vercel → Render), `'lax'` in local development.
- **Frontend Session Restoration:** `AuthContext` calls `GET /api/auth/me` (`withCredentials: true`) on mount; `ProtectedRoute` waits for `loading === false` before redirecting to `/login`.

---

## 3. CSRF Protection & Threat Model (`server/src/middleware/csrfMiddleware.js`)

- **Strategy:** Signed Double-Submit Cookie using Node's `node:crypto` HMAC-SHA256 + `timingSafeEqual` + `Origin` header check against `CLIENT_URL`.
- **Flow:** Frontend fetches `GET /api/auth/csrf-token` (receives `{ csrfToken }` in memory and `HttpOnly` `csrf_token` cookie), and `apiClient.js` attaches `X-CSRF-Token` on all mutating (`POST`/`PUT`/`PATCH`/`DELETE`) requests.
- **Threat Model & Limitation:** Defends against cross-site form/fetch forgery because an attacker site cannot read the `csrf_token` JSON response due to strict `CORS` (`origin: CLIENT_URL`, `credentials: true`). Assumes XSS is prevented (React escaping + `helmet`).

---

## 4. Rate Limiting, Validation & Secret Hygiene

- **`authLimiter`:** `20` requests per `15` minutes on `/api/auth/register` and `/api/auth/login`.
- **`apiLimiter`:** `100` requests per `15` minutes across `/api/*`.
- **Environment Secrets:** `JWT_SECRET` is required at startup (min 32 chars in production); `server/.env` is excluded by `.gitignore`.
- **Ownership Response Decision (`403` vs `404`):** `findOwnedApplication()` in `applicationController.js` intentionally returns `404 Not Found` for missing IDs and `403 Forbidden` when an application belongs to another user. While returning `404` for both cases hides existence from IDOR probes, MongoDB's 12-byte non-sequential `ObjectId`s already prevent sequential enumeration, and `403` provides clearer REST authorization semantics for debugging and UI error handling.
