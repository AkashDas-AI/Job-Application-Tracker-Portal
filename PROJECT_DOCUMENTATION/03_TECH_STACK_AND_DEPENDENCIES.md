# 03 — Tech Stack and Dependencies

> **Implementation Status:** `Phase 3 — Frontend & Base Backend Dependencies Installed`
> - **Verified System Tools:** `Node.js v22.23.2`, `npm 12.0.2`, `Git 2.51.0.windows.2`
> - **Installed Frontend Packages (`client/package.json`):** Installed locally in `client/node_modules/` with `client/package-lock.json`.
> - **Installed Backend Packages (`server/package.json`):** Core Express & security packages installed locally in `server/node_modules/` with `server/package-lock.json` (DB/auth packages deferred to Phases 4–5).

---

## 1. Core Stack Overview (Planned)

| Layer | Technology | Role (Planned) | Status |
| :--- | :--- | :--- | :--- |
| **Frontend** | React.js + Vite + Tailwind CSS | Component-based SPA, fast build tooling, utility-first styling | Planned (Phase 2) |
| **Backend** | Node.js + Express.js | RESTful API server, routing, and middleware pipeline | Planned (Phase 3) |
| **Database** | MongoDB Atlas + Mongoose | Cloud document database and ODM schema/validation layer | Planned (Phase 4) |
| **Authentication & Security** | JWT + `bcryptjs` + HTTP-only cookies | Stateless/cookie auth, hashing, CSRF, Helmet, CORS, rate limiting, validation | Planned (Phase 5) |
| **Deployment** | Vercel + Render + MongoDB Atlas | Frontend hosting, backend API hosting, managed database | Planned (Phase 10) |

---

## 2. Frontend Technologies & Packages (`client/`) — Installed

| Package / Tool | Purpose | Installed Version (`client/package.json`) |
| :--- | :--- | :--- |
| `react`, `react-dom` | Core UI rendering library | `^19.3.1` |
| `vite` | Fast frontend dev server and production bundler | `^8.4.0` (devDependency) |
| `@vitejs/plugin-react` | Official React plugin for Vite | `^6.3.0` (devDependency) |
| `tailwindcss`, `@tailwindcss/vite` | Utility-first CSS framework (v4) for responsive UI | `^4.3.5` (devDependency) |
| `react-router-dom` | Client-side routing and navigation | `^7.18.7` |
| `axios` | HTTP client configured with `withCredentials: true` | `^1.21.1` |
| `lucide-react` | Clean, consistent SVG icon library | `^1.85.0` |
| `recharts` | Composable React charts for dashboard analytics | `^3.11.3` |
| `react-toastify` | Toast notifications for user feedback and errors | `^11.2.0` |

---

## 3. Backend Technologies & Packages (`server/`) — Phase 3 Installed + Planned

| Package / Tool | Purpose | Installed Version (`server/package.json`) |
| :--- | :--- | :--- |
| `express` | HTTP server, REST API routing, and middleware framework | `^5.3.0` |
| `dotenv` | Loads local environment variables from `.env` | `^18.0.10` |
| `cors` | Cross-Origin Resource Sharing configuration with credentials | `^2.8.6` |
| `helmet` | Sets protective HTTP security headers | `^8.3.0` |
| `express-rate-limit` | Protects API endpoints from excessive requests | `^8.7.5` |
| `express-validator` | Request payload validation and sanitization | `^7.3.2` |
| `nodemon` | Auto-restarts dev server on file changes | `^3.1.14` (devDependency) |
| `mongoose` | MongoDB ODM for schemas, validation, relationships, and indexes | *Not yet installed (Phase 4)* |
| `bcryptjs` | Password hashing and salt verification | *Not yet installed (Phase 5)* |
| `jsonwebtoken` | Signing and verifying JSON Web Tokens (JWT) | *Not yet installed (Phase 5)* |
| `cookie-parser` | Parses HTTP-only cookies on incoming requests | *Not yet installed (Phase 5)* |
| CSRF Protection | Protects cookie-based auth mutations against CSRF | *Not yet installed (Phase 5)* |

---

## 4. Development, Testing & Deployment Tools

| Tool / Platform | Purpose | Status |
| :--- | :--- | :--- |
| **Git & GitHub** | Version control (`Git 2.51.0.windows.2` verified) and repository hosting | Local `.git/` active; GitHub in Phase 10 |
| **npm** | Project-local dependency management (`npm 12.0.2` verified) | Verified |
| **Postman & Browser Testing** | Manual API and UI verification | Planned (Phase 3–9) |
| **Automated Testing Tools** | Unit/integration test runner (to be selected in Phase 9) | Planned (Phase 9) |
| **Vercel** | Production hosting for React/Vite frontend | Planned (Phase 10) |
| **Render** | Production hosting for Node.js/Express backend | Planned (Phase 10) |
| **MongoDB Atlas** | Managed cloud MongoDB cluster | Planned (Phase 4 / Phase 10) |

---

## 5. Reasons for Technology Selection

- **React + Vite + Tailwind CSS:** Fast local HMR, clean component composition, and rapid responsive styling without bloated CSS files.
- **Recharts & Lucide React & React Toastify:** Lightweight, React-idiomatic libraries for dashboard charts, icons, and non-blocking UX notifications.
- **Node.js + Express + Mongoose + MongoDB Atlas:** Unified JavaScript stack with structured ODM schemas, validation, and cloud-ready persistence.
- **JWT + HTTP-only Cookies + Helmet + Rate Limiting + Validator:** Defense-in-depth security posture suitable for a portfolio-ready full-stack application.
