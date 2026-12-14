import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

// Every top-level .html file is a page (multi-page app).
const input = Object.fromEntries(
  readdirSync('.').filter((f) => f.endsWith('.html'))
    .map((f) => [f.replace('.html', ''), resolve(f)]));

export default defineConfig({
  build: { rollupOptions: { input } },
  server: { host: '127.0.0.1', port: 4711 },
});
