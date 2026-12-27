# Algorythm

**Algorythm** is a locally hosted, AI-powered, adaptive Data Structures & Algorithms (DSA) learning platform built with React, TypeScript, Express, MongoDB, LM Studio, SearXNG, and a self-hosted Docker LeetCode Monitor (`alfa-leetcode-api`).

> **Repository:** [github.com/Dharaneesh20/DSA](https://github.com/Dharaneesh20/DSA) · **Author:** [github.com/Dharaneesh20](https://github.com/Dharaneesh20)

---

## Features

- **Language-Pure Curriculum Engine**: Structured 18-section lessons for **Arrays**, **Strings**, **Singly Linked Lists**, **Doubly Linked Lists**, and **Circular Linked Lists**, tailored to **Beginner**, **Intermediate**, and **Experienced** levels across **C, C++, Java, C#, and Python**.
- **AI Tutor with Live Thinking Timeline**: Streams responses from local **LM Studio** with sanitized user-facing reasoning stages (no raw internal chain-of-thought leakage), optional **SearXNG** web research with SSRF protection and website favicons, and full **MongoDB** persistence.
- **Deterministic Dry-Run Playground**: Step-by-step execution traces for arrays, strings, singly/doubly/circular linked lists, synced with Monaco Editor and Mermaid flowcharts.
- **Self-Hosted LeetCode Monitor**: Connects to a local Docker [`alfa-leetcode-api`](https://github.com/alfaarghya/alfa-leetcode-api) container (no external `onrender.com` dependency) to display real solved counts, difficulty breakdown, global ranking, and recent accepted submissions in your Command Center.
- **Adaptive Persona (`persona.md`)**: Persists structured progress in MongoDB and human-readable learning context in `storage/users/{userId}/persona.md`.
- **Infrastructure Status (`/status`)**: Live health checks for Express, MongoDB (with Docker provisioning), LM Studio, SearXNG, and LeetCode API.

---

## Screenshots

> Add your screenshots to `docs/screenshots/` using the filenames below to populate this gallery.

### 1. Landing Page & Live Curriculum Explorer
![Algorythm Landing Page](docs/screenshots/landing-page.png)

### 2. Command Center Dashboard & LeetCode Monitor
![Algorythm Command Center](docs/screenshots/dashboard.png)

### 3. AI Tutor (Thinking Timeline, Streaming Markdown & SearXNG Sources)
![Algorythm AI Tutor](docs/screenshots/ai-tutor.png)

### 4. Interactive Lesson & Dry-Run Visualizer
![Algorythm Lesson & Dry Run](docs/screenshots/lesson-visualizer.png)

### 5. Infrastructure Status (`/status`)
![Algorythm Infrastructure Status](docs/screenshots/system-status.png)

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Monaco Editor, Mermaid.js |
| Backend | Node.js, Express, TypeScript, Zod, JWT + bcrypt |
| Database | MongoDB Community Edition (Docker) + Mongoose |
| Local AI | LM Studio (OpenAI-compatible `/v1` streaming API) |
| Web Research | Self-hosted SearXNG JSON Search API |
| LeetCode Stats | Self-hosted Docker [`alfa-leetcode-api`](https://github.com/alfaarghya/alfa-leetcode-api) |

---

## Local Setup

### 1. Prerequisites
- **Node.js** 20+
- **Docker** & **Docker Compose**
- **LM Studio** running locally on `http://127.0.0.1:1234/v1` with a loaded model
- **SearXNG** running locally on `http://127.0.0.1:8080` with `json` format enabled

### 2. Install Dependencies
```bash
npm install
```

### 3. Start MongoDB & Self-Hosted LeetCode API via Docker
Algorythm builds and runs [`alfa-leetcode-api`](https://github.com/alfaarghya/alfa-leetcode-api) locally inside Docker on `http://127.0.0.1:3001` so it never depends on hosted `onrender.com` instances:

```bash
docker compose -f docker/docker-compose.yml up -d
```

- **MongoDB**: `mongodb://127.0.0.1:27017/dsa_mentor` (persistent volume `dsa_mentor_mongo_data`)
- **alfa-leetcode-api**: `http://127.0.0.1:3001`

### 4. Configure Environment
Create `.env` in the repository root (or `server/.env`):

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/dsa_mentor
LM_STUDIO_BASE_URL=http://127.0.0.1:1234/v1
SEARXNG_BASE_URL=http://127.0.0.1:8080
LEETCODE_API_BASE_URL=http://127.0.0.1:3001
JWT_SECRET=replace-with-a-strong-secret-key
```

### 5. Run Development Servers
```bash
# Terminal 1 — Express backend (port 4000)
npm run dev:server

# Terminal 2 — React + Vite frontend (port 5173)
npm run dev:client
```

Open `http://localhost:5173`, check `/status` to verify all 5 services, and configure your LeetCode username in **Profile** or directly from the **Command Center** dashboard.

---

## Verification & Tests

```bash
# Typecheck client & server
./node_modules/.bin/tsc --noEmit -p client/tsconfig.json
./node_modules/.bin/tsc --noEmit -p server/tsconfig.json

# Production build
./node_modules/.bin/vite build client

# Content, parser, and AI tutor pipeline tests
./node_modules/.bin/tsx server/src/scripts/testContentPipeline.ts
./node_modules/.bin/tsx server/src/scripts/testTutorPipeline.ts
./node_modules/.bin/tsx client/src/utils/markdownParser.test.ts
```

---

## Documentation
- [Architecture Overview](docs/architecture.md)
- [Docker LeetCode Integration](docs/leetcode-integration.md)
- [Phase 0 Setup Guide](docs/phase-0-setup.md)
