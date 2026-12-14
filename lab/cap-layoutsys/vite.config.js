import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The page lives in hero/. Font files are served from node_modules.
export default defineConfig({
  root: 'hero',
  plugins: [react()],
  resolve: {
    alias: {
      '@fonts': resolve('node_modules/@fontsource-variable'),
      '@kufi': resolve('node_modules/@fontsource-variable/noto-kufi-arabic'),
    },
  },
  server: { host: '127.0.0.1', fs: { allow: [resolve('.')] } },
  base: './',
  build: { outDir: '../static', emptyOutDir: true },
});
