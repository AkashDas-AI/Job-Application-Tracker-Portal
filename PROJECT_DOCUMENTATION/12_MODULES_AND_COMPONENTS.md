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
| **Application Controller (`controllers/applicationController.js`)** | Handles CRUD, search/filter/sort, and stats aggregation | `Application` | `applicationRoutes` |

---

## 2. Planned Frontend Modules (`client/`)

| Module / Component | What It Does | Inputs / Props | Communicates With |
| :--- | :--- | :--- | :--- |
| **Axios Client (`api/axiosInstance.js`)** | Central HTTP client with JWT & 401 interceptors | `VITE_API_URL`, stored token | Express API |
| **Auth Context (`context/AuthContext.jsx`)** | Global auth state (`user`, `token`, `login`, `logout`) | Children | `axiosInstance`, `ProtectedRoute`, `Navbar` |
| **ProtectedRoute (`routes/ProtectedRoute.jsx`)** | Blocks unauthenticated access to private pages | `children` / `<Outlet />` | `AuthContext`, React Router |
| **Navbar (`components/Navbar.jsx`)** | Navigation links and logout action | `AuthContext` | Router, `AuthContext` |
| **StatusBadge (`components/StatusBadge.jsx`)** | Color-coded badge for application status | `status` string | `ApplicationCard`, `DashboardPage` |
| **FilterBar (`components/FilterBar.jsx`)** | Search input, status filter, jobType filter, sort select | Filter state + callbacks | `ApplicationsPage` |
| **ApplicationCard (`components/ApplicationCard.jsx`)** | Displays summary of one application with edit/delete actions | `application`, `onDelete` | `ApplicationsPage` |
| **DashboardPage (`pages/DashboardPage.jsx`)** | Displays stats cards and recent applications | API `/stats` response | `applicationApi` |
| **ApplicationFormPage (`pages/ApplicationFormPage.jsx`)** | Shared Create/Edit form for job applications | Optional `:id` route param | `applicationApi` |
