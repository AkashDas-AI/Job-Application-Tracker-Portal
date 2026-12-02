# Project Folder Structure

> **Implementation Status:** `Implemented & Verified (Phases 1–10 Complete)`
> Full MERN workspace (`client/`, `server/`, `docs/`, `images/`). Local secrets (`server/.env`), `node_modules/`, `client/dist/`, and private local notes are excluded via `.gitignore`.

---

## 1. Current Workspace Tree (Actual)

```text
Job Application Tracker Portal/
├── .git/                           # Existing Git repository (branch: main)
├── client/
│   ├── public/                     # Static public assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/EmptyState.jsx
│   │   │   ├── layout/AppLayout.jsx
│   │   │   └── ui/{Button,Card,Input,StatusBadge}.jsx
│   │   ├── constants/applications.js
│   │   ├── contexts/AuthContext.jsx
│   │   ├── features/
│   │   │   ├── applications/
│   │   │   │   ├── pages/{ApplicationsPage,ApplicationFormPage}.jsx
│   │   │   │   └── services/applicationService.js
│   │   │   ├── auth/
│   │   │   │   ├── pages/{LoginPage,RegisterPage}.jsx
│   │   │   │   └── services/authService.js
│   │   │   └── dashboard/
│   │   │       ├── pages/DashboardPage.jsx
│   │   │       └── services/dashboardService.js
│   │   ├── pages/NotFoundPage.jsx
│   │   ├── routes/{AppRoutes,GuestRoute,ProtectedRoute}.jsx
│   │   ├── services/apiClient.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tests/
│   │   └── services.test.js        # Service & CSRF interceptor unit tests (2/2 passing)
│   ├── .env.example                # Safe frontend env template
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json           # Generated lockfile for npm ci
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/{database,env}.js
│   │   ├── controllers/{applicationController,authController,dashboardController,healthController}.js
│   │   ├── middleware/{authMiddleware,csrfMiddleware,errorMiddleware,rateLimiter,validateMiddleware}.js
│   │   ├── models/{JobApplication,User}.js
│   │   ├── routes/{applicationRoutes,authRoutes,dashboardRoutes,healthRoutes,index}.js
│   │   ├── utils/{AppError,cookies,jwt,password}.js
│   │   ├── validators/{applicationValidators,authValidators}.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── app.test.js             # Express API & middleware tests (7/7 passing)
│   │   ├── applications.test.js    # Application CRUD & ownership tests (3/3 passing)
│   │   ├── auth.test.js            # Auth, JWT, cookie & CSRF tests (5/5 passing)
│   │   ├── dashboard_filters.test.js # Dashboard stats & query filter/sort/pagination tests (2/2 passing)
│   │   ├── database.test.js        # Env, DB lifecycle & Mongoose schema tests (5/5 passing)
│   │   └── edge_cases.test.js      # Boundary & edge-case tests (3/3 passing)
│   ├── .env.example                # Safe backend env template
│   ├── package.json
│   └── package-lock.json           # Generated lockfile for npm ci
├── docs/          # Central technical knowledge base (22 docs + assets/screenshots/*.png)
├── .gitattributes                  # Cross-platform line-ending rules
├── .gitignore                      # Excludes node_modules/, .env, dist/, logs, caches
├── .nvmrc                          # Pinned Node.js version (22.23.2)
├── LICENSE                         # MIT License (Akash Das)
└── README.md                       # Root repository overview
```

---

## 2. Planned Application Tree (Phase 1+)

```text
Job Application Tracker Portal/
├── docs/          # Central technical knowledge base (Implemented)
├── client/                         # React.js frontend application (Planned)
│   ├── public/
│   ├── src/
│   │   ├── api/                    # Axios instance and endpoint wrappers
│   │   ├── components/             # Reusable UI components (Navbar, Cards, Modals, Badges)
│   │   ├── context/                # React Context providers (AuthContext, etc.)
│   │   ├── hooks/                  # Custom hooks (useAuth, useApplications)
│   │   ├── pages/                  # Route-level pages (Login, Register, Dashboard, Applications)
│   │   ├── routes/                 # ProtectedRoute and route definitions
│   │   ├── utils/                  # Formatters, constants, status color maps
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── server/                         # Node.js + Express backend (Planned)
│   ├── config/                     # DB connection and environment config
│   ├── controllers/                # Route handlers (authController, applicationController)
│   ├── middleware/                 # Auth, validation, and error-handling middleware
│   ├── models/                     # Mongoose schemas (User, Application)
│   ├── routes/                     # Express routers (authRoutes, applicationRoutes)
│   ├── utils/                      # Token helpers, custom error classes
│   ├── .env.example
│   ├── server.js                   # Express app entry point
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore                      # Root Git ignore rules (Planned)
├── .nvmrc                          # Project Node.js version declaration (Planned)
└── README.md                       # Repository overview (Planned)
```

---

## 3. Folder Responsibilities

| Folder | Status | Responsibility |
| :--- | :--- | :--- |
| `docs/` | **Implemented** | Central technical documentation, diagrams, logs, and changelogs |
| `docs/assets/` | **Implemented** | Visual assets (`architecture/`, `database/`, `api/`, `screenshots/`) |
| `client/` | Planned | React SPA, routing, state management, and UI components |
| `server/` | Planned | Express API server, Mongoose models, auth middleware, and business logic |

---

## 4. Structure Change Log

- **2026-12-02 (Phase 0):** Created `docs/` with 19 numbered docs, `README.md` index, and 4 `assets/` subfolders.
