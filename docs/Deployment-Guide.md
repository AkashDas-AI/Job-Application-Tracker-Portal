# 15 — Deployment Guide

> **Implementation Status:** `Not Deployed — Future Phase (Phase 10 GitHub Publication Complete & Closed)`
> Phase 10 (Public GitHub Repository Publication) is complete and officially closed. Production deployment to Vercel and Render remains outside Phase 10 scope and is not yet executed.

---

## 1. Planned Production Architecture

- **Database:** MongoDB Atlas (M0 Free Tier or managed cluster) with network access and database user credentials.
- **Backend API:** Node.js + Express hosted on a PaaS provider (e.g., Render or Railway).
- **Frontend SPA:** React production build (`npm run build`) hosted on Vercel or Netlify.

---

## 2. Planned Pre-Deployment Checklist

- [ ] Configure `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_URL` on backend host.
- [ ] Configure `VITE_API_URL` on frontend host pointing to deployed backend URL.
- [ ] Verify CORS allows the deployed frontend domain.
- [ ] Verify MongoDB Atlas IP allowlist / network rules.
- [ ] Run end-to-end smoke tests (Register, Login, Create/Edit/Delete Application, Stats) against production URLs.

---

## 3. Build & Start Commands (Planned)

*(To be documented with exact verified commands in Phase 10.)*
