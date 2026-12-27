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
   - MongoDB URI, LM Studio URL, SearXNG endpoint, and `JWT_SECRET` remain server-side only and are never exposed to the frontend.
   - Docker provisioning never deletes existing databases or volumes and never runs without explicit user approval.

## Phase 1 Architecture

Phase 1 adds student authentication, database persistence, and the personalized dashboard:

1. **Database Models (`server/src/models/`)**:
   - `User`: Account identity (`username`, `email`, `passwordHash` hashed with `bcrypt`).
   - `UserPreferences`: Knowledge level (`Beginner`, `Intermediate`, `Experienced`), preferred programming language (`C`, `C++`, `Java`, `C#`, `Python`), explanation style, and depth.
   - `LearningProfile`: Tracks `personaFilePath` (`storage/users/{userId}/persona.md`), mastered concepts, revision concepts, common mistakes, and learning streak.
   - `LearningProgress`: Tracks active topic, completed topics/lessons/problems counts, and per-topic progress (with `topicId` / `lessonId` refs prepared for future models).
   - `LessonHistory`: Records studied lessons with `topicId`, `lessonId`, and `problemId` refs prepared for future phases.

2. **Authentication & Dashboard APIs**:
   - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
   - `GET /api/dashboard`, `PATCH /api/dashboard/preferences`
   - Protected by JWT (`requireAuth`), rate limiting on auth endpoints, and `zod` input validation.

3. **Frontend Routes (`client/src/pages/`)**:
   - `/` (`LandingPage`), `/login` (`LoginPage`), `/register` (`RegisterPage`), `/dashboard` (`DashboardPage`, protected), `/tutor` (`TutorPage`, protected), `/status` (`ConnectionDashboard`).

## Phase 2 Architecture

Phase 2 adds the local AI learning engine, selective SearXNG research, context management, and adaptive persona memory:

1. **Local LM Studio Client (`server/src/services/lmStudioService.ts`)**:
   - Model discovery (`GET /v1/models`), availability verification, non-streaming completions, and SSE streaming completions (`POST /v1/chat/completions`), strictly local with timeout & abort handling.
2. **Selective SearXNG Research (`server/src/services/searxngService.ts`)**:
   - Triggered only when external references or research are needed, with SSRF-safe public URL validation, HTML sanitization, and source URL attribution.
3. **Context Manager & Adaptive Tutor (`contextManager.ts`, `adaptiveService.ts`, `tutorService.ts`)**:
   - Enforces DSA-exclusive scope, compacts older messages into `TutorSession.summary`, tracks token consumption against `LM_STUDIO_CONTEXT_WINDOW`, selects teaching strategies (`concept-first`, `code-first`, `visual-first`, `problem-first`, `example-first`), and progressively updates `LearningProfile` + `storage/users/{userId}/persona.md`.

## Phase 3 Architecture

Phase 3 implements the modular **Arrays** learning module:

1. **Modular Curriculum Registry (`server/src/data/curriculum/`)**:
   - 16 structured lessons covering arrays from memory representation to two pointers, sliding window, prefix sums, and Kadane's pattern, with implementations in C, C++, Java, C#, and Python, reasoned Big-O complexity, common mistakes, and verified LeetCode problem links.
2. **Personalized Lesson Notes & Problem Tracking**:
   - `LessonNote` caches AI-generated notes per user in `storage/users/{userId}/lessons/{topicSlug}/{lessonSlug}.md` and supports explicit regeneration.
   - `ProblemProgress` tracks per-user completion status for linked LeetCode problems without fabricating stats.
   - `/learn/arrays` (`ArraysCurriculumPage`) and `/learn/arrays/:lessonSlug` (`LessonPage`) provide the full teaching interface.

## Phase 4 Architecture

Phase 4 adds the interactive Monaco Editor playground and deterministic visual dry-run engine:

1. **Deterministic Dry-Run Engine (`server/src/services/dryRunEngine.ts`, `dryRunService.ts`)**:
   - Generates and validates step-by-step execution traces (`ExecutionTrace`) for core array algorithms without executing arbitrary user code in Express or relying on LLM-generated diagrams for execution correctness.
   - Optional LM Studio walkthrough summary enriches validated traces when requested.
2. **Playground UI (`client/src/pages/PlaygroundPage.tsx`)**:
   - `CodePlaygroundEditor` (Monaco Editor) with 5-language syntax highlighting, reset/copy, and live line highlighting.
   - `DryRunVisualizer` with Previous/Next/Play/Pause/Reset/Speed controls, array state & pointer badges, variable inspector, output console, and `MermaidDiagram` flowcharts.

## Phase 5 Architecture

Phase 5 adds performance tracking, learning analytics, and evidence-based adaptive recommendations:

1. **Performance & Mistake Tracking (`PerformanceEvent`, `ProblemProgress`, `LearningProfile`)**:
   - Tracks lessons completed, time spent learning, problems attempted/solved, failed attempts, repeated mistakes (`count >= 2`), topic-wise accuracy, and chronological improvement over time.
2. **Adaptive Recommendation Engine (`server/src/services/analyticsService.ts`)**:
   - Recommends targeted revision lessons on repeated failures/mistakes, harder problems on fast/high-accuracy performance, and `code-first` methodology when theory outpaces implementation—never drawing permanent conclusions from isolated mistakes.
3. **Student-Facing Learning Profile (`client/src/pages/LearningProfilePage.tsx`)**:
   - Surfaces strengths, improvement areas, topic-wise accuracy, improvement trend, and one-click adaptive recommendations at `/profile`.

## Phase 6 Architecture

Phase 6 documents the LeetCode integration investigation ([leetcode-integration.md](file:///home/ninja/Projects/dsa/docs/leetcode-integration.md)) and expands the modular curriculum registry (`CURRICULUM_TOPICS`) to 16 DSA topics (Arrays, Strings, Linked Lists, Stacks, Queues, Hash Tables, Recursion, Backtracking, Trees, Binary Search Trees, Heaps, Graphs, Dynamic Programming, Greedy Algorithms, Sorting Algorithms, and Advanced Problem-Solving Patterns), all reusing the unified lesson engine, personalization system, visualizer, and analytics tracker via dynamic `/learn/:topicSlug/:lessonSlug` routes.
