//Updated for DevOps305 assignment
import { spawn } from 'child_process';
import path from 'path';

console.log('══════════════════════════════════════════════════════════');
console.log('Starting ArthSaarthi AI Backend & Frontend concurrently');
console.log('══════════════════════════════════════════════════════════');

const server = spawn('npm', ['run', 'dev'], {
  cwd: path.resolve('server'),
  stdio: 'inherit',
  shell: true,
});

const frontend = spawn('npx', ['vite', '--port', '5178'], {
  cwd: path.resolve('frontend'),
  stdio: 'inherit',
  shell: true,
});

process.on('SIGINT', () => {
  server.kill();
  frontend.kill();
  process.exit();
});
