import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const page = (n) => resolve(n);
export default defineConfig({
  build: { rollupOptions: { input: {
    index: page('index.html'),
    transitions: page('transitions.html'),
    timing: page('timing.html'),
  } } },
  server: { host: '127.0.0.1' },
});
