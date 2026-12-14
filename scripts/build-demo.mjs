import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const css = read('../app/style.css');
const stripExports = (src) =>
  src
    .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];\s*/gm, '')
    .replace(/^export\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];\s*/gm, '');

const js = [
  read('../lib/flow.mjs'),
  read('../lib/art.mjs'),
  stripExports(read('../lib/landing.mjs')),
  stripExports(read('../lib/demo.mjs')),
].join('\n');

mkdirSync(new URL('../preview/', import.meta.url), { recursive: true });
writeFileSync(
  new URL('../preview/index.html', import.meta.url),
  `<!doctype html><html lang="ceb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#12372d"><meta name="color-scheme" content="light"><title>Dumanjug PWD | Membership demo</title><style>${css}</style></head><body><div id="app"></div><script type="module">${js}\nmount(document.getElementById('app'));</script></body></html>`
);
