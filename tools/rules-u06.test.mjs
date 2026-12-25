// LEDGER build-out unit U06 (LEDGER 4mx): 4cz, 4dd, 4dg, 4di, 4dm, 4dp,
// 4dq, 4dr, 4ed, 4ee, 4eg, 4eh, 4ei. Each checker reads files through a
// source (`real` or an in-memory copy), so a test can break one fact of
// the real repository and see the checker name it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const real = {
  list: () => execFileSync('git', ['ls-files', '-z'], { cwd: REPO,
    encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean)
    .filter((f) => fs.existsSync(path.join(REPO, f))),
  read: (p) => fs.readFileSync(path.join(REPO, p), 'utf8'),
};
/** The real repository with some files replaced (text) or added (text)
 * or removed (null). */
function patched(over) {
  const gone = (p) => over[p] === null;
  return {
    list: () => [...new Set([...real.list(), ...Object.keys(over)])]
      .filter((p) => !gone(p)),
    read: (p) => (typeof over[p] === 'string' ? over[p] : real.read(p)),
  };
}
const under = (src, dir, re = /./) => src.list()
  .filter((f) => f.startsWith(dir) && re.test(f));
const has = (out, needle) => assert.ok(out.some((p) => p.includes(needle)),
  `${needle} in ${JSON.stringify(out)}`);
const ok = (out) => assert.deepEqual(out, []);
const flat = (t) => t.replace(/\s+/g, ' ');

// ---- 4cz, 4di: the launch gate is tied to the route files ----
const VERDICT = /^(Route found|Route with a limit|No route yet|Split)/i;
const CLOSER = /would close|closes it|^## Proof still needed/im;

/** A README table may lag its file but never claim more than it. */
const RANK = (v = '') => /^route found/i.test(v) ? 3
  : /^route with/i.test(v) ? 2 : /^no route/i.test(v) ? 1 : 0;
function verdictOf(text) {
  const m = /^(?:## )?Verdict:?\s*\**\s*([A-Za-z ]+)/mi.exec(text);
  return m ? m[1].trim() : '';
}
function tableVerdicts(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    const code = /^([GA]\d+)$/.exec(cells[1] || '');
    const v = cells.slice(2).find((c) => VERDICT.test(c));
    if (code && v) out[code[1]] = v;
  }
  return out;
}
export function routeProblems(src) {
  const e = [];
  const dir = 'docs/benchmarks/routes/';
  const files = under(src, dir, /\/[ga]\d+-.*\.md$/);
  const table = { ...tableVerdicts(src.read(`${dir}README-gc1.md`)),
    ...tableVerdicts(src.read(`${dir}README-gc2.md`)) };
  const gaps = ['capability-gaps.md', 'capability-gaps-2.md']
    .flatMap((f) => [...src.read(`docs/benchmarks/${f}`)
      .matchAll(/^## (G\d+)\./gm)].map((m) => m[1]));
  for (const g of gaps) {
    if (!files.some((f) => f.startsWith(`${dir}${g.toLowerCase()}-`))) {
      e.push(`${g}: no route file`);
    }
  }
  for (const f of files) {
    const code = path.basename(f).split('-')[0].toUpperCase();
    const text = src.read(f);
    const v = verdictOf(text);
    if (!VERDICT.test(v)) e.push(`${f}: no verdict`);
    else if (RANK(table[code]) > RANK(v)) {
      e.push(`${f}: README says ${table[code]}, the file says ${v}`);
    }
    if (/^no route yet/i.test(v) && !CLOSER.test(text)) {
      e.push(`${f}: no route yet, but nothing says what would close it`);
    }
  }
  return e;
}
test('4cz: every gap has a route file whose verdict is stated', () => {
  ok(routeProblems(real));
});
test('4cz: a gap with no route file is named', () => {
  const gone = routeProblems(patched({
    'docs/benchmarks/routes/g04-ai-character.md': null }));
  has(gone, 'G04: no route file');
});
test('4cz: a verdict the README table contradicts is named', () => {
  const f = 'docs/benchmarks/routes/g09-english-voiceover.md';
  const out = routeProblems(patched({
    [f]: real.read(f).replace('Verdict: Route found',
      'Verdict: No route yet') }));
  has(out, 'g09-english-voiceover.md: README says Route found, the file');
});
test('4cz: "no route yet" without what closes it is named', () => {
  const f = 'docs/benchmarks/routes/g01-product-held-true.md';
  const out = routeProblems(patched({
    [f]: real.read(f).replace(/What would close it/g, 'Note') }));
  has(out, 'g01-product-held-true.md: no route yet, but nothing');
});

export function proofProblems(src) {
  const e = [];
  const made = under(src, 'docs/benchmarks/gate/');
  if (made.length) e.push(`proof pieces filed before the owner asked: ${
    made[0]}`);
  const gate = flat(src.read('docs/benchmarks/launch-gate.md'));
  if (!/The lead asks once, with the recommendation below, before the/
    .test(gate) || !/before the first paid call/.test(gate)) {
    e.push('launch-gate.md lost "asks once before paid call"');
  }
  return e;
}
test('4di: no proof piece is filed, the gate still asks first', () => {
  ok(proofProblems(real));
});
test('4di: a filed proof piece is named', () => {
  has(proofProblems(patched({ 'docs/benchmarks/gate/pt01.md': 'x' })),
    'proof pieces filed before the owner asked');
});
test('4di: dropping the ask-first line is named', () => {
  const f = 'docs/benchmarks/launch-gate.md';
  has(proofProblems(patched({ [f]: real.read(f)
    .replace('before the first paid call', 'when needed') })),
  'asks once before paid call');
});

// ---- 4dd: course material stays out of the repository ----
const QUOTED = /["\u201c]([^"\u201d]{20,500})["\u201d]/g;
const DOC_TYPES = /\.(pdf|epub|mobi|azw3?|docx?|pptx?|zip)$/i;
export function courseProblems(src) {
  const e = [];
  for (const f of src.list()) {
    if (DOC_TYPES.test(f)) e.push(`${f}: a document file is tracked`);
    if (/^digests\//.test(f)) e.push(`${f}: course digests are tracked`);
  }
  const sources = under(src, 'skills/', /\/sources[^/]*\.md$/);
  for (const f of sources) {
    for (const line of src.read(f).split('\n')) {
      for (const m of line.matchAll(QUOTED)) {
        const words = m[1].trim().split(/\s+/).length;
        if (words > 15) e.push(`${f}: a quotation of ${words} words`);
      }
    }
  }
  return e;
}
test('4dd: no course file, digest or long quotation is in the repo', () => {
  ok(courseProblems(real));
});
test('4dd: a pdf, a digests folder and a long quotation are named', () => {
  const f = 'skills/copywriter/sources.md';
  const long = '"one two three four five six seven eight nine ten eleven '
    + 'twelve thirteen fourteen fifteen sixteen"';
  const out = courseProblems(patched({ 'a/course.pdf': 'x',
    'digests/a.md': 'x', [f]: `${real.read(f)}\n${long}\n` }));
  has(out, 'a/course.pdf: a document file');
  has(out, 'digests/a.md: course digests');
  has(out, `${f}: a quotation of 16 words`);
});

// ---- 4dg: every tool in the build-in-code brief has our package ----
const NOT_REPOS = /^(packages|skills|src|three-d|claude)\//;
// Rebuilt once, then removed with its package code: it drew shapes by
// code (5ad). The brief still names it as what was asked then.
const REMOVED = new Set(['hlorus/CAD_Sketcher']);
export function toolMapProblems(src) {
  const brief = src.read('docs/briefs/build-in-code.md');
  const repos = [...new Set(brief.match(
    /\b[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_.-]*[A-Za-z0-9_]/g))]
    .filter((t) => !NOT_REPOS.test(t));
  const readmes = src.list().filter((f) => /^packages\/.*README\.md$/
    .test(f)).map((f) => [f, src.read(f)]);
  const e = repos.length < 8 ? [`brief names only ${repos.length} tools`]
    : [];
  for (const r of repos.filter((x) => !REMOVED.has(x))) {
    const home = readmes.find(([, t]) => t.toLowerCase()
      .includes(r.toLowerCase()));
    if (!home) e.push(`${r}: no package README names it`);
    else if (!/no code (is )?copied/i.test(home[1])) {
      e.push(`${r}: ${home[0]} lacks "no code copied"`);
    }
  }
  for (const d of ['packages/scene-kit', 'packages/media-gen']) {
    if (!under(src, `${d}/tests/`).length) e.push(`${d}: no tests`);
  }
  return e;
}
test('4dg: each tool of the brief is rebuilt in a package, no code copied',
  () => ok(toolMapProblems(real)));
test('4dg: a tool with no package README is named', () => {
  const f = 'packages/scene-kit/README.md';
  const out = toolMapProblems(patched({ [f]: real.read(f)
    .replace(/carson-katri\/dream-textures/g, 'dream textures') }));
  has(out, 'carson-katri/dream-textures: no package README names it');
});
test('4dg: a README that drops "no code copied" is named', () => {
  const f = 'packages/scene-kit/src/render/README.md';
  const out = toolMapProblems(patched({ [f]: real.read(f)
    .replace(/no code copied/i, 'ported') }));
  has(out, 'lacks "no code copied"');
});

// ---- 4dr: a standing rhythm per client, the five meetings ----
const RHYTHM = { 'client-update': 'weekly', 'status-report': 'weekly',
  'client-report': 'monthly' };
export function rhythmProblems(src, artifacts) {
  const e = [];
  for (const [id, cadence] of Object.entries(RHYTHM)) {
    if (artifacts[id]?.cadence !== cadence) e.push(`${id}: not ${cadence}`);
  }
  const c = src.read('packages/contract/src/marketing-meeting.ts');
  const kinds = /MARKETING_MEETING_KINDS = \[([^\]]*)\]/.exec(c)?.[1]
    .match(/"[a-z-]+"/g)?.map((k) => k.slice(1, -1)) ?? [];
  const want = ['kickoff', 'ideas', 'creative-review', 'wip', 'retro'];
  if (kinds.join() !== want.join()) e.push(`meetings are ${kinds}`);
  if (!/wip: \["project-manager", "account-manager"\]/.test(c)) {
    e.push('the weekly work-in-progress meeting has lost its chairs');
  }
  return e;
}
const lifeOf = async () => {
  const { loadLifecycle } = await import('./lib/split.mjs');
  const org = JSON.parse(real.read('org/org.json'));
  return loadLifecycle(REPO, org).data.artifacts;
};
test('4dr: weekly, monthly and quarterly rhythm and five meetings',
  async () => ok(rhythmProblems(real, await lifeOf())));
test('4dr: a lost weekly update and a lost meeting kind are named',
  async () => {
    const art = structuredClone(await lifeOf());
    art['client-update'].cadence = 'once';
    const f = 'packages/contract/src/marketing-meeting.ts';
    const out = rhythmProblems(patched({ [f]: real.read(f)
      .replace('"retro"', '"party"') }), art);
    has(out, 'client-update: not weekly');
    has(out, 'meetings are');
  });

// ---- 4ed, 4ee: card and brochure libraries: words, links, no images ----
const KIT = 'skills/business-kit/';
const PICTURE = /\.(png|jpe?g|gif|webp|svg|pdf|psd|ai|eps|indd|zip)$/i;
const IMAGE = /!\[[^\]]*\]\(|data:image\/|<img[^>]+src=["']?(https?:|data:)/i;
export function libraryProblems(src) {
  const e = [];
  for (const f of under(src, KIT, PICTURE)) e.push(`${f}: a picture file`);
  for (const f of under(src, KIT, /\.md$/)) {
    if (IMAGE.test(src.read(f))) e.push(`${f}: an image`);
  }
  for (const f of under(src, `${KIT}frameworks/`, /-library.*\.md$/)) {
    const parts = src.read(f).split(/^### /m).slice(1)
      .filter((p) => /^- Layout:/m.test(p));
    parts.forEach((p) => {
      if (!/^- Seen:/m.test(p)) e.push(`${f}: ${p.split('\n')[0]} unlinked`);
    });
  }
  const s = src.read(`${KIT}sources.md`);
  if (/dribbble\.com\/search/i.test(s)) e.push('Dribbble search is read');
  const envato = /elements\.envato\.com[^]*?(?=\n## S)/.exec(s)?.[0] ?? '';
  if (!/tier: X/.test(envato) || !/not readable/.test(envato)) {
    e.push('Envato is not recorded as not readable by agents');
  }
  return e;
}
test('4ed, 4ee: the libraries hold words and links, no picture', () => {
  ok(libraryProblems(real));
});
test('4ed, 4ee: a picture, an embed, an unlinked pattern are named', () => {
  const f = `${KIT}frameworks/card-library-commerce.md`;
  const text = real.read(f).replace('- Seen: V1 elegant raised foil accents.',
    '![card](a.png)');
  const out = libraryProblems(patched({ [`${KIT}library/j3/x.png`]: 'x',
    [f]: text }));
  has(out, 'x.png: a picture file');
  has(out, 'card-library-commerce.md: an image');
  has(out, 'R1 Foil on one word');
});
test('4ee: an Envato record that is no longer "not readable" is named', () => {
  const f = `${KIT}sources.md`;
  const out = libraryProblems(patched({ [f]: real.read(f)
    .replace('- tier: X\n- supports: not readable by agents',
      '- tier: S\n- supports: read by agents') }));
  has(out, 'Envato is not recorded');
});

// ---- 4eg: no Claude API key in the repository, only gated callers ----
const API_CALLERS = ['packages/package-plan/src/live.ts',
  'packages/rival-find/src/live-search.ts',
  'packages/queue/src/metered-session.ts',
  'packages/queue/src/batch-session.ts', 'packages/runner/src/env.ts',
  // names the host to meter (4ro); takes no key
  'tools/lib/usage-meter.mjs'];
const SRC = /^(packages\/[^/]+\/src|tools|apps\/[^/]+\/src)\/.*\.(ts|mjs)$/;
export function keyProblems(src) {
  const e = [];
  for (const f of src.list().filter((x) => SRC.test(x)
    && !/\.test\./.test(x) && !/rules-u06/.test(x))) {
    const t = src.read(f);
    if (/api\.anthropic\.com|ANTHROPIC_API_KEY/.test(t)
      && !API_CALLERS.includes(f)) e.push(`${f}: calls Claude by key`);
  }
  for (const f of src.list().filter((x) => /(^|\/)\.env/.test(x))) {
    if (/CLAUDE_API_KEY\s*=\s*\S/.test(src.read(f))) {
      e.push(`${f}: carries a Claude key`);
    }
  }
  const live = src.read('packages/package-plan/src/live.ts');
  if (!/KEY_NAME = "MARKETING_CLAUDE_API_KEY"/.test(live)) {
    e.push('the live writer no longer reads only its own key');
  }
  return e;
}
test('4eg: no Claude key and no new caller that takes one', () => {
  ok(keyProblems(real));
});
test('4eg: a new key caller, an env key and a changed key are named', () => {
  const live = 'packages/package-plan/src/live.ts';
  const out = keyProblems(patched({ 'tools/x.mjs': 'fetch("https://'
    + 'api.anthropic.com/v1")', 'apps/web/.env.example': 'MARKETING_CLAUDE'
    + '_API_KEY=abc', [live]: real.read(live).replace('"MARKETING_CLAUDE_',
    '"ANTHROPIC_') }));
  has(out, 'tools/x.mjs: calls Claude by key');
  has(out, '.env.example: carries a Claude key');
  has(out, 'no longer reads only its own key');
});

// ---- 4eh: no template or asset subscription in our code ----
const PAID = new RegExp(['api\\.envato\\.com', 'elements\\.envato\\.com',
  'shutterstock\\.com', 'stock\\.adobe\\.com', 'freepik\\.com',
  'canva\\.com', 'placeit\\.net', 'storyblocks\\.com', 'artlist\\.io',
  'epidemicsound\\.com', 'motionarray\\.com'].join('|'), 'i');
export function subscriptionProblems(src) {
  return src.list().filter((f) => /^(packages|apps|tools|org)\//.test(f)
    && /\.(ts|tsx|mjs|json|py|sh)$/.test(f) && !/rules-u06/.test(f)
    // the word test's list quotes kept lines and reaches nothing
    && f !== 'tools/lib/five-services-allowed.json'
    // these tests name the services to prove the readers refuse them
    && !/^packages\/web-(capture|read)\/tests\//.test(f))
    .filter((f) => PAID.test(src.read(f)))
    .map((f) => `${f}: reaches a template or asset subscription`);
}
test('4eh: no code reaches a paid template or asset service', () => {
  ok(subscriptionProblems(real));
});
test('4eh: code that reaches such a service is named', () => {
  has(subscriptionProblems(patched({ 'packages/x/src/a.ts':
    'fetch("https://elements.envato.com/x")' })), 'packages/x/src/a.ts');
});

// ---- 4ei: the new look of our own app waits for the owner ----
// The look is the theme block of the app's stylesheet. Change LOOK_SHA
// only with the owner's recorded approval of the new look (LEDGER 4ei).
const LOOK_SHA =
  '5a5ab3ab4af1832dd15cd5641e099c61e589f054918885a01a236a5e98ded924';
export function lookProblems(src, pinned = LOOK_SHA) {
  const css = src.read('apps/web/src/app/globals.css');
  const theme = /@theme\s*\{[^}]*\}/.exec(css)?.[0];
  if (!theme) return ['the stylesheet has no theme block'];
  const sha = crypto.createHash('sha256').update(flat(theme)).digest('hex');
  return sha === pinned ? [] : ['the look changed: it needs the owner\'s '
    + 'approval (LEDGER 4ei) before it ships'];
}
test('4ei: the look of the app is the one the owner has seen', () => {
  ok(lookProblems(real));
});
test('4ei: a changed accent colour is refused until approved', () => {
  const f = 'apps/web/src/app/globals.css';
  const css = real.read(f).replace('#0b6e63', '#ff0000');
  has(lookProblems(patched({ [f]: css })), 'needs the owner');
});
