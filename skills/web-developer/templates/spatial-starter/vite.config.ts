import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Heavy libraries get their own chunks so the page shell paints first
// and the browser caches each library on its own.
const CHUNKS: Record<string, string> = {
  react: 'react',
  'react-dom': 'react',
  scheduler: 'react',
  three: 'three',
  '@react-three/drei': 'drei',
  '@react-three/postprocessing': 'post',
  postprocessing: 'post',
  motion: 'motion',
  'opentype.js': 'glyph',
};

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Keep Vite's dynamic-import helper out of the 3D chunks.
          if (id.includes('vite/preload-helper')) return 'react';
          if (!id.includes('node_modules')) return undefined;
          const hit = Object.keys(CHUNKS).find((k) =>
            id.includes(`/node_modules/${k}/`));
          return hit ? CHUNKS[hit] : undefined;
        },
      },
    },
  },
});
