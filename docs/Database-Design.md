# 08 — Database Design

> **Implementation Status:** `Phase 4 — Mongoose Connection, Models & Live Atlas Connectivity Verified`
> - **Implemented & Verified:** `server/src/config/database.js` (`connectDatabase`, `disconnectDatabase`, Windows loopback DNS SRV fallback), `server/src/models/User.js`, and `server/src/models/JobApplication.js`, verified via `11/11` automated tests and live MongoDB Atlas integration (`JobTrackerCluster` M0 Free, `job_tracker` DB, `email_1` unique index `11000` check, and `JobApplication` indexes/relationship).

---

## 1. Database Configuration (`server/src/config/database.js`)

- **Engine:** MongoDB Atlas (via Mongoose `^9.13.1`)
- **Connection:** Configured via `MONGO_URI` (`server/src/config/env.js`), required in `development` and `production` modes and optional in `test` mode.
- **Lifecycle:** `server.js` connects to MongoDB *before* calling `app.listen()` and closes both the HTTP server and Mongoose connection gracefully on `SIGINT` / `SIGTERM`.
- **Security:** Connection URIs and credentials are never logged or returned in API errors.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ JOB_APPLICATION : "owns"
    USER {
        ObjectId _id PK
        String name
        String email UK
        String passwordHash
        Date createdAt
        Date updatedAt
    }
    JOB_APPLICATION {
        ObjectId _id PK
        ObjectId user FK
        String company
        String jobTitle
        String location
        String jobType
        String salary
        String jobUrl
        Date appliedDate
        Date deadline
        String notes
        String status
        Date createdAt
        Date updatedAt
    }
```

---

## 3. Collection: `users` (`User` Model — Implemented)

| Field | Type | Required | Default | Validation / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary Key |
| `name` | `String` | Yes | — | Trimmed, min `2` chars, max `100` chars |
| `email` | `String` | Yes | — | Unique (`unique: true`), lowercase, trimmed, regex `/^\S+@\S+\.\S+$/` |
| `passwordHash` | `String` | Yes | — | Min `6` chars, hashed with `bcryptjs` (`12` rounds), `select: false` |
| `createdAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |

---

## 4. Collection: `jobapplications` (`JobApplication` Model — Implemented)

| Field | Type | Required | Default | Validation / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary Key |
| `user` | `ObjectId` | Yes | — | Reference (`ref: 'User'`), indexed |
| `company` | `String` | Yes | — | Trimmed, max `120` chars |
| `jobTitle` | `String` | Yes | — | Trimmed, max `120` chars *(canonical API & frontend field as of Phase 6)* |
| `location` | `String` | No | `''` | Trimmed, max `120` chars |
| `jobType` | `String` | No | `'Full-Time'` | Enum: `['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote']` |
| `salary` | `String` | No | `''` | Trimmed, max `60` chars |
| `jobUrl` | `String` | No | `''` | Trimmed; validated as `http://` or `https://` URL when non-empty |
| `appliedDate` | `Date` | No | `Date.now` | Valid date |
| `deadline` | `Date` | No | `null` | Validated `deadline >= appliedDate` when both are provided |
| `notes` | `String` | No | `''` | Trimmed, max `2000` chars |
| `status` | `String` | Yes | `'Applied'` | Enum: `['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Offer', 'Rejected']` |
| `createdAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |

### Indexes (`JobApplication`)
- `{ user: 1, createdAt: -1 }` — Fast retrieval of a user's applications sorted by newest.
- `{ user: 1, status: 1 }` — Fast filtering by status and dashboard aggregation.

---

## 5. Manual MongoDB Atlas Setup Guide (For Project Owner)

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create/select a project (e.g., `Job-Application-Tracker-Portal`).
2. Deploy an **M0 Free** cluster in your preferred region.
3. Under **Database Access**, create a dedicated database user with **Read and write to any database** (or scoped to `job_tracker`) and store the password securely.
4. Under **Network Access**, add your **current development IP address** (avoid `0.0.0.0/0` in production; note that home/mobile IPs may change and require updating in dev).
5. Under **Database → Connect → Drivers**, copy the `mongodb+srv://` URI, create `server/.env` from `server/.env.example`, and set `MONGO_URI` with your database name (e.g., `/job_tracker`).
