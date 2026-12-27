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
      setProvisionFeedback(err instanceof Error ? err.message : 'Provisioning failed.');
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
    <div className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="stack flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              DSA Mentor — Infrastructure Status
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Live verification against Express, MongoDB, LM Studio, and SearXNG.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                loadingAll
                  ? 'border-[#E0E0E0] bg-gray-100 text-gray-700'
                  : allConnected
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-amber-300 bg-amber-50 text-amber-800'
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
              className="button px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loadingAll ? 'Checking...' : 'Test All Connections'}
            </button>
          </div>
        </header>

        {backendError && (
          <div className="card border-rose-300 bg-rose-50 p-4 text-sm text-rose-800">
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
                setBackendError(null);
                try {
                  const res = await healthClient.testBackend();
                  setBackend(res);
                } catch (err) {
                  setBackend(null);
                  setBackendError(err instanceof Error ? err.message : 'Backend check failed.');
                }
              })
            }
          >
            {backend ? (
              <dl className="grid grid-cols-2 gap-2 rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] p-3 text-xs">
                <div>
                  <dt className="text-gray-600">Environment</dt>
                  <dd className="font-mono font-semibold text-gray-900">{backend.environment}</dd>
                </div>
                <div>
                  <dt className="text-gray-600">Uptime</dt>
                  <dd className="font-mono font-semibold text-gray-900">{backend.uptimeSeconds}s</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-gray-600">Node Runtime</dt>
                  <dd className="font-mono font-semibold text-gray-900">{backend.nodeVersion}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-gray-600">
                Start the Express server on port 4000 to verify backend health.
              </p>
            )}
          </ServiceCard>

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
                <p className="text-xs text-gray-700">{mongodb.message}</p>
                <dl className="grid grid-cols-2 gap-2 rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] p-3 text-xs">
                  <div>
                    <dt className="text-gray-600">State</dt>
                    <dd className="font-mono font-semibold text-gray-900">{mongodb.readyStateLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-gray-600">Database</dt>
                    <dd className="font-mono font-semibold text-gray-900">
                      {mongodb.database ?? '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {docker && (
              <div className="rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-800">Docker Provisioning</span>
                  <span className="font-mono text-gray-700">
                    {docker.daemonRunning
                      ? docker.containerRunning
                        ? 'Container Running'
                        : 'Container Stopped'
                      : docker.dockerInstalled
                        ? 'Daemon Offline'
                        : 'Docker Missing'}
                  </span>
                </div>
                <p className="mt-1 text-gray-600">
                  Image: <span className="font-mono font-semibold text-gray-900">{docker.imageName}</span> (
                  {docker.imagePresent ? 'local' : 'not pulled'}) · Volume:{' '}
                  <span className="font-mono font-semibold text-gray-900">{docker.volumeName}</span>
                </p>

                {docker.daemonRunning && !docker.containerRunning && (
                  <button
                    type="button"
                    onClick={() => void handleApproveProvision()}
                    disabled={provisioning}
                    className="button mt-3 w-full px-3 py-1.5 text-xs disabled:opacity-50"
                  >
                    {provisioning
                      ? 'Provisioning MongoDB...'
                      : docker.imagePresent
                        ? 'Approve & Start MongoDB Container'
                        : 'Approve Image Pull & Start MongoDB'}
                  </button>
                )}

                {docker.instructions.length > 0 && !docker.containerRunning && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-gray-600">
                    {docker.instructions.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                )}

                {provisionFeedback && (
                  <p className="mt-2 font-medium text-[#4338CA]">{provisionFeedback}</p>
                )}
              </div>
            )}
          </ServiceCard>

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
                <p className="text-xs text-gray-700">{lmStudio.message}</p>
                <dl className="grid grid-cols-2 gap-2 rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] p-3 text-xs">
                  <div className="col-span-2">
                    <dt className="text-gray-600">Loaded AI Model</dt>
                    <dd className="truncate font-mono font-semibold text-gray-900">
                      {lmStudio.activeModel ?? 'None loaded'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-600">Context Window</dt>
                    <dd className="font-mono font-semibold text-gray-900">{lmStudio.contextWindow}</dd>
                  </div>
                  <div>
                    <dt className="text-gray-600">Max Tokens</dt>
                    <dd className="font-mono font-semibold text-gray-900">{lmStudio.maxTokens}</dd>
                  </div>
                </dl>
              </div>
            )}
          </ServiceCard>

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
                <p className="text-xs text-gray-700">{searxng.message}</p>
                <dl className="grid grid-cols-2 gap-2 rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] p-3 text-xs">
                  <div>
                    <dt className="text-gray-600">JSON Search API</dt>
                    <dd className="font-mono font-semibold text-gray-900">
                      {searxng.jsonApiEnabled ? 'Enabled' : 'Unavailable'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-600">Sample Results</dt>
                    <dd className="font-mono font-semibold text-gray-900">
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
