# 07 — Backend Architecture

> **Implementation Status:** `Phase 3 — Express Foundation Implemented`
> - **Implemented:** Express 5 (`app.js` separated from `server.js`), `config/env.js` (`dotenv`), `helmet`, credentialed `cors` (dynamic origin check against `CLIENT_URL`), `express.json({ limit: '10kb' })`, `express-rate-limit`, `AppError`, `notFoundHandler`, centralized `errorHandler`, `GET /api/health`, and `node:test` integration tests (`tests/app.test.js`).
> - **Planned (Phases 4–7):** MongoDB/Mongoose connection (`Phase 4`), Auth/JWT/Cookies/CSRF (`Phase 5`), Job Application CRUD (`Phase 6`), and Dashboard Analytics (`Phase 7`).

---

## 1. Implemented Express Server Architecture (`server/src/`)

- **`server.js`:** Imports `app` and `env`, starts HTTP listener on `env.port`, and handles startup errors.
- **`app.js`:** Configures global middleware and mounts `/api` routes without binding a port (enabling isolated `node:test` testing).
- **`config/env.js`:** Loads `.env` via `dotenv` and exports `{ port, nodeEnv, clientUrl }`.
- **`routes/index.js` & `routes/healthRoutes.js`:** Mounts `/api/health`.
- **`controllers/healthController.js`:** `getHealth` returns `200 OK` with `{ success: true, status: 'ok', message, timestamp }`.
- **`middleware/rateLimiter.js`:** Limits `/api/*` to `100` requests per `15` minutes per IP.
- **`middleware/errorMiddleware.js`:** `notFoundHandler` creates `404` `AppError`; `errorHandler` formats malformed JSON (`400`), operational errors, and safe `500` responses (`{ success: false, message, errors }`).
- **`utils/AppError.js`:** Operational error class with `statusCode`, `errors`, and `isOperational`.

---

## 2. Implemented Middleware Pipeline

1. `helmet()` — Protective HTTP headers (`X-Content-Type-Options`, etc.)
2. `cors({ origin: dynamicCheck(CLIENT_URL), credentials: true })` — Rejects unauthorized origins with `403` and never uses wildcard `*`
3. `express.json({ limit: '10kb' })` — Parses JSON bodies
4. `apiLimiter` + `apiRoutes` (`/api/health`)
5. `notFoundHandler` — Catches unmatched routes (`404`)
6. `errorHandler` — Centralized JSON error formatter
