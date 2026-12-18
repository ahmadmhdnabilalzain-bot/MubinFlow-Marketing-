// Plant each fault in the source, run the test that guards the rule,
// see it fail, restore the file, see it pass (LEDGER 4kg; the brief's
// "plant the fault, see it fail, remove it, see it pass").
//   node lab/w-ui-motion/planted-faults.mjs > planted-faults.txt
import { spawnSync } from 'node:child_process';
import {
  copyFileSync, readFileSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pkg = join(root, 'packages', 'motion-html');
const FAST = 'tests/walkthrough.test.ts';
const RENDER = 'tests/walkthrough.render.test.ts';

const faults = [
  { rule: 'frame count and length per format',
    file: 'src/templates/walkthrough.ts', test: RENDER,
    only: '9:16 has 180', from: 'duration: canvas.duration,',
    to: 'duration: canvas.duration - 1,' },
  { rule: 'cursor reaches its target at the beat (6 frames late)',
    file: 'src/templates/cursor-layer.ts', test: FAST,
    from: 'const out = travel(s.t0, s.t1, from, s.p);',
    to: 'const out = travel(s.t0 + 0.2, s.t1 + 0.2, from, s.p);' },
  { rule: 'a zoom lands on its rectangle (frames the wrong centre)',
    file: 'src/walkthrough/geometry.ts', test: FAST,
    from: 'const cam = { s, x: l.w / 2 - s * c.x,',
    to: 'const cam = { s, x: l.w / 3 - s * c.x,' },
  { rule: 'Arabic mirrors the slide', file: 'src/templates/screen-flow.ts',
    test: FAST, from: 'const sign = p.rtl ? -1 : 1;',
    to: 'const sign = 1;' },
  { rule: 'Arabic starts the cursor at the right edge',
    file: 'src/walkthrough/track.ts', test: FAST,
    from: 'return { x: p.rtl ? s.x + s.w * 0.88 : s.x + s.w * 0.12,',
    to: 'return { x: s.x + s.w * 0.12,' },
  { rule: 'Arabic label hangs from the right edge',
    file: 'src/templates/callouts.ts', test: FAST,
    from: 'const start = p.rtl ?', to: 'const start = false ?' },
  { rule: 'Arabic is split by word, not by letter',
    file: 'src/templates/walkthrough.ts', test: FAST,
    from: 'const ws = w.text.split(/\\s+/);', to: 'const ws = [...w.text];' },
  { rule: 'a spec without a camera part is refused',
    file: 'src/walkthrough/spec.ts', test: FAST,
    from: '    moves: z.array(camMove),\n  }),',
    to: '    moves: z.array(camMove),\n  }).optional(),' },
  { rule: 'more than three baked words is refused',
    file: 'src/walkthrough/spec.ts', test: FAST,
    from: 'split(/\\s+/).length <= 3,', to: 'split(/\\s+/).length <= 30,' },
  { rule: 'a close-up never shows the void round the screen',
    file: 'src/walkthrough/geometry.ts', test: FAST,
    from: 'return inSafe(l, toCanvas(held, c)) ? held : cam;',
    to: 'return cam;' },
  { rule: 'the device takes the aspect of the capture',
    file: 'src/walkthrough/geometry.ts', test: FAST,
    from: 'return a < base * 0.95 ? base : Math.min(a, base * 1.1);',
    to: 'return base;' },
  { rule: '4pk: a spec that copies a reference note is refused',
    file: 'src/walkthrough/compile.ts', test: 'tests/walkthrough.notes.test.ts',
    from: 'if (notes) refuseCopiedWalkthrough(spec, notes);',
    to: 'void refuseCopiedWalkthrough;' },
  { rule: '4pk: the client\'s own film is exempt',
    file: 'src/walkthrough/notes.ts', test: 'tests/walkthrough.notes.test.ts',
    from: 'c.own ?? []);', to: '[]);' },
  { rule: 'centre 70% safe zone',
    file: 'src/walkthrough/geometry.ts', test: FAST,
    from: 'return Math.abs(p.x - l.w / 2) <= 0.35 * l.w\n    && Math.abs('
      + 'p.y - l.h / 2) <= 0.35 * l.h;',
    to: 'return true;' },
  { rule: 'a scrolled page moves the target', file: 'src/walkthrough/plan.ts',
    test: FAST, from: 'reduce((n, s) => n + s.by, 0);\n}\n\n/** The settled',
    to: 'reduce((n, s) => n + 0 * s.by, 0);\n}\n\n/** The settled' },
  { rule: 'timed cues: the next click is another file',
    file: 'src/walkthrough/mix.ts', test: RENDER, only: 'different click',
    from: 'join(folder, files[n % files.length]!)',
    to: 'join(folder, files[0]!)' },
  { rule: 'timed cues: delay in milliseconds',
    file: 'src/walkthrough/mix.ts', test: RENDER, only: 'delays each cue',
    from: 'Math.round(p.at * 1000)', to: 'Math.round(p.at)' },
  { rule: 'two renders match frame for frame (a random ripple)',
    file: 'src/templates/cursor-layer.ts', test: RENDER,
    only: 'match frame for frame',
    from: '{ opacity: 0, scale: 1.7 }, "out")];',
    to: '{ opacity: 0, scale: 1.7 + Math.random() }, "out")];' },
];

function run(f) {
  const args = ['vitest', 'run', f.test];
  if (f.only) args.push('-t', f.only);
  const r = spawnSync('npx', args, { cwd: pkg, encoding: 'utf8' });
  const text = r.stdout + r.stderr;
  const failed = [...text.matchAll(/FAIL\s+(\S.*)/g)].map((m) => m[1]);
  return { code: r.status, failed: [...new Set(failed)].slice(0, 4) };
}

const only = process.argv[2];
for (const f of faults) {
  if (only && !f.rule.includes(only)) continue;
  const path = join(pkg, f.file);
  const bak = `${path}.bak`;
  copyFileSync(path, bak);
  const src = readFileSync(path, 'utf8');
  if (!src.includes(f.from)) {
    unlinkSync(bak);
    console.log(`NOT PLANTED (text not found): ${f.rule}`);
    process.exitCode = 1;
    continue;
  }
  writeFileSync(path, src.replace(f.from, f.to));
  const bad = run(f);
  copyFileSync(bak, path);
  unlinkSync(bak);
  const good = run(f);
  console.log(`rule: ${f.rule}\n  file: ${f.file}\n  with fault: `
    + `exit ${bad.code} (${bad.code ? 'FAILED as it must' : 'DID NOT FAIL'})`);
  for (const t of bad.failed) console.log(`    ${t}`);
  console.log(`  fault removed: exit ${good.code} `
    + `(${good.code ? 'STILL FAILING' : 'passes'})`);
  if (!bad.code || good.code) process.exitCode = 1;
}
