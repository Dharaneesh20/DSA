#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { checkAndProvisionDocker } from './check-docker.mjs';

const isInteractive = process.stdin.isTTY && !process.argv.includes('--no-prompt');
await checkAndProvisionDocker({ interactive: isInteractive });

console.log('\n[DSA Mentor] Starting backend and frontend dev servers...\n');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const serverProc = spawn(npmCmd, ['--workspace=server', 'run', 'dev'], {
  stdio: 'inherit',
});

const clientProc = spawn(npmCmd, ['--workspace=client', 'run', 'dev'], {
  stdio: 'inherit',
});

function shutdown(signal) {
  serverProc.kill(signal);
  clientProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
