# Changelog

All notable changes to the Finance Tracker GC project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased] — 2026-07-02

### Added

- **Calculator API (re-designed)** — two proposals to restore calculator functionality removed in v0.1.1, each with improved architecture and validation:
  - **Basic calculator** (`gammacode/issue1-20251012072934`): Supports add, subtract, multiply, divide, power, sqrt, and percentage operations at `POST /api/calculator/calculate`, plus an expression evaluator at `POST /api/calculator/evaluate` and metadata at `GET /api/calculator/info`. Requires authentication.
  - **Finance-focused calculator** (`gammacode/issue1-20251012104438`): Adds finance-specific calculations — compound interest, simple interest, loan payment, savings goal, and budget allocation — at `POST /api/calculator/finance`, alongside basic math at `POST /api/calculator/basic`. Includes new TypeScript interfaces (`BasicCalculationRequest`, `FinanceCalculationRequest`, `CalculationResult`).

- **JSDoc documentation on all API routes** (`feature/added-doc-strings`, `fix/auth-bug`) — every endpoint across auth, transactions, budgets, and AI routes now has `@route`, `@desc`, and `@access` annotations, making the API surface self-documenting and improving OpenAPI/Swagger generation readiness.

- **Security vulnerability assessment report** (`claude/security-audit-011CUK2P9WiZYyRCHyQQFGVR`) — a comprehensive audit identified 15 vulnerabilities (2 critical, 3 high, 4 medium, 6 low) and 9 vulnerable frontend dependencies. Key findings include weak encryption key generation and information disclosure via the error handler. Full report available in `SECURITY_VULNERABILITY_REPORT.md`.

### Changed

- **AI Insight Service error handling** (`feature/add-error-handling`) — `analyzeFinancialData`, `saveInsights`, `getInsights`, and `markInsightAsRead` methods now wrap database and processing operations in try-catch blocks with structured error logging, preventing unhandled promise rejections when OpenAI or database operations fail.

### Security

- ⚠️ **CRITICAL-001: Weak encryption key generation** — `backend/src/utils/crypto.ts` falls back to `crypto.randomBytes(32)` when `ENCRYPTION_KEY` is not set, making encrypted transaction descriptions unrecoverable after application restart (CVSS 9.1, CWE-321).
  > **Action required:** Set the `ENCRYPTION_KEY` environment variable before deployment. Do not rely on the random fallback — it generates a new key on every restart, rendering previously encrypted data unreadable.

- ⚠️ **CRITICAL-002: Information disclosure via error handler** — `backend/src/middleware/errorHandler.ts` exposes detailed error messages in development mode, revealing internal application structure (CVSS 7.5, CWE-209).
  > **Action required:** Ensure `NODE_ENV` is set to `production` in deployed environments. Consider removing detailed error messages from API responses entirely and logging them server-side only.

- **HIGH-001: NoSQL injection potential** — `transactionController.ts` constructs MongoDB regex queries directly from user input without escaping special characters (CVSS 8.2, CWE-943).

- **HIGH-002: JWT secret validation missing** — `authController.ts` uses `process.env.JWT_SECRET!` with a non-null assertion, risking runtime errors or weak secret usage (CVSS 7.8, CWE-798).

### Fixed

- **Auth route documentation** (`fix/auth-bug`) — Corrected the login route description from "Login user and return token" to "Authenticate user & get token" for accuracy, and clarified the logout endpoint behavior ("Logout user and clear cookie").

---

## [0.1.1] — 2025-10-12

### Added

- **GammaCode AI assistant integration** — GitHub Actions workflow (`.github/workflows/gammacode.yml`) that enables `/gammacode` and `/gc` slash commands on issues and pull requests for AI-assisted development.
- **OIDC token permission** — added `id-token: write` to the GammaCode workflow for enhanced authentication.

### Changed

- **Added GammaCode attribution** to the README, crediting the AI-powered development environment used to build the project.
- **Added project screenshot** (`image.png`) to the repository for visual reference.

### Removed

- ⚠️ **Breaking: Calculator feature removed** — the calculator controller, models (`CalculatorUsage`, `SavedCalculation`), routes, and API documentation have been removed from the codebase. The `/api/calculator` endpoints are no longer available.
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

| Contributor | Commits | Scope |
|---|---|---|
| Yuvakiran Arthala | 5 | Core application, calculator, GammaCode integration |
| Gammacode Runner / GammaCode[bot] | 4 | Error handling, doc strings, auth fix, calculator re-implementation |
| Claude (Anthropic) | 1 | Security vulnerability assessment |
| tembo[bot] | 8 | Changelog maintenance |
