# 08 — Database Design

> **Implementation Status:** `Phase 0 — Planned Schema`
> MongoDB is not connected yet and no Mongoose models have been created. All schemas, indexes, and sample documents below are **planned** for Phase 2.

---

## 1. Database Configuration (Planned)

- **Engine:** MongoDB (Local instance for development / MongoDB Atlas for production)
- **ODM:** Mongoose
- **Connection:** Configured via `MONGO_URI` environment variable in `server/config/db.js`.

---

## 2. Entity-Relationship Diagram (Planned)

```mermaid
erDiagram
    USER ||--o{ APPLICATION : "owns"
    USER {
        ObjectId _id PK
        String name
        String email UK
        String password
        Date createdAt
        Date updatedAt
    }
    APPLICATION {
        ObjectId _id PK
        ObjectId userId FK
        String company
        String position
        String status
        String jobType
        String location
        String salary
        String jobUrl
        Date appliedDate
        String notes
        Date createdAt
        Date updatedAt
    }
```

---

## 3. Collection: `users` (Planned)

| Field | Type | Required | Default | Validation / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary Key |
| `name` | `String` | Yes | — | Trimmed, min 2 chars, max 100 chars |
| `email` | `String` | Yes | — | Unique, lowercase, trimmed, valid email regex |
| `password` | `String` | Yes | — | Min 6 chars; hashed with `bcryptjs` before save; `select: false` |
| `createdAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |

### Planned Indexes (`users`)
- `{ email: 1 }` — Unique index to prevent duplicate accounts.

---

## 4. Collection: `applications` (Planned)

| Field | Type | Required | Default | Validation / Constraints |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary Key |
| `userId` | `ObjectId` | Yes | — | Reference (`ref: 'User'`), indexed |
| `company` | `String` | Yes | — | Trimmed, max 120 chars |
| `position` | `String` | Yes | — | Trimmed, max 120 chars |
| `status` | `String` | Yes | `'Applied'` | Enum: `['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Offer', 'Rejected']` |
| `jobType` | `String` | No | `'Full-Time'` | Enum: `['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote']` |
| `location` | `String` | No | `''` | Trimmed, max 120 chars |
| `salary` | `String` | No | `''` | Trimmed, max 60 chars (e.g., `"12 LPA"` or `"$95,000"`) |
| `jobUrl` | `String` | No | `''` | Trimmed, valid URL format when provided |
| `appliedDate` | `Date` | No | `Date.now` | Valid date |
| `applicationDeadline` | `Date` | No | `null` | Optional deadline date |
| `notes` | `String` | No | `''` | Max 2000 chars |
| `createdAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | `Date.now` | Managed by Mongoose `timestamps: true` |

### Planned Indexes (`applications`)
- `{ userId: 1, createdAt: -1 }` — Fast retrieval of a user's applications sorted by newest.
- `{ userId: 1, status: 1 }` — Fast filtering by status and dashboard aggregation.

---

## 5. Sample Documents (Planned)

### Sample `User` Document
```json
{
  "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
  "name": "Akash Das",
  "email": "akash@example.com",
  "password": "$2a$10$hashedPasswordPlaceholderDoNotUseRealHashes",
  "createdAt": "2026-12-02T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z"
}
```

### Sample `Application` Document
```json
{
  "_id": "65f1a2b3c4d5e6f7a8b9c0d2",
  "userId": "65f1a2b3c4d5e6f7a8b9c0d1",
  "company": "Acme Corp",
  "position": "Full Stack Developer Intern",
  "status": "Interviewing",
  "jobType": "Internship",
  "location": "Bengaluru, India",
  "salary": "40,000 INR/month",
  "jobUrl": "https://careers.acme.example/jobs/123",
  "appliedDate": "2026-12-01T00:00:00.000Z",
  "notes": "Completed OA; technical round scheduled next week.",
  "createdAt": "2026-12-01T10:30:00.000Z",
  "updatedAt": "2026-12-02T09:15:00.000Z"
}
```
