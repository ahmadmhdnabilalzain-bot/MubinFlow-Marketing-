import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The page lives in hero/. Font files are served from node_modules.
export default defineConfig({
    plugins: [react()],
  resolve: {
    alias: {
      '@fonts': resolve('node_modules/@fontsource-variable'),
      '@kufi': resolve('node_modules/@fontsource-variable/noto-kufi-arabic'),
    },
  },
  server: { fs: { allow: [resolve('.')] } },
  base: './',
  build: { outDir: 'dist', emptyOutDir: true },
});
