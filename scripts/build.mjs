import { build } from 'esbuild';
// Shared daily board Worker (worker/). Empty keeps the board local to each browser.
const BOARD_API = 'https://dunge-io-board.tomclucas99.workers.dev';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'fs';
const r = await build({ entryPoints: ['src/main.ts'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020',
  define: { __BOARD_API__: JSON.stringify(process.env.BOARD_API ?? BOARD_API) } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
mkdirSync('dist', { recursive: true });
// Kenney fonts (CC0), embedded so the page needs no font server. size-adjust brings Pixel and Mini Square up to the old fonts' x-height
const face = (name, file, size = 100) => `@font-face { font-family: '${name}'; src: url(data:font/ttf;base64,${readFileSync(`assets/fonts/${file}`).toString('base64')}) format('truetype'); font-display: block; size-adjust: ${size}%; }`;
const fonts = [face('Kenney Pixel', 'kenney-pixel.ttf', 140), face('Kenney Mini Square', 'kenney-mini-square.ttf', 115), face('Kenney Future', 'kenney-future.ttf')].join('\n');
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*BUNDLE*/', () => js));
// the door icon for browser tabs and home screens (assets/logo.png scaled up by scripts/logo.py)
for (const f of ['favicon.ico', 'favicon.png', 'apple-touch-icon.png']) copyFileSync(`assets/${f}`, `dist/${f}`);
console.log('dist/index.html', (js.length / 1024).toFixed(1) + 'KB');
