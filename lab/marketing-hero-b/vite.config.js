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
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('postprocessing')) return 'fx';
          if (id.includes('lenis') ) return 'motion';
        },
      },
    },
  },
});
