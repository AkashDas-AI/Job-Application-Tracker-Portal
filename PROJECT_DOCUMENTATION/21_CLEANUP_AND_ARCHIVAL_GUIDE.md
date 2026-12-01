# 21 — Cleanup and Archival Guide

> **Implementation Status:** `Phase 0 — Planned Cleanup & Archival Standard`
> **Safety Notice:** Do **not** run cleanup commands until application code and lockfiles exist and restoration has been verified. No files should be deleted during Phase 0.

---

## 1. What Can Be Safely Removed vs. Must Be Preserved

### 1.1 Safe to Remove (Generated / Regenerable Artifacts)
| Path | Reason It Is Safe to Remove |
| :--- | :--- |
| `client/node_modules/` | Regenerated identically via `npm ci` from `client/package-lock.json` |
| `server/node_modules/` | Regenerated identically via `npm ci` from `server/package-lock.json` |
| `client/dist/` (or `build/`) | Production bundle regenerated via `npm run build` |
| `*.log`, `npm-debug.log*`, `.vite/`, `.cache/` | Runtime logs and local tool caches |

### 1.2 Must Always Be Preserved
- **Source Code:** `client/src/`, `server/` application files
- **Manifests & Lockfiles:** `client/package.json`, `client/package-lock.json`, `server/package.json`, `server/package-lock.json`
- **Documentation:** `PROJECT_DOCUMENTATION/` and root `README.md`
- **Templates & Config:** `.gitignore`, `.nvmrc`, `client/.env.example`, `server/.env.example`
- **Database Schemas & Safe Sample Data:** Mongoose models and non-sensitive seed/sample docs

### Why `package-lock.json` Must Be Retained
`package-lock.json` guarantees deterministic builds. Without it, `npm install` resolves the newest compatible minor/patch versions at the time of restoration, which can introduce subtle breaking changes months later.

---

## 2. Preparing the Project for GitHub & Verifying Secret Exclusion

Before pushing to GitHub (in Phase 1+):

1. **Check Git status for ignored/sensitive files:**
   ```powershell
   git status --short
   ```
   Ensure `node_modules/`, `.env`, and `dist/` do **not** appear as untracked or staged files.
2. **Verify `.env` is ignored:**
   ```powershell
   git check-ignore -v server\.env client\.env server\node_modules client\node_modules
   ```
3. **Scan tracked files for accidental secrets** (review before pushing):
   ```powershell
   git grep -n -E "MONGO_URI=|JWT_SECRET=|mongodb\+srv://"
   ```
   Only `.env.example` placeholders or documentation examples should ever appear.

---

## 3. Cleaning Up Local Dependencies (Post-Completion / Disk Space Recovery)

> **Warning:** Each command below permanently deletes generated `node_modules` or `dist` folders. **Verify `package-lock.json` exists before running**, and only run in Phase 1+ when freeing disk space.

- **Remove frontend generated dependencies (`client/node_modules`):**
  Deletes only the installed npm packages in `client/`; preserves `package.json`, `package-lock.json`, and `src/`.
  ```powershell
  if (Test-Path "client\node_modules") { Remove-Item -Recurse -Force "client\node_modules" }
  ```

- **Remove backend generated dependencies (`server/node_modules`):**
  Deletes only the installed npm packages in `server/`; preserves `package.json`, `package-lock.json`, and server code.
  ```powershell
  if (Test-Path "server\node_modules") { Remove-Item -Recurse -Force "server\node_modules" }
  ```

- **Remove frontend build output (`client/dist`):**
  Deletes only the compiled static bundle; source code is untouched.
  ```powershell
  if (Test-Path "client\dist") { Remove-Item -Recurse -Force "client\dist" }
  ```

---

## 4. Archiving a Completed Version

1. Clean `node_modules/` and `dist/` (Section 3) **and** ensure `.env` files containing real secrets are **not** included in a shared archive.
2. Create a clean Git archive (excludes `.gitignore`d files automatically):
   ```powershell
   git archive --format=zip --output="Job-Application-Tracker-Portal-v1.0.0.zip" HEAD
   ```
   *(Or tag a release in Git: `git tag -a v1.0.0 -m "Release v1.0.0"`.)*

---

## 5. Restoring on a New Machine & Verifying Restoration

```powershell
# 1. Clone repository
git clone <repository-url>
cd "Job Application Tracker Portal"

# 2. Match Node.js version (if using nvm-windows)
nvm use (Get-Content .nvmrc)

# 3. Restore exact dependencies
cd server; npm ci
cd ..\client; npm ci

# 4. Configure local environment variables
cd ..
Copy-Item "server\.env.example" "server\.env"
Copy-Item "client\.env.example" "client\.env"
# Edit server\.env and client\.env with local MongoDB URI and secrets

# 5. Verify restoration
# Start backend and frontend in separate terminals (`npm run dev`)
# Run `npm run build` inside client/ to confirm production build succeeds
```
