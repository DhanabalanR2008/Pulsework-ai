# PulseWorks Backend — Dependency Security Audit Report

## 1. Audit Summary
- **Commands Executed**: `npm audit`, `npm audit fix`, `npm install mongoose@latest`, and `snyk test --severity-threshold=high`
- **Packages Audited**: 556 packages
- **Resolved High & Critical Issues**: Upgraded `mongoose` (`8.24.13` → `9.x`) to resolve `SNYK-JS-MONGODB-24171109` (High) and `SNYK-JS-MONGODB-24171110` (Critical) in `mongodb@6.20.0`.
- **Remaining Unresolved Vulnerabilities**: **18 moderate** (0 critical, 0 high) — all in dev-only `jest` transitive dependencies (`glob`, `minimatch`).

---

## 2. Documented Remaining Vulnerabilities

| Package | Severity | Dependency Path | Reason Left Unresolved / Mitigation |
| :--- | :--- | :--- | :--- |
| `glob` | Moderate | `jest` → `@jest/core` / `test-exclude` → `glob` | Dev-only dependency (not shipped in production `npm ci --omit=dev`). Fix requires `jest@30.4.2` breaking change. |
| `minimatch` | Moderate | `jest` → `test-exclude` → `glob` → `minimatch` | Dev-only dependency (not shipped in production Docker image). Fix requires `jest@30.4.2` breaking change. |

---

## 3. Verification
- Production Docker build (`Dockerfile`) uses `npm ci --omit=dev`, excluding `jest`, `glob`, and `minimatch`.
- All automated Jest + Supertest suites (`tests/api.test.js` and `tests/authAndUsers.test.js`) pass (**29/29 tests**) with `mongoose@9.x`.
