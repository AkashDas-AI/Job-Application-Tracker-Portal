# Job Application Tracker Portal

![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=flat&logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.21-5A29E4?style=flat&logo=axios&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3.11-22B5BF?style=flat)
![Lucide React](https://img.shields.io/badge/Lucide_React-Icons-F56565?style=flat)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-9-880000?style=flat)
![REST API](https://img.shields.io/badge/API-REST-0284C7?style=flat)
![JWT](https://img.shields.io/badge/Auth-JWT_HTTP--Only_Cookies-000000?style=flat&logo=jsonwebtokens&logoColor=white)
![bcryptjs](https://img.shields.io/badge/Password-bcryptjs-4F46E5?style=flat)
![Node Test Runner](https://img.shields.io/badge/Testing-node%3Atest-339933?style=flat&logo=nodedotjs&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
  - [Authentication](#authentication)
  - [Dashboard and Responsive Interface](#dashboard-and-responsive-interface)
  - [Application Management and Filtering](#application-management-and-filtering)
  - [Database and API Verification](#database-and-api-verification)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Data Flow](#data-flow)
- [Project Structure](#project-structure)
- [Local Installation and Setup](#local-installation-and-setup)
- [Environment Variables](#environment-variables)
  - [Frontend (`client/.env.example`)](#frontend-clientenvexample)
  - [Backend (`server/.env.example`)](#backend-serverenvexample)
- [API Overview](#api-overview)
- [Database Design](#database-design)
- [Security](#security)
- [Testing and Validation](#testing-and-validation)
- [Documentation](#documentation)
- [Known Issues](#known-issues)
- [Deployment Status](#deployment-status)
- [License and Ownership](#license-and-ownership)

---

A full-stack MERN web application built to help job seekers organize, track, and analyze their job applications from initial submission through final outcome.

Job seekers applying across multiple portals often lose track of application links, deadlines, compensation notes, and interview stages in scattered spreadsheets. The **Job Application Tracker Portal** provides an authenticated, database-backed workspace with per-user data isolation, server-side search and filtering, and live pipeline analytics for students, recent graduates, and active professionals.

---

## Features

- **User Registration and Login:** Secure account creation and sign-in with email normalization and duplicate-account protection.
- **Protected Routes and Logout:** Cookie-backed session restoration via `/api/auth/me`, route guards (`ProtectedRoute` and `GuestRoute`), and clean session termination.
- **Job Application CRUD:** Create, read, update, and delete job applications with company, job title, location, job type, salary, job URL, applied date, deadline, status, and notes.
- **Application Status Tracking:** Six structured pipeline stages: `Applied`, `Under Review`, `Shortlisted`, `Interview`, `Offer`, and `Rejected`.
- **Search, Filters, Sorting, and Pagination:** Server-side keyword search across company, job title, and location, status filtering, six allowlisted sort modes (including null-last deadline sorting), and paginated results.
- **Dashboard Analytics and Charts:** KPI summary cards, six-status breakdown, status distribution pie chart, and monthly application activity bar chart powered by MongoDB `$facet` aggregation.
- **Recent Applications and Upcoming Deadlines:** Quick visibility into the latest tracked roles and active upcoming deadlines (automatically excluding `Offer` and `Rejected` statuses).
- **Responsive Layout:** Adaptive sidebar navigation on desktop and an accessible slide-out drawer on tablet and mobile viewports.
- **Validation, Loading, Empty, and Error States:** Client-side and server-side validation feedback, inline field alerts, loading indicators, and graceful empty/404 states.
- **Per-User Data Isolation:** Every query and mutation scopes records to the authenticated user and enforces ownership checks (`403`/`404`).

---

## Screenshots

### Authentication

| Login Page | Registration Page |
| :---: | :---: |
| ![Login Page](images/01-login-page.png) | ![Registration Page](images/07-register-page.png) |

### Dashboard and Responsive Interface

| Analytics Dashboard | Responsive Mobile View |
| :---: | :---: |
| ![Analytics Dashboard](images/02-dashboard.png) | ![Responsive Mobile View](images/06-responsive-view.png) |

### Application Management and Filtering

| Applications Management | Search, Filter, and Sort |
| :---: | :---: |
| ![Applications Management](images/03-applications-management.png) | ![Search and Filters](images/05-search-and-filters.png) |

| Add Application Form | Edit Application Form |
| :---: | :---: |
| ![Add Application Form](images/04-add-application.png) | ![Edit Application Form](images/08-edit-application.png) |

### Database and API Verification

| MongoDB Atlas Data Explorer | Authenticated API Response |
| :---: | :---: |
| ![MongoDB Atlas Data](images/09-mongodb-data.png) | ![API Testing](images/10-api-testing.png) |

---

## Technology Stack

### Frontend
- **React 19:** Component-based user interface with Context API authentication state (`AuthContext`).
- **Vite 8:** Fast local development server and production asset bundler.
- **Tailwind CSS 4:** Utility-first styling, responsive grid layouts, and `prefers-reduced-motion` support.
- **React Router DOM 7:** Declarative client routing with `ProtectedRoute` and `GuestRoute` wrappers.
- **Axios:** HTTP client configured with `withCredentials: true` and an in-memory CSRF token request interceptor.
- **Recharts:** Responsive `PieChart` and `BarChart` visualizations on the dashboard.
- **Lucide React & React Toastify:** Accessible UI icons and non-blocking toast notifications.

### Backend
- **Node.js 22 & Express 5:** Stateless REST API server with modular routing, middleware, validators, and controllers.
- **Mongoose 9:** ODM for MongoDB schema validation, indexing, and `$facet` aggregation pipelines.
- **Security Middleware:** `bcryptjs` (password hashing), `jsonwebtoken` (HS256 JWT signing/verification), `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `express-validator`, and `node:crypto` (Signed Double-Submit Cookie CSRF protection).

### Database and Testing
- **MongoDB Atlas:** Cloud-hosted MongoDB database (`job_tracker`) storing `users` and `jobapplications` collections.
- **Node.js Built-in Test Runner (`node --test`):** Automated backend API/unit test suites and frontend service/CSRF interceptor unit tests.

---

## Architecture

The project follows a decoupled 3-tier client-server architecture:

```mermaid
flowchart LR
  User["Browser User"] --> ReactUI["React 19 + Vite SPA"]
  ReactUI --> AxiosClient["Axios Client (withCredentials + CSRF Interceptor)"]
  AxiosClient --> ExpressAPI["Express 5 REST API"]
  ExpressAPI --> SecurityMW["Security Middleware (Helmet, CORS, Rate Limit, JWT Protect, CSRF)"]
  SecurityMW --> Controllers["Controllers and Validators"]
  Controllers --> MongooseODM["Mongoose 9 ODM"]
  MongooseODM --> MongoAtlas["MongoDB Atlas (job_tracker)"]
```

- **Presentation Tier (`client/`):** Renders pages, performs immediate client-side validation, caches the CSRF token in memory, and sends credentialed requests to the backend.
- **Application Tier (`server/`):** Enforces security headers, strict origin CORS, rate limiting, JWT cookie authentication, CSRF verification, input validation, and business logic.
- **Data Tier (MongoDB Atlas):** Persists user and application documents with compound indexes and executes single-round-trip dashboard aggregations.

---

## Data Flow

A typical authenticated request (such as creating or updating a job application) flows through seven stages:

1. **UI Interaction:** The user submits a form or triggers an action in the React interface.
2. **Service Call:** The feature service invokes `apiClient` (`Axios` with `withCredentials: true`), which attaches `X-CSRF-Token` from memory on mutating requests.
3. **Security Middleware:** Express runs `helmet`, strict `cors`, `apiLimiter`, `protect` (verifying the `HttpOnly` `access_token` JWT cookie and confirming the user exists in MongoDB), `verifyCsrf` (verifying Origin, cookie, and HMAC-signed header), and `express-validator`.
4. **Controller Logic:** The controller whitelists allowed fields (`pickAllowedFields`), binds ownership (`req.user._id`), or enforces record ownership (`403`/`404`).
5. **Database Operation:** Mongoose validates schema constraints and reads from or writes to MongoDB Atlas.
6. **API Response:** Express returns structured JSON (`200`/`201`, or normalized `4xx`/`5xx` via `errorHandler`).
7. **UI Update:** React updates component state, refreshes view data, and displays feedback.

---

## Project Structure

```text
Job-Application-Tracker-Portal/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/             # Layout shell, UI primitives, empty state
│   │   ├── constants/              # Application status and job-type constants
│   │   ├── contexts/               # AuthContext for session state
│   │   ├── features/               # auth, applications, and dashboard pages & services
│   │   ├── pages/                  # NotFoundPage
│   │   ├── routes/                 # AppRoutes, ProtectedRoute, GuestRoute
│   │   └── services/               # Axios apiClient and CSRF interceptor
│   ├── tests/                      # Service and CSRF interceptor unit tests
│   ├── .env.example
│   └── package.json
├── server/                         # Node.js + Express backend
│   ├── src/
│   │   ├── config/                 # Environment validation and MongoDB connection
│   │   ├── controllers/            # Auth, applications, dashboard, health handlers
│   │   ├── middleware/             # JWT protect, CSRF, rate limiters, validation, errors
│   │   ├── models/                 # User and JobApplication Mongoose schemas
│   │   ├── routes/                 # Modular Express routers
│   │   ├── utils/                  # AppError, cookies, jwt, password helpers
│   │   ├── validators/             # express-validator chains
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                      # Automated backend test suites
│   ├── .env.example
│   └── package.json
├── docs/                           # Public technical documentation and UI screenshots
├── images/                         # Verified project showcase screenshots (01-10)
├── .gitattributes
├── .gitignore
├── .nvmrc                          # Node.js v22.23.2
├── LICENSE
└── README.md
```

---

## Local Installation and Setup

### Prerequisites
- **Node.js:** `v22.23.2` (see `.nvmrc`; `engines` requires `>=22.0.0`)
- **npm:** `>=10.0.0`
- **MongoDB Atlas:** An active cluster and database user with your current IP address allowlisted in Atlas Network Access.

### 1. Clone the Repository
> Note: Replace `<username>` after the GitHub repository is created and published in a later stage.

```bash
git clone https://github.com/<username>/Job-Application-Tracker-Portal.git
cd Job-Application-Tracker-Portal
```

### 2. Install Dependencies

```bash
cd server
npm ci

cd ../client
npm ci
```

### 3. Configure Environment Variables

Create `server/.env` from `server/.env.example` and `client/.env` from `client/.env.example`:

```bash
# From repository root
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Update `server/.env` with your MongoDB Atlas connection string (`MONGO_URI`) and a strong random `JWT_SECRET` (at least 32 characters).

### 4. Run the Application Locally

Start the backend API server (Terminal 1):

```bash
cd server
npm run dev
```

Start the frontend development server (Terminal 2):

```bash
cd client
npm run dev
```

- **Frontend URL:** `http://localhost:5173`
- **Backend API Base URL:** `http://localhost:5000/api`

---

## Environment Variables

### Frontend (`client/.env.example`)
| Variable | Purpose | Example Placeholder |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for backend API requests | `http://localhost:5000/api` |

> Security Note: Variables prefixed with `VITE_` are embedded into the browser bundle at build time and are publicly visible. Never store backend secrets, database credentials, or signing keys in `client/.env`.

### Backend (`server/.env.example`)
| Variable | Purpose | Example Placeholder |
| :--- | :--- | :--- |
| `PORT` | HTTP server port | `5000` |
| `NODE_ENV` | Runtime mode (`development`, `production`, `test`) | `development` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://<username>:<password>@<cluster-url>/<database-name>` |
| `JWT_SECRET` | Secret used to sign JWTs and derive the CSRF HMAC key | `<your_long_random_jwt_secret>` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Allowed frontend origin for CORS and CSRF origin checks | `http://localhost:5173` |
| `COOKIE_SECURE` | Set `true` in HTTPS production environments | `false` |

---

## API Overview

All endpoints are mounted under `/api`:

| Method | Endpoint | Auth / Guard | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server liveness and database status check |
| `GET` | `/api/auth/csrf-token` | Public | Issues signed `csrf_token` cookie and JSON token |
| `POST` | `/api/auth/register` | `authLimiter`, `verifyCsrf` | Registers a user and sets `HttpOnly` `access_token` cookie |
| `POST` | `/api/auth/login` | `authLimiter`, `verifyCsrf` | Authenticates user credentials and sets `access_token` cookie |
| `GET` | `/api/auth/me` | `protect` | Returns the authenticated user profile |
| `POST` | `/api/auth/logout` | `verifyCsrf` | Clears the `access_token` cookie |
| `GET` | `/api/applications` | `protect` | Lists owned applications with search, filter, sort, and pagination |
| `POST` | `/api/applications` | `protect`, `verifyCsrf` | Creates a new job application owned by the user |
| `GET` | `/api/applications/:id` | `protect` | Retrieves a single owned job application |
| `PATCH` | `/api/applications/:id` | `protect`, `verifyCsrf` | Updates allowlisted fields on an owned application |
| `DELETE` | `/api/applications/:id` | `protect`, `verifyCsrf` | Deletes an owned job application |
| `GET` | `/api/dashboard/stats` | `protect` | Returns `$facet` KPI counts, monthly activity, recent apps, and deadlines |

---

## Database Design

- **User Model (`server/src/models/User.js`):** Stores `name`, unique lowercase `email`, `passwordHash` (`select: false` so hashes are excluded by default), and timestamps.
- **JobApplication Model (`server/src/models/JobApplication.js`):** References `User` via `user` (`ObjectId`, indexed), with `company`, `jobTitle`, `location`, `jobType`, `salary`, `jobUrl` (`http`/`https` validated), `appliedDate`, `deadline` (`>= appliedDate`), `notes`, and `status`.
- **Relationship:** One-to-many (`User` to `JobApplication`) using referenced `ObjectId` keys with compound indexes `{ user: 1, createdAt: -1 }` and `{ user: 1, status: 1 }`.
- **Application Status Values:** `Applied`, `Under Review`, `Shortlisted`, `Interview`, `Offer`, `Rejected`.
- **Per-User Isolation:** List and aggregation queries filter by `req.user._id`, and single-record operations enforce ownership before returning or mutating documents.

---

## Security

- **Password Hashing:** `bcryptjs` with 12 salt rounds; `passwordHash` is never returned in API responses.
- **JWT Authentication:** `HS256` tokens verified in `protect`, including a database lookup to reject tokens belonging to deleted accounts.
- **HTTP-Only Cookies:** `access_token` is stored in an `HttpOnly` cookie (`SameSite=Lax` in local development) rather than `localStorage` or `sessionStorage`.
- **CSRF Protection:** Signed Double-Submit Cookie pattern (`node:crypto` HMAC-SHA256 `nonce.signature` verified with `crypto.timingSafeEqual` and `Origin` header validation).
- **CORS:** Strict single-origin policy restricted to `CLIENT_URL` with `credentials: true` (wildcard `*` is never used).
- **Helmet & Payload Cap:** `helmet()` security headers and `express.json({ limit: '10kb' })`.
- **Rate Limiting:** `apiLimiter` on `/api` and stricter `authLimiter` on registration and login routes.
- **Input Validation & Sanitization:** `express-validator` chains, mass-assignment field whitelisting (`pickAllowedFields`), `isMongoId()` checks, and regex escaping (`escapeRegex`) on search queries.
- **Ownership Enforcement:** Cross-user access attempts to individual records are rejected with `403 Forbidden`.
- **Environment-Based Secrets:** Startup `validateEnv()` rejects missing or malformed configuration before binding a port.

---

## Testing and Validation

| Verification Area | Method | Latest Result |
| :--- | :--- | :--- |
| Backend Automated Tests | `cd server && npm test` (`node --test`) | `26/26` tests passed across `6` suites |
| Frontend Service & CSRF Unit Tests | `cd client && node --test tests/*.test.js` | `2/2` tests passed (mocked Axios adapter) |
| Responsive Browser Matrix | Chrome DevTools (`375x812`, `768x1024`, `1440x900`) | `21/21` route-viewport combinations passed |
| Browser End-to-End Testing | Chrome DevTools (`localhost:5173` -> `localhost:5000`) | Journeys 1-6 and 8-step deadline workflow passed |
| Live MongoDB Atlas Integration | Live `job_tracker` API and restart persistence checks | Two-user `403` isolation, `$facet`, and restart persistence passed |
| Client Dependency Audit | `cd client && npm audit` | `0` vulnerabilities |
| Server Production Dependency Audit | `cd server && npm audit --omit=dev` | `0` vulnerabilities |
| Server Full Dependency Audit | `cd server && npm audit` | `2` moderate dev-only advisories (`KI-01`) |

> Note: Automated unit tests in `client/tests/services.test.js` cover `apiClient`, `applicationService`, and `authService`. React JSX components, routing guards, and form validation are verified through live Chrome end-to-end testing and `vite build` rather than a separate React component unit test runner.

---

## Documentation

Complete technical documentation is available in [`docs/`](docs/README.md):

- [Documentation Index](docs/README.md)
- [Project Overview](docs/Project-Overview.md)
- [System Architecture](docs/System-Architecture.md)
- [Frontend Architecture](docs/Frontend-Architecture.md)
- [Backend Architecture](docs/Backend-Architecture.md)
- [Database Design](docs/Database-Design.md)
- [API Documentation](docs/Api-Documentation.md)
- [Authentication and Security](docs/Authentication-And-Security.md)
- [Data Flow and Request Lifecycle](docs/Data-Flow-And-Request-Lifecycle.md)
- [Modules and Components](docs/Modules-And-Components.md)
- [Environment and Configuration](docs/Environment-And-Configuration.md)
- [Testing and Validation](docs/Testing-And-Validation.md)
- [Deployment Guide](docs/Deployment-Guide.md)
- [Known Issues and Troubleshooting](docs/Known-Issues-And-Troubleshooting.md)
- [Changelog](docs/Changelog.md)

---

## Known Issues

- **KI-01 (Development-Only Dependency Advisory):** `npm audit` in `server/` reports `2 moderate` advisories on `minimatch` (`7.0.0 - 11.0.7`) through the dev dependency `nodemon@3.1.14`. Production dependencies (`npm audit --omit=dev`) report `0` vulnerabilities. `nodemon` is not used in production, so a breaking downgrade is deferred until an upstream `nodemon` release adopts `minimatch >= 11.0.8`.
- **KI-02 (Windows Loopback DNS SRV Guard - Handled):** On Windows, Node.js's c-ares resolver can default to `127.0.0.1` and fail `mongodb+srv://` lookups. `server/src/config/database.js` automatically applies a fallback DNS configuration only when all detected DNS servers are loopback addresses.

---

## Deployment Status

The application has documented deployment targets for **Vercel** (frontend), **Render** (backend), and **MongoDB Atlas** (database) in [docs/Deployment-Guide.md](docs/Deployment-Guide.md). Live production deployment has not been executed yet and remains pending authorization in a later stage.

---

## License and Ownership

This project is licensed under the [MIT License](LICENSE).

Copyright (c) 2026 **Akash Das**
