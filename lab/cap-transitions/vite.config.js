import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const pages = {};
for (const v of ['vt', 'taxi']) {
  for (const p of ['index', 'work', 'contact']) {
    pages[`${v}-${p}`] = resolve(`${v}/${p}.html`);
  }
}

export default defineConfig({
  build: { rollupOptions: { input: pages }, chunkSizeWarningLimit: 900 },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
});
