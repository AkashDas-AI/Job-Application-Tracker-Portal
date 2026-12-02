# Known Issues and Troubleshooting

> **Implementation Status:** `1 Deferred Dev-Only Advisory (KI-01); 2 Resolved Operational Issues (KI-02, KI-03)`
> Active advisories, root causes, and verified solutions encountered during development are logged here.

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

### KI-03: Atlas `SSL alert number 80` (`tlsv1 alert internal error`) After Dynamic IP Change
- **Error Message:** `ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR: SSL routines:ssl3_read_bytes:tlsv1 alert internal error (SSL alert number 80)`
- **Root Cause:** Diagnosed via Node `22.23.2` / OpenSSL `3.5.7` / `api.ipify.org` / `tls.connect`: ISP reassigned public IP from `49.47.154.78` (Phase 4) to `49.47.154.221`, causing Atlas's TLS proxy to reject non-allowlisted connections before handshake completion.
- **Solution Applied:** Added `49.47.154.221/32` to Atlas Network Access via **Add Current IP Address** (preserving `49.47.154.78/32`, without using `0.0.0.0/0`).
- **Verification:** Live Atlas auth integration and browser E2E authentication passed immediately afterward.
