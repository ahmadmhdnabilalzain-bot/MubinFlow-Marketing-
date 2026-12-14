import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

// Short alias for three's addons: keeps import lines under 80 columns.
const add = resolve('node_modules/three/examples/jsm');
const pages = Object.fromEntries(
  readdirSync('.').filter((f) => f.endsWith('.html'))
    .map((f) => [f.replace('.html', ''), resolve(f)]));

export default defineConfig({
  resolve: { alias: { '@add': add } },
  build: { rollupOptions: { input: pages }, chunkSizeWarningLimit: 900 },
  server: { host: '127.0.0.1' },
});
