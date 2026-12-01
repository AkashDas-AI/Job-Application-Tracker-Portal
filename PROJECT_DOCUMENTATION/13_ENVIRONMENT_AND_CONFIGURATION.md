# 13 — Environment and Configuration

> **Implementation Status:** `Phase 1 — Base Templates & Tooling Verified`
> Verified system tools: `Node.js v22.23.2`, `npm 12.0.2`, `Git 2.51.0.windows.2`. Created `.nvmrc`, `client/.env.example`, and `server/.env.example`.

---

## 1. Verified & Required Software

- **Node.js:** `v22.23.2` (verified; pinned in root `.nvmrc`) & **npm:** `12.0.2` (verified)
- **Git:** `2.51.0.windows.2` (verified)
- **MongoDB:** MongoDB Atlas cluster (to be configured in Phase 4)

> **Isolation Model:** Frontend and backend dependencies are isolated in `client/node_modules/` and `server/node_modules/` with separate `package.json` and `package-lock.json` files. Node.js itself and the npm global cache remain system-level. See [20_ENVIRONMENT_SETUP_AND_RESTORATION.md](./20_ENVIRONMENT_SETUP_AND_RESTORATION.md) and [21_CLEANUP_AND_ARCHIVAL_GUIDE.md](./21_CLEANUP_AND_ARCHIVAL_GUIDE.md) for full setup, restoration (`npm ci`), and cleanup procedures.

---

## 2. Planned Environment Variables

> **Security Rule:** Never commit real `.env` files or paste actual secrets into documentation. Use `.env.example` templates with placeholders.

### Backend (`server/.env.example` — Planned)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_long_random_secret_key>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env.example` — Planned)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 3. Planned Local Ports

| Service | Default Port | Notes |
| :--- | :--- | :--- |
| **React Frontend (Vite)** | `5173` (or `3000` if CRA) | To be confirmed in Phase 1 |
| **Express Backend API** | `5000` | Configured via `PORT` |
| **MongoDB (Local)** | `27017` | Or Atlas SRV URI |

---

## 4. Startup, Build & Test Commands (Verified)

### Frontend (`client/` — Phase 2)
```powershell
cd client
npm run dev     # Starts Vite dev server on http://localhost:5173
npm run build   # Builds production bundle into client/dist/
```

### Backend (`server/` — Phase 3)
```powershell
cd server
npm run dev     # Starts Express server with nodemon on port 5000
npm start       # Starts Express server with node
npm test        # Runs automated node:test suite (tests/*.test.js)
```
