# Job Application Tracker Portal

**Author & Owner:** Akash Das  
**Tech Stack:** MERN (MongoDB Atlas, Express.js, React.js, Node.js)  
**Current Phase:** `Phase 9 — Testing & Validation Completed`

A full-stack web application designed to help job seekers organize, track, and analyze their job applications with secure authentication, CRUD management, server-side search/filtering/sorting/pagination, and dashboard analytics.

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React, Recharts, React Toastify
- **Backend:** Node.js (`v22.23.2`), Express.js 5, Mongoose 9, REST APIs
- **Database:** MongoDB Atlas (`job_tracker`)
- **Security:** `HS256` JWT in `HttpOnly` cookies, Signed Double-Submit Cookie CSRF (`X-CSRF-Token`), `bcryptjs` (12 salt rounds), Helmet, Credentialed CORS, `express-rate-limit`, `express-validator`
- **Deployment Targets (Phase 10):** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

---

## Project Structure

```text
Job-Application-Tracker-Portal/
├── client/                  # React + Vite frontend
├── server/                  # Node.js + Express backend
├── docs/                    # Central technical documentation
├── .gitignore
├── .gitattributes
├── .nvmrc
├── LICENSE
└── README.md
```

---

## Documentation

All technical specifications, architecture diagrams, API contracts, database schemas, and test validation reports are maintained in [`docs/`](./docs/README.md).

- [Project Overview & Roadmap](./docs/Project-Overview.md)
- [System Architecture](./docs/System-Architecture.md)
- [API Documentation](./docs/Api-Documentation.md)
- [Database Design](./docs/Database-Design.md)
- [Authentication & Security](./docs/Authentication-And-Security.md)
- [Testing & Validation](./docs/Testing-And-Validation.md)
