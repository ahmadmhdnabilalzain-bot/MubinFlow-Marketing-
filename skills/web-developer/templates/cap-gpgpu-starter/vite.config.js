import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Short alias for three's addons: keeps import lines under 80 columns.
export default defineConfig({
  resolve: {
    alias: { '@add': resolve('node_modules/three/examples/jsm') },
  },
  build: { chunkSizeWarningLimit: 900 },
});
