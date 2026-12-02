# 18 — Known Issues and Troubleshooting

> **Implementation Status:** `Phase 3 — 1 Deferred Dev-Only Advisory`
> Active bugs, error messages, root causes, and solutions encountered during development will be logged here.

---

## 1. Active / Unresolved Issues

### KI-01: `minimatch` Moderate Advisories via Dev Dependency `nodemon` (`server/`)
- **Advisories:** `GHSA-g3hv-75wg-m249` (ReDoS via globparts amplification) and `GHSA-c859-jr93-m5j4` (`minimatch.escape()` mismatch), affecting `minimatch 7.0.0 - 11.0.7`.
- **Dependency Path:** `nodemon@3.1.14` (devDependency) → `minimatch@^10.2.1` (`minimatch@10.2.6`).
- **Severity & Scope:** `moderate` — **dev-only** (`npm audit --omit=dev` reports `0 vulnerabilities`).
- **Reason Deferred:** `nodemon@3.1.14` is the latest release; `npm audit fix --force` would downgrade `nodemon` to `3.1.11` (a breaking downgrade). Since `nodemon` is not shipped or executed in production, this is safely deferred until `nodemon` adopts `minimatch >= 11.0.8`.

---

## 2. Resolved Issues Log

### KI-02: `querySrv ECONNREFUSED` on Windows for `mongodb+srv://` (`server/src/config/database.js`)
- **Error Message:** `Error: querySrv ECONNREFUSED _mongodb._tcp.<cluster-host>`
- **Root Cause:** On Windows, Node.js's c-ares DNS resolver defaulted to loopback `[ '127.0.0.1' ]`, which refused SRV queries even though OS DNS resolved the cluster shards.
- **Solution Applied:** Added an automatic loopback-DNS guard in `connectDatabase()` (`server/src/config/database.js`) that sets `dns.setServers(['8.8.8.8', '1.1.1.1'])` only when `uri.startsWith('mongodb+srv://')` and `dns.getServers()` contains only loopback addresses (`127.0.0.1` / `::1`).
- **Verification:** Live Atlas connection, index creation, and `npm start` + `/api/health` (`200 OK`) all succeeded immediately after applying the fix.
