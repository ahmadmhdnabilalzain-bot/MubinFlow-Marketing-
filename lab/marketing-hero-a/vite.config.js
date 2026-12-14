import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        root: 'index.html',
        en: 'en/index.html',
        ar: 'ar/index.html',
      },
    },
  },
  server: { host: '127.0.0.1', port: 5173 },
});
