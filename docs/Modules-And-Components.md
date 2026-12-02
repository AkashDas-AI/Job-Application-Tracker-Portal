# Modules and Components

> **Implementation Status:** `Implemented & Verified`
> This document maps the implemented backend (`server/src/`) and frontend (`client/src/`) modules.

---

## 1. Backend Modules (`server/src/`)

| Module | What It Does | Dependencies | Communicates With |
| :--- | :--- | :--- | :--- |
| `config/env.js` | Validates `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `COOKIE_SECURE` | `dotenv` | `server.js`, `app.js` |
| `config/database.js` | Connects/disconnects MongoDB Atlas with Windows loopback-DNS SRV fallback (`KI-02`) | `mongoose`, `node:dns` | `server.js`, MongoDB Atlas |
| `models/User.js` | User schema (`name`, unique lowercase `email`, `passwordHash` `select: false`, timestamps) | `mongoose` | `authController`, `authMiddleware` |
| `models/JobApplication.js` | Application schema, 6 statuses, 5 job types, `http/https` URL & deadline validators, compound indexes | `mongoose` | `applicationController`, `dashboardController` |
| `middleware/authMiddleware.js` | `protect`: verifies `access_token` `HttpOnly` cookie JWT and confirms user exists in DB | `jwt.js`, `User`, `AppError` | Protected routes |
| `middleware/csrfMiddleware.js` | Signed Double-Submit Cookie CSRF (`csrf_token` + `X-CSRF-Token` + `Origin` check) | `node:crypto`, `env.js` | Mutating `/auth` & `/applications` routes |
| `middleware/rateLimiter.js` | `createRateLimiter` factory (`apiLimiter` and `authLimiter`) | `express-rate-limit` | `app.js`, `authRoutes.js` |
| `middleware/validateMiddleware.js` | Normalizes `express-validator` errors into `400` `AppError` | `express-validator`, `AppError` | `authRoutes.js`, `applicationRoutes.js` |
| `middleware/errorMiddleware.js` | `notFoundHandler` (`404`) and centralized `errorHandler` | `AppError`, `env.js` | `app.js` |
| `controllers/authController.js` | `getCsrfToken`, `register`, `login`, `getMe`, `logout` | `User`, `password.js`, `jwt.js`, `cookies.js` | `authRoutes.js` |
| `controllers/applicationController.js` | CRUD, mass-assignment whitelist (`pickAllowedFields`), `403`/`404` ownership, search/filter/sort/pagination | `JobApplication`, `AppError` | `applicationRoutes.js` |
| `controllers/dashboardController.js` | `getDashboardStats` via single MongoDB `$facet` aggregation | `JobApplication` | `dashboardRoutes.js` |
| `controllers/healthController.js` | `getHealth` liveness and DB state check | `mongoose` | `healthRoutes.js` |

---

## 2. Frontend Modules (`client/src/`)

| Module / Component | What It Does | Inputs / Dependencies |
| :--- | :--- | :--- |
| `services/apiClient.js` | Axios client (`withCredentials: true`) + in-memory CSRF token cache & request interceptor | `import.meta.env?.VITE_API_URL` |
| `contexts/AuthContext.jsx` | Global auth state (`user`, `loading`, `login`, `register`, `logout`) hydrated from `/api/auth/me` | `authService.js` |
| `features/auth/services/authService.js` | API wrappers for `/auth/{me,login,register,logout}` + `clearCsrfTokenMemory` | `apiClient.js` |
| `features/applications/services/applicationService.js` | API wrappers for `/applications` CRUD and query params | `apiClient.js` |
| `features/dashboard/services/dashboardService.js` | API wrapper for `GET /dashboard/stats` | `apiClient.js` |
| `routes/AppRoutes.jsx`, `ProtectedRoute.jsx`, `GuestRoute.jsx` | Maps `/login`, `/register`, `/dashboard`, `/applications`, `/applications/new`, `/applications/:id/edit`, `*` with auth guards | `AuthContext` |
| `components/layout/AppLayout.jsx` | Responsive sidebar, sticky header, Escape-key mobile drawer, Skip link, Logout | `AuthContext`, `<Outlet />` |
| `components/ui/{Button,Input,Card,StatusBadge}.jsx` | Accessible UI primitives (`aria-invalid`, `role="alert"`, status dots) | Props |
| `components/common/EmptyState.jsx` | Empty-state fallback with optional reset/create action | `title`, `description`, `action` |
| `features/dashboard/pages/DashboardPage.jsx` | Live KPIs, 6-status summary, Recharts PieChart + BarChart, Recent Apps, Upcoming Deadlines | `dashboardService` |
| `features/applications/pages/ApplicationsPage.jsx` | Debounced search, status filter, 6-mode sort, pagination, delete confirmation | `applicationService` |
| `features/applications/pages/ApplicationFormPage.jsx` | 10-field Add/Edit form with client-side validation and pre-fill | `applicationService`, optional `:id` |
| `features/auth/pages/{LoginPage,RegisterPage}.jsx` | Login and registration forms with validation, Show/Hide password toggle, Toastify feedback | `AuthContext` |
| `pages/NotFoundPage.jsx` | 404 fallback page with link back to dashboard | Router |
