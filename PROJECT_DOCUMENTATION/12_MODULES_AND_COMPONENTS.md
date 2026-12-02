# 12 — Modules and Components

> **Implementation Status:** `Phase 0 — Planned Modules`
> No application modules have been implemented yet. This document maps out the planned backend and frontend modules.

---

## 1. Planned Backend Modules (`server/`)

| Module | What It Does | Dependencies | Communicates With |
| :--- | :--- | :--- | :--- |
| **Database Config (`config/db.js`)** | Establishes and logs MongoDB connection | `mongoose`, `dotenv` | `server.js`, MongoDB |
| **User Model (`models/User.js`)** | Defines user schema, email uniqueness, password hashing hook | `mongoose`, `bcryptjs` | `authController`, `authMiddleware` |
| **Application Model (`models/Application.js`)** | Defines job application schema, enums, and indexes | `mongoose` | `applicationController` |
| **Auth Middleware (`middleware/authMiddleware.js`)** | Verifies Bearer JWT and populates `req.user` | `jsonwebtoken`, `User` | Protected routes |
| **Error Middleware (`middleware/errorMiddleware.js`)** | Normalizes operational and Mongoose errors into JSON | Express error signature | `server.js` |
| **Auth Controller (`controllers/authController.js`)** | Handles registration, login, and `/me` profile | `User`, `jsonwebtoken`, `bcryptjs` | `authRoutes` |
| **Application Controller (`controllers/applicationController.js`)** | **Implemented** — CRUD, ownership checks (`user === req.user._id`), mass-assignment whitelist | `JobApplication`, `AppError` | `applicationRoutes` |
| **Application Validators (`validators/applicationValidators.js`)** | **Implemented** — `express-validator` rules + `isMongoId()` param validation | `express-validator`, `JobApplication` | `applicationRoutes` |
| **Application Service (`client/src/features/applications/services/applicationService.js`)** | **Implemented** — Axios wrappers for `/api/applications` CRUD | `apiClient` (cookies + CSRF) | `ApplicationsPage`, `ApplicationFormPage` |

---

## 2. Frontend Modules (`client/src/`) — Phase 2 Implemented

| Module / Component | Status | What It Does | Inputs / Props |
| :--- | :--- | :--- | :--- |
| `services/apiClient.js` | **Implemented** | Axios client with `VITE_API_URL` and `withCredentials: true` | `import.meta.env.VITE_API_URL` |
| `constants/applications.js` | **Implemented** | Agreed 6 statuses, 5 job types, badge styles, and synthetic `MOCK_APPLICATIONS` | — |
| `routes/AppRoutes.jsx` | **Implemented** | Maps `/dashboard`, `/applications`, `/applications/new`, `/applications/:id/edit`, `/login`, `/register`, `*` | — |
| `components/layout/AppLayout.jsx` | **Implemented** | Responsive sidebar + sticky header + `<Outlet />` | Router `<Outlet />` |
| `components/ui/{Button,Input,Card,StatusBadge}.jsx` | **Implemented** | Reusable form, surface, and status pill primitives | `variant`, `label`, `error`, `status`, etc. |
| `components/common/EmptyState.jsx` | **Implemented** | Empty-state fallback with optional reset action | `title`, `description`, `action` |
| `features/dashboard/pages/DashboardPage.jsx` | **Implemented** | 4 KPI cards, Recharts BarChart, recent applications list | `MOCK_APPLICATIONS` |
| `features/applications/pages/ApplicationsPage.jsx` | **Implemented** | Search, status filter, responsive card grid, demo delete | `MOCK_APPLICATIONS` |
| `features/applications/pages/ApplicationFormPage.jsx` | **Implemented** | 10-field Add/Edit form with client-side validation | Optional `:id` route param |
| `features/auth/pages/{LoginPage,RegisterPage}.jsx` | **Implemented** | Login and registration UI forms with validation & Toastify feedback | User form state |
| `AuthContext` & `ProtectedRoute` | *Planned (Phase 5)* | Global auth state and route guards | — |
