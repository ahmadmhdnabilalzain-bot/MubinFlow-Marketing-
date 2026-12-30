import { defineConfig } from 'vite';
import { ssePlugin } from './server/sse-plugin.js';

export default defineConfig({
  plugins: [ssePlugin()],
  server: { host: '127.0.0.1' },
  build: { target: 'es2022' },
});
