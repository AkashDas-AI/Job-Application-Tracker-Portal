# 05 — Project Folder Structure

> **Implementation Status:** `Phase 1 — Setup Completed`
> Root configuration files, `PROJECT_DOCUMENTATION/`, and base `client/` & `server/` directories are initialized. Application source files inside `client/src/` and `server/src/` will be added in Phases 2 and 3.

---

## 1. Current Workspace Tree (Actual — Phase 1)

```text
Job Application Tracker Portal/
├── .git/                           # Existing Git repository (branch: main)
├── client/
│   ├── public/                     # Static public assets (empty, ready for Phase 2)
│   ├── src/                        # React source root (empty, ready for Phase 2)
│   ├── .env.example                # Safe frontend env template
│   └── package.json                # Frontend manifest (Phase 1 baseline)
├── server/
│   ├── src/                        # Express source root (empty, ready for Phase 3)
│   ├── tests/                      # Backend test directory (empty, ready for Phase 9)
│   ├── .env.example                # Safe backend env template
│   └── package.json                # Backend manifest (Phase 1 baseline)
├── PROJECT_DOCUMENTATION/          # Central technical knowledge base (22 docs + assets/)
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
