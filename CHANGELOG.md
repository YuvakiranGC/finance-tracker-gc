# Changelog

All notable changes to the Finance Tracker GC project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
