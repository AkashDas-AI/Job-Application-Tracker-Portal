# Tech Stack and Dependencies

> **Implementation Status:** `Implemented & Verified (Phases 1–10 Complete)`
> - **Verified System Tools:** `Node.js v22.23.2` (`.nvmrc`), `npm 12.0.2`
> - **Frontend (`client/package.json`):** Installed locally in `client/node_modules/` with `client/package-lock.json`.
> - **Backend (`server/package.json`):** Installed locally in `server/node_modules/` with `server/package-lock.json`.

---

## 1. Core Stack Overview

| Layer | Technology | Role | Status |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 19 + Vite 8 + Tailwind CSS 4 | Component-based SPA, fast build tooling, utility-first styling | Implemented |
| **Backend** | Node.js 22 + Express 5 | RESTful API server, routing, and middleware pipeline | Implemented |
| **Database** | MongoDB Atlas + Mongoose 9 | Cloud document database and ODM schema/validation layer | Implemented |
| **Authentication & Security** | JWT + `bcryptjs` + HTTP-only cookies + CSRF | Cookie auth, hashing, Signed Double-Submit CSRF, Helmet, CORS, rate limiting, validation | Implemented |
| **Deployment** | Vercel + Render + MongoDB Atlas | Frontend hosting, backend API hosting, managed database | Planned (Future Phase; Not Deployed) |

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
| `mongoose` | MongoDB ODM for schemas, validation, relationships, and indexes | `^9.13.1` |
| `bcryptjs` | Password hashing and salt verification | `^3.0.3` |
| `jsonwebtoken` | Signing and verifying JSON Web Tokens (JWT) | `^9.0.3` |
| `cookie-parser` | Parses HTTP-only cookies on incoming requests | `^1.4.7` |
| CSRF Protection (`node:crypto` Signed Double-Submit Cookie) | Protects cookie-based auth mutations against CSRF | Implemented (built-in `node:crypto`) |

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
