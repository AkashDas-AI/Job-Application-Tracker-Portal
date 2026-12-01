# 20 — Environment Setup and Restoration

> **Implementation Status:** `Phase 1 — Foundation Configured`
> Verified system tools: `Node.js v22.23.2`, `npm 12.0.2`. Root `.nvmrc`, `client/.env.example`, `server/.env.example`, and base `package.json` files exist. Package installation and startup commands below remain **planned** for Phases 2–3.

---

## 1. Project-Local vs. System-Level Resources

Unlike Python virtual environments (`venv/`), Node.js projects isolate **packages** per directory via `node_modules/`, while the **Node.js runtime** and **npm cache** remain system-level:

| Resource | Scope | Location / Storage | Tracked in Git? |
| :--- | :--- | :--- | :--- |
| **Node.js Runtime & npm CLI** | System-level | Installed on OS (e.g., via `nvm-windows` or official installer) | No |
| **npm Global Cache** | System-level | `%LocalAppData%\npm-cache` (Windows) | No |
| **OS Tools (Git, MongoDB Compass)** | System-level | Installed on OS | No |
| **Node Version Declaration (`.nvmrc`)** | Project-local | Root `.nvmrc` (e.g., `20` or `20.18.0`) | **Yes** |
| **Frontend Dependencies** | Project-local | `client/node_modules/` | **No** (regenerable) |
| **Backend Dependencies** | Project-local | `server/node_modules/` | **No** (regenerable) |
| **Dependency Manifests & Lockfiles** | Project-local | `client/package.json`, `client/package-lock.json`, `server/package.json`, `server/package-lock.json` | **Yes** |
| **Local Secrets (`.env`)** | Project-local | `client/.env`, `server/.env` | **No** (never commit) |
| **Environment Templates** | Project-local | `client/.env.example`, `server/.env.example` | **Yes** |

---

## 2. Required Software and Prerequisites (Planned)

- **Node.js (LTS):** Recommended `v20.x` LTS (exact version to be pinned in `.nvmrc` in Phase 1).
- **npm:** Bundled with Node.js (v10.x+ recommended for `npm ci` support).
- **Version Manager (Optional but Recommended on Windows):** `nvm-windows` (`nvm use 20`) or `fnm` to switch Node.js versions to match `.nvmrc`.
- **Database:** MongoDB Community Server (local) **or** a MongoDB Atlas cluster URI.
- **Git:** For cloning and version control.

---

## 3. Frontend and Backend Dependency Management

- **Separate Dependency Trees:** Frontend (`client/`) and backend (`server/`) maintain independent `package.json` and `package-lock.json` files so React build tooling never pollutes Express server dependencies and vice versa.
- **Purpose of `package.json`:** Declares project metadata, npm scripts (`dev`, `build`, `start`, `test`), and semantic version ranges (`^`) for direct dependencies.
- **Purpose of `package-lock.json`:** Records the exact resolved dependency tree (exact versions, integrity hashes, and sub-dependencies) so every machine installs the identical dependency graph.

---

## 4. Environment Variable Configuration (Planned)

1. Copy the template files to local `.env` files (never commit `.env`):
   ```powershell
   Copy-Item "server\.env.example" "server\.env"
   Copy-Item "client\.env.example" "client\.env"
   ```
2. Populate `server/.env` with your local `MONGO_URI`, a strong random `JWT_SECRET`, `PORT=5000`, and `CLIENT_URL=http://localhost:5173`.
3. Populate `client/.env` with `VITE_API_URL=http://localhost:5000/api`.

---

## 5. Initial Installation vs. Restoration Commands (Planned — Phase 1+)

### 5.1 Initial Installation (When Adding Packages During Development)
```powershell
# Backend (from server/)
cd server
npm install

# Frontend (from client/)
cd ..\client
npm install
```

### 5.2 Reproducible Restoration Using `npm ci` (New Machine or After Cleanup)
Use `npm ci` (Clean Install) when `package-lock.json` already exists. It installs exact locked versions, removes any stale `node_modules/`, and never modifies `package-lock.json`:
```powershell
# Restore backend dependencies
cd server
npm ci

# Restore frontend dependencies
cd ..\client
npm ci
```

---

## 6. Running the Application (Planned — Phase 1+)

```powershell
# Terminal 1 — Start Backend API (from server/)
npm run dev

# Terminal 2 — Start React Frontend (from client/)
npm run dev
```

### Database Configuration Prerequisites
- Ensure local `mongod` service is running (`mongodb://127.0.0.1:27017/...`) **or** your MongoDB Atlas cluster is reachable and your IP is allowlisted in Atlas Network Access.

---

## 7. Verifying a Successful Restoration (Planned Checklist)

1. Confirm Node.js version matches `.nvmrc`: `node -v`
2. Confirm `server/node_modules/` and `client/node_modules/` exist with zero `npm ci` errors.
3. Confirm `server/.env` and `client/.env` exist with valid local values.
4. Start backend (`npm run dev`) and verify `/api/health` responds `200 OK` and MongoDB connects cleanly.
5. Start frontend (`npm run dev`), open the local URL, and verify UI renders without console/network errors.

---

## 8. Common Installation and Configuration Errors

| Error / Symptom | Likely Cause | Resolution |
| :--- | :--- | :--- |
| `npm ci` fails: *"package.json and package-lock.json are out of sync"* | `package.json` was edited without updating `package-lock.json` | Run `npm install` once locally, test, and commit the updated `package-lock.json` |
| `EADDRINUSE: address already in use :::5000` | Another process is already listening on port `5000` | Stop the conflicting process or change `PORT` in `server/.env` |
| `MongooseServerSelectionError` | Local MongoDB service stopped or Atlas IP not allowlisted | Start MongoDB service or update Atlas Network Access / `MONGO_URI` |
| CORS error in browser console | `CLIENT_URL` in `server/.env` does not match frontend origin | Set `CLIENT_URL=http://localhost:5173` (no trailing slash) and restart backend |
| `JWT_SECRET` undefined / `500` on login | Missing `server/.env` or missing `dotenv` load | Ensure `server/.env` exists and defines `JWT_SECRET` |
