import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const pages = ['index', 'analytics', 'board', 'preview'];

export default defineConfig({
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        pages.map((p) => [p, resolve(`${p}.html`)])),
    },
  },
  server: { host: '127.0.0.1' },
});
