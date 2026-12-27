import { useCallback, useEffect, useState } from 'react';
import { healthClient } from '../api/healthClient';
import { ServiceCard } from '../components/ServiceCard';
import type {
  BackendHealth,
  DockerStatus,
  LeetCodeHealth,
  LmStudioHealth,
  MongoHealth,
  SearxngHealth,
} from '../types/health';

export function ConnectionDashboard() {
  const [backend, setBackend] = useState<BackendHealth | null>(null);
  const [mongodb, setMongodb] = useState<MongoHealth | null>(null);
  const [lmStudio, setLmStudio] = useState<LmStudioHealth | null>(null);
  const [searxng, setSearxng] = useState<SearxngHealth | null>(null);
  const [leetcode, setLeetcode] = useState<LeetCodeHealth | null>(null);
  const [docker, setDocker] = useState<DockerStatus | null>(null);

  const [backendError, setBackendError] = useState<string | null>(null);
  const [loadingAll, setLoadingAll] = useState(true);
  const [testingMap, setTestingMap] = useState<Record<string, boolean>>({});
  const [provisioning, setProvisioning] = useState(false);
  const [provisionFeedback, setProvisionFeedback] = useState<string | null>(null);

  const runAllChecks = useCallback(async () => {
    setLoadingAll(true);
    setBackendError(null);
    try {
      const data = await healthClient.getAll();
      setBackend(data.services.backend);
      setMongodb(data.services.mongodb);
      setLmStudio(data.services.lmStudio);
      setSearxng(data.services.searxng);
      setLeetcode(data.services.leetcode);
      setDocker(data.docker);
    } catch (err) {
      setBackend(null);
      setBackendError(
        err instanceof Error ? err.message : 'Unable to reach Express backend.',
      );
    } finally {
      setLoadingAll(false);
    }
  }, []);

  useEffect(() => {
    void runAllChecks();
  }, [runAllChecks]);

  async function testSingle(key: string, fn: () => Promise<void>) {
    setTestingMap((prev) => ({ ...prev, [key]: true }));
    try {
      await fn();
    } finally {
      setTestingMap((prev) => ({ ...prev, [key]: false }));
    }
  }

  async function handleApproveProvision() {
    setProvisioning(true);
    setProvisionFeedback(null);
    try {
      const res = await healthClient.provisionMongo(true);
      setDocker(res.status);
      setProvisionFeedback(res.message);
      const mongoRes = await healthClient.testMongo();
      setMongodb(mongoRes);
    } catch (err) {
      setProvisionFeedback(err instanceof Error ? err.message : 'Provisioning failed.');
    } finally {
      setProvisioning(false);
    }
  }

  const allConnected =
    backend?.status === 'connected' &&
    mongodb?.status === 'connected' &&
    lmStudio?.status === 'connected' &&
    searxng?.status === 'connected' &&
    leetcode?.status === 'connected';

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="stack flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
              INFRASTRUCTURE TELEMETRY
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Algorythm — Infrastructure Status
            </h1>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Live verification against Express, MongoDB, LM Studio, SearXNG, and self-hosted
              alfa-leetcode-api (Docker).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-none border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase ${
                loadingAll
                  ? 'border-[#262626] bg-[#141414] text-[#A1A1AA]'
                  : allConnected
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
              }`}
            >
              {loadingAll
                ? 'Checking services...'
                : allConnected
                  ? 'All Services Ready'
                  : 'Action Required'}
            </span>
            <button
              type="button"
              onClick={() => void runAllChecks()}
              disabled={loadingAll}
              className="button px-4 py-2 text-xs"
            >
              {loadingAll ? 'Checking...' : 'Test All Connections'}
            </button>
          </div>
        </header>

        {backendError && (
          <div className="card border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-300">
            <p className="font-bold">Backend Unreachable</p>
            <p className="mt-1">{backendError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <ServiceCard
            title="Express Backend"
            subtitle="REST API & Health Orchestrator"
            status={
              loadingAll && !backend
                ? 'loading'
                : backendError
                  ? 'offline'
                  : backend?.status ?? 'offline'
            }
            checkedAt={backend?.checkedAt}
            testing={Boolean(testingMap.backend)}
            onTest={() =>
              void testSingle('backend', async () => {
                try {
                  const res = await healthClient.testBackend();
                  setBackend(res);
                  setBackendError(null);
                } catch (err) {
                  setBackend(null);
                  setBackendError(err instanceof Error ? err.message : 'Backend check failed.');
                }
              })
            }
          >
            {backend ? (
              <div className="grid grid-cols-2 gap-3 border border-[#222222] bg-[#0D0D0D] p-3.5 text-xs">
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#71717A]">Environment</div>
                  <div className="mt-0.5 font-mono font-semibold text-white">
                    {backend.environment}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#71717A]">Uptime</div>
                  <div className="mt-0.5 font-mono font-semibold text-white">
                    {backend.uptimeSeconds}s
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="font-mono text-[10px] uppercase text-[#71717A]">Node Runtime</div>
                  <div className="mt-0.5 font-mono font-semibold text-white">
                    {backend.nodeVersion}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#71717A]">
                Start the backend server on port 4000 to run health checks.
              </p>
            )}
          </ServiceCard>

          <ServiceCard
            title="MongoDB Community"
            subtitle="Persistent Learning & Progress Store"
            status={loadingAll && !mongodb ? 'loading' : mongodb?.status ?? 'offline'}
            latencyMs={mongodb?.latencyMs}
            checkedAt={mongodb?.checkedAt}
            testing={Boolean(testingMap.mongodb)}
            onTest={() =>
              void testSingle('mongodb', async () => {
                const [m, d] = await Promise.all([
                  healthClient.testMongo(),
                  healthClient.inspectDocker(),
                ]);
                setMongodb(m);
                setDocker(d);
              })
            }
          >
            {mongodb && (
              <>
                <p className="text-xs text-[#A1A1AA]">{mongodb.message}</p>
                <div className="grid grid-cols-2 gap-3 border border-[#222222] bg-[#0D0D0D] p-3.5 text-xs">
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">State</div>
                    <div className="mt-0.5 font-mono font-semibold text-white">
                      {mongodb.readyStateLabel}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">Database</div>
                    <div className="mt-0.5 font-mono font-semibold text-white">
                      {mongodb.database ?? '—'}
                    </div>
                  </div>
                </div>
              </>
            )}

            {docker && (
              <div className="mt-3 space-y-2 border border-[#222222] bg-[#0D0D0D] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Docker Provisioning</span>
                  <span className="font-mono text-[11px] text-[#A1A1AA]">
                    {docker.containerRunning
                      ? 'Container Running'
                      : docker.daemonRunning
                        ? 'Container Stopped'
                        : 'Docker Unavailable'}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[#71717A]">
                  Image: <span className="text-[#E4E4E7]">{docker.imageName}</span> (
                  {docker.imagePresent ? 'local' : 'not pulled'}) · Volume:{' '}
                  <span className="text-[#E4E4E7]">{docker.volumeName}</span>
                </div>

                {docker.daemonRunning && !docker.containerRunning && (
                  <button
                    type="button"
                    onClick={() => void handleApproveProvision()}
                    disabled={provisioning}
                    className="button mt-2 w-full py-2 text-xs"
                  >
                    {provisioning
                      ? 'Starting MongoDB Container...'
                      : 'Approve & Start MongoDB Container'}
                  </button>
                )}

                {provisionFeedback && (
                  <p className="mt-1 font-medium text-emerald-400">{provisionFeedback}</p>
                )}

                {docker.instructions.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-[#71717A]">
                    {docker.instructions.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </ServiceCard>

          <ServiceCard
            title="LM Studio"
            subtitle="Local OpenAI-Compatible Inference"
            status={loadingAll && !lmStudio ? 'loading' : lmStudio?.status ?? 'offline'}
            latencyMs={lmStudio?.latencyMs}
            checkedAt={lmStudio?.checkedAt}
            testing={Boolean(testingMap.lmStudio)}
            onTest={() =>
              void testSingle('lmStudio', async () => {
                const res = await healthClient.testLmStudio();
                setLmStudio(res);
              })
            }
          >
            {lmStudio && (
              <>
                <p className="text-xs text-[#A1A1AA]">{lmStudio.message}</p>
                <div className="grid grid-cols-2 gap-3 border border-[#222222] bg-[#0D0D0D] p-3.5 text-xs">
                  <div className="col-span-2">
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">
                      Loaded AI Model
                    </div>
                    <div className="mt-0.5 truncate font-mono font-semibold text-[#A78BFA]">
                      {lmStudio.activeModel ?? 'None loaded'}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">
                      Context Window
                    </div>
                    <div className="mt-0.5 font-mono font-semibold text-white">
                      {lmStudio.contextWindow}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">Max Tokens</div>
                    <div className="mt-0.5 font-mono font-semibold text-white">
                      {lmStudio.maxTokens}
                    </div>
                  </div>
                </div>
              </>
            )}
          </ServiceCard>

          <ServiceCard
            title="SearXNG"
            subtitle="Self-Hosted Research & JSON Search"
            status={loadingAll && !searxng ? 'loading' : searxng?.status ?? 'offline'}
            latencyMs={searxng?.latencyMs}
            checkedAt={searxng?.checkedAt}
            testing={Boolean(testingMap.searxng)}
            onTest={() =>
              void testSingle('searxng', async () => {
                const res = await healthClient.testSearxng();
                setSearxng(res);
              })
            }
          >
            {searxng && (
              <>
                <p className="text-xs text-[#A1A1AA]">{searxng.message}</p>
                <div className="grid grid-cols-2 gap-3 border border-[#222222] bg-[#0D0D0D] p-3.5 text-xs">
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">
                      JSON Search API
                    </div>
                    <div className="mt-0.5 font-mono font-semibold text-white">
                      {searxng.jsonApiEnabled ? 'Enabled' : 'Disabled / Unreachable'}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">
                      Sample Results
                    </div>
                    <div className="mt-0.5 font-mono font-semibold text-white">
                      {searxng.resultCountSample ?? '—'}
                    </div>
                  </div>
                </div>
              </>
            )}
          </ServiceCard>

          <ServiceCard
            title="LeetCode Monitor (alfa-leetcode-api)"
            subtitle="Self-Hosted Docker LeetCode Stats API"
            status={loadingAll && !leetcode ? 'loading' : leetcode?.status ?? 'offline'}
            latencyMs={leetcode?.latencyMs}
            checkedAt={leetcode?.checkedAt}
            testing={Boolean(testingMap.leetcode)}
            onTest={() =>
              void testSingle('leetcode', async () => {
                const res = await healthClient.testLeetCode();
                setLeetcode(res);
              })
            }
          >
            {leetcode && (
              <>
                <p className="text-xs text-[#A1A1AA]">{leetcode.message}</p>
                <div className="grid grid-cols-1 gap-2 border border-[#222222] bg-[#0D0D0D] p-3.5 text-xs">
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#71717A]">
                      Local Docker Endpoint
                    </div>
                    <div className="mt-0.5 font-mono font-semibold text-[#A78BFA]">
                      {leetcode.baseUrl}
                    </div>
                  </div>
                  {leetcode.status !== 'connected' && (
                    <div className="font-mono text-[11px] text-[#71717A]">
                      Start locally: <span className="text-[#E4E4E7]">docker compose -f docker/docker-compose.yml up -d alfa-leetcode-api</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </ServiceCard>
        </div>
      </div>
    </div>
  );
}
