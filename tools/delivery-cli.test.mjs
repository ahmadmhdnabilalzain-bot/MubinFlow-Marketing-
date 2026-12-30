process.env.MF_USAGE_SERVICE ??= 'website';
// The delivery end on the command line (LEDGER 4lo, 4lc): hosting,
// adjustments, approval and the live check call the packages' own
// functions, and the website launch stays refused until all three
// records exist. Each rule here fails when it is broken.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  evidenceFile, verdictFile, visualVerdictFile,
} from './lib/floor-testkit.mjs';
import { goodFiles, today, writeSite } from './lib/seo-geo-fixture.mjs';
import { addLive3d } from './lib/rich-media-fixture.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'delivery-cli-'));
const order = path.join(tmp, 'order.json');
const run = (args) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', tool, ...args],
    { cwd: root, encoding: 'utf8',
      env: { ...process.env, SEO_GEO_VITALS: 'off' } });
  return r.stdout + r.stderr;
};
const put = (name, v) => {
  const f = path.join(tmp, name);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};

/** Files a page verdict as the reviewer step does: in code. */
const asReviewer = (file) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', '-e', `import('${
    root}/tools/lib/delivery-dispatch.mjs').then((m) => m.deliveryCommand(
    'file-visual-floor', ${JSON.stringify(order)}, ${JSON.stringify(file)},
    {}))`], { cwd: root, encoding: 'utf8' });
  return r.stdout + r.stderr;
};

const SIGNED = 'website-copy,website-visuals,website-design,'
  + 'measurement-plan,website-brief,website-motion-choice';
function buildDoc() {
  const f = path.join(tmp, 'build-doc.json');
  spawnSync(process.execPath, ['--import', 'tsx', '-e', `import('${
    root}/packages/contract/tests/marketing-fixture.ts').then((m) => {
    const d = m.loadFixture('website-build');
    return import('node:fs').then((fs) => fs.writeFileSync('${f}',
      JSON.stringify({ envelope: d.envelope, body: d.body })));
  })`], { cwd: root });
  return f;
}

/** The store takes a build only when what it cites is on file: the
 * sources are filed as the client's own, in the order's store. */
function fileCited(doc) {
  const r = spawnSync(process.execPath, ['--import', 'tsx', '-e', `
    Promise.all([import('${root}/packages/host-file/src/index.ts'),
      import('${root}/tools/lib/made-order.mjs'), import('node:fs')])
    .then(async ([h, made, fs]) => {
      const host = await h.openFileHost(${JSON.stringify(`${order}.store`)},
        { allowInsideRepository: true });
      if (!host.ok) throw new Error(host.message);
      try {
        await made.fileSources({ store: host.host.ports.store,
          client: 'ownsite' }, JSON.parse(fs.readFileSync(
          ${JSON.stringify(doc)}, 'utf8')).envelope.builtFrom);
      } finally { await host.host.close(); }
    })`], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
}

test('our own site opens a job; launch lists every open record', () => {
  const brief = path.join(tmp, 'brief.md');
  fs.writeFileSync(brief, '# the lead\'s written brief');
  run(['init', order, '--job', 'agency-only', '--stand-in', brief,
    '--sector', 'consultancy', '--client', 'ownsite', '--signed', SIGNED]);
  site = writeSite(goodFiles(today()));
  addLive3d(order, site);
  built = site;
  const rec = put('rec.json', { role: 'web-developer', kind: 'make',
    buildDir: path.relative(tmp, site),
    origin: 'https://example.test' });
  const doc = buildDoc();
  fileCited(doc);
  assert.match(run(['build', order, rec, '--doc', doc]),
    /FILED the build as .*website-build.*v2/);
  const out = run(['launch', order]);
  assert.match(out, /OPEN no hosting record/);
  assert.match(out, /OPEN the client has not approved/);
  assert.match(out, /OPEN the site was not checked live/);
});

test('hosting: none yet shows the steps, a named host needs a domain', () => {
  const none = run(['hosting', order, put('h1.json',
    { host: 'none-yet', registrar: '', dnsHolder: 'unknown' })]);
  assert.match(none, /RECORDED hosting none-yet/);
  // 4rz, 4qt: no host or domain is chosen or sold by us; the client is
  // pointed to the PDF guide in the zip (5ei).
  assert.match(none, /STEP Your zip holds a PDF guide in the guide folder/);
  assert.match(none, /GUIDE guide\/website-guide-en\.pdf and -ar\.pdf/);
  assert.doesNotMatch(none, /Pick a registrar|we host|buy from us/i);
  assert.match(run(['hosting', order, put('h2.json', { host: 'cloudflare',
    registrar: 'Cloudflare', dnsHolder: 'cloudflare' })]),
  /REFUSED name the domain/);
  assert.match(run(['launch', order]), /OPEN no domain and host recorded/);
  assert.match(run(['hosting', order, put('h3.json', { host: 'cloudflare',
    registrar: 'Cloudflare', domain: 'mubinflow.example',
    dnsHolder: 'cloudflare' })]),
  /RECORDED hosting cloudflare\nGUIDE guide\/website-guide-en\.pdf/);
  assert.doesNotMatch(run(['launch', order]), /no hosting|no domain/);
});

const shot = put('main-1.jpg', 'a picture');
let site;
let built;
/** `adjust` with stand-in seats: each call takes the next answer. */
const checked = (file, answers) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', '-e', `
    const said = ${JSON.stringify(answers.map((a) => JSON.stringify(a)))};
    const ask = async (q) => {
      console.log('SEAT ' + q.role);
      for (const f of q.files) {
        console.log('SEES ' + f.name + ' ' + (f.bytes?.length ?? 0));
      }
      return { text: said.shift(), costUsd: 0, model: 'stand-in' };
    };
    import('${root}/tools/lib/delivery-dispatch.mjs').then((m) =>
      m.deliveryCommand('adjust', ${JSON.stringify(order)},
        ${JSON.stringify(file)}, { ask,
        walk: async () => ({ main: [${JSON.stringify(shot)}] }) }))`],
  { cwd: root, encoding: 'utf8' });
  return r.stdout + r.stderr;
};
const open = () => run(['launch', order]);

test('a change round ends only on the reviewer seat\'s pass', () => {
  assert.match(run(['adjust', order, put('a1.json',
    { request: 'Make the phone number larger' })]),
  /RECORDED adjustment round 1/);
  assert.match(run(['adjust', order, put('a2.json',
    { request: 'And the address' })]), /REFUSED the last change/);
  const done = put('a3.json', { round: 1, change: 'Larger phone number' });
  const no = checked(done, [{ pass: false, words: 'Still small.' }]);
  assert.match(no, /SEAT quality-reviewer/);
  assert.match(no, /SEES site-ours-\S+\.jpg [1-9]/);
  assert.match(no, /CHANGES ASKED round 1: Still small\./);
  assert.match(open(), /OPEN adjustment round 1 is not done/);
  // an answer that is no verdict passes nothing
  assert.match(checked(done, ['yes']), /REFUSED the check gave no verdict/);
  assert.match(open(), /OPEN adjustment round 1 is not done/);
  assert.match(checked(done, [{ pass: true, words: 'Read at a glance.' }]),
    /RECORDED round 1 done/);
  assert.doesNotMatch(open(), /round 1 is not done/);
});

test('three refusals go up, are ruled and confirmed, then a pass', () => {
  assert.match(run(['adjust', order, put('b1.json',
    { request: 'Show the address' })]), /RECORDED adjustment round 2/);
  const done = put('b2.json', { round: 2, change: 'Address added' });
  const no = { pass: false, words: 'Not there.' };
  for (let n = 1; n <= 3; n += 1) checked(done, [no]);
  const up = checked(done, [no,
    { words: 'Put it in the footer.', stands: false },
    { words: 'I put it there.' }, { confirmed: false, words: 'No.' }]);
  assert.match(up, /RULED by \S+: Put it in the footer\./);
  // words with no yes, and a no, confirm nothing: the round stays open
  assert.doesNotMatch(up, /CONFIRMED by/);
  assert.match(up, /ruling is not confirmed yet/);
  const yes = (words) => ({ confirmed: true, words });
  const had = checked(done, [no, yes('I put it there.'),
    yes('I check the footer.')]);
  assert.match(had, /CONFIRMED by web-developer[^]*by quality-reviewer/);
  assert.match(open(), /OPEN adjustment round 2 is not done/);
  // the same build brought back: nobody is asked, and one row says so
  const held = () => JSON.parse(fs.readFileSync(order, 'utf8')).approvals
    .filter((r) => r.kind === 'held' && /ruled against|not changed/
      .test(r.why));
  for (let n = 0; n < 2; n += 1) {
    const same = checked(done, []);
    assert.match(same, /content has not changed/);
    assert.doesNotMatch(same, /SEAT/);
  }
  assert.equal(held().length, 1, JSON.stringify(held()));
  // the maker does what was ruled: only a changed build can pass
  const home = path.join(built, 'index.html');
  fs.appendFileSync(home, '<footer>12 Stand-in Street</footer>');
  assert.match(checked(done, [{ pass: true, words: 'In the footer.' }]),
    /RECORDED round 2 done/);
});

test('a failed live check is filed and keeps the launch refused', () => {
  const pages = path.join(tmp, 'pages');
  fs.mkdirSync(pages);
  fs.writeFileSync(path.join(pages, 'index.html'), '<h1>Home</h1>');
  assert.match(run(['approve', order, '--version', '1']),
    /REFUSED floor of the whole list: page \S+ v1 has no passing verdict/);
  evidenceFile(tmp, ['page']);
  for (const v of [1, 2]) {
    assert.match(run(['floor', order, verdictFile(tmp, `f${v}.json`,
      { kind: 'page', subject: `v${v}`, ours: 8 })]),
    /RECORDED floor page v\d round 1: pass/);
    const whole = visualVerdictFile(tmp, `w${v}.json`, { kind: 'page',
      subject: 'C-0001-J001', version: `v${v}`, ours: 9 });
    // no command takes a written page verdict: the reviewer step files it
    assert.match(run(['visual-floor', order, whole]),
      /a written one is not taken/);
    assert.doesNotMatch(run(['file-visual-floor', order, whole]),
      /FILED visual floor/);
    assert.match(asReviewer(whole), /FILED visual floor page/);
  }
  assert.match(run(['approve', order, '--version', '1']),
    /RECORDED approval of version 1/);
  assert.match(run(['launch', order]),
    /OPEN the client approved version 1, the build is at version 2/);
  assert.match(run(['approve', order, '--version', '2']),
    /RECORDED approval of version 2/);
  const out = run(['live-check', order, '--domain', 'nowhere.invalid',
    '--pages-dir', pages,
    '--version', '2']);
  assert.match(out, /NOT LIVE nowhere.invalid/);
  assert.match(out, /RECORDED the live check/);
  assert.match(run(['launch', order]), /OPEN the live check of .* failed/);
});

test('an open talk refuses the approval and holds the launch', () => {
  const kept = fs.readFileSync(order, 'utf8');
  fs.writeFileSync(order, JSON.stringify({ ...JSON.parse(kept),
    talks: [{ id: 't1', asker: 'copywriter', to: 'web-developer',
      state: 'open', turns: [] }] }));
  assert.match(run(['approve', order, '--version', '2']),
    /REFUSED .*t1.*not confirmed/);
  assert.match(run(['launch', order]), /OPEN .*t1.*not confirmed/);
  fs.writeFileSync(order, kept);
});

test('a rebuild files the next version of the build document', () => {
  const build = JSON.parse(fs.readFileSync(order, 'utf8')).records
    .filter((r) => r.artifact === 'website-build').at(-1).buildDir;
  const rec = put('rec-again.json', { role: 'web-developer', kind: 'make',
    buildDir: build, origin: 'https://example.test' });
  assert.match(run(['build', order, rec, '--doc', buildDoc()]),
    /FILED the build as .*website-build.*v3/);
  // the order's record carries the number every later step names it by
  assert.equal(JSON.parse(fs.readFileSync(order, 'utf8')).records
    .filter((r) => r.artifact === 'website-build').at(-1).version, 3);
});

test('the approve command binds to what stands, as the job page does', () => {
  const build = JSON.parse(fs.readFileSync(order, 'utf8')).records
    .filter((r) => r.artifact === 'website-build').at(-1).buildDir;
  fs.appendFileSync(path.join(tmp, build, 'index.html'), '<!-- new -->');
  assert.match(run(['launch', order]),
    /OPEN the site or its contact form changed since the client approved/);
});
