# Changelog

All notable changes to the Finance Tracker GC project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- **Calculator API (re-introduced)** — new calculator endpoints with both basic math operations (add, subtract, multiply, divide, power, sqrt, percentage) and finance-specific calculations (compound interest, simple interest, loan payment, savings goal, budget allocation). Available at `/api/calculator/basic` and `/api/calculator/finance`, both requiring authentication. *(branches: `gammacode/issue1-20251012104438`, `gammacode/issue1-20251012072934` — not yet merged)*
- **TypeScript interfaces for calculator** — added `BasicCalculationRequest`, `FinanceCalculationRequest`, and `CalculationResult` types for type-safe calculator API usage.
- **JSDoc documentation on all API routes** — every endpoint across auth, transactions, budgets, and AI routes now has route, description, and access-level annotations for improved API discoverability. *(branches: `feature/added-doc-strings`, `fix/auth-bug` — not yet merged)*

### Changed

- **AI Insight Service error handling** — `analyzeFinancialData`, `saveInsights`, `getInsights`, and `markInsightAsRead` methods now wrap database and processing operations in try-catch blocks with structured error logging, preventing unhandled promise rejections. *(branch: `feature/add-error-handling` — not yet merged)*

### Security

- **Security vulnerability assessment completed** — a comprehensive audit identified 26 vulnerabilities across critical (5), high (5), medium (9), and low (7) severity levels. Key critical findings include weak encryption key generation (`crypto.ts`) that can cause data loss on restart, and information disclosure via the error handler in development mode. Full report available in `SECURITY_VULNERABILITY_REPORT.md`. *(branch: `claude/security-audit-011CUK2P9WiZYyRCHyQQFGVR` — not yet merged)*

  > **Action required:** Set the `ENCRYPTION_KEY` environment variable before deployment. The current fallback to `crypto.randomBytes(32)` makes encrypted data unrecoverable after restarts. See CRITICAL-001 in the security report for remediation guidance.

### Fixed

- **Calculator not working** — two branch proposals address the calculator removal from v0.1.1 by re-implementing the feature with improved design and validation.

## [0.1.0] — 2025-10-08

### Added

- **Full-stack finance tracking application** built with Node.js, Express, React, and TypeScript. Tracks transactions, manages budgets, and provides AI-powered financial insights.
- **Authentication system** — JWT-based user registration and login with bcrypt password hashing and token refresh support.
- **Transaction management** — create, read, update, and delete financial transactions with category tracking, date filtering, and pagination.
- **Budget management** — set, track, and update budgets per category with spending progress monitoring.
- **AI-powered financial insights** — generate personalized insights and recommendations using OpenAI integration.
- **Enterprise-grade security** — CSRF protection, input sanitization (XSS/NoSQL injection prevention), rate limiting, request validation, encrypted field storage (AES-256-GCM), and comprehensive audit logging.
- **Calculator feature** — built-in calculator with usage tracking, saved calculations, favorites, tagging, and usage statistics.
- **Comprehensive documentation** — setup guide, security audit report, SOC 2 audit report, and completed screens reference.
- **Frontend React application** (submodule) with dashboard, transaction, budget, and AI insights views.

## [0.1.1] — 2025-10-12

### Added

- **GammaCode AI assistant integration** — GitHub Actions workflow that enables `/gammacode` and `/gc` slash commands on issues and pull requests for AI-assisted development.
- **OIDC token permission** — added `id-token: write` to the GammaCode workflow for enhanced authentication.

### Changed

- **Added GammaCode attribution** to the README, crediting the AI-powered development environment used to build the project.
- **Added project screenshot** to the repository for visual reference.

### Removed

- **Calculator feature removed** — the calculator controller, models (CalculatorUsage, SavedCalculation), routes, and API documentation have been removed from the codebase. The `/api/calculator` endpoints are no longer available.

  > **Migration note:** If you were using the calculator API endpoints (`POST /api/calculator/calculate`, `GET /api/calculator/stats`, `POST /api/calculator/save`, `GET /api/calculator/saved`, `PUT /api/calculator/saved/:id`, `DELETE /api/calculator/saved/:id`, `GET /api/calculator/history`), these have been removed. Saved calculation data in MongoDB should be manually archived before upgrading if retention is needed.

### Fixed

- **Server route cleanup** — removed unused calculator route import and registration from `server.ts`, and added comments clarifying the public/protected route boundary.
