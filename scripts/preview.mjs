// Serves dist/ locally using the same redirects/rewrites/headers as vercel.json.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const { $schema, ...config } = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
fs.writeFileSync('.serve.json', JSON.stringify(config));
spawn('npx', ['--yes', 'serve', 'dist', '-l', process.env.PORT || '4173', '--no-clipboard', '-c', '../.serve.json'], { stdio: 'inherit' });
