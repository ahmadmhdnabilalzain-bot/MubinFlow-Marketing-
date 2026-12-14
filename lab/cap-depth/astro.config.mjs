import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Astro 5 on Vite. The R3F scene is a React island (client:only).
export default defineConfig({
  integrations: [react()],
  server: { host: '127.0.0.1', port: 4731 },
});
