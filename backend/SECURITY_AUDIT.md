# PulseWorks Backend — Dependency Security Audit Report

## 1. Audit Summary
- **Command Executed**: `npm audit` and `npm audit fix`
- **Packages Audited**: 526 packages
- **Direct Fixes Applied (`npm audit fix`)**: 2 packages updated without breaking changes.
- **Remaining Unresolved Vulnerabilities**: **20** (18 moderate, 2 critical) — all require breaking-change major version upgrades (`npm audit fix --force`).

---

## 2. Documented Unresolved Vulnerabilities

| Package | Severity | Affected Range | Dependency Path | Reason Left Unresolved / Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| `mongodb` | Critical | `>=6.11.0 <6.22.0` | `mongoose` → `mongodb` | Fix requires `mongoose@9.13.3` (major breaking change from `mongoose@^8.10.0`). Mitigated by validating all inputs with Zod (`validationMiddleware.js`), sanitizing payloads (`sanitizeMiddleware.js`), and enforcing strict Mongoose schemas. |
| `glob` | Moderate | `<=14.0.5` | `jest` → `@jest/core` / `test-exclude` → `glob` | Dev-only dependency (not shipped in production `npm ci --omit=dev`). Fix requires `jest@30.4.2` downgrade/breaking change. |
| `minimatch` | Moderate | `7.0.0 - 11.0.7` | `jest` → `test-exclude` → `glob` → `minimatch` | Dev-only dependency (not shipped in production Docker image). Fix requires `jest@30.4.2` breaking change. |

---

## 3. Verification
- Production Docker build (`Dockerfile`) uses `npm ci --omit=dev`, which excludes `jest`, `glob`, and `minimatch` from the runtime container.
- All automated Jest + Supertest suites (`tests/api.test.js` and `tests/authAndUsers.test.js`) pass after `npm audit fix`.
