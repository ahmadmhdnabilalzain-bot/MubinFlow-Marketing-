// Planted faults for the gates from the 200 (4sh) and the copy gates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanText } from './check-ui-bans.mjs';
import { GATES } from './lib/ui-bans.mjs';
import { ACTIVE_GATES } from './lib/rules-gates-ui.mjs';
import { nonEmpty } from './lib/non-empty.mjs';

// gate id -> [file, a breach, a clean sample]
const CASES = {
  'fonts-max-two': ['a.css', 'a{font-family:Inter}b{font-family:Fraunces}'
    + 'c{font-family:Lora}', 'a{font-family:Inter}b{font-family:Lora}'],
  'text-justify': ['a.css', 'p{text-align:justify}', 'p{text-align:start}'],
  'black-shadow': ['a.css', 'x{box-shadow:0 10px 30px rgba(0,0,0,.8)}',
    'x{box-shadow:0 20px 40px rgba(8,8,10,.06)}'],
  'harsh-border': ['a.css', 'x{border:1px solid #333}',
    'x{border:.5px solid rgba(255,255,255,.06)}'],
  'pastel-badge': ['a.tsx', '<b className="bg-green-200 text-green-900">',
    '<b className="bg-ink">'],
  'outline-none': ['a.css', 'a{outline:none}',
    'a{outline:none}a:focus-visible{box-shadow:0 0 0 2px #fff}'],
  'img-dims': ['a.html', '<img src="a.webp" alt="x">',
    '<img src="a.webp" alt="x" width="4" height="3">'],
  'img-alt': ['a.html', '<img src="a.webp" width="4" height="3">',
    '<img src="a.webp" alt="" width="4" height="3">'],
  'object-fit-fill': ['a.css', 'img{object-fit:fill}',
    'img{object-fit:cover}'],
  'media-autoplay': ['a.html', '<video autoplay src="a.mp4"></video>',
    '<video autoplay muted src="a.mp4"></video>'],
  'icon-libraries': ['a.tsx', "import {A} from 'lucide-react';\n"
    + "import {B} from 'react-icons/fa';", "import {A} from 'lucide-react';"],
  'layout-animation': ['a.css', 'a{transition:width .3s}',
    'a{transition:transform .2s,opacity .2s}'],
  'no-reduced-motion': ['a.css', '@keyframes k{to{opacity:1}}',
    '@keyframes k{to{opacity:1}}@media(prefers-reduced-motion:reduce){}'],
  'scroll-listener': ['a.js', "addEventListener('scroll', f)",
    "addEventListener('scroll', () => requestAnimationFrame(f))"],
  'target-blank': ['a.html', '<a href="/orders" target="_blank">x</a>',
    '<a href="https://x.com" target="_blank">x</a>'],
  'lorem-ipsum': ['a.html', '<p>Lorem ipsum dolor</p>', '<p>Real copy</p>'],
  'viewport-100vh': ['a.css', 'a{height:100vh}',
    'a{height:100vh;height:100dvh}'],
  'physical-direction': ['a.css', 'a{margin-left:8px}',
    'a{margin-inline-start:8px}'],
  'console-log': ['apps/web/a.tsx', 'console.log(x)', 'console.warn(x)'],
  'div-click': ['a.tsx', '<div onClick={f}>x</div>',
    '<div role="button" tabIndex={0} onClick={f}>x</div>'],
  'blocking-script': ['a.html', '<script src="https://cdn.x/a.js"></script>',
    '<script async src="https://cdn.x/a.js"></script>'],
  'hardcoded-secrets': ['a.js', `const k = 'AIza${'A'.repeat(35)}'`,
    'const k = process.env.KEY'],
  'machine-words': ['a.html', '<h1>Unlock your seamless growth</h1>',
    '<h1>Your first month, planned</h1>'],
  'arabic-stock-phrases': ['a.html', '<p>حلول مبتكرة لأعمالك</p>',
    '<p>خطة واضحة لشهرك الأول</p>'],
  'vague-buttons': ['a.html', '<button>Submit</button>',
    '<button>Send code</button>'],
  'gradient-text': ['a.css', 'h1{-webkit-background-clip:text}',
    'h1{color:#fff}'],
};
// LEDGER 4tn: the register's gates bring their own planted faults.
for (const g of ACTIVE_GATES) {
  CASES[g.id] ??= [g.fault.rel ?? `a${g.fault.ext}`, g.fault.text,
    g.clean.text];
}

const hit = (id, file, text) => scanText(file, text)
  .some((f) => f.rule === id);

for (const [id, [file, bad, good]] of Object.entries(CASES)) {
  test(`${id}: a planted breach fails, clean passes`, () => {
    assert.ok(hit(id, file, bad), `${id} missed its planted fault`);
    assert.ok(!hit(id, file, good), `${id} flagged clean text`);
  });
}

test('every gate from the 200 has a planted-fault case', () => {
  const base = new Set(['svg-art', 'pure-black', 'off-band-void',
    'neon-gradient', 'neon-glow', 'arabic-tracking', 'arabic-body',
    'banned-fonts', 'stock-photos', 'emoji-icons', 'decorative-3d',
    'webgl-budget', 'image-gateway']);
  const missing = GATES.map((g) => g.id)
    .filter((id) => !base.has(id) && !CASES[id]);
  assert.deepEqual(missing, []);
});

test('console.log: app run scripts are tools, src is shipped code', () => {
  assert.ok(hit('console-log', 'apps/web/src/a.tsx', 'console.log(x)'));
  assert.ok(!hit('console-log', 'apps/web/scripts/run.ts',
    'console.log(x)'));
});

test('no app source imports a run script (they never ship)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const root = path.resolve(import.meta.dirname, '..', 'apps');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
    .flatMap((e) => e.name === 'node_modules' || e.name.startsWith('.')
      ? [] : e.isDirectory() ? walk(path.join(d, e.name))
        : /\.(ts|tsx)$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const app of nonEmpty(fs.readdirSync(root))) {
    const src = path.join(root, app, 'src');
    if (!fs.existsSync(src)) continue;
    for (const f of walk(src)) {
      assert.doesNotMatch(fs.readFileSync(f, 'utf8'),
        /from\s+["'](?:\.\.\/)+scripts\//, f);
    }
  }
});

test('a double not in code is no exclamation, one in text is', async () => {
  const found = (text) => scanText('a.tsx', text)
    .filter((f) => f.rule === 'exclamations').length;
  assert.equal(found('const known = (v) =>\n  !!v && ok(v);\n<b>'), 0);
  assert.equal(found('return <p>{x}</p>;\nconst a = !!b;\n<i>'), 0);
  assert.equal(found('const f = () => !!v;\n<p>Done!! Go!!</p>'), 1);
  assert.equal(found('<p>!!Sale ends tonight!!</p>'), 1);
});
