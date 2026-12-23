// Ledger build-out, unit U03 (LEDGER 4mx). Each test fails when its rule
// is broken; the scanners are pure functions run on planted text too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const read = (f) => fs.readFileSync(f, 'utf8');
const tracked = () => execFileSync('git', ['ls-files', '-z'],
  { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean);
const trackedMd = (re) => tracked().filter((f) => re.test(f)
  && !f.startsWith('skills/external/'));

// ---- 3n: pack figures for Rimal Roastery are the fixture's figures.
const FX = 'docs/standards/fixture-clients.md';

/** Figures the fixture table fixes for the roastery. */
export function fixtureFigures(text) {
  const g = (re, what) => {
    const m = re.exec(text.replace(/\s+/g, ' '));
    assert.ok(m, `fixture figure not found: ${what}`);
    return m[1];
  };
  return {
    goods: g(/goods AED (\d+\.\d\d)/, 'goods'),
    refused: g(/refused cash-on-delivery order costs AED (\d+\.\d\d)/,
      'refused order'),
    contribution: g(/Contribution before advertising: AED (\d+\.\d\d)/,
      'contribution'),
    roas: g(/break-even return on ad spend (\d\.\d\d)/, 'break-even'),
  };
}

const BREAK_EVEN = new RegExp('break-?even (?:ROAS|return on ad spend)'
  + '[^.;|\\d]{0,12}(\\d\\.\\d+)', 'gi');

/** Faults in [{ path, text }]: a roastery figure that is not the fixture's. */
export function figureFaults(files, fx) {
  const out = [];
  for (const { path: p, text } of files) {
    if (!/Rimal/.test(text)) continue;
    const lines = text.split('\n');
    lines.forEach((l, i) => {
      const at = `${p}:${i + 1}`;
      const near = lines.slice(Math.max(0, i - 2), i + 1).join(' ');
      for (const m of l.matchAll(
        /contribution before (?:advertising|ads)[^.;|\d]{0,12}(\d+\.\d\d)/gi)) {
        if (m[1] !== fx.contribution) out.push(`${at} contribution ${m[1]}`);
      }
      if (/53\.59|138 ?\/|Rimal|cash-on-delivery/.test(near)) {
        for (const m of l.matchAll(BREAK_EVEN)) {
          if (m[1] !== fx.roas) out.push(`${at} break-even ${m[1]}`);
        }
      }
      for (const m of l.matchAll(/\bgoods AED (\d+(?:\.\d+)?)/g)) {
        if (m[1] !== fx.goods) out.push(`${at} goods ${m[1]}`);
      }
      for (const m of l.matchAll(/refusal costs AED (\d+(?:\.\d+)?)/g)) {
        if (m[1] !== fx.refused) out.push(`${at} refusal ${m[1]}`);
      }
    });
  }
  return out;
}

const packFiles = () => trackedMd(/^(skills|evals)\/.*\.md$/)
  .map((f) => ({ path: f, text: read(f) }));

test('3n: the fixture table agrees with itself', () => {
  const fx = fixtureFigures(read(FX));
  assert.equal((138 / Number(fx.contribution)).toFixed(2), fx.roas);
  assert.equal(fx.refused, (28 * 2 + 10 + 15 + Number(fx.goods))
    .toFixed(2));
});

test('3n: every pack and eval uses the fixture figures', () => {
  const fx = fixtureFigures(read(FX));
  assert.deepEqual(figureFaults(packFiles(), fx), []);
});

test('3n: a planted wrong figure is found', () => {
  const fx = fixtureFigures(read(FX));
  const bad = (text) => figureFaults([{ path: 'x.md', text }], fx);
  assert.equal(bad('Rimal: contribution before advertising AED 54.00')
    .length, 1);
  assert.equal(bad('Rimal: 138 / 53.59, break-even ROAS 2.80').length, 1);
  assert.equal(bad('Rimal: goods AED 60').length, 1);
  assert.equal(bad('Rimal: refusal costs AED 130.00').length, 1);
  assert.deepEqual(bad('Rimal: contribution before advertising AED '
    + '53.59, goods AED 57.96'), []);
  assert.deepEqual(bad('another client: goods AED 60'), []);
});

// ---- 4s: ten worked decisions in each media pack.
const MEDIA_PACKS = ['video-editing', 'video-production',
  'media-generation', 'motion-design'];

/** Decisions of a pack: number -> section text, across its files. */
export function decisionsOf(pack) {
  const dir = `skills/${pack}`;
  const out = new Map();
  for (const f of fs.readdirSync(dir).filter((x) =>
    /^worked-decisions(-\d+)?\.md$/.test(x))) {
    const parts = read(`${dir}/${f}`).split(/^## (?=\d+\. )/m).slice(1);
    for (const s of parts) out.set(Number(/^(\d+)\./.exec(s)[1]), s);
  }
  return out;
}

/** What a section lacks: situation, the options (or the junior's
 * choice), the senior choice, and the reason. */
export function decisionGaps(section) {
  const miss = [];
  if (!/Situation/.test(section)) miss.push('situation');
  if (!/Options|Junior/.test(section)) miss.push('options');
  if (!/Senior/.test(section)) miss.push('senior choice');
  if (!/\bwhy\b|Junior|because/i.test(section)) miss.push('why');
  return miss;
}

test('4s: each media pack holds ten worked decisions, in full', () => {
  for (const pack of MEDIA_PACKS) {
    const d = decisionsOf(pack);
    for (let n = 1; n <= 10; n++) {
      assert.ok(d.has(n), `${pack}: no worked decision ${n}`);
      assert.deepEqual(decisionGaps(d.get(n)), [], `${pack} #${n}`);
    }
  }
});

test('4s: a short decision or one with no choice is found', () => {
  assert.deepEqual(decisionGaps('1. x\nSituation: a\nOptions: b\n'
    + 'Senior: c. Why: d'), []);
  assert.deepEqual(decisionGaps('1. x\nSituation: a\nOptions: b'),
    ['senior choice', 'why']);
  assert.deepEqual(decisionGaps('1. x\nOptions: b\nSenior: c. Why: d'),
    ['situation']);
});

// ---- 4n: the limit on advertising writes, stated by each connector.
test('4n: snapchat states that it builds no campaign or boost', () => {
  const src = read('packages/connect-snapchat/src/pages.ts');
  for (const op of ['boost', 'createCampaign', 'updateCampaign',
    'createAudience', 'activate', 'setAccountLimit']) {
    assert.match(src, new RegExp(`no\\("${op}"\\)`), `${op} is offered`);
  }
});

// ---- 4af: a public repository holds no secret file and ignores them.
const SECRET_FILE = new RegExp('(^|/)(\\.env(\\.[^/]+)?|id_rsa|id_ed25519'
  + '|[^/]*\\.pem|[^/]*\\.p12|credentials\\.json)$');

/** Tracked paths that look like secret files (an example file is fine). */
export function secretFiles(paths) {
  return paths.filter((f) => SECRET_FILE.test(f)
    && !/\.example$/.test(f));
}

test('4af: no tracked file is a secret file, and git ignores them', () => {
  assert.deepEqual(secretFiles(tracked()), []);
  assert.deepEqual(secretFiles(['a/.env', 'k/server.pem', 'b/.env.example',
    'c/.env.local']), ['a/.env', 'k/server.pem', 'c/.env.local']);
  const ign = read('.gitignore');
  assert.match(ign, /^\.env$/m);
  assert.match(ign, /^\.env\.\*$/m);
});

test('4af: the key-pattern scan is part of the tool tests', () => {
  assert.ok(fs.existsSync('tools/secret-scan.test.mjs'));
  const { scripts } = JSON.parse(read('package.json'));
  assert.match(scripts['test:tools'], /tools:node -- tools\/\*\.test\.mjs$/);
  assert.match(scripts['tools:node'], /node --import tsx --test$/);
});

// ---- 4cc: every agent has a senior bar: a list of capabilities.
const BARS = 'docs/assessment/bars';

export function agentsWithoutBar(agents, files) {
  return agents.filter((a) => !files.includes(`${a}.md`)).sort();
}

/** What a bar lacks: at least 15 listed capabilities (the shortest bar
 * holds 15). */
export function barGaps(text) {
  const miss = [];
  const items = (text.match(/^(\*|-|\d+\.) /gm) ?? []).length;
  if (items < 15) miss.push(`${items} capabilities`);
  return miss;
}

test('4cc: every agent has a bar in docs/assessment/bars', () => {
  const agents = JSON.parse(read('org/org.json')).agents.map((a) => a.id);
  assert.deepEqual(agentsWithoutBar(agents, fs.readdirSync(BARS)), [],
    'an agent has no docs/assessment/bars/<id>.md');
});

test('4cc: every bar has 15 or more capabilities', () => {
  const bad = {};
  for (const f of fs.readdirSync(BARS).filter((x) => x.endsWith('.md'))) {
    const g = barGaps(read(`${BARS}/${f}`));
    if (g.length) bad[f] = g;
  }
  assert.deepEqual(bad, {});
});

test('4cc: a planted agent with no bar, or a thin bar, is found', () => {
  assert.deepEqual(agentsWithoutBar(['a', 'b'], ['a.md']), ['b']);
  assert.deepEqual(barGaps('# T\n\n## One\n* A: x\n'),
    ['1 capabilities']);
});

// ---- 4ef-c, 4et: a site that shuts out AI agents is a source of no
// pattern: its record in a sources file is tier X (never relied on).
const SHUT = new RegExp('(behance\\.net|envato\\.com|designrush\\.com'
  + '|magnific\\.com|dribbble\\.com/search)');

/** Source entries (## Sn blocks) that name a shut-out site. */
export function shutOutSources(text) {
  const out = [];
  for (const b of text.split(/^## (?=S\d+\s*$)/m).slice(1)) {
    const url = /^- url: (.+)$/m.exec(b)?.[1] ?? '';
    const tier = /^- tier: (\S+)/m.exec(b)?.[1];
    if (SHUT.test(url)) out.push({ id: b.split('\n')[0].trim(), tier });
  }
  return out;
}

test('4ef-c, 4et: shut-out sites are recorded as not relied on', () => {
  const bad = [];
  for (const f of trackedMd(/^skills\/[^/]+\/sources\.md$/)) {
    for (const s of shutOutSources(read(f))) {
      if (s.tier !== 'X') bad.push(`${f} ${s.id}`);
    }
  }
  assert.deepEqual(bad, []);
  assert.deepEqual(shutOutSources('## S1\n- url: https://www.behance.net/a'
    + '\n- tier: S\n'), [{ id: 'S1', tier: 'S' }]);
});

test('4ef-c, 4et: the code refuses every host the sources file shuts out',
  () => {
    const deny = read('packages/web-read/src/deny.ts');
    for (const h of ['behance.net', 'envato.com', 'designrush.com',
      'magnific.com']) {
      assert.ok(SHUT.test(`https://${h}/`), `${h} is in the sources scan`);
      assert.ok(deny.includes(`"${h}"`), `${h} is not refused in code`);
    }
    assert.match(deny, /host: "dribbble\.com", path: "\/search"/);
    assert.match(read('packages/web-read/src/read.ts'), /shutOut\(url\)/);
    assert.match(read('packages/web-capture/src/capture.ts'),
      /shutOut\(url\)/);
  });

// ---- 4gx: a technique file says what it fits and what it does not.
// org/fit-baseline.json lists the files of the motion catalogue and the
// Blender genres that lacked one or both on 2026-12-20. A file may leave
// the list when it gains the lines; none may join it, so a new file with
// no fit and misfit line fails even while an old one is fixed.
const FIT = /\b(fits?|suits?|suited|serves|right for|use (it )?when)\b/i;
const MISFIT = new RegExp('(does not fit|do(es)? not suit|not fit|when not'
  + '|misfit|depart when|do not use|not for|wrong (for|when)|avoid'
  + '|unsuited|instead)', 'i');
const TECHNIQUE_FILES = {
  'the motion catalogue': {
    re: /^skills\/motion-design\/[^/]+\.md$/,
    skip: /(SKILL|sources|worked-decisions|scoring-sheet|feedback-notes)/ },
  'the Blender genres': {
    re: /^skills\/blender\/(library\/[^/]+\/)?[^/]+\.md$/,
    skip: /(SKILL|sources|index|README)/ },
};

/** Files whose text states no fit, or no misfit. */
export function withoutFit(files) {
  return files.filter(({ text }) => !(FIT.test(text) && MISFIT.test(text)))
    .map((f) => f.path);
}

const BASELINE = JSON.parse(read('org/fit-baseline.json'));

for (const [name, t] of Object.entries(TECHNIQUE_FILES)) {
  test(`4gx: ${name}: no new file lacks a fit and misfit line`, () => {
    const files = tracked().filter((f) => t.re.test(f) && !t.skip.test(f))
      .map((f) => ({ path: f, text: read(f) }));
    assert.ok(files.length > 40, 'the technique files were not found');
    const fresh = withoutFit(files).filter((f) => !BASELINE[name]
      .includes(f));
    assert.deepEqual(fresh, [], `${name}: a technique file states no fit `
      + 'and no misfit');
    const stale = BASELINE[name].filter((f) => !files.some(
      (x) => x.path === f));
    assert.deepEqual(stale, [], 'a baseline file is gone: drop it');
  });
}

test('4gx: a technique with no misfit line is found', () => {
  const f = (text) => [{ path: 'a.md', text }];
  assert.deepEqual(withoutFit(f('It fits a hook. Not for a logo.')), []);
  assert.deepEqual(withoutFit(f('It fits a hook.')), ['a.md']);
  assert.deepEqual(withoutFit(f('Use it. Avoid shaking.')), ['a.md']);
});

// ---- 4t: a pack counts as assessed only with a dated, graded run.
// A record is lab/assessed/<pack>-<YYYY-MM-DD>.md with `pack:`, `date:`
// (the file's), `grader:` (not the pack's author) and `score:` lines.
const field = (t, k) => new RegExp(`^${k}: *(.+)$`, 'm').exec(t)?.[1]?.trim();
const MAX_AGE_DAYS = 180;

/** Packs with no good record, and records that are not good. */
export function assessedStatus(dir, packs, today) {
  const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const missing = [], old = [], bad = [];
  for (const pack of packs) {
    const mine = files.map((f) => /^(.+)-(\d{4}-\d\d-\d\d)\.md$/.exec(f))
      .filter((m) => m?.[1] === pack);
    for (const m of mine) {
      const t = fs.readFileSync(`${dir}/${m[0]}`, 'utf8');
      if (field(t, 'pack') !== pack || field(t, 'date') !== m[2]
        || !field(t, 'grader') || !/^\d+(\.\d+)?$/.test(field(t, 'score')
          ?? '')) bad.push(m[0]);
    }
    if (!mine.length) { missing.push(pack); continue; }
    const newest = mine.map((m) => m[2]).sort().pop();
    if ((Date.parse(today) - Date.parse(newest)) / 864e5 > MAX_AGE_DAYS) {
      old.push(pack);
    }
  }
  return { missing, old, bad };
}

// Packs with no graded run when the gate was set (2026-12-17); the number
// may only fall. A new pack must be run and graded before it lands.
const UNASSESSED_PACKS = 60;
// A generated skill that no agent step reads as its own pack has no
// author to grade: judge-standards (LEDGER 4ok), web-blocks (built by
// gen:web-blocks; the lead's ruling, 4t).
const GENERATED_EXEMPT = ['judge-standards', 'web-blocks'];
export const packsIn = (root) => fs.readdirSync(root, { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name !== 'external'
    && !GENERATED_EXEMPT.includes(e.name)
    && fs.existsSync(`${root}/${e.name}/SKILL.md`)).map((e) => e.name);
const packsOnDisk = () => packsIn('skills');

test('4t: a generated pack is exempt by name, a written one is counted',
  () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-'));
    for (const n of ['web-blocks', 'judge-standards', 'copy-pack',
      'web-blocks-notes']) {
      fs.mkdirSync(`${d}/${n}`);
      fs.writeFileSync(`${d}/${n}/SKILL.md`, 'x');
    }
    assert.deepEqual(packsIn(d).sort(), ['copy-pack', 'web-blocks-notes']);
    fs.rmSync(d, { recursive: true });
  });

test('4t: a pack with no graded run, or an old or bad one, is found', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'assessed-'));
  const rec = (pack, date, extra = 'grader: g\nscore: 8.5\n') => fs
    .writeFileSync(`${d}/${pack}-${date}.md`,
      `pack: ${pack}\ndate: ${date}\n${extra}`);
  rec('a', '2026-12-01');
  rec('b', '2026-01-01');
  rec('c', '2026-12-01', 'score: 9\n');
  const s = assessedStatus(d, ['a', 'b', 'c', 'd'], '2026-12-17');
  assert.deepEqual(s, { missing: ['d'], old: ['b'], bad: ['c-2026-12-01.md'] });
  fs.rmSync(d, { recursive: true });
});

test('4t: the repo has no more unassessed packs than on the set day', () => {
  const s = assessedStatus('lab/assessed', packsOnDisk(),
    new Date().toISOString().slice(0, 10));
  assert.deepEqual(s.bad, []);
  assert.deepEqual(s.old, [], 'a graded run is older than 180 days');
  assert.ok(s.missing.length <= UNASSESSED_PACKS,
    `a pack has no graded run: ${s.missing.join(', ')}`);
});
