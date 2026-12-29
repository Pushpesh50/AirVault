import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const rootDir = process.cwd();
const isWindows = process.platform === 'win32';

const services = [
  { name: 'backend', dir: resolve(rootDir, 'backend') },
  { name: 'frontend', dir: resolve(rootDir, 'frontend') },
];

for (const svc of services) {
  if (!existsSync(resolve(svc.dir, '.env')) && existsSync(resolve(svc.dir, '.env.example'))) {
    console.warn(`[${svc.name}] Missing .env file. Copy ${svc.name}/.env.example to ${svc.name}/.env first.`);
  }
}

const children = services.map(({ name, dir }) => {
  const command = isWindows ? 'cmd.exe' : 'sh';
  const args = isWindows ? ['/d', '/c', 'npm run dev'] : ['-c', 'npm run dev'];
  const child = spawn(command, args, { cwd: dir, stdio: 'inherit' });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
      shutdown(code);
    }
  });

  return child;
});

let shuttingDown = false;
function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
