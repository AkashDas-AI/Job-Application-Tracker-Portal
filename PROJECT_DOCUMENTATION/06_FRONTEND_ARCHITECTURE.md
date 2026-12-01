# 06 — Frontend Architecture

> **Implementation Status:** `Phase 0 — Planned Architecture`
> No React application files have been created yet. This document defines the planned frontend design for Phases 6–8.

---

## 1. Planned React Application Structure

The frontend will be built as a React Single Page Application (SPA) inside `client/`, communicating with the Express backend via a centralized Axios client.

---

## 2. Planned Pages & Routing

| Route | Page Component | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `LandingPage` (or redirect) | Public | Overview / redirect to Dashboard or Login |
| `/login` | `LoginPage` | Public (Guest) | User sign-in form |
| `/register` | `RegisterPage` | Public (Guest) | New account registration form |
| `/dashboard` | `DashboardPage` | Protected | Summary statistics, status breakdown, recent applications |
| `/applications` | `ApplicationsPage` | Protected | Full searchable, filterable, sortable list of applications |
| `/applications/new` | `ApplicationFormPage` | Protected | Create a new job application |
| `/applications/:id/edit` | `ApplicationFormPage` | Protected | Edit an existing job application |
| `*` | `NotFoundPage` | Public | 404 fallback view |

---

## 3. Planned Component Hierarchy

```mermaid
flowchart TD
    App["App.jsx"]
    AuthProv["AuthProvider (Context)"]
    Router["BrowserRouter"]
    Navbar["Navbar / Sidebar"]
    PublicRoutes["Public Routes\n(LoginPage, RegisterPage)"]
    Protected["ProtectedRoute Guard"]
    Dash["DashboardPage"]
    Apps["ApplicationsPage"]
    Form["ApplicationFormPage"]

    App --> AuthProv --> Router
    Router --> Navbar
    Router --> PublicRoutes
    Router --> Protected
    Protected --> Dash
    Protected --> Apps
    Protected --> Form
```

---

## 4. State Management & Context Providers (Planned)

- **`AuthContext`:** Stores `user`, `token`, `isAuthenticated`, `loading`, and exposes `login()`, `register()`, `logout()`.
- **Local Component State (`useState` / `useReducer`):** Manages form inputs, filter/search query parameters, loading spinners, and inline error banners.
- **Custom Hooks (Planned):**
  - `useAuth()` — Consumes `AuthContext` cleanly.
  - `useApplications()` — Encapsulates fetching, creating, updating, and deleting applications.

---

## 5. API Integration Layer (Planned)

- A single Axios instance (`client/src/api/axiosInstance.js`) configured with `baseURL` from environment variables (`VITE_API_URL` or `REACT_APP_API_URL`).
- **Request Interceptor:** Automatically attaches `Authorization: Bearer <token>` if a token is present.
- **Response Interceptor:** Catches `401 Unauthorized` responses to clear invalid auth state and redirect to `/login`.

---

## 6. Form Handling & UI Design System (Planned)

- **Form Handling:** Controlled inputs with client-side validation (required fields, valid email/URL format, password length) and server-side error mapping.
- **UI Feedback:** Loading indicators during async requests, empty-state prompts when no applications match filters, and confirmation dialogs before destructive delete actions.
- **Status Badges:** Consistent color-coded badges for `Applied`, `Interviewing`, `Offer`, `Rejected`, and `Withdrawn`.

---

## 7. Frontend Data Flow (Planned)

1. User interacts with a form or filter control.
2. Page/hook dispatches an API call through `client/src/api/`.
3. Axios interceptor attaches the JWT and sends the request to Express.
4. On success, React state updates and re-renders the UI; on failure, an accessible error message is displayed.
