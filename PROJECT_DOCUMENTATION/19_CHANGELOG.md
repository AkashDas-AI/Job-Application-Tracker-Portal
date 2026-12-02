# 19 — Changelog

All notable changes to the **Job Application Tracker Portal** project will be documented in this file.

---

## [Phase 0 / v0.0.1] — 2026-12-02

### Added
- Created `PROJECT_DOCUMENTATION/` central technical knowledge base.
- Added documentation index (`README.md`) and mandatory documentation maintenance rules.
- Added baseline specifications (`01` through `19`) clearly distinguishing planned MERN architecture from current Phase 0 status.
- Added `assets/` subfolders (`architecture/`, `database/`, `api/`, `screenshots/`).
- Recorded initial session in `17_EXECUTION_LOG.md`.

## [Phase 0 / v0.0.2] — 2026-12-02

### Added
- `20_ENVIRONMENT_SETUP_AND_RESTORATION.md` covering project-local vs. system-level resources, `.nvmrc`, `package-lock.json`, `npm ci` restoration, and troubleshooting.
- `21_CLEANUP_AND_ARCHIVAL_GUIDE.md` covering safe cleanup of `node_modules/` and `dist/`, secret exclusion checks, Git archival, and machine restoration.

### Modified
- Updated `README.md`, `05_PROJECT_FOLDER_STRUCTURE.md`, `13_ENVIRONMENT_AND_CONFIGURATION.md`, `16_GITHUB_AND_VERSION_CONTROL.md`, and `17_EXECUTION_LOG.md`.

## [Phase 1 / v0.1.0] — 2026-12-02

### Added
- Root configuration files: `.gitignore`, `.gitattributes`, `.nvmrc` (`22.23.2`), `LICENSE`, and `README.md`.
- Base `client/` and `server/` directory structure (`client/src`, `client/public`, `server/src`, `server/tests`), `package.json` manifests, and `.env.example` templates.

### Modified
- Synchronized `01_PROJECT_OVERVIEW.md`, `05_PROJECT_FOLDER_STRUCTURE.md`, `08_DATABASE_DESIGN.md`, `13_ENVIRONMENT_AND_CONFIGURATION.md`, `16_GITHUB_AND_VERSION_CONTROL.md`, `17_EXECUTION_LOG.md`, `20_ENVIRONMENT_SETUP_AND_RESTORATION.md`, and `PROJECT_DOCUMENTATION/README.md` with Phase 1 state and Master Plan alignment.

## [Phase 1 / v0.1.1] — 2026-12-02

### Changed
- Renamed `PROJECT_DOCUMENTATION/README.md` to `PROJECT_DOCUMENTATION/INDEX.md` and updated the link in root `README.md`.
- Aligned `03_TECH_STACK_AND_DEPENDENCIES.md` with the complete MERN, security, and deployment stack (clearly marked as planned).
- Aligned `10_AUTHENTICATION_AND_SECURITY.md` with HTTP-only cookies, CSRF protection, Helmet, CORS, rate limiting, and `express-validator` (clearly marked as planned).

## [Phase 2 / v0.2.0] — 2026-12-02

### Added
- Installed React 19, Vite 8, Tailwind CSS v4, React Router DOM, Axios, Lucide React, Recharts, and React Toastify locally in `client/` with `client/package-lock.json`.
- Built responsive `AppLayout`, reusable UI components (`Button`, `Input`, `Card`, `StatusBadge`, `EmptyState`), `DashboardPage` (KPIs + Recharts bar chart), `ApplicationsPage` (search/filter/demo delete), `ApplicationFormPage` (10-field form), `LoginPage`, `RegisterPage`, and `NotFoundPage`.
- Added synthetic demo dataset (`MOCK_APPLICATIONS`) and `apiClient` Axios instance.

### Modified
- Updated `01_PROJECT_OVERVIEW.md`, `03_TECH_STACK_AND_DEPENDENCIES.md`, `05_PROJECT_FOLDER_STRUCTURE.md`, `06_FRONTEND_ARCHITECTURE.md`, `12_MODULES_AND_COMPONENTS.md`, `14_TESTING_AND_VALIDATION.md`, `17_EXECUTION_LOG.md`, and `INDEX.md`.

## [Phase 2 / v0.2.1] — 2026-12-02

### Fixed
- Added `jobUrl` protocol/URL validation, `applicationDeadline >= appliedDate` validation, and invalid-ID `EmptyState` handling in `ApplicationFormPage.jsx`.
- Added email format validation in `LoginPage.jsx`.
- Recorded `npm audit` (`0 vulnerabilities`), updated `vite build` timing, and logged unverified Chrome DevTools browser check in `14_TESTING_AND_VALIDATION.md`.

## [Phase 3 / v0.3.0] — 2026-12-02

### Added
- Installed Express 5, `dotenv`, `cors`, `helmet`, `express-rate-limit`, `express-validator`, and `nodemon` locally in `server/` with `server/package-lock.json`.
- Implemented `server/src/{app,server}.js`, `config/env.js`, `utils/AppError.js`, `middleware/{rateLimiter,errorMiddleware}.js`, `controllers/healthController.js`, `routes/{healthRoutes,index}.js`, and `tests/app.test.js` (`5/5` passing).

### Modified
- Updated `01_PROJECT_OVERVIEW.md`, `03_TECH_STACK_AND_DEPENDENCIES.md`, `05_PROJECT_FOLDER_STRUCTURE.md`, `07_BACKEND_ARCHITECTURE.md`, `09_API_DOCUMENTATION.md`, `13_ENVIRONMENT_AND_CONFIGURATION.md`, `14_TESTING_AND_VALIDATION.md`, `17_EXECUTION_LOG.md`, and `INDEX.md`.

## [Phase 3 / v0.3.1] — 2026-12-02

### Added
- `validateEnv()` startup validation in `server/src/config/env.js` and `createRateLimiter()` factory in `server/src/middleware/rateLimiter.js`.
- Rate-limiter `429` and environment validation tests in `server/tests/app.test.js` (`7/7` passing).
- Documented `nodemon > minimatch` dev-only advisory (`KI-01`) in `18_KNOWN_ISSUES_AND_TROUBLESHOOTING.md` and `npm run dev`/`npm start` verification in `14_TESTING_AND_VALIDATION.md`.

## [Phase 4 / v0.4.0] — 2026-12-02

### Added
- Installed `mongoose@^9.13.1` locally in `server/`.
- Implemented `server/src/config/database.js` (`connectDatabase`, `disconnectDatabase`), `server/src/models/User.js`, `server/src/models/JobApplication.js`, and `server/tests/database.test.js`.
- Added `MONGO_URI` validation in `env.js` and DB-first startup + `SIGINT`/`SIGTERM` graceful shutdown in `server.js`.

### Modified
- Updated `server/.env.example`, `server/tests/app.test.js`, and `PROJECT_DOCUMENTATION/{01,03,05,07,08,14,17,19,INDEX}.md`.

## [Phase 4 / v0.4.1] — 2026-12-02

### Fixed
- Added Windows loopback-DNS SRV fallback in `server/src/config/database.js` (`KI-02` resolved).

### Verified
- Verified live MongoDB Atlas (`JobTrackerCluster` M0 Free, `job_tracker` DB) connection, `User` `email_1` unique index (`11000`), `JobApplication` indexes/relationship, and `npm start` + `/api/health` (`200 OK`).

## [Phase 5 / v0.5.0] — 2026-12-02

### Added
- Installed `bcryptjs@^3.0.3`, `jsonwebtoken@^9.0.3`, and `cookie-parser@^1.4.7` locally in `server/`.
- Implemented backend auth endpoints (`/api/auth/{csrf-token,register,login,me,logout}`), `protect` middleware, Signed Double-Submit Cookie CSRF middleware, `authLimiter`, `express-validator` rules, and `server/tests/auth.test.js` (`16/16` passing).
- Integrated frontend `AuthContext`, `authService`, `ProtectedRoute`, `GuestRoute`, in-memory CSRF interceptor in `apiClient.js`, and connected `LoginPage`, `RegisterPage`, and `AppLayout` logout.

### Modified
- Updated `PROJECT_DOCUMENTATION/{01,03,05,09,10,14,17,19,INDEX}.md`.

## [Phase 5 / v0.5.1] — 2026-12-02

### Fixed & Verified
- Diagnosed Atlas `SSL alert number 80` (`KI-03`: dynamic ISP IP change `49.47.154.78` → `49.47.154.221`) and updated Atlas Network Access.
- Verified live MongoDB Atlas end-to-end auth & CSRF integration and live Chrome DevTools browser auth E2E (`register`, `/me` reload restore, `logout`, `login`, `ProtectedRoute`/`GuestRoute`, zero `localStorage` tokens).
- Updated `10_AUTHENTICATION_AND_SECURITY.md`, `14_TESTING_AND_VALIDATION.md`, `17_EXECUTION_LOG.md`, and `18_KNOWN_ISSUES_AND_TROUBLESHOOTING.md`.

## [Phase 6 / v0.6.0] — 2026-12-02

### Added
- Implemented `POST /api/applications`, `GET /api/applications`, `GET /api/applications/:id`, `PATCH /api/applications/:id`, and `DELETE /api/applications/:id` with `protect`, `verifyCsrf`, `express-validator`, mass-assignment whitelisting, and per-user ownership checks (`403`/`404`).
- Added `server/tests/applications.test.js` (`3/3` passing) and `client/src/features/applications/services/applicationService.js`.

### Changed
- Connected `ApplicationsPage.jsx` and `ApplicationFormPage.jsx` to live backend CRUD APIs using canonical `jobTitle` and `deadline` fields with loading, error, empty, and delete-confirmation states.
- Updated `PROJECT_DOCUMENTATION/{01,05,08,09,12,14,17,19,INDEX}.md`.

## [Phase 6 / v0.6.1] — 2026-12-02

### Verified & Documented
- Completed live Chrome DevTools browser CRUD E2E verification (`register`, empty state, create, edit, reload persistence, delete) against MongoDB Atlas.
- Documented retained `403 Forbidden` vs `404 Not Found` ownership response decision in `10_AUTHENTICATION_AND_SECURITY.md`.

## [Phase 7 / v0.7.0] — 2026-12-02

### Added
- Implemented `GET /api/dashboard/stats` using MongoDB `$facet` aggregation (reconciled 6-status counts, UTC monthly activity, recent applications, upcoming deadlines).
- Added validated server-side search, status filtering, allowlisted sorting (`newest`, `oldest`, `company_asc`, `company_desc`, `deadline_asc`, `deadline_desc` with null deadlines last), and pagination (`page`, `limit <= 50`) to `GET /api/applications`.
- Added `server/tests/dashboard_filters.test.js` (`2/2` passing) and `client/src/features/dashboard/services/dashboardService.js`.

### Changed
- Replaced `MOCK_APPLICATIONS` in `DashboardPage.jsx` with live `/api/dashboard/stats` KPIs, 6-status summary, Recharts PieChart + BarChart, Recent Applications, and Upcoming Deadlines.
- Connected `ApplicationsPage.jsx` to server-side debounced search, status filter, sort selector, and pagination controls.
- Updated `PROJECT_DOCUMENTATION/{01,05,06,07,09,14,17,19,INDEX}.md`.

## [Phase 8 / v0.8.0] — 2026-12-02

### Improved
- Polished UI primitives (`Button`, `Input`, `StatusBadge`), `index.css` (`prefers-reduced-motion`), `AppLayout` (Skip link, Escape-key mobile drawer, `aria-expanded`), `LoginPage`/`RegisterPage` (Show/Hide password toggle, `autoComplete`), `DashboardPage` (6-status responsive grid, `min-w-0` chart containers), `ApplicationsPage` (`break-words`, `id`/`name` filter attributes, `aria-live`), `ApplicationFormPage` (3-section layout, mobile-stacked buttons), and `NotFoundPage`.
- Verified all 7 routes in Chrome at `375px`, `768px`, and `1440px` with zero horizontal overflow and saved 5 screenshots in `PROJECT_DOCUMENTATION/assets/screenshots/`.

### Modified / Removed / Fixed
- None (initial setup).

## [Phase 9 / v0.9.0] — 2026-12-02

### Added
- `server/tests/edge_cases.test.js` expanding the backend test suite to `24/24` passing tests (`6` suites) with `96.25%` line coverage.

### Verified
- Executed live MongoDB Atlas two-user isolation, `$facet` stats, and query/CRUD integration tests (`job_tracker`).
- Executed live Chrome E2E verification across User Journeys 1–6 and responsive checks (`375px`, `768px`, `1440px`).
- Verified `client/` production build (`vite build`) and dependency audits (`0` production vulnerabilities in both `client/` and `server/`).

## [Phase 9 / v0.9.1] — 2026-12-02

### Added
- Expanded `server/tests/auth.test.js` (`26/26` total backend tests) for HTTP expired/malformed/wrong-signature JWTs, post-logout `/api/auth/me` `401`, and missing CSRF header or cookie `403`.
- Expanded `server/tests/database.test.js` for `connectDatabase` credential-safe failure handling and `disconnectDatabase` idempotency.
- Added `client/tests/services.test.js` (`2/2` passing via `node --test`) for `apiClient` in-memory CSRF caching/clearing and `applicationService`/`authService` error propagation.

### Verified
- Verified 7-step Deadline Workflow E2E in Chrome (`2026-12-28` → `2026-12-20` → `Offer` exclusion), confirming the earlier `fill_form` date-input issue was automation interaction rather than an application defect.
- Verified data persistence across a live server process stop/restart against MongoDB Atlas (`job_tracker`).
