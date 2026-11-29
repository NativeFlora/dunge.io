import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
const r = await build({ entryPoints: ['src/main.ts'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020',
  define: { __FIREBASE__: JSON.stringify({ apiKey: process.env.FIREBASE_API_KEY ?? '', projectId: process.env.FIREBASE_PROJECT_ID ?? '' }) } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('dist/index.html', (js.length / 1024).toFixed(1) + 'KB');
