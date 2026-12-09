// Optional npm convenience wrapper. Python is the application runtime.
import { existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const candidates = [
  [path.join(root, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python'), []],
  ['python', []], ['python3', []], ...(process.platform === 'win32' ? [['py', ['-3']]] : [])
];
const runtime = candidates.find(([command, args]) => {
  if (path.isAbsolute(command) && !existsSync(command)) return false;
  return spawnSync(command, [...args, '--version'], { stdio: 'ignore' }).status === 0;
});
if (!runtime) { console.error('請先安裝 Python 3.10 以上，建立 .venv 並安裝 requirements.txt。請參考 README。'); process.exit(1); }
const args = process.argv.includes('--test') ? ['-m', 'unittest', 'discover', '-s', 'tests', '-p', 'test_*.py', '-v'] : ['app.py'];
const child = spawn(runtime[0], [...runtime[1], ...args], { cwd: root, stdio: 'inherit' });
child.on('exit', (code, signal) => { process.exitCode = code ?? (signal === 'SIGINT' ? 0 : 1); });
child.on('error', error => { console.error(error.message); process.exitCode = 1; });
