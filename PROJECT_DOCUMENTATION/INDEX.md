# PROJECT_DOCUMENTATION — Technical Knowledge Base Index

**Project:** Job Application Tracker Portal  
**Author:** Akash Das  
**Stack:** MERN (MongoDB, Express.js, React.js, Node.js)  
**Current Phase:** `Phase 9 — Comprehensive Testing & Validation Completed`

---

## 1. Documentation Index

| File | Purpose |
| :--- | :--- |
| [01_PROJECT_OVERVIEW.md](./01_PROJECT_OVERVIEW.md) | Project purpose, problem statement, scope, target users, and 10-phase timeline |
| [02_PROJECT_REQUIREMENTS.md](./02_PROJECT_REQUIREMENTS.md) | Functional/non-functional requirements, user roles, use cases, and future enhancements |
| [03_TECH_STACK_AND_DEPENDENCIES.md](./03_TECH_STACK_AND_DEPENDENCIES.md) | Planned & installed MERN packages, versions, tools, and selection rationale |
| [04_SYSTEM_ARCHITECTURE.md](./04_SYSTEM_ARCHITECTURE.md) | 3-tier MERN architecture, Mermaid diagram, client-server protocol, and decisions |
| [05_PROJECT_FOLDER_STRUCTURE.md](./05_PROJECT_FOLDER_STRUCTURE.md) | Actual vs. planned directory trees and folder/file responsibilities |
| [06_FRONTEND_ARCHITECTURE.md](./06_FRONTEND_ARCHITECTURE.md) | React pages, routing, Context/hooks, Axios client, forms, and UI design system |
| [07_BACKEND_ARCHITECTURE.md](./07_BACKEND_ARCHITECTURE.md) | Express server layout, routes, middleware pipeline, controllers, and error handling |
| [08_DATABASE_DESIGN.md](./08_DATABASE_DESIGN.md) | MongoDB collections, Mongoose schemas, validation, indexes, ER diagram, and sample docs |
| [09_API_DOCUMENTATION.md](./09_API_DOCUMENTATION.md) | REST endpoint specifications, auth requirements, parameters, and status codes |
| [10_AUTHENTICATION_AND_SECURITY.md](./10_AUTHENTICATION_AND_SECURITY.md) | Registration/login flows, bcrypt, JWT, ownership checks, CORS, and secret hygiene |
| [11_DATA_FLOW_AND_REQUEST_LIFECYCLE.md](./11_DATA_FLOW_AND_REQUEST_LIFECYCLE.md) | End-to-end request lifecycles and sequence diagrams for core workflows |
| [12_MODULES_AND_COMPONENTS.md](./12_MODULES_AND_COMPONENTS.md) | Detailed breakdown of backend modules and frontend components |
| [13_ENVIRONMENT_AND_CONFIGURATION.md](./13_ENVIRONMENT_AND_CONFIGURATION.md) | Required software, `.env` templates, local ports, and setup commands |
| [14_TESTING_AND_VALIDATION.md](./14_TESTING_AND_VALIDATION.md) | Test matrix, actual executed test results, and bug verification status |
| [15_DEPLOYMENT_GUIDE.md](./15_DEPLOYMENT_GUIDE.md) | Production hosting, MongoDB Atlas setup, build commands, and verification checklist |
| [16_GITHUB_AND_VERSION_CONTROL.md](./16_GITHUB_AND_VERSION_CONTROL.md) | Repository info, branching strategy, commit conventions, and key commits |
| [17_EXECUTION_LOG.md](./17_EXECUTION_LOG.md) | Chronological session-by-session engineering log |
| [18_KNOWN_ISSUES_AND_TROUBLESHOOTING.md](./18_KNOWN_ISSUES_AND_TROUBLESHOOTING.md) | Identified bugs, root causes, workarounds, and fixes |
| [19_CHANGELOG.md](./19_CHANGELOG.md) | Versioned/phased summary of project additions, changes, and fixes |
| [20_ENVIRONMENT_SETUP_AND_RESTORATION.md](./20_ENVIRONMENT_SETUP_AND_RESTORATION.md) | Environment isolation, Node.js version pinning, `npm ci` restoration, and troubleshooting |
| [21_CLEANUP_AND_ARCHIVAL_GUIDE.md](./21_CLEANUP_AND_ARCHIVAL_GUIDE.md) | Safe dependency cleanup, secret exclusion checks, archival, and machine restoration |
| `assets/` | Visual assets organized into `architecture/`, `database/`, `api/`, and `screenshots/` |

---

## 2. Mandatory Documentation Maintenance Rules

1. **Source Code Is Truth:** Never claim unimplemented features as implemented. Clearly label planned items until verified in code.
2. **Synchronize on Every Change:** Whenever code, folders, routes, schemas, or dependencies change, update the corresponding doc(s) in the same session.
3. **Log Every Session:** Append a chronological entry to `17_EXECUTION_LOG.md` and summarize significant milestones in `19_CHANGELOG.md`.
4. **Verify Before Reporting:** Only mark tests as passing in `14_TESTING_AND_VALIDATION.md` after actually executing and observing them pass.
5. **Protect Secrets:** Never record real passwords, JWT secrets, API keys, or connection credentials in documentation.
