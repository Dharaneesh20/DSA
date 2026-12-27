import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const execFileAsync = promisify(execFile);

export interface DockerStatusResult {
  dockerInstalled: boolean;
  dockerVersion: string | null;
  daemonRunning: boolean;
  daemonError: string | null;
  imageName: string;
  imagePresent: boolean;
  containerName: string;
  containerExists: boolean;
  containerRunning: boolean;
  containerStatus: string | null;
  volumeName: string;
  volumeExists: boolean;
  instructions: string[];
  checkedAt: string;
}

export interface DockerProvisionResult {
  ok: boolean;
  action: 'already_running' | 'started' | 'rejected' | 'failed';
  message: string;
  status: DockerStatusResult;
}

async function runDocker(args: string[]): Promise<{ ok: boolean; stdout: string; stderr: string }> {
  try {
    const { stdout, stderr } = await execFileAsync('docker', args, {
      cwd: env.REPO_ROOT,
      timeout: 30000,
    });
    return { ok: true, stdout: stdout.trim(), stderr: stderr.trim() };
  } catch (err) {
    const error = err as { stdout?: string; stderr?: string; message?: string };
    return {
      ok: false,
      stdout: error.stdout?.trim() ?? '',
      stderr: error.stderr?.trim() || error.message || 'Docker command failed',
    };
  }
}

export async function inspectDockerMongo(): Promise<DockerStatusResult> {
  const checkedAt = new Date().toISOString();
  const instructions: string[] = [];

  const versionRes = await runDocker(['--version']);
  if (!versionRes.ok) {
    instructions.push(
      'Install Docker Engine or Docker Desktop for your OS.',
      'Start the Docker daemon (e.g., `sudo systemctl start docker`).',
      `Run \`docker compose -f docker/docker-compose.yml up -d\` after approval.`,
    );
    return {
      dockerInstalled: false,
      dockerVersion: null,
      daemonRunning: false,
      daemonError: versionRes.stderr,
      imageName: env.MONGO_DOCKER_IMAGE,
      imagePresent: false,
      containerName: env.MONGO_CONTAINER_NAME,
      containerExists: false,
      containerRunning: false,
      containerStatus: null,
      volumeName: env.MONGO_VOLUME_NAME,
      volumeExists: false,
      instructions,
      checkedAt,
    };
  }

  const daemonRes = await runDocker(['info', '--format', '{{.ServerVersion}}']);
  if (!daemonRes.ok) {
    instructions.push(
      'Start the Docker daemon (e.g., `sudo systemctl start docker` or launch Docker Desktop).',
      'Ensure your user has permission to access the Docker socket.',
    );
    return {
      dockerInstalled: true,
      dockerVersion: versionRes.stdout,
      daemonRunning: false,
      daemonError: daemonRes.stderr,
      imageName: env.MONGO_DOCKER_IMAGE,
      imagePresent: false,
      containerName: env.MONGO_CONTAINER_NAME,
      containerExists: false,
      containerRunning: false,
      containerStatus: null,
      volumeName: env.MONGO_VOLUME_NAME,
      volumeExists: false,
      instructions,
      checkedAt,
    };
  }

  const [imageRes, containerRes, volumeRes] = await Promise.all([
    runDocker(['image', 'inspect', env.MONGO_DOCKER_IMAGE, '--format', '{{.Id}}']),
    runDocker([
      'ps',
      '-a',
      '--filter',
      `name=^/${env.MONGO_CONTAINER_NAME}$`,
      '--format',
      '{{.State}}|{{.Status}}',
    ]),
    runDocker(['volume', 'inspect', env.MONGO_VOLUME_NAME, '--format', '{{.Name}}']),
  ]);

  const containerLine = containerRes.ok ? containerRes.stdout : '';
  const [containerState, containerStatus] = containerLine ? containerLine.split('|') : ['', ''];
  const containerExists = Boolean(containerLine);
  const containerRunning = containerState === 'running';

  if (!imageRes.ok) {
    instructions.push(`Image "${env.MONGO_DOCKER_IMAGE}" is missing locally and will be pulled if you approve provisioning.`);
  }
  if (!containerRunning) {
    instructions.push('Approve MongoDB provisioning to start the container with a persistent volume.');
  }

  return {
    dockerInstalled: true,
    dockerVersion: versionRes.stdout,
    daemonRunning: true,
    daemonError: null,
    imageName: env.MONGO_DOCKER_IMAGE,
    imagePresent: imageRes.ok,
    containerName: env.MONGO_CONTAINER_NAME,
    containerExists,
    containerRunning,
    containerStatus: containerStatus || null,
    volumeName: env.MONGO_VOLUME_NAME,
    volumeExists: volumeRes.ok,
    instructions,
    checkedAt,
  };
}

export async function provisionMongoContainer(approved: boolean): Promise<DockerProvisionResult> {
  const currentStatus = await inspectDockerMongo();

  if (!approved) {
    return {
      ok: false,
      action: 'rejected',
      message: 'Explicit user approval (approved: true) is required before provisioning MongoDB.',
      status: currentStatus,
    };
  }

  if (!currentStatus.dockerInstalled || !currentStatus.daemonRunning) {
    return {
      ok: false,
      action: 'failed',
      message: 'Docker is not installed or the Docker daemon is not running.',
      status: currentStatus,
    };
  }

  if (currentStatus.containerRunning) {
    return {
      ok: true,
      action: 'already_running',
      message: `MongoDB container "${currentStatus.containerName}" is already running.`,
      status: currentStatus,
    };
  }

  if (!currentStatus.imagePresent) {
    logger.info('Pulling missing MongoDB Docker image after user approval', {
      image: currentStatus.imageName,
    });
    const pullRes = await runDocker(['pull', currentStatus.imageName]);
    if (!pullRes.ok) {
      return {
        ok: false,
        action: 'failed',
        message: `Failed to pull image "${currentStatus.imageName}": ${pullRes.stderr}`,
        status: await inspectDockerMongo(),
      };
    }
  }

  logger.info('Starting MongoDB container via docker compose after user approval', {
    composeFile: env.DOCKER_COMPOSE_PATH,
    volume: currentStatus.volumeName,
  });

  const upRes = await runDocker(['compose', '-f', env.DOCKER_COMPOSE_PATH, 'up', '-d']);
  const updatedStatus = await inspectDockerMongo();

  if (!upRes.ok) {
    return {
      ok: false,
      action: 'failed',
      message: `Failed to start MongoDB container: ${upRes.stderr}`,
      status: updatedStatus,
    };
  }

  return {
    ok: true,
    action: 'started',
    message: `MongoDB container "${updatedStatus.containerName}" started with persistent volume "${updatedStatus.volumeName}".`,
    status: updatedStatus,
  };
}
