// Captures the public showcase pages in pages.json with the real
// capture (tools/capture.mjs's own function): phone 390 and desktop,
// light, then dark. Dark is the page's own prefers-color-scheme: the
// browser contexts the capture opens are given colorScheme "dark"
// from here, so no capture code changes. A bot check or a sign-in
// wall is the capture's own refusal; nothing here goes round it.
//   node --import tsx lab/w-ui-floor/capture-refs.mjs <out> [ref ...]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const req = createRequire(path.join(root,
  'packages/web-capture/package.json'));
const { chromium } = req('playwright-core');
const { capture } = await import(pathToFileURL(path.join(root,
  'packages/web-capture/src/index.ts')).href);

const out = path.resolve(process.argv[2] ?? 'rivals');
const only = process.argv.slice(3);
const { pages } = JSON.parse(fs.readFileSync(path.join(here,
  'pages.json'), 'utf8'));

const launch = chromium.launch.bind(chromium);
let scheme = 'light';
chromium.launch = async (o) => {
  const b = await launch(o);
  const nc = b.newContext.bind(b);
  b.newContext = async (opts = {}) => {
    const c = await nc({ ...opts, colorScheme: scheme });
    // A visitor's own choice of theme, as the sites' toggles save it.
    await c.addInitScript(`try { localStorage.setItem('theme', `
      + `'${scheme}'); } catch (e) { /* no storage: scheme only */ }`);
    return c;
  };
  return b;
};

const log = [];
for (const mode of (process.env.UI_MODES ?? 'light,dark').split(',')) {
  scheme = mode;
  for (const p of pages) {
    if (only.length && !only.includes(p.ref)) continue;
    const dir = path.join(out, p.ref, `${p.page}-${mode}`);
    if (fs.existsSync(path.join(dir, 'manifest.json'))) continue;
    const r = await capture(p.url, { out: dir });
    const line = r.ok ? `ok ${p.ref} ${p.page} ${mode}`
      : `FAIL ${p.ref} ${p.page} ${mode}: ${r.status} ${r.why}`;
    console.log(line);
    log.push(line);
  }
}
const tag = process.env.UI_MODES ?? 'all';
fs.writeFileSync(path.join(out, `capture-log-${tag}.txt`),
  log.join('\n') + '\n');
