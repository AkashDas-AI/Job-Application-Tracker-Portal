# Technical Documentation Index

**Project:** Job Application Tracker Portal  
**Author:** Akash Das  
**Stack:** MERN (MongoDB, Express.js, React.js, Node.js)  
**Current Phase:** `Phase 10 — Public GitHub Publication Complete & Closed (Not Deployed)`

---

## 1. Public Technical Documentation

| Document | Purpose |
| :--- | :--- |
| [Project-Overview.md](./Project-Overview.md) | Project purpose, problem statement, scope, target users, and 10-phase roadmap |
| [Project-Requirements.md](./Project-Requirements.md) | Functional/non-functional requirements, user roles, use cases, and future enhancements |
| [Tech-Stack-And-Dependencies.md](./Tech-Stack-And-Dependencies.md) | MERN packages, versions, tools, and selection rationale |
| [System-Architecture.md](./System-Architecture.md) | 3-tier MERN architecture, Mermaid diagram, client-server protocol, and decisions |
| [Project-Folder-Structure.md](./Project-Folder-Structure.md) | Directory trees and folder/file responsibilities |
| [Frontend-Architecture.md](./Frontend-Architecture.md) | React pages, routing, Context/hooks, Axios client, forms, and UI design system |
| [Backend-Architecture.md](./Backend-Architecture.md) | Express server layout, routes, middleware pipeline, controllers, and error handling |
| [Database-Design.md](./Database-Design.md) | MongoDB collections, Mongoose schemas, validation, indexes, ER diagram, and sample docs |
| [Api-Documentation.md](./Api-Documentation.md) | REST endpoint specifications, auth requirements, parameters, and status codes |
| [Authentication-And-Security.md](./Authentication-And-Security.md) | Registration/login flows, bcrypt, JWT, CSRF, ownership checks, CORS, and secret hygiene |
| [Data-Flow-And-Request-Lifecycle.md](./Data-Flow-And-Request-Lifecycle.md) | End-to-end request lifecycles and sequence diagrams for core workflows |
| [Modules-And-Components.md](./Modules-And-Components.md) | Detailed breakdown of backend modules and frontend components |
| [Environment-And-Configuration.md](./Environment-And-Configuration.md) | Required software, `.env` templates, local ports, and setup commands |
| [Testing-And-Validation.md](./Testing-And-Validation.md) | Test matrix, actual executed test results, and verification evidence |
| [Deployment-Guide.md](./Deployment-Guide.md) | Production hosting, MongoDB Atlas setup, build commands, and verification checklist |
| [GitHub-And-Version-Control.md](./GitHub-And-Version-Control.md) | Repository info, branching strategy, and commit conventions |
| [Known-Issues-And-Troubleshooting.md](./Known-Issues-And-Troubleshooting.md) | Identified issues, root causes, workarounds, and fixes |
| [Changelog.md](./Changelog.md) | Versioned/phased summary of project additions, changes, and fixes |
| `assets/` | Visual assets (`screenshots/` from responsive UI verification) |

---

## 2. Documentation Maintenance Rules

1. **Source Code Is Truth:** Keep documentation synchronized with actual implemented routes, schemas, and dependencies.
2. **Verify Before Reporting:** Only mark tests as passing in [Testing-And-Validation.md](./Testing-And-Validation.md) after actually executing and observing them pass.
3. **Protect Secrets:** Never record real passwords, JWT secrets, API keys, or connection credentials in documentation.
