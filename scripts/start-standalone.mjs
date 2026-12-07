#!/usr/bin/env node
// `npm start` after `npm run build`: the standalone server (output: 'standalone')
// doesn't include public/ and .next/static, so copy them in, then start it.
// The Docker image does the same copy in its Dockerfile.
import { cpSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const out = path.resolve('.next/standalone');
if (!existsSync(path.join(out, 'server.js'))) {
  console.error('No standalone build found. Run `npm run build` first.');
  process.exit(1);
}
cpSync('public', path.join(out, 'public'), { recursive: true, filter: (src) => !/[\/](_cdn|our-work-complete|work)([\/]|$)/.test(path.relative('public', src).replace(/^/, '/')) });
cpSync('.next/static', path.join(out, '.next/static'), { recursive: true });
process.chdir(out);
await import(pathToFileURL(path.join(out, 'server.js')).href);
