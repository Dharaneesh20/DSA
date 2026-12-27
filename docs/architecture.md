# DSA Mentor — Architecture Overview

## Monorepo Layout

```text
dsa/
├── client/          # React + TypeScript + Vite + Tailwind CSS frontend
├── server/          # Node.js + Express + TypeScript REST API
├── storage/         # Persistent student persona Markdown files (users/{userId}/persona.md)
├── docker/          # Docker Compose configuration for MongoDB Community Edition
├── docs/            # Architecture and setup documentation
├── scripts/         # Startup and Docker provisioning helpers
└── .env.example     # Environment variable template
```

## Phase 0 Architecture

Phase 0 establishes the infrastructure foundation and live connectivity verification without mocking any service status:

1. **Express Backend (`server/`)**:
   - Validated environment configuration (`server/src/config/env.ts`) using `zod`.
   - Centralized error handling (`server/src/middleware/errorHandler.ts`) and structured logging (`server/src/utils/logger.ts`).
   - Independent health-check services:
     - `mongoManager.ts`: Manages Mongoose lifecycle and executes real `db.admin().ping()` checks.
     - `lmStudioService.ts`: Queries `GET /v1/models` on LM Studio and reports loaded models and configured context/token limits.
     - `searxngService.ts`: Verifies SearXNG reachability and JSON search API availability.
     - `dockerService.ts`: Inspects Docker CLI, daemon, MongoDB image, container, and persistent volume; provisions only after explicit user approval.

2. **Connection Dashboard (`client/`)**:
   - Displays live connection status, latency, and diagnostics for Backend, MongoDB, LM Studio, and SearXNG.
   - Provides per-service "Test Connection" actions and an explicit "Approve & Start MongoDB" workflow when Docker is available.

3. **Security Boundaries**:
   - MongoDB URI, LM Studio URL, and SearXNG endpoint remain server-side only and are never exposed to the frontend.
   - Docker provisioning never deletes existing databases or volumes and never runs without explicit user approval.
