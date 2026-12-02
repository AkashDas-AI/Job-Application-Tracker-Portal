# 05 — Project Folder Structure

> **Implementation Status:** `Phase 2 — Frontend Created`
> `client/` has been initialized with Vite, React, Tailwind CSS, routing, layout, reusable UI components, and feature pages (`client/node_modules/` and `client/dist/` are excluded from Git). `server/src/` remains ready for Phase 3.

---

## 1. Current Workspace Tree (Actual — Phase 2)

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
│   │   └── database.test.js        # Env & Mongoose schema tests (4/4 passing)
│   ├── .env.example                # Safe backend env template
│   ├── package.json
│   └── package-lock.json           # Generated lockfile for npm ci
├── PROJECT_DOCUMENTATION/          # Central technical knowledge base (22 docs + assets/screenshots/*.png)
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
├── PROJECT_DOCUMENTATION/          # Central technical knowledge base (Implemented)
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
| `PROJECT_DOCUMENTATION/` | **Implemented** | Central technical documentation, diagrams, logs, and changelogs |
| `PROJECT_DOCUMENTATION/assets/` | **Implemented** | Visual assets (`architecture/`, `database/`, `api/`, `screenshots/`) |
| `client/` | Planned | React SPA, routing, state management, and UI components |
| `server/` | Planned | Express API server, Mongoose models, auth middleware, and business logic |

---

## 4. Structure Change Log

- **2026-12-02 (Phase 0):** Created `PROJECT_DOCUMENTATION/` with 19 numbered docs, `README.md` index, and 4 `assets/` subfolders.
