import { defineConfig } from 'astro/config';

// The shared modules live one folder up; let Vite serve them.
export default defineConfig({
  vite: { server: { fs: { allow: ['..'] } } },
  devToolbar: { enabled: false },
});
