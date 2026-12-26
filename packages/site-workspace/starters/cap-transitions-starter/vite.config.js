import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve('index.html'),
        work: resolve('work.html'),
        contact: resolve('contact.html'),
      },
    },
    chunkSizeWarningLimit: 900,
  },
});
