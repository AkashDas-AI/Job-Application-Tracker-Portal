# 06 — Frontend Architecture

> **Implementation Status:** `Phase 8 — UI Polishing, Accessibility & Responsive Verification Completed`
> - **Implemented:** Vite + React 19 + Tailwind CSS v4, `AuthContext`, `ProtectedRoute`/`GuestRoute`, `AppLayout` (Skip link, Escape-key mobile drawer, `aria-expanded`), `Button` & `Input` (`aria-invalid`, `role="alert"`, touch-friendly heights), `StatusBadge` (color + dot indicator), `DashboardPage` (KPIs, 6-status grid, Recharts PieChart + BarChart), `ApplicationsPage` (server-side search/filter/sort/pagination, `break-words`, `aria-live`), `ApplicationFormPage` (3 sectioned layout, mobile-stacked actions), `LoginPage`/`RegisterPage` (Show/Hide password toggle, `autoComplete`), `NotFoundPage`, and `prefers-reduced-motion` support.
> - **Verified:** Live Chrome responsive verification at `375px`, `768px`, and `1440px` across all 7 routes (`scrollWidth <= innerWidth`), with screenshots stored in `docs/assets/screenshots/`.

---

## 1. Implemented Routing (`client/src/routes/AppRoutes.jsx`)

| Route | Component | Layout / Guard | Status |
| :--- | :--- | :--- | :--- |
| `/` | Redirect → `/dashboard` | — | Implemented |
| `/login` | `LoginPage` | `GuestRoute` | Implemented & Live-Verified |
| `/register` | `RegisterPage` | `GuestRoute` | Implemented & Live-Verified |
| `/dashboard` | `DashboardPage` | `ProtectedRoute` + `AppLayout` | Implemented (Live `/api/dashboard/stats`) |
| `/applications` | `ApplicationsPage` | `ProtectedRoute` + `AppLayout` | Implemented (Live `/api/applications`) |
| `/applications/new` | `ApplicationFormPage` | `ProtectedRoute` + `AppLayout` | Implemented & Live-Verified |
| `/applications/:id/edit` | `ApplicationFormPage` | `ProtectedRoute` + `AppLayout` | Implemented & Live-Verified |
| `*` | `NotFoundPage` | Standalone | Implemented |

---

## 2. Implemented Component Hierarchy

```mermaid
flowchart TD
    Main["main.jsx"] --> App["App.jsx (BrowserRouter + AuthProvider + ToastContainer)"]
    App --> Routes["AppRoutes.jsx"]
    Routes --> Guest["GuestRoute"]
    Guest --> Login["LoginPage"]
    Guest --> Register["RegisterPage"]
    Routes --> Prot["ProtectedRoute"]
    Prot --> Layout["AppLayout (Sidebar + Topbar + Outlet)"]
    Layout --> Dash["DashboardPage (KPIs + Recharts PieChart/BarChart)"]
    Layout --> Apps["ApplicationsPage (Search + Filter + Sort + Pagination)"]
    Layout --> Form["ApplicationFormPage (10-Field Form)"]
    Routes --> NotFound["NotFoundPage"]
```

---

## 3. UI Design System & Reusable Components

- **`Button.jsx`:** Supports `primary`, `secondary`, `danger`, `ghost` variants and `sm`, `md`, `lg` sizes.
- **`Input.jsx`:** Polymorphic (`input`, `select`, `textarea`) with label and inline validation error message.
- **`Card.jsx`:** Consistent rounded border surface container.
- **`StatusBadge.jsx`:** Color-coded pills for all 6 agreed statuses (`Applied`, `Under Review`, `Shortlisted`, `Interview`, `Offer`, `Rejected`).
- **`EmptyState.jsx`:** Centered empty-state fallback with icon and reset/action slot.

---

## 4. API Client & State Management

- **`services/apiClient.js`:** Axios instance pointing to `VITE_API_URL` (`http://localhost:5000/api`) with `withCredentials: true` for HTTP-only cookie auth and an in-memory `X-CSRF-Token` request interceptor for mutating methods (`POST`, `PUT`, `PATCH`, `DELETE`).
- **State Management:** Global `AuthContext` (`client/src/contexts/AuthContext.jsx`) hydrates session state from `GET /api/auth/me` and drives `ProtectedRoute` / `GuestRoute`, while `DashboardPage` and `ApplicationsPage` manage feature-level loading, error, filter, sort, and pagination state via `dashboardService` and `applicationService`.
