import { useCallback, useEffect, useState } from 'react';
import { healthClient } from '../api/healthClient';
import { ServiceCard } from '../components/ServiceCard';
import type {
  BackendHealth,
  DockerStatus,
  LmStudioHealth,
  MongoHealth,
  SearxngHealth,
} from '../types/health';

export function ConnectionDashboard() {
  const [backend, setBackend] = useState<BackendHealth | null>(null);
  const [mongodb, setMongodb] = useState<MongoHealth | null>(null);
  const [lmStudio, setLmStudio] = useState<LmStudioHealth | null>(null);
  const [searxng, setSearxng] = useState<SearxngHealth | null>(null);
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
      setProvisionFeedback(
        err instanceof Error ? err.message : 'Provisioning failed.',
      );
    } finally {
      setProvisioning(false);
    }
  }

  const allConnected =
    backend?.status === 'connected' &&
    mongodb?.status === 'connected' &&
    lmStudio?.status === 'connected' &&
    searxng?.status === 'connected';

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-sm font-bold text-indigo-300 ring-1 ring-indigo-500/30">
                DM
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
                DSA Mentor — Infrastructure Status
              </h1>
            </div>
            <p className="mt-1.5 text-sm text-slate-400">
              Phase 0 Foundation · Live verification against Express, MongoDB, LM Studio, and SearXNG.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                loadingAll
                  ? 'border-slate-700 bg-slate-800 text-slate-300'
                  : allConnected
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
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
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loadingAll ? 'Checking...' : 'Test All Connections'}
            </button>
          </div>
        </header>

        {backendError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            <p className="font-semibold">Backend Unreachable</p>
            <p className="mt-1 text-rose-300/90">{backendError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Backend Card */}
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
                setBackendError(null);
                try {
                  const res = await healthClient.testBackend();
                  setBackend(res);
                } catch (err) {
                  setBackend(null);
                  setBackendError(
                    err instanceof Error ? err.message : 'Backend check failed.',
                  );
                }
              })
            }
          >
            {backend ? (
              <dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950/60 p-3 text-xs">
                <div>
                  <dt className="text-slate-500">Environment</dt>
                  <dd className="font-mono text-slate-200">{backend.environment}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Uptime</dt>
                  <dd className="font-mono text-slate-200">{backend.uptimeSeconds}s</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500">Node Runtime</dt>
                  <dd className="font-mono text-slate-200">{backend.nodeVersion}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-slate-400">
                Start the Express server on port 4000 to verify backend health.
              </p>
            )}
          </ServiceCard>

          {/* MongoDB + Docker Card */}
          <ServiceCard
            title="MongoDB Community"
            subtitle="Persistent Learning & Progress Store"
            status={
              loadingAll && !mongodb
                ? 'loading'
                : mongodb?.status ?? (backendError ? 'offline' : 'disconnected')
            }
            latencyMs={mongodb?.latencyMs}
            checkedAt={mongodb?.checkedAt}
            testing={Boolean(testingMap.mongodb)}
            onTest={() =>
              void testSingle('mongodb', async () => {
                const [mongoRes, dockerRes] = await Promise.all([
                  healthClient.testMongo(),
                  healthClient.inspectDocker(),
                ]);
                setMongodb(mongoRes);
                setDocker(dockerRes);
              })
            }
          >
            {mongodb && (
              <div className="space-y-2">
                <p className="text-xs text-slate-300">{mongodb.message}</p>
                <dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950/60 p-3 text-xs">
                  <div>
                    <dt className="text-slate-500">State</dt>
                    <dd className="font-mono text-slate-200">{mongodb.readyStateLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Database</dt>
                    <dd className="font-mono text-slate-200">
                      {mongodb.database ?? '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {docker && (
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-300">Docker Provisioning</span>
                  <span className="font-mono text-slate-400">
                    {docker.daemonRunning
                      ? docker.containerRunning
                        ? 'Container Running'
                        : 'Container Stopped'
                      : docker.dockerInstalled
                        ? 'Daemon Offline'
                        : 'Docker Missing'}
                  </span>
                </div>
                <p className="mt-1 text-slate-400">
                  Image: <span className="font-mono text-slate-300">{docker.imageName}</span> (
                  {docker.imagePresent ? 'local' : 'not pulled'}) · Volume:{' '}
                  <span className="font-mono text-slate-300">{docker.volumeName}</span>
                </p>

                {docker.daemonRunning && !docker.containerRunning && (
                  <button
                    type="button"
                    onClick={() => void handleApproveProvision()}
                    disabled={provisioning}
                    className="mt-3 w-full rounded-md bg-emerald-600/90 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {provisioning
                      ? 'Provisioning MongoDB...'
                      : docker.imagePresent
                        ? 'Approve & Start MongoDB Container'
                        : 'Approve Image Pull & Start MongoDB'}
                  </button>
                )}

                {docker.instructions.length > 0 && !docker.containerRunning && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-400">
                    {docker.instructions.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                )}

                {provisionFeedback && (
                  <p className="mt-2 text-indigo-300">{provisionFeedback}</p>
                )}
              </div>
            )}
          </ServiceCard>

          {/* LM Studio Card */}
          <ServiceCard
            title="LM Studio"
            subtitle="Local OpenAI-Compatible Inference"
            status={
              loadingAll && !lmStudio
                ? 'loading'
                : lmStudio?.status ?? (backendError ? 'offline' : 'unreachable')
            }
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
              <div className="space-y-2">
                <p className="text-xs text-slate-300">{lmStudio.message}</p>
                <dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950/60 p-3 text-xs">
                  <div className="col-span-2">
                    <dt className="text-slate-500">Loaded AI Model</dt>
                    <dd className="truncate font-mono text-slate-200">
                      {lmStudio.activeModel ?? 'None loaded'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Context Window</dt>
                    <dd className="font-mono text-slate-200">{lmStudio.contextWindow}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Max Tokens</dt>
                    <dd className="font-mono text-slate-200">{lmStudio.maxTokens}</dd>
                  </div>
                </dl>
                {lmStudio.loadedModels.length > 1 && (
                  <p className="text-xs text-slate-400">
                    Available: {lmStudio.loadedModels.join(', ')}
                  </p>
                )}
              </div>
            )}
          </ServiceCard>

          {/* SearXNG Card */}
          <ServiceCard
            title="SearXNG"
            subtitle="Self-Hosted Research & JSON Search"
            status={
              loadingAll && !searxng
                ? 'loading'
                : searxng?.status ?? (backendError ? 'offline' : 'unreachable')
            }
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
              <div className="space-y-2">
                <p className="text-xs text-slate-300">{searxng.message}</p>
                <dl className="grid grid-cols-2 gap-2 rounded-lg bg-slate-950/60 p-3 text-xs">
                  <div>
                    <dt className="text-slate-500">JSON Search API</dt>
                    <dd className="font-mono text-slate-200">
                      {searxng.jsonApiEnabled ? 'Enabled' : 'Unavailable'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Sample Results</dt>
                    <dd className="font-mono text-slate-200">
                      {searxng.resultCountSample ?? '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </ServiceCard>
        </div>
      </div>
    </div>
  );
}
