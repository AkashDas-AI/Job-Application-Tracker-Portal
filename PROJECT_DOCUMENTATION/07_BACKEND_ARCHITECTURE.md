# 07 — Backend Architecture

> **Implementation Status:** `Phase 0 — Planned Architecture`
> No backend server files have been created yet. This document defines the planned Express.js architecture for Phases 1–5.

---

## 1. Express Server Architecture (Planned)

The backend will live in `server/` and follow a modular **Routes → Middleware → Controllers → Models** architecture:

- **`server.js`:** Initializes Express, loads environment variables, connects to MongoDB, registers global middleware (`cors`, `helmet`, `express.json`, `morgan`), mounts API routers, and attaches the centralized error handler.
- **`config/`:** Database connection helper (`db.js`) and environment configuration validation.
- **`routes/`:** Maps HTTP methods and URL paths to middleware chains and controller functions.
- **`middleware/`:** Handles JWT authentication (`protect`), request validation (`validate`), and centralized error formatting (`errorHandler`).
- **`controllers/`:** Contains request/response orchestration, ownership verification, and business logic.
- **`models/`:** Defines Mongoose schemas, hooks, and indexes.
- **`utils/`:** Reusable helpers such as JWT signing, async error wrappers, and custom `AppError` classes.

---

## 2. Planned Route & Controller Map

| Router File | Base Path | Controller | Responsibility |
| :--- | :--- | :--- | :--- |
| `authRoutes.js` | `/api/auth` | `authController.js` | Register, login, get current user profile |
| `applicationRoutes.js` | `/api/applications` | `applicationController.js` | Application CRUD, search/filter/sort, dashboard stats |

---

## 3. Planned Middleware Pipeline

1. **Security & Parsing:** `helmet()` → `cors(corsOptions)` → `express.json()`
2. **Logging (Dev):** `morgan('dev')`
3. **Route Matching:** `/api/auth/*` or `/api/applications/*`
4. **Authentication (`protect`):** Extracts Bearer token from `Authorization` header, verifies JWT, attaches `req.user`.
5. **Validation:** Validates `req.body`, `req.params`, and `req.query`; returns `400 Bad Request` on invalid input.
6. **Controller Execution:** Executes business logic and Mongoose queries.
7. **404 Not Found Handler:** Catches unmatched routes.
8. **Centralized Error Handler:** Converts operational errors, Mongoose `ValidationError`, `CastError` (invalid `ObjectId`), and duplicate key errors (`11000`) into clean JSON responses.

---

## 4. Error Handling Strategy (Planned)

Standardized JSON error format:

```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": []
}
```

- **Development mode:** May include stack traces for debugging.
- **Production mode:** Hides internal stack traces and returns safe error messages only.
