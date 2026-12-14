import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

const pages = readdirSync('.')
  .filter((f) => /^\d-.*\.html$/.test(f) || f === 'index.html');

export default {
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        pages.map((p) => [p.replace('.html', ''), resolve(p)]),
      ),
    },
  },
};
