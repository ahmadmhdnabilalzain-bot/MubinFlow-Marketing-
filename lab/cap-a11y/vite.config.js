import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Two pages: the demo itself and the bare stage used to cut posters.
export default defineConfig({
  build: {
    rollupOptions: { input: {
      index: resolve('index.html'), poster: resolve('poster.html') } },
    chunkSizeWarningLimit: 900,
  },
  server: { host: '127.0.0.1' },
});
