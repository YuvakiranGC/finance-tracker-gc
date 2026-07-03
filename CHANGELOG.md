# Changelog

All notable changes to the **Finance Tracker GC** project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- **API documentation with JSDoc annotations** — All route files (`auth.ts`, `ai.ts`, `budgets.ts`, `transactions.ts`) now include JSDoc comments documenting route paths, descriptions, and access levels (public/private), improving API discoverability and auto-generated documentation support. *(Branch: `feature/added-doc-strings`, `fix/auth-bug`)*

- **Error handling in AI Insights service** — The `AIInsightService` class now wraps all database operations (`analyzeFinancialData`, `saveInsights`, `getInsights`, `markInsightAsRead`) in try/catch blocks with structured error logging via Winston. Previously, unhandled exceptions in these methods could crash the server or return opaque errors. *(Branch: `feature/add-error-handling`)*

### Security

- **Comprehensive security vulnerability assessment completed** — An in-depth audit identified **26 security issues** across the codebase (5 critical, 5 high, 9 medium, 7 low). Key findings include:

  - 🔴 **Critical: Encryption key fallback generates random keys on each restart**, making previously encrypted transaction data permanently unrecoverable if `ENCRYPTION_KEY` env var is not set. **Action required:** Ensure `ENCRYPTION_KEY` is always configured in production.
  - 🔴 **Critical: ReDoS vulnerability in transaction search** — User-supplied `category` query parameter is passed unsanitized to MongoDB `$regex`, enabling regex denial-of-service attacks.
  - 🔴 **Critical: JWT secret has a hardcoded fallback** — If `JWT_SECRET` env var is missing, a hardcoded secret is used, allowing token forgery.
  - 🔴 **Critical: Missing CSRF token validation** on several POST/PATCH/DELETE routes.
  - 🔴 **Critical: NoSQL injection risk** via unsanitized query parameters.

  *(Branch: `claude/security-audit-011CUK2P9WiZYyRCHyQQFGVR`)*

> ⚠️ **Migration guidance:** Before deploying to production, set the `ENCRYPTION_KEY` and `JWT_SECRET` environment variables explicitly. Do not rely on fallback defaults. Review the full security report for remediation steps.

---

## [0.1.1] — 2025-10-12

### Added

- **GammaCode AI assistant integration** — GitHub Actions workflow enabling `/gammacode` and `/gc` slash commands on issues and pull requests for AI-assisted development. Includes OIDC token permission (`id-token: write`) for enhanced authentication.

### Changed

- **GammaCode attribution added to README**, crediting the AI-powered development environment used to build the project.
- **Project screenshot added** to the repository for visual reference.

### Removed

- ⚠️ **Calculator feature removed** — The calculator controller, models (`CalculatorUsage`, `SavedCalculation`), routes, and API documentation have been removed. The `/api/calculator` endpoints are no longer available.

  > **Breaking change — Migration note:** If you were using any of the following calculator API endpoints, they have been removed:
  > - `POST /api/calculator/calculate`
  > - `GET /api/calculator/stats`
  > - `POST /api/calculator/save`
  > - `GET /api/calculator/saved`
  > - `PUT /api/calculator/saved/:id`
  > - `DELETE /api/calculator/saved/:id`
  > - `GET /api/calculator/history`
  >
  > Saved calculation data in MongoDB should be manually archived before upgrading if retention is needed.

### Fixed

- **Server route cleanup** — Removed unused calculator route import and registration from `server.ts`, and added comments clarifying the public/protected route boundary.

---

## [0.1.0] — 2025-10-08

### Added

- **Full-stack finance tracking application** built with Node.js, Express, React, and TypeScript. Tracks transactions, manages budgets, and provides AI-powered financial insights.
- **Authentication system** — JWT-based user registration and login with bcrypt password hashing and token refresh support.
- **Transaction management** — Create, read, update, and delete financial transactions with category tracking, date filtering, and pagination.
- **Budget management** — Set, track, and update budgets per category with spending progress monitoring.
- **AI-powered financial insights** — Generate personalized insights and recommendations using OpenAI integration.
- **Enterprise-grade security** — CSRF protection, input sanitization (XSS/NoSQL injection prevention), rate limiting, request validation, encrypted field storage (AES-256-GCM), and comprehensive audit logging.
- **Calculator feature** — Built-in calculator with usage tracking, saved calculations, favorites, tagging, and usage statistics. *(Removed in v0.1.1)*
- **Comprehensive documentation** — Setup guide (`SETUP.md`), security audit report, SOC 2 audit report, and completed screens reference.
- **Frontend React application** (submodule) with dashboard, transaction, budget, and AI insights views.

---

## Contributors

| Contributor | Role |
|---|---|
| Yuvakiran Arthala | Creator & maintainer |
| GammaCode\[bot\] | AI-assisted bug fixes |
| Gammacode Runner | Automated task runner |
| Claude (Anthropic) | Security audit |
| tembo\[bot\] | Changelog automation |
