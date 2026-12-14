import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Preload the one font file the first paint needs, whatever its hash.
function preloadFonts() {
  return {
    name: 'preload-first-font',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const ar = ctx.filename.includes('/ar/');
        const want = ar ? /plex-sans-arabic-arabic-600/
          : /montserrat-latin-wght-normal/;
        const tags = Object.keys(ctx.bundle).filter((k) => want.test(k))
          .map((k) => `<link rel="preload" as="font" type="font/woff2" `
            + `crossorigin href="/${k}">`);
        return html.replace('</head>', `${tags.join('')}</head>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [preloadFonts()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        root: resolve('index.html'),
        en: resolve('en/index.html'),
        ar: resolve('ar/index.html'),
      },
    },
  },
});
