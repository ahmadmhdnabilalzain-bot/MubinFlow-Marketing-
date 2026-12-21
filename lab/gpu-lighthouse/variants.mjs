// builds the 'old' font variant from the 'new' sites: Latin and Arabic
// faces, Inter 400 and 600 preloaded
import fs from 'node:fs'; import path from 'node:path';
import { installFonts } from '/srv/repo/tools/lib/site-fonts.mjs';
const root = '/srv/sites/old';
for (const n of fs.readdirSync(root)) {
  const d = path.join(root, n);
  const f = installFonts(d, true);
  const file = path.join(d, 'index.html');
  let h = fs.readFileSync(file, 'utf8');
  h = h.replace(/@font-face\{[^}]*\}\n?/g, '').replace(/<link rel="preload"[^>]*>\n?/g, '');
  const inter = fs.readdirSync(path.join(d, 'fonts')).filter((x) => /^inter-latin-(400|600)\./.test(x));
  const pre = inter.map((x) => `<link rel="preload" href="/fonts/${x}" as="font" type="font/woff2" crossorigin>`).join('\n');
  h = h.replace('<style data-mf-harden>', `${pre}\n<style data-mf-harden>\n${f.css.join('\n')}`);
  fs.writeFileSync(file, h);
}
