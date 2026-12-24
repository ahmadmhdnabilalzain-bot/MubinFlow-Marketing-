process.env.MF_USAGE_SERVICE ??= 'seo-geo';
// Rules of ledger build-out unit U10 (LEDGER 4mx): 4hv, 4ic, 4ja, 4jn,
// 4kg, 4kl, 4ku, 4kv, 4kx, 4kz, 4la. Each test fails when its rule breaks.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import {
  conceptLoopProblems, conceptProblems, openPoints, sendProblems,
} from './lib/step-loop.mjs';
import {
  gatedFetch, lastRefusal, readUsage, UsageRefusal, withUsage, writeCap,
  readFlags,
} from './lib/usage.mjs';
import { makePreview, readMark } from './lib/watermark.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const files = (d) => fs.readdirSync(path.join(ROOT, d));
const sharp = createRequire(path.join(ROOT,
  'packages/asset-pipe/package.json'))('sharp');

test('4hv: the card asks face, QR, language, size; stamp in two', () => {
  const card = read('skills/business-kit-designer/playbooks/'
    + 'make-the-business-card.md');
  for (const q of [/Faces: two by default/, /QR code or not/,
    /Language: the order's answer, asked of every client before work/,
    /starts \(5bf\); none is added or dropped/,
    /Size: state the UAE standard.*\[S40609\]/s,
    /approve it or give their own/,
    /decode\s+the written code in code before hand-over/]) {
    assert.match(card, q);
  }
  const src = read('skills/business-kit-designer/sources.md');
  assert.match(src, /## S40609\n.*\n- publisher: Printo, UAE printer/);
  const stamp = read('skills/business-kit-designer/playbooks/'
    + 'make-the-stamp-artwork.md');
  assert.match(stamp, /Deliver two versions, a blue and a black/);
  assert.match(stamp, /no licence, no stamp/);
});

const HOLD = new RegExp('scrapecreators|apify|brightdata|'
  + 'tiktok.{0,40}(purchase|buy)|'
  + 'meta.{0,40}(business verification|set-?up)', 'i');
test('4ic: no TikTok data purchase or Meta set-up step in the org', () => {
  const rows = ['org/artifacts.json', 'org/services.json',
    'org/prices.json'];
  for (const f of [...rows, ...files('org/lifecycle')
    .map((x) => `org/lifecycle/${x}`)]) {
    assert.doesNotMatch(read(f), HOLD, `${f} holds a spend on the hold`);
  }
  // the price table only reads what a vendor charges (4ro): the paid
  // seam of public figures is priced, never bought; no other vendor of
  // the hold may appear in it
  assert.doesNotMatch(read('tools/lib/usage-prices.json'),
    /apify|brightdata|tiktok.{0,40}(purchase|buy)|meta.{0,40}set-?up/i,
    'the price table holds a spend on the hold');
  assert.match('TikTok data pack purchase', HOLD);
});

const TITLE = /^### ([A-Z]\d+)\. (.+)$/gm;
const never = () => ['anti-patterns', 'anti-patterns-2'].flatMap((f) =>
  [...read(`skills/website-guide/${f}.md`).matchAll(TITLE)]
    .map((m) => ({ id: m[1], title: m[2] })));
test('4ja: every never-list item reaches the web agent file', () => {
  const items = never();
  assert.ok(items.length >= 45, `${items.length} items`);
  const agent = read('agents/web-developer/agent.md');
  const skill = read('skills/web-developer/SKILL.md');
  for (const { id } of items) {
    assert.match(agent, new RegExp(`\\b${id}\\b`), `${id} not in agent`);
  }
  // the skill names the one never list and links both parts (the ids
  // live in the guide and are carried by the agent file)
  assert.match(skill, /## Step one: the never list/);
  assert.match(skill, /checklists\/anti-patterns\.md/);
  assert.match(skill, /checklists\/anti-patterns-2\.md/);
  assert.match(skill, /one never list/);
});

test('4jd: the GPU kit tests are in the repo and pass', () => {
  const ran = spawnSync('python3', ['-m', 'unittest', '-k', 'TheKit',
    'test_handler', 'test_studio_jobs'], { cwd: path.join(ROOT,
    'engines/gpu-studio'), encoding: 'utf8' });
  assert.match(ran.stderr, /Ran 3 tests[\s\S]*OK/, ran.stderr.slice(-300));
});

const JUDGES = ['quality-reviewer', 'creative-director', 'motion-design',
  'seo-specialist', 'cro-specialist', 'copywriter'];
test('4jn: judging packs link the website guide', () => {
  for (const p of JUDGES) {
    const links = files(`skills/${p}`).filter((f) => f.endsWith('.md'))
      .some((f) => /\.\.\/website-guide\/SKILL\.md/.test(
        read(`skills/${p}/${f}`)));
    assert.ok(links, `${p} does not link skills/website-guide`);
  }
});

// The landed tests that exist before LEDGER 4kg (16 Dec); each new one
// names a lab/ run file. The list only shrinks.
const LEGACY = new Set([
  "arabic-editor", "blender-b2", "blender-b3", "blender-b4",
  "blender-mastery", "community-manager", "copywriter", "creative-director",
  "d17", "d2", "d38", "d4", "d48", "d5", "d8", "d9", "depth-d1", "depth-d19",
  "depth-d24", "depth-d26", "depth-d3", "depth-d41", "depth-d42", "depth-d6",
  "depth-d77", "f1", "f2", "f3", "f4", "f5", "ffmpeg", "film-editor",
  "film-producer", "fix-0", "g1", "g10", "g11", "g12", "g2", "g3", "g4",
  "g5", "g6", "g7", "g8", "g9", "generation-specialist", "graphic-designer",
  "h3", "h4", "h5", "h7", "h9", "j1", "j10", "j2", "j3", "j4", "j5", "j6",
  "j7", "j8", "j9", "l1", "l10", "l2", "l3", "l4", "l5", "l6", "l7", "l8",
  "l9", "m1", "m10", "m11", "m13", "m14", "m15", "m16", "m17", "m2", "m3",
  "m4", "m5", "m6", "m7", "m8", "m9", "managing-director",
  "marketing-analyst", "marketing-strategist", "measured-qc", "meta-mastery",
  "operations-manager", "org-6", "org-7", "producer-h6", "project-manager",
  "quality-reviewer", "ref-edit", "review-method", "scheduling-bundles",
  "sound-craft", "sound-designer", "t1", "t2", "t3", "t4", "web-w1",
  "web-w2", "web-w3", "web-w4", "web-w5", "web-w6",
].map((n) => `landed-${n}.test.mjs`));
export const missingRuns = (name, text, has) => {
  const runs = text.match(/lab\/[\w.-]+\/[\w./-]*[\w-]/g) ?? [];
  if (runs.length === 0) return [`${name}: names no lab/ run file`];
  return runs.filter((r) => !has(r)).map((r) => `${name}: no file ${r}`);
};
test('4kg: a new landed test names a lab/ run file that exists', () => {
  const has = (r) => fs.existsSync(path.join(ROOT, r));
  const all = files('tools').filter((f) => /^landed-.*\.test\.mjs$/.test(f));
  for (const f of LEGACY) assert.ok(all.includes(f), `${f} is gone`);
  const fresh = all.filter((f) => !LEGACY.has(f));
  assert.deepEqual(fresh.flatMap((f) => missingRuns(f, read(`tools/${f}`),
    has)), []);
  assert.equal(missingRuns('x', 'no run', has).length, 1);
  assert.equal(missingRuns('x', 'lab/none/run.md', has).length, 1);
  assert.deepEqual(missingRuns('x', 'lab/w-rules-u10/README.md', has), []);
});

test('4kl: the site tests hold their three named checks, none skipped', () => {
  const t = read('site-v2/tests/site.test.mjs');
  for (const n of ['copy has no AI, in either language',
    'footer links lead to built pages',
    'after the build, every internal link has a built file']) {
    assert.match(t, new RegExp(`test\\("4kl: ${n}", \\(\\) =>`), n);
  }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const ran = spawnSync(process.execPath, ['--test', '--test-name-pattern',
    '4kl: (copy has no AI|footer links)', 'site-v2/tests/site.test.mjs'],
  { cwd: ROOT, encoding: 'utf8', env });
  assert.match(ran.stdout, /# pass 2\n# fail 0/, ran.stdout.slice(-300));
});

const W = ['amber', 'birch', 'cedar', 'dune', 'ember', 'fjord', 'glade',
  'harbor'];
const concept = (i, over = {}) => ({ id: `c${i}`, centralIdea: `idea ${W[i]}`,
  headline: `headline ${W[i]}`, message: `message ${W[i]}`,
  leadBelief: `belief ${W[i]}`, statement: `S${i % 3 + 1}`,
  lookAndFeel: `look ${W[i]}`, layout: [`top ${W[i]}`, 'middle', 'end'],
  type: { families: 'f', scale: 's' }, palette: [`AA00${i}0`, '112233'],
  heroTreatment: `hero ${W[i]}`, suite: { live: ['A', 'B'], coming: [],
    how: 'x' }, productAndWork: 'shown', motion: 'm',
  screenIds: [`screen ${W[i]}`], pagePicture: { target:
    'full landing page', prompt: 'p' }, fit: 'fit',
  status: i < 5 ? 'approved' : 'rejected', rejectedWhy: 'no fit', ...over });
const eight = (over = () => ({})) => Array.from({ length: 8 },
  (_x, i) => concept(i, over(i)));
const loop = (list, comments = []) => ({ landingConcepts: list,
  conceptComments: comments });
const check = (list, comments) => conceptLoopProblems(loop(list, comments),
  { job: 'client' });

test('4ku: five concepts, five pictures; under or over five refused', () => {
  assert.deepEqual(check(eight()), []);
  const picks = eight().slice(0, 5).map((c) => ({ id: c.id,
    headline: c.headline, centralIdea: c.centralIdea, layout: c.layout,
    palette: c.palette }));
  assert.deepEqual(conceptProblems(picks), []);
  for (const n of [0, 4, 6]) {
    const list = [...picks, ...picks].map((c, i) => ({ ...c,
      id: `x${i}`, headline: `h${i}`, centralIdea: `i${i}` }));
    assert.equal(conceptProblems(list.slice(0, n))[0],
      `concepts: ${n}, a landing page has 5`);
  }
  const arts = json('org/artifacts.json').artifacts;
  const a = arts.find((x) => x.id === 'website-concept-pictures');
  assert.equal(a.signOff, 'creative-director');
  assert.ok(a.fields?.pictures || /picture/i.test(JSON.stringify(a)));
});

test('4kz: fewer than five approved: the flow refuses; comments bind', () => {
  const four = eight((i) => (i === 4 ? { status: 'rejected' } : {}));
  assert.deepEqual(check(four), ['concepts: 4 approved, 5 needed']);
  assert.deepEqual(check(eight().slice(0, 7)),
    ['concepts: 7 written, at least 8']);
  assert.deepEqual(check(eight(), [{ concept: 'c1', status: 'open' }]),
    ['concept c1: a comment is unanswered']);
  assert.deepEqual(check(eight(), [{ concept: 'c1', status: 'answered' }]),
    ['concept c1: a comment has no answer']);
  const pic = [{ artifact: 'website-concept-pictures', points: [{ id: 'p1',
    raisedBy: 'creative-director', status: 'open' }] }];
  assert.match(openPoints(pic)[0], /point p1 of the creative director/);
});

test('4kx: a concept that does not fit is not approved, however new', () => {
  const misfit = eight((i) => (i === 2 ? { fit: 'not fit' } : {}));
  assert.deepEqual(check(misfit), ['concept c2: approved but not fit']);
  const twin = eight((i) => (i === 3 ? { layout: concept(0).layout,
    palette: concept(0).palette } : {}));
  assert.match(check(twin).join(), /c0, c3: share the layout and section/);
  const same = eight((i) => (i < 2 ? { leadBelief: 'you decide first' }
    : {}));
  assert.match(check(same).join(), /share the lead belief/);
});

test('4kv: a client gets a marked preview naming the job', async () => {
  const pic = path.join(ROOT, 'docs/references/owner-heroes/owner-r1.jpg');
  const r = await makePreview(pic, 'C-0042-J007');
  const m = await sharp(r.jpeg).metadata();
  assert.equal(Math.max(m.width, m.height), 1600);
  assert.equal(await readMark(r.jpeg), 'C-0042-J007');
  assert.equal(await readMark(pic), null);
  const send = { to: 'client', marked: false, ownSite: false };
  assert.equal(sendProblems({ ...send, paid: false, approved: false })
    .length, 3);
  assert.deepEqual(sendProblems({ ...send, marked: true }), []);
  assert.deepEqual(sendProblems({ ...send, ownSite: true }), []);
  assert.deepEqual(sendProblems({ ...send, paid: true, approved: true }),
    []);
});

const GEM = 'https://mf-gemini-relay.mubinflow.workers.dev/'
  + 'generativelanguage.googleapis.com/v1beta/models/'
  + 'gemini-4-carbon:generateContent';
const ASK = { method: 'POST', body: JSON.stringify({ contents: [{ parts: [
  { text: 'hello' }] }], generationConfig: { maxOutputTokens: 2000 } }) };

test('4la: no job, no call; failed call recorded; spend flagged', async () => {
  const real = globalThis.fetch;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'u10-'));
  const dir = path.join(root, 'internal', 'INT-u10');
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 0.05);
  let sent = 0;
  globalThis.fetch = async () => { sent++; return new Response('{}',
    { status: 404 }); };
  try {
    await assert.rejects(withUsage({ role: 'ai-visibility', root },
      () => gatedFetch(GEM, ASK)), UsageRefusal);
    assert.match(lastRefusal(), /needs a job number/);
    assert.equal(sent, 0);
    const as = (fn) => withUsage({ job: 'INT-u10', step: 'review',
      role: 'ai-visibility', root }, fn);
    await as(() => gatedFetch(GEM, ASK));
    assert.equal(sent, 1);
    const [l] = readUsage(dir);
    assert.equal(l.outcome, 'error');
    assert.equal(l.costUsd, 'unknown');
    writeCap(dir, 0.0001);
    await as(() => gatedFetch(GEM, ASK));
    assert.equal(sent, 2);
    assert.match(readFlags(dir).at(-1).why, /figure is USD/);
  } finally { globalThis.fetch = real; }
  const op = json('org/artifacts.json').artifacts.find((x) =>
    x.id === 'usage-report');
  assert.equal(op.producer, 'operations-manager');
});
