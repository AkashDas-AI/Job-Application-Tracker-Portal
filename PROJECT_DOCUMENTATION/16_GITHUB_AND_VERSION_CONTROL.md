# 16 — GitHub and Version Control

> **Implementation Status:** `Phase 1 — Local Git Inspected & Configured`
> Existing `.git/` repository preserved on branch `main` (no commits yet). `.gitignore` and `.gitattributes` created.

---

## 1. Repository Information

- **Local Git Status:** Initialized (`.git/` present, branch `main`, 0 commits)
- **Repository URL:** *To be linked when pushing to GitHub*
- **Default Branch:** `main`

---

## 2. Planned Branch Strategy

- `main`: Stable, verified code matching completed phases.
- `phase-<N>-<topic>` or `feat/<feature-name>`: Working branches for each phase or feature, merged into `main` after verification.

---

## 3. Commit Conventions (Mandatory)

All commits must follow the strict scope-based Conventional Commits format:

`type(scope): specific description of the change`

- **Approved Types:** `feat`, `fix`, `test`, `docs`, `refactor`, `style`, `build`, `chore`, `security`
- **Recommended Scopes:** `setup`, `git`, `environment`, `frontend`, `routing`, `layout`, `ui`, `auth`, `applications`, `dashboard`, `api`, `server`, `middleware`, `database`, `models`, `validation`, `security`, `testing`, `deployment`, `documentation`
- **Rules:** Lowercase imperative wording after the colon; separate commits for logically distinct changes; never use vague messages (`initial commit`, `update files`, `changes`).

---

## 4. Planned `.gitignore` Requirements (Phase 1)

When `.gitignore` is created in Phase 1, it **must exclude**:
- `node_modules/` (both `client/node_modules/` and `server/node_modules/`)
- `.env` and environment-specific secret files (`.env.local`, `.env.*.local`)
- Build output (`dist/`, `build/`)
- Logs and temporary files (`*.log`, `npm-debug.log*`, `tmp/`)
- Local tool caches (`.vite/`, `.cache/`, `.eslintcache`)
- OS-generated files (`.DS_Store`, `Thumbs.db`, `Desktop.ini`)

It **must NOT ignore**:
- `package-lock.json` (required for deterministic `npm ci` restoration)
- Source code (`client/src/`, `server/`)
- Documentation (`PROJECT_DOCUMENTATION/`, `README.md`)
- `.env.example` templates and `.nvmrc`

---

## 5. Important Commits

*No commits recorded yet.*
