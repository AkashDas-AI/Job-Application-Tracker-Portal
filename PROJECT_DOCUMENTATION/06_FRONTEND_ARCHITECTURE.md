# 06 — Frontend Architecture

> **Implementation Status:** `Phase 2 — Core Frontend Implemented (Mock Data Mode)`
> - **Implemented:** Vite + React 19 + Tailwind CSS v4, `AppRoutes`, `AppLayout` (responsive sidebar/header), reusable UI components (`Button`, `Input`, `Card`, `StatusBadge`, `EmptyState`), `DashboardPage` (KPIs + Recharts BarChart), `ApplicationsPage` (search + status filter + demo delete), `ApplicationFormPage` (10-field create/edit form), `LoginPage`, `RegisterPage`, `NotFoundPage`, and `apiClient` (Axios with `withCredentials: true`).
> - **Planned (Phases 5–8):** `AuthContext`, `ProtectedRoute` guards, live backend API integration, and pagination.

---

## 1. Implemented Routing (`client/src/routes/AppRoutes.jsx`)

| Route | Component | Layout | Status |
| :--- | :--- | :--- | :--- |
| `/` | Redirect → `/dashboard` | — | Implemented |
| `/login` | `LoginPage` | Standalone | Implemented (UI Preview) |
| `/register` | `RegisterPage` | Standalone | Implemented (UI Preview) |
| `/dashboard` | `DashboardPage` | `AppLayout` | Implemented (Demo Data) |
| `/applications` | `ApplicationsPage` | `AppLayout` | Implemented (Demo Data) |
| `/applications/new` | `ApplicationFormPage` | `AppLayout` | Implemented (UI Preview) |
| `/applications/:id/edit` | `ApplicationFormPage` | `AppLayout` | Implemented (UI Preview) |
| `*` | `NotFoundPage` | Standalone | Implemented |

---

## 2. Implemented Component Hierarchy

```mermaid
flowchart TD
    Main["main.jsx"] --> App["App.jsx (BrowserRouter + ToastContainer)"]
    App --> Routes["AppRoutes.jsx"]
    Routes --> Login["LoginPage"]
    Routes --> Register["RegisterPage"]
    Routes --> Layout["AppLayout (Sidebar + Topbar + Outlet)"]
    Layout --> Dash["DashboardPage (KPIs + Recharts BarChart)"]
    Layout --> Apps["ApplicationsPage (Search + Filter + Cards)"]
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

- **`services/apiClient.js`:** Axios instance pointing to `VITE_API_URL` (`http://localhost:5000/api`) with `withCredentials: true` for future HTTP-only cookie auth.
- **Current State:** Local React `useState` / `useMemo` with synthetic `MOCK_APPLICATIONS` in `constants/applications.js`. Global `AuthContext` and `ProtectedRoute` will be wired in **Phase 5**.
