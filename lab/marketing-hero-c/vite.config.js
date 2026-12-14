import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        root: 'index.html',
        en: 'en/index.html',
        ar: 'ar/index.html',
      },
    },
  },
});
