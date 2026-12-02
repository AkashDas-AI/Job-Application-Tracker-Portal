# 14 — Testing and Validation

> **Implementation Status:** `Phase 9 — Comprehensive Testing & Validation Completed`
> **Rule:** Never mark a test as passed unless it has actually been executed and verified.

---

## 1. Current Verification Summary (Phase 0 – Phase 2)

| Check | Scope | Result | Verified At |
| :--- | :--- | :--- | :--- |
| Workspace Inspection | Checked root directory before initialization | Empty workspace confirmed | 2026-12-02 |
| Documentation Structure Check | Verified `PROJECT_DOCUMENTATION/` files and `assets/` subfolders exist | **Passed** | 2026-12-02 |
| Frontend Dependency Install | `npm install` in `client/` | **Passed** (0 vulnerabilities; `package-lock.json` generated) | 2026-12-02 |
| Frontend Production Build | `npm run build` (`vite build`) in `client/` | **Passed** (2822 modules transformed, 0 errors, 932ms) | 2026-12-02 |
| Frontend Dependency Audit | `npm audit` in `client/` | **Passed** (`found 0 vulnerabilities`) | 2026-12-02 |
| Vite Dev Server Probe | Started `vite --port 5173 --host 127.0.0.1` and requested `/` | **Passed** (`HTTP 200`, title verified) | 2026-12-02 |
| Live Browser DOM & Responsive Audit | Chrome DevTools MCP (`375px`, `768px`, `1440px`) | **Not Verified** (`DevToolsActivePort` unavailable; Chrome remote debugging not enabled) | 2026-12-02 |
| Backend Dependency Install | `npm install` in `server/` | **Passed** (`server/package-lock.json` generated) | 2026-12-02 |
| Backend Automated Suite | `npm test` (`node --test tests/*.test.js`) in `server/` | **Passed** (`21/21` tests: 7 Express + 5 Auth + 4 DB + 3 CRUD + 2 Dashboard/Query) | 2026-12-02 |
| Frontend Build (Phase 8 UI Polish) | `npm run build` (`vite build`) in `client/` | **Passed** (2887 modules transformed, 0 errors, 1.25s) | 2026-12-02 |
| Live Browser Responsive & UI Audit | Chrome DevTools (`375x812`, `768x1024`, `1440x900`) across all 7 routes (21/21 cells) | **Passed** (`21/21` cells `0` horizontal overflow, 0 unexpected console/CORS/CSRF errors; 5 screenshots saved) | 2026-12-02 |
| Live Atlas Dashboard & Query Integration | `$facet` aggregation, `deadline_asc` sort, `search` + `status` + `pagination` (`job_tracker`) | **Passed** (isolated User A vs User B, temp records cleaned) | 2026-12-02 |
| Live Browser Dashboard & Filters E2E | Chrome DevTools (`localhost:5173` → `localhost:5000`): empty state, 2 apps sync, Pie/Bar charts, sort, filter, search, reset | **Passed** (0 unexpected console/CORS/CSRF errors; temp data cleaned) | 2026-12-02 |
| Live Atlas CRUD & Ownership Isolation | Create, persist, cross-user `403` isolation, update, delete (`200`/`404`), cleanup | **Passed** (verified against Atlas `job_tracker`, temp records cleaned) | 2026-12-02 |
| Live Browser CRUD UI E2E | Chrome DevTools (`localhost:5173` → `localhost:5000`): empty state, create `201`, edit `200`, reload persistence, delete `200` | **Passed** (verified end-to-end against Atlas `job_tracker`; 0 unexpected console/CORS/CSRF errors; temp data cleaned) | 2026-12-02 |
| Live Atlas Auth Integration | End-to-end `csrf-token`/`register`/`me`/`logout`/`login` against Atlas `job_tracker` | **Passed** (`bcrypt` hash verified, duplicate `409`, `HttpOnly` cookies, CSRF `403`, temp user cleaned) | 2026-12-02 |
| Live Browser Auth E2E | Chrome DevTools (`localhost:5173` → `localhost:5000`): register, login, reload `/me`, logout, guards | **Passed** (redirects, session restore, wrong-pass `401`, empty `localStorage`/`sessionStorage`, 0 unexpected errors) | 2026-12-02 |
| Missing / Invalid / Unreachable `MONGO_URI` Startup | `node src/server.js` with missing, `http://bad`, and `127.0.0.1:27099` URIs | **Passed** (exited cleanly before binding port; no credentials logged) | 2026-12-02 |
| Live MongoDB Atlas Connectivity | Atlas `JobTrackerCluster` (`M0 Free`, `job_tracker`), `User` `email_1` (`11000`), `JobApplication` indexes/ref, `npm start` + `/api/health` | **Passed** (`200 OK`, `email_1` unique enforced, `11000` verified, temp docs cleaned) | 2026-12-02 |
| Backend Dependency Audit | `npm audit --omit=dev` & `npm audit` in `server/` | **Prod:** `0` vulnerabilities; **Dev:** `2 moderate` (`minimatch@10.2.6` via `nodemon@3.1.14`, deferred) | 2026-12-02 |
| Phase 9 Expanded Backend Suite & Coverage | `npm test` (`node --test tests/*.test.js`) in `server/` (`edge_cases.test.js` + auth/CSRF/DB lifecycle additions) | **Passed** (`26/26` tests across `6` suites; covers expired/malformed/bad-sig JWT, missing CSRF header/cookie, post-logout `401`, DB failure/disconnect) | 2026-12-02 |
| Phase 9 Frontend Service & CSRF Unit Tests | `node --test tests/*.test.js` in `client/` (mocked Axios adapter) | **Passed** (`2/2` tests: `apiClient` CSRF memory cache & logout clear, `applicationService`/`authService` unwrap & error propagation) | 2026-12-02 |
| Phase 9 Deadline Workflow Chrome E2E | Live Chrome (`localhost:5173` → `localhost:5000`): create with deadline, reload, dashboard upcoming, edit deadline, `Offer` exclusion, cleanup | **Passed** (`8/8` steps; confirmed prior `fill_form` issue was Chrome spinbutton automation, not an app defect) | 2026-12-02 |
| Phase 9 Server Restart Persistence Check | Subprocess `server.js` (`PORT=5099`) create → stop → restart → login & verify `GET /api/applications` | **Passed** (`persistedCount: 1` across restart against Atlas `job_tracker`; temp users/apps cleaned) | 2026-12-02 |
| Phase 9 Live Atlas Integration Suite | Two-user registration/isolation (`403`), `$facet` stats, `C++` search, `deadline_asc`, CRUD, cleanup (`job_tracker`) | **Passed** (`2` isolated users, `4` apps tested, temp records cleaned) | 2026-12-02 |
| Phase 9 Chrome E2E Journeys (1–6) & Targeted Responsive | Live Chrome (`localhost:5173` → `localhost:5000`): Journeys 1–6 + targeted responsive checks on `/dashboard` & `/applications` (`375/768/1440`) | **Passed** (`6/6` journeys + `3` viewports, `0` 5xx errors; complements Phase 8's full 21-cell matrix) | 2026-12-02 |
| Phase 9 Frontend Build & Audit | `npm run build` & `npm audit` in `client/` | **Passed** (`2887` modules, `0` errors, `1.14s`; `0` vulnerabilities) | 2026-12-02 |

---

## 2. Test Matrix (Phases 2–9)

| Category | Scope | Status |
| :--- | :--- | :--- |
| **Database & Models** | Schema validation, unique email constraint (`11000`), password hashing (`bcryptjs` 12 rounds), indexes | **Verified** (`database.test.js` + Live Atlas) |
| **Authentication** | Register, login, duplicate email `409`, invalid password `401`, JWT `HS256` expiry/tamper, `HttpOnly` cookies, CSRF | **Verified** (`auth.test.js` + Live Atlas + E2E) |
| **Authorization & Security** | Unauthenticated `401` block, cross-user `403`/`404` ownership isolation, mass-assignment whitelist, CORS, Helmet, rate limiters | **Verified** (`app/auth/applications.test.js` + Live Atlas) |
| **Application CRUD APIs** | `POST`, `GET` (list & single), `PATCH`, `DELETE`, invalid `ObjectId` `400`, empty `PATCH` `400`, repeated `DELETE` `404` | **Verified** (`applications.test.js` + `edge_cases.test.js` + Live Atlas) |
| **Search, Filter & Stats** | Status filter, regex-escaped keyword search (`C++`), allowlisted sort (`deadline_asc`/`desc`), pagination, `$facet` dashboard stats | **Verified** (`dashboard_filters.test.js` + `edge_cases.test.js` + Live Atlas) |
| **Frontend UI & E2E** | Auth flows, protected routes, form validation, CRUD UI updates, reload persistence, 21-cell responsive layout, E2E Journeys 1–6 | **Verified** (`vite build` + Chrome DevTools E2E) |

---

## 3. Known Limitations & Notes

- **Frontend JSX Component Unit Runner:** No `jsdom` or `@testing-library/react` runner is installed in `client/package.json`. Service-level and CSRF interceptor logic is covered by `client/tests/services.test.js` (`node --test`), while React UI, routing guards, and form validation are verified via Chrome E2E and `vite build`.
- **Server Graceful Shutdown (`SIGINT`/`SIGTERM`):** `SIGINT`/`SIGTERM` handlers in `server/src/server.js` close the HTTP server and call `disconnectDatabase()`; on Windows, `SIGTERM` process termination is enforced via `child.kill('SIGTERM')`, and `disconnectDatabase()` idempotency + Atlas persistence across process restarts were directly verified.
- **Deferred Dev-Only Advisory (`KI-01`):** `nodemon@3.1.14` → `minimatch@10.2.6` (`2 moderate`, dev-only; `npm audit --omit=dev` reports `0` vulnerabilities).
