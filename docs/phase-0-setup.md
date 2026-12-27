# Phase 0 — Setup & Verification Guide

## Prerequisites

- **Node.js** >= 20 and **npm** (on Arch Linux: `sudo pacman -S npm`)
- **Docker** & **Docker Compose** (for MongoDB Community Edition)
- **LM Studio** running locally with the OpenAI-compatible server enabled (default `http://127.0.0.1:1234/v1`)
- **SearXNG** running locally with `json` format enabled in `settings.yml` (default `http://127.0.0.1:8080`)

## 1. Configure Environment

```bash
cp .env.example .env
```

Review `.env` and adjust `LM_STUDIO_BASE_URL`, `LM_STUDIO_MODEL`, or `SEARXNG_BASE_URL` if your local instances use non-default ports.

## 2. Install Dependencies

```bash
npm install
```

## 3. Docker & MongoDB Provisioning

Run the interactive Docker check:

```bash
npm run docker:check
```

This script checks:
1. Whether Docker is installed.
2. Whether the Docker daemon is running.
3. Whether the MongoDB container (`dsa-mentor-mongodb`) is already running.
4. Whether `mongo:7` exists locally (and prompts before pulling).
5. Prompts for explicit approval before starting MongoDB with the persistent volume `dsa_mentor_mongo_data`.

## 4. Start Development Servers

```bash
npm run dev
```

- Backend API: `http://127.0.0.1:4000/api/health`
- Frontend Connection Dashboard: `http://localhost:5173`

## 5. Typecheck & Build

```bash
npm run typecheck
npm run build
```
