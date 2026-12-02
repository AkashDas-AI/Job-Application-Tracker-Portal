# 01 — Project Overview

> **Implementation Status:** `Phase 10 — Officially COMPLETE and CLOSED (Published on GitHub; Not Deployed)`
> - **Implemented:** Full MERN application (React/Vite/Tailwind frontend, Express 5 REST API, MongoDB Atlas + Mongoose, JWT/CSRF auth, CRUD, Dashboard & Filters, UI Polish, Phase 9 testing, Showcase screenshots, and Public GitHub repository)
> - **Deployment Status:** Not deployed (Vercel/Render production deployment remains outside Phase 10 scope)

---

## 1. Project Identity

| Field | Details |
| :--- | :--- |
| **Project Name** | Job Application Tracker Portal |
| **Project Author** | Akash Das |
| **Technology Stack** | MERN (MongoDB, Express.js, React.js, Node.js) |
| **Current Phase** | Phase 10 — Complete and Closed (Public GitHub Published; Not Deployed) |

---

## 2. Project Purpose

The **Job Application Tracker Portal** is a full-stack web application designed to help job seekers systematically organize, track, and analyze their job applications from initial submission to final outcome (offer, rejection, or withdrawal).

---

## 3. Problem Statement

Job seekers—especially students, recent graduates, and active professionals—frequently apply to dozens of roles across multiple job boards (LinkedIn, Indeed, company career portals, referrals). Tracking these applications in ad-hoc spreadsheets or notes often leads to:

- Lost application links, job descriptions, or recruiter contact details.
- Missed interview dates or follow-up deadlines.
- Difficulty understanding application conversion rates (e.g., Applied → Interview → Offer).
- Lack of a centralized, searchable, and mobile-friendly dashboard.

This project solves these problems by providing a dedicated, authenticated, database-backed web portal for managing the entire job search lifecycle.

---

## 4. Main Features (Planned)

- **User Authentication & Account Isolation:** Secure registration, login, JWT-based session management, and per-user data ownership.
- **Application CRUD Management:** Create, view, update, and delete job application records (company, role, status, job type, location, salary/CTC, job URL, notes, applied date).
- **Search, Filter & Sort:** Filter applications by status (`Applied`, `Interviewing`, `Offer`, `Rejected`, `Withdrawn`), job type, or search keywords (company/position), and sort by date.
- **Dashboard Analytics & Statistics:** Visual summary of total applications, status breakdowns, and recent activity.
- **Responsive UI:** Clean, accessible interface designed for both desktop and mobile viewports.

---

## 5. Target Users

- **Primary:** Students, fresh graduates, and software/tech job seekers actively applying to internships and full-time roles.
- **Secondary:** Any individual managing multiple concurrent job or fellowship applications who wants structured tracking and analytics.

---

## 6. Project Objectives

1. Build a production-structured MERN stack application following clean separation of concerns (MVC/modular backend, component-based React frontend).
2. Implement secure authentication and authorization (bcrypt password hashing, JWT verification, strict user ownership checks).
3. Design a normalized, indexed MongoDB schema with Mongoose validation.
4. Provide a responsive, intuitive user interface with clear feedback, validation, and error handling.
5. Maintain complete, synchronized technical documentation inside `docs/` across all 10 development phases.

---

## 7. Project Scope

### In Scope (Planned)
- User registration, login, and profile retrieval.
- Full CRUD operations for job applications scoped to the authenticated user.
- Server-side filtering, searching, sorting, and pagination (where applicable).
- Aggregated dashboard statistics per user.
- Automated/manual API and UI verification and cloud deployment guide.

### Out of Scope (Initial Release)
- Automated scraping of external job boards (LinkedIn, Indeed, etc.).
- Built-in email/calendar sync or automated email sending.
- Multi-tenant recruiter/admin portals.

---

## 8. Agreed 10-Phase Development Timeline

| Phase | Title | Target Schedule | Primary Focus | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 0** | Documentation Initialization | Pre-Day 1 | `docs/` structure, index, governance rules, baseline specs | **Completed** |
| **Phase 1** | Setup | Day 1–2 | Tooling verification, root configs (`.gitignore`, `.nvmrc`, `.gitattributes`), `client/` & `server/` base structure, `.env.example` | **Completed** |
| **Phase 2** | Frontend Creation | Day 3–7 | React + Vite + Tailwind CSS, React Router, layout, reusable components, pages | **Completed** |
| **Phase 3** | Backend Setup | Day 8–10 | Node.js + Express server, REST architecture, routes, controllers, middleware, validation | **Completed** |
| **Phase 4** | MongoDB Connection | Day 11–12 | MongoDB Atlas config, Mongoose integration, `User` & `JobApplication` models, indexes | **Completed** |
| **Phase 5** | Authentication | Day 13–16 | Registration, login, `bcryptjs`, JWT, HTTP-only cookies, CSRF, route protection | **Completed** |
| **Phase 6** | Job Application CRUD | Day 17–21 | Create, read, update, delete, status management, search, ownership checks, integration | **Completed** |
| **Phase 7** | Dashboard and Filters | Day 22–25 | Dashboard stats, Recharts visualizations, search, status/date filters, sorting, pagination | **Completed** |
| **Phase 8** | UI Polishing | Day 26–28 | Responsive optimization, loading/empty/error states, toasts, accessibility | **Completed** |
| **Phase 9** | Testing | Day 29–32 | Frontend, backend, API, auth, CRUD, integration, and security testing + bug fixes | **Completed** |
| **Phase 10** | GitHub Upload | Final Phase | Repository audit, security cleanup, README, screenshots, GitHub publication & handover | **Completed & Closed** (Not Deployed) |
