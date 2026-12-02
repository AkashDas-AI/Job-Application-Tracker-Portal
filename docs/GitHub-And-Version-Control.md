# GitHub and Version Control

> **Implementation Status:** `Phase 10 — Officially COMPLETE and CLOSED`  
> The repository is published publicly on GitHub on branch `main`, tracking `origin/main`. Production deployment to Vercel and Render remains outside Phase 10 scope.

---

## 1. Published Repository Information

- **Repository Name:** `Job-Application-Tracker-Portal`
- **Owner:** `AkashDas-AI`
- **Public URL:** `https://github.com/AkashDas-AI/Job-Application-Tracker-Portal`
- **Clone URL:** `https://github.com/AkashDas-AI/Job-Application-Tracker-Portal.git`
- **Visibility:** `Public`
- **Default Branch:** `main`
- **Remote Name:** `origin` (`origin/main`)
- **GitHub About Description:** `Full-stack MERN application for managing job applications, tracking application statuses, and monitoring job-search progress through an analytics dashboard.`
- **GitHub Topics:** `mern-stack`, `react`, `nodejs`, `express`, `mongodb`, `mongoose`, `tailwindcss`, `job-tracker`, `job-application-tracker`, `full-stack`, `rest-api`, `jwt-authentication`

---

## 2. Branch and Commit Conventions

- **`main`:** Primary stable branch containing all verified Phase 1–10 commits.
- **Conventional Commits Format:** `type(scope): specific description of the change`
  - **Approved Types:** `feat`, `fix`, `test`, `docs`, `refactor`, `style`, `build`, `chore`, `security`
  - **Rules:** Lowercase imperative wording after the colon; keep commits focused and atomic; never rewrite, amend, or force-push shared `main` history.

---

## 3. Local vs. Remote Git Workflow

- **Local Commits (`git add`, `git commit`):** Record changes only in your local `.git/` history on `main`.
- **Pushing to GitHub (`git push`):** Uploads committed `main` history to `origin/main`.
- **Standard Future Update Flow:**
  ```bash
  git status                         # Inspect modified/untracked files before staging
  git add <intended-files>           # Stage only intended tracked files
  git commit -m "type(scope): ..."   # Create a local Conventional Commit
  git push                           # Sync local main to origin/main
  ```

---

## 4. `.gitignore` and Secret Protection Rules

Root `.gitignore` protects sensitive and generated files from ever being committed or pushed to GitHub:
- **Excluded Secrets & Private Files:** `.env`, `client/.env`, `server/.env`, `docs/Interview-Preparation-Guide.md`, `docs/Execution-Log.md`
- **Excluded Dependencies & Build Artifacts:** `node_modules/`, `client/node_modules/`, `server/node_modules/`, `dist/`, `client/dist/`, `coverage/`, `logs/`
- **Tracked Safe Files:** `client/.env.example`, `server/.env.example`, `package-lock.json`, `client/`, `server/`, `docs/` (public docs), `images/`, `LICENSE`, `README.md`

Never force-add (`git add -f`) `.env` files or private local documents.
