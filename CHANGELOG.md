# Changelog

All notable changes to the Finance Tracker GC project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- **Redesigned calculator API** (pending merge from `gammacode/issue1-20251012104438`) — the calculator has been reimplemented with a safer, more robust architecture. Instead of evaluating raw expression strings, it now accepts structured `operation` + `operands` inputs, eliminating code injection risks. Includes basic arithmetic (add, subtract, multiply, divide, power, square root, percentage) and financial calculations (compound interest, simple interest, loan payment, savings goal, budget allocation). Calculator endpoints now require authentication.
- **JSDoc API documentation** (pending merge from `fix/auth-bug` / `feature/added-doc-strings`) — all API route handlers in `auth.ts`, `transactions.ts`, `budgets.ts`, and `ai.ts` now include structured JSDoc comments documenting each endpoint's route, description, and access level (public/private).
- **Comprehensive security vulnerability report** (pending merge from `claude/security-audit-011CUK2P9WiZYyRCHyQQFGVR`) — a detailed 974-line security assessment identifying potential vulnerabilities and remediation guidance across the application.
- **TypeScript type definitions for calculator** (pending merge from `gammacode/issue1-20251012104438`) — added `BasicCalculationRequest`, `FinanceCalculationRequest`, and `CalculationResult` interfaces in `backend/src/types/index.ts` for type-safe calculator API usage.

### Changed

- **AI insight service error handling** (pending merge from `feature/add-error-handling`) — all methods in `AIInsightService` (`analyzeFinancialData`, `saveInsights`, `getInsights`, `markInsightAsRead`) now wrap their logic in try/catch blocks with proper error logging and re-throwing, improving observability and reliability of AI-powered features.

### Security

- **Calculator input sanitization** (pending merge from `gammacode/issue1-20251012104438`) — the previous calculator evaluated raw expression strings using `new Function()`, which posed a code injection risk. The new implementation accepts typed operands and uses strict switch-case operations, removing the need for dynamic code evaluation entirely.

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

---

### Contributors

- **Yuvakiran Arthala** — initial project creation, feature development, and maintenance
- **GammaCode[bot]** — automated calculator fix and issue resolution
- **Claude (Anthropic)** — security vulnerability assessment
- **Gammacode Runner** — API documentation, error handling improvements, and auth bug fixes
- **tembo[bot]** — changelog maintenance
