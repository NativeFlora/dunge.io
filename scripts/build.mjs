import { build } from 'esbuild';
// Shared daily board Worker (worker/). Empty keeps the board local to each browser.
const BOARD_API = 'https://dunge-io-board.tomclucas99.workers.dev';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'fs';
import { resolve } from 'path';
// The optional HD skin: src/skin.gen.ts is made locally by scripts/skin.py from the sprite packs (not committed).
// SKIN=0 builds without it even when it exists.
const gen = resolve('src/skin.gen.ts'), withSkin = existsSync(gen) && process.env.SKIN !== '0';
const skin = { name: 'skin', setup(b) { b.onResolve({ filter: /\/skindata$/ }, () => (withSkin ? { path: gen } : undefined)); } };
const r = await build({ entryPoints: ['src/main.ts'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', plugins: [skin],
  define: { __BOARD_API__: JSON.stringify(process.env.BOARD_API ?? BOARD_API) } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8').replace('/*BUNDLE*/', () => js));
// the door icon for browser tabs and home screens (assets/logo.png scaled up by scripts/logo.py)
for (const f of ['favicon.ico', 'favicon.png', 'apple-touch-icon.png']) copyFileSync(`assets/${f}`, `dist/${f}`);
console.log('dist/index.html', (js.length / 1024).toFixed(1) + 'KB', withSkin ? '(with HD skin)' : '(classic art only)');
