# Changelog

All notable changes to the Finance Tracker GC project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- **Error handling for AI Insight Service** — All methods in `AIInsightService` (`analyzeFinancialData`, `saveInsights`, `getInsights`, `markInsightAsRead`) now include try/catch blocks with structured error logging via Winston, improving reliability and debuggability of AI-powered financial insights. ([PR #4](https://github.com/YuvakiranGC/finance-tracker-gc/pull/4))

- **API documentation strings for route handlers** — JSDoc annotations added to all route definitions in `auth.ts`, `ai.ts`, `budgets.ts`, and `transactions.ts`, documenting route paths, descriptions, and access levels (Public/Private). This improves API discoverability and enables auto-generated API documentation. ([PR #5](https://github.com/YuvakiranGC/finance-tracker-gc/pull/5))

### Fixed

- **Auth route documentation and clarity** — Route handler annotations in `auth.ts` now include accurate descriptions (e.g., "Authenticate user & get token" for login), improving API documentation accuracy. ([PR #6](https://github.com/YuvakiranGC/finance-tracker-gc/pull/6))

### Security

- **Comprehensive security vulnerability assessment completed** — An independent audit identified **26 security issues** across the application, including **5 critical** and **5 high-severity** vulnerabilities. Key findings include:
  - **CRITICAL**: Encryption key fallback generates a random key on each server restart, causing permanent data loss for encrypted transaction descriptions. The `ENCRYPTION_KEY` environment variable must be set before deployment.
  - **CRITICAL**: Unsensitized regex input in transaction category queries enables ReDoS (Regular Expression Denial of Service) attacks.
  - **CRITICAL**: Missing rate limiting on AI insight generation endpoints allows abuse of the OpenAI API integration.
  - **HIGH**: JWT secret uses a fallback value when `JWT_SECRET` is not configured, weakening authentication security.
  - **HIGH**: Several endpoints lack proper input validation, exposing the application to injection attacks.

  > **Action required:** Operators must ensure `ENCRYPTION_KEY` and `JWT_SECRET` environment variables are set before deploying. See the full [Security Vulnerability Report](https://github.com/YuvakiranGC/finance-tracker-gc/blob/claude/security-audit-011CUK2P9WiZYyRCHyQQFGVR/SECURITY_VULNERABILITY_REPORT.md) for all findings and remediation guidance.

## [1.0.0] — 2025-12-19

### Added

- **Full-stack finance tracking application** built with Node.js, Express, React, and TypeScript. Tracks transactions, manages budgets, and provides AI-powered financial insights.
- **Authentication system** — JWT-based user registration and login with bcrypt password hashing and token refresh support.
- **Transaction management** — create, read, update, and delete financial transactions with category tracking, date filtering, and pagination.
- **Budget management** — set, track, and update budgets per category with spending progress monitoring.
- **AI-powered financial insights** — generate personalized insights and recommendations using OpenAI integration.
- **Enterprise-grade security** — CSRF protection, input sanitization (XSS/NoSQL injection prevention), rate limiting, request validation, encrypted field storage (AES-256-GCM), and comprehensive audit logging.
- **Comprehensive documentation** — setup guide, security audit report, SOC 2 audit report, and completed screens reference.
- **Frontend React application** (submodule) with dashboard, transaction, budget, and AI insights views.
- **GammaCode AI assistant integration** — GitHub Actions workflow that enables `/gammacode` and `/gc` slash commands on issues and pull requests for AI-assisted development.
- **OIDC token permission** — added `id-token: write` to the GammaCode workflow for enhanced authentication.
- **GammaCode attribution** in the README and project screenshot added for visual reference.

### Removed

- **Calculator feature removed** — the calculator controller, models (CalculatorUsage, SavedCalculation), routes, and API documentation have been removed from the codebase. The `/api/calculator` endpoints are no longer available.

  > **Migration note:** If you were using the calculator API endpoints (`POST /api/calculator/calculate`, `GET /api/calculator/stats`, `POST /api/calculator/save`, `GET /api/calculator/saved`, `PUT /api/calculator/saved/:id`, `DELETE /api/calculator/saved/:id`, `GET /api/calculator/history`), these have been removed. Saved calculation data in MongoDB should be manually archived before upgrading if retention is needed.

### Fixed

- **Server route cleanup** — removed unused calculator route import and registration from `server.ts`, and added comments clarifying the public/protected route boundary.

### Contributors

- Yuvakiran Arthala (@YuvakiranGC)
- GammaCode[bot]
- Gammacode Runner
- Claude (security audit)
