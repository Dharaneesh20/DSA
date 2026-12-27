#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const composeFile = path.join(rootDir, 'docker', 'docker-compose.yml');

const IMAGE = process.env.MONGO_DOCKER_IMAGE || 'mongo:7';
const CONTAINER = process.env.MONGO_CONTAINER_NAME || 'dsa-mentor-mongodb';
const VOLUME = process.env.MONGO_VOLUME_NAME || 'dsa_mentor_mongo_data';

function run(cmd, args) {
  try {
    const res = execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, stdout: res.trim() };
  } catch (err) {
    return {
      ok: false,
      stdout: err.stdout?.toString().trim() || '',
      stderr: err.stderr?.toString().trim() || err.message,
    };
  }
}

async function askYesNo(rl, question) {
  const answer = (await rl.question(`${question} [y/N]: `)).trim().toLowerCase();
  return answer === 'y' || answer === 'yes';
}

export async function checkAndProvisionDocker({ interactive = true } = {}) {
  console.log('\n[DSA Mentor] Checking Docker & MongoDB infrastructure...');

  const dockerVersion = run('docker', ['--version']);
  if (!dockerVersion.ok) {
    console.log('✖ Docker is not installed or not in PATH.');
    console.log('  Instructions:');
    console.log('  1. Install Docker Engine / Docker Desktop for your OS.');
    console.log('  2. Start the Docker daemon (e.g. `sudo systemctl start docker`).');
    console.log(`  3. Run: docker compose -f docker/docker-compose.yml up -d`);
    return { ready: false, reason: 'docker_not_installed' };
  }
  console.log(`✔ Docker installed: ${dockerVersion.stdout}`);

  const daemonInfo = run('docker', ['info', '--format', '{{.ServerVersion}}']);
  if (!daemonInfo.ok) {
    console.log('✖ Docker daemon is not running.');
    console.log(`  Details: ${daemonInfo.stderr}`);
    console.log('  Instructions:');
    console.log('  1. Start the Docker daemon (e.g. `sudo systemctl start docker` or open Docker Desktop).');
    console.log('  2. Re-run `npm run docker:check` or provision from the Connection Dashboard.');
    return { ready: false, reason: 'daemon_not_running' };
  }
  console.log(`✔ Docker daemon running (server v${daemonInfo.stdout})`);

  const running = run('docker', ['ps', '--filter', `name=^/${CONTAINER}$`, '--format', '{{.Status}}']);
  if (running.ok && running.stdout) {
    console.log(`✔ MongoDB container "${CONTAINER}" is already running (${running.stdout}).`);
    return { ready: true, reason: 'already_running' };
  }

  const existingStopped = run('docker', ['ps', '-a', '--filter', `name=^/${CONTAINER}$`, '--format', '{{.Status}}']);
  const imageExists = run('docker', ['image', 'inspect', IMAGE, '--format', '{{.Id}}']);
  const volumeExists = run('docker', ['volume', 'inspect', VOLUME, '--format', '{{.Name}}']);

  console.log(`• Persistent volume "${VOLUME}": ${volumeExists.ok ? 'exists (will be preserved)' : 'will be created'}`);
  console.log(`• Required image "${IMAGE}": ${imageExists.ok ? 'present locally' : 'missing locally'}`);

  if (!interactive) {
    console.log('• Non-interactive mode: skipping automatic MongoDB provisioning.');
    return { ready: false, reason: 'awaiting_user_approval' };
  }

  const rl = readline.createInterface({ input, output });
  try {
    if (!imageExists.ok) {
      const approvePull = await askYesNo(rl, `Image "${IMAGE}" is missing locally. Pull it now?`);
      if (!approvePull) {
        console.log('• Skipped pulling image. MongoDB was not started.');
        return { ready: false, reason: 'pull_declined' };
      }
      console.log(`Pulling ${IMAGE}...`);
      const pullRes = spawnSync('docker', ['pull', IMAGE], { stdio: 'inherit' });
      if (pullRes.status !== 0) {
        console.log('✖ Failed to pull MongoDB image.');
        return { ready: false, reason: 'pull_failed' };
      }
    }

    const actionLabel = existingStopped.ok && existingStopped.stdout
      ? `Start existing MongoDB container "${CONTAINER}" (preserving existing volume "${VOLUME}")?`
      : `Provision and start MongoDB container "${CONTAINER}" with persistent volume "${VOLUME}"?`;

    const approveStart = await askYesNo(rl, actionLabel);
    if (!approveStart) {
      console.log('• Provisioning declined by user. Continuing without starting MongoDB.');
      return { ready: false, reason: 'start_declined' };
    }

    const upRes = spawnSync('docker', ['compose', '-f', composeFile, 'up', '-d'], {
      cwd: rootDir,
      stdio: 'inherit',
    });
    if (upRes.status !== 0) {
      console.log('✖ Failed to start MongoDB via docker compose.');
      return { ready: false, reason: 'compose_failed' };
    }

    console.log(`✔ MongoDB container "${CONTAINER}" started with persistent volume "${VOLUME}".`);
    return { ready: true, reason: 'started' };
  } finally {
    rl.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const nonInteractive = process.argv.includes('--non-interactive');
  await checkAndProvisionDocker({ interactive: !nonInteractive });
}
