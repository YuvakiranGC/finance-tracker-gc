# Changelog

All notable changes to the Finance Tracker GC project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased] — 2026-06-30

### Added

- **Error handling in AI Insights service** (`feature/add-error-handling` branch) — Wrapped `analyzeFinancialData`, `saveInsights`, `getInsights`, and `markInsightAsRead` methods in try/catch blocks with structured error logging. This prevents unhandled promise rejections and improves debugging when OpenAI or database operations fail.
- **API documentation (JSDoc) for all route handlers** (`feature/added-doc-strings` and `fix/auth-bug` branches) — Added `@route`, `@desc`, and `@access` annotations to every endpoint in auth, transactions, budgets, and AI routes, making the API surface self-documenting and improving Swagger/OpenAPI generation readiness.
- **Security vulnerability assessment report** (`claude/security-audit` branch) — Added a comprehensive 974-line vulnerability report covering input validation gaps, authentication edge cases, and recommendations for the existing security posture.

### Fixed

- **Auth route documentation fix** (`fix/auth-bug` branch) — Corrected the login route description from "Login user and return token" to "Authenticate user & get token" for accuracy, and added the logout description "Logout user and clear cookie" to clarify cookie behavior.

---

## [0.1.1] — 2025-10-12

### Added

- **GammaCode AI assistant integration** — GitHub Actions workflow (`.github/workflows/gammacode.yml`) that enables `/gammacode` and `/gc` slash commands on issues and pull requests for AI-assisted development.
- **OIDC token permission** — added `id-token: write` to the GammaCode workflow for enhanced authentication.

### Changed

- **Added GammaCode attribution** to the README, crediting the AI-powered development environment used to build the project.
- **Added project screenshot** (`image.png`) to the repository for visual reference.

### Removed

- ⚠️ **Calculator feature removed** — the calculator controller, models (`CalculatorUsage`, `SavedCalculation`), routes, and API documentation have been removed from the codebase. The `/api/calculator` endpoints are no longer available.

  > **Migration note:** If you were using the calculator API endpoints (`POST /api/calculator/calculate`, `GET /api/calculator/stats`, `POST /api/calculator/save`, `GET /api/calculator/saved`, `PUT /api/calculator/saved/:id`, `DELETE /api/calculator/saved/:id`, `GET /api/calculator/history`), these have been removed. Saved calculation data in MongoDB should be manually archived before upgrading if retention is needed.

### Fixed

- **Server route cleanup** — removed unused calculator route import and registration from `server.ts`, and added comments clarifying the public/protected route boundary.

---

## [0.1.0] — 2025-10-08

### Added

- **Full-stack finance tracking application** built with Node.js, Express, React, and TypeScript. Tracks transactions, manages budgets, and provides AI-powered financial insights.
- **Authentication system** — JWT-based user registration and login with bcrypt password hashing and token refresh support.
- **Transaction management** — create, read, update, and delete financial transactions with category tracking, date filtering, and pagination.
- **Budget management** — set, track, and update budgets per category with spending progress monitoring.
- **AI-powered financial insights** — generate personalized insights and recommendations using OpenAI integration.
- **Enterprise-grade security** — CSRF protection, input sanitization (XSS/NoSQL injection prevention), rate limiting, request validation, encrypted field storage (AES-256-GCM), and comprehensive audit logging.
- **Calculator feature** — built-in calculator with usage tracking, saved calculations, favorites, tagging, and usage statistics. *(Removed in v0.1.1)*
- **Comprehensive documentation** — setup guide (`SETUP.md`), security audit report (`COMPREHENSIVE_SECURITY_AUDIT_REPORT.md`), SOC 2 audit report (`SOC2_AUDIT_REPORT.md`), and completed screens reference (`SCREENS_COMPLETED.md`).
- **Frontend React application** (submodule) with dashboard, transaction, budget, and AI insights views.

---

## Contributors

| Contributor | Commits |
|---|---|
| Yuvakiran Arthala | 5 |
| Gammacode Runner / GammaCode[bot] | 4 |
| Claude (Anthropic) | 1 |
| tembo[bot] | 7 |
