import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

// One page per demo; every *.html in this folder is an entry.
const pages = Object.fromEntries(
  readdirSync('.').filter((f) => f.endsWith('.html'))
    .map((f) => [f.replace('.html', ''), resolve(f)]));

export default defineConfig({
  build: { rollupOptions: { input: pages } },
  server: { host: '127.0.0.1' },
});
