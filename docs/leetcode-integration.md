# LeetCode Monitor Integration (Self-Hosted Docker `alfa-leetcode-api`)

Algorythm integrates live LeetCode user statistics using a **self-hosted Docker container** built from [`alfaarghya/alfa-leetcode-api`](https://github.com/alfaarghya/alfa-leetcode-api) instead of relying on public `onrender.com` deployments.

---

## 1. Docker Setup

Defined in [`docker/docker-compose.yml`](../docker/docker-compose.yml):

```yaml
  alfa-leetcode-api:
    build:
      context: https://github.com/alfaarghya/alfa-leetcode-api.git
    image: ${LEETCODE_DOCKER_IMAGE:-algorythm-alfa-leetcode-api:local}
    container_name: ${LEETCODE_CONTAINER_NAME:-algorythm-leetcode-api}
    restart: unless-stopped
    environment:
      - PORT=3000
    ports:
      - "127.0.0.1:3001:3000"
```

Start the container locally:

```bash
docker compose -f docker/docker-compose.yml up -d alfa-leetcode-api
```

Verify it responds on `http://127.0.0.1:3001`.

---

## 2. Backend Service & Endpoints

- **Environment**: `LEETCODE_API_BASE_URL=http://127.0.0.1:3001`, `LEETCODE_API_TIMEOUT_MS=6000` in [`server/src/config/env.ts`](../server/src/config/env.ts).
- **Service** ([`server/src/services/leetcodeService.ts`](../server/src/services/leetcodeService.ts)):
  - `checkLeetCodeApiHealth()`: probes `GET /` on the local Docker service.
  - `getLeetCodeUserStats(username)`: fetches:
    - `GET /:username` (profile, ranking, reputation)
    - `GET /:username/solved` (`solvedProblem`, `easySolved`, `mediumSolved`, `hardSolved`)
    - `GET /:username/acSubmission?limit=5` (recent accepted submissions)
- **Routes**:
  - `GET /api/health` & `GET /api/health/leetcode`: reports live container health on `/status`.
  - `PATCH /api/dashboard/preferences`: saves `leetcodeUsername` to `UserPreferences` in MongoDB.
  - `GET /api/dashboard/leetcode`: returns `{ configured: false }` when no username is set, or live `LeetCodeUserStats` when configured.

---

## 3. UI & Integrity Guarantees

- **Profile (`/profile`)**: Students can set, update, or disconnect their `leetcodeUsername`.
- **Command Center (`/dashboard`)**:
  - When unconfigured, displays a **LeetCode Not Configured** prompt with inline username setup and a link to Profile.
  - When configured, displays real Total Solved, Easy / Medium / Hard counts, Global Ranking, and recent accepted submissions.
- **No Fabricated Data**: If the Docker container is stopped or the username does not exist, Algorythm displays an honest error state instead of mock statistics.
