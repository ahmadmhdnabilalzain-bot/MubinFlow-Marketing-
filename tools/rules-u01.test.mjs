// Owner rules of unit U01 (LEDGER 4mx): 1a 1b 3f 3j 3m 4e 4ah 4aw 4bx
// 4gh 4gi 4gl 4gm 4hf 4je. Each check is a function; a planted-fault
// test beside the run over the real tree shows it fails when broken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkActingAlone } from './check-org.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(rd(p));
const ORG = json('org/org.json').agents.map((a) => a.id);
const mds = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(
  (e) => (e.isDirectory() ? mds(path.join(dir, e.name))
    : e.name.endsWith('.md') ? [path.join(dir, e.name)] : []));
const skills = () => mds(path.join(ROOT, 'skills')).map((f) => ({
  f: path.relative(ROOT, f), t: fs.readFileSync(f, 'utf8') }));
const agentHead = (id) => rd(`agents/${id}/agent.md`).split('\n---\n')[0];
const packsOf = (id) => [...agentHead(id)
  .matchAll(/- "\.\.\/\.\.\/skills\/([\w-]+)"/g)].map((m) => m[1]);
const holders = (pack) => ORG.filter((id) => packsOf(id).includes(pack));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'u01-'));

// 1a: a brief has the ROLE line at its top, a branch and a report
// target. These older briefs fail and may only be removed from the list.
const OLD_BRIEFS = new Set([
  'README', 'account-manager', 'ai-search', 'build-in-code',
  'client-onboarding', 'code-coverage', 'compliance-findings', 'compliance',
  'copywriter', 'corrections-2026-12-06', 'creative-director',
  'crm-email-specialist', 'cro-specialist', 'ecommerce',
  'final-round-2026-12-06', 'graphic-designer', 'industry-playbooks',
  'links-unit-2', 'managing-director', 'marketing-analyst',
  'marketing-strategist', 'measurement', 'operations-manager', 'p-common',
  'performance-lead', 'platform-specs', 'ppc-specialist', 'project-manager',
  'qf-a2-packs', 'round-63', 'seo-specialist', 'social-media-manager',
  'u-depth-2', 'u-depth-3', 'u-depth-4', 'u-depth-5', 'u-depth-6', 'u-fix-1',
  'u-fix-e2-agents', 'u-fix-e2', 'u-fix-e2r2-agents', 'u-fix-e2r2',
  'u-fix-e2r3-agents', 'u-fix-e2r3', 'u-fix-e2r4', 'uae-market',
  'video-production', 'w-wire-delivery-2', 'web-developer',
].map((n) => `${n}.md`));
export function briefProblems(text) {
  const out = [];
  if (!/^ROLE: WORKER$/m.test(text.split('\n').slice(0, 5).join('\n'))) {
    out.push('no ROLE line');
  }
  if (!/branch/i.test(text)) out.push('no branch');
  if (!/report|send_message/i.test(text)) out.push('no report target');
  return out;
}
// Only the files of the folder are briefs: a subfolder such as
// attachments/ holds material for a brief, not a brief, and the lead's
// own notes are sent to no worker.
export const briefFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.md')
    && e.name !== 'lead-notes.md').map((e) => e.name);
const briefs = () => briefFiles(path.join(ROOT, 'docs/briefs'));

test('1a: attachments are not briefs; a real brief missing a part fails',
  () => {
    const dir = tmp();
    fs.mkdirSync(path.join(dir, 'attachments'));
    fs.writeFileSync(path.join(dir, 'attachments', 'note.md'), 'no role\n');
    fs.writeFileSync(path.join(dir, 'good.md'),
      'ROLE: WORKER\nBranch x. Report to lead.\n');
    fs.writeFileSync(path.join(dir, 'bad.md'),
      'ROLE: WORKER\nBranch x. Nothing else.\n');
    assert.deepEqual(briefFiles(dir).sort(), ['bad.md', 'good.md']);
    const bad = briefFiles(dir).filter((n) => briefProblems(
      fs.readFileSync(path.join(dir, n), 'utf8')).length > 0);
    assert.deepEqual(bad, ['bad.md']);
  });

test('1a: a brief lacking ROLE, branch or report target fails', () => {
  const ok = 'ROLE: WORKER\nBranch x. Report to lead.';
  assert.deepEqual(briefProblems(ok), []);
  assert.deepEqual(briefProblems(ok.replace('ROLE: WORKER', '# B')),
    ['no ROLE line']);
  assert.deepEqual(briefProblems(ok.replace('Branch', 'Path')),
    ['no branch']);
  assert.deepEqual(briefProblems(ok.replace('Report', 'Say')),
    ['no report target']);
});

test('1a: every brief but the listed old ones carries the three', () => {
  const bad = briefs().filter((n) => !OLD_BRIEFS.has(n)
    && briefProblems(rd(`docs/briefs/${n}`)).length > 0);
  assert.deepEqual(bad, []);
  const fixed = [...OLD_BRIEFS].filter((n) => !briefs().includes(n)
    || briefProblems(rd(`docs/briefs/${n}`)).length === 0);
  assert.deepEqual(fixed, [], 'now passes or gone: remove from the list');
});

// 1b: a floor under the judged quality: every agent has at least 15
// question items in evals/, and any recorded graded run averages 4.5 of
// 5 or more (90 of 100, the one pass mark, 4uc). Fresh graded runs are
// paid; the floor reads what is filed.
export function evalProblems(dir, ids, floor = 15) {
  const out = [];
  for (const id of ids) {
    const d = path.join(dir, id);
    const files = fs.existsSync(d) ? fs.readdirSync(d) : [];
    const q = files.filter((f) => f.endsWith('.md')).reduce((n, f) => n
      + (fs.readFileSync(path.join(d, f), 'utf8').match(/^### Q/gm) || [])
        .length, 0);
    if (q < floor) out.push(`evals/${id}: ${q} questions, need ${floor}`);
    for (const f of files.filter((x) => /graded.*\.json$/.test(x))) {
      const g = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
      const mean = g.reduce((s, x) => s + x.score, 0) / g.length;
      if (!(mean >= 4.5)) out.push(`evals/${id}/${f}: mean ${mean} < 4.5`);
    }
  }
  return out;
}

test('1b: every agent has an eval floor; a weak graded run fails', () => {
  assert.deepEqual(evalProblems(path.join(ROOT, 'evals'), ORG), []);
  const d = tmp();
  fs.mkdirSync(path.join(d, 'a'));
  assert.match(evalProblems(d, ['a'])[0], /0 questions/);
  fs.writeFileSync(path.join(d, 'a', 'q.md'), '### Q1\n'.repeat(15));
  assert.deepEqual(evalProblems(d, ['a']), []);
  fs.writeFileSync(path.join(d, 'a', 'graded.json'),
    JSON.stringify([{ score: 2 }, { score: 3 }]));
  assert.match(evalProblems(d, ['a'])[0], /mean 2.5/);
});

// 3f: with --strict (the `validate` script) a pack listed in
// org/packs.json with no folder fails the run.
test('3f: validate-pack --all --strict fails on an absent pack', () => {
  assert.match(json('package.json').scripts.validate, /--all --strict/);
  const real = spawnSync('node', ['tools/validate-pack.mjs', '--all',
    '--strict'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(real.status, 0, real.stdout.slice(-300));
  const d = tmp();
  fs.mkdirSync(path.join(d, 'org'));
  fs.mkdirSync(path.join(d, 'skills'));
  fs.writeFileSync(path.join(d, 'org/packs.json'), JSON.stringify(
    { packs: { ghost: { kind: 'shared' } } }));
  const run = (...a) => spawnSync('node', ['tools/validate-pack.mjs',
    '--all', ...a, '--root', d], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(run('--strict').status, 1, run('--strict').stdout);
  assert.match(run('--strict').stdout, /ABSENT ghost/);
  assert.equal(run().status, 0, 'without --strict an absent pack is listed');
});

// 3j: every role pack carries an "Acting alone" section.
test('3j: a role pack without "Acting alone" fails check-org', () => {
  const packs = json('org/packs.json').packs;
  assert.deepEqual(checkActingAlone(ROOT, packs), []);
  const d = tmp();
  fs.mkdirSync(path.join(d, 'skills/boss'), { recursive: true });
  const f = path.join(d, 'skills/boss/SKILL.md');
  fs.writeFileSync(f, '# Boss\n\n## Router\n');
  assert.equal(checkActingAlone(d, { boss: { kind: 'role' } }).length, 1);
  fs.writeFileSync(f, '# Boss\n\n## Acting alone (level 1)\n');
  assert.deepEqual(checkActingAlone(d, { boss: { kind: 'role' } }), []);
  assert.deepEqual(checkActingAlone(d, { boss: { kind: 'shared' } }), []);
});

// 3m: the five defined words stay defined, and words that blur them
// ("standing approval") appear nowhere in the packs.
const FIVE = ['Sign-off', 'Review', 'Client approval', 'Release',
  'standing release'];
export function wordProblems(handOffs, files) {
  const out = FIVE.filter((w) => !new RegExp(`\\*\\*${w}\\*\\*`)
    .test(handOffs)).map((w) => `hand-offs.md does not define "${w}"`);
  if (!/safe stop/.test(handOffs)) out.push('safe stop is not defined');
  for (const { f, t } of files) {
    if (/standing (approval|sign-off)/i.test(t)) out.push(`${f}: blurred word`);
  }
  return out;
}

test('3m: the five words are defined once and not blurred', () => {
  const h = rd('docs/standards/hand-offs.md');
  assert.deepEqual(wordProblems(h, skills()), []);
  assert.equal(wordProblems(h.replace('**Review**', 'Review'), []).length, 1);
  assert.equal(wordProblems(h, [{ f: 'x.md',
    t: 'a standing approval' }]).length, 1);
});

// 4e: video-editing is attached to the four named agents.
test('4e: video-editing stays with the four content agents', () => {
  const four = ['social-media-manager', 'graphic-designer',
    'creative-director', 'copywriter'];
  assert.deepEqual(four.filter((a) => !holders('video-editing')
    .includes(a)), []);
  assert.ok(json('org/packs.json').packs['video-editing']);
});

// 4ah: the generated studio catalogue is checked by check:all, and
// every agent that holds motion-design also holds the catalogue.
export function reaches(scripts, from, needle, seen = new Set()) {
  if (seen.has(from) || !scripts[from]) return false;
  seen.add(from);
  const cmd = scripts[from];
  if (cmd.includes(needle)) return true;
  return [...cmd.matchAll(/npm run ([\w:-]+)/g)]
    .some((m) => reaches(scripts, m[1], needle, seen));
}

test('4ah: check:all reaches the studio catalogue check', () => {
  const s = json('package.json').scripts;
  assert.ok(reaches(s, 'check:all', 'gen:studio -- --check'));
  const cut = { ...s, 'gen:chks': 'npm run gen:chkp' };
  assert.ok(!reaches(cut, 'check:all', 'gen:studio -- --check'));
  const alone = holders('motion-design');
  assert.ok(alone.length > 0);
  assert.deepEqual(alone.filter((a) => !packsOf(a)
    .includes('studio-catalogue')), []);
});

// 4aw: no tool or code reads a platform against its terms: no scraper
// tool in an agent file, no scraping library in a package, and the
// signed-out Instagram reader is used by nothing but its own package.
const SCRAPER_TOOL = /scrap|crawl|stealth|cookie|captcha|bypass/i;
const SCRAPER_LIB = /puppeteer|selenium|instaloader|apify|snscrape|instagrapi/i;
const srcFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : srcFiles(p);
    return /\.(ts|tsx|mjs)$/.test(e.name) ? [p] : [];
  });
export function scraperProblems({ tools, deps, uses }) {
  return [...tools.filter((t) => SCRAPER_TOOL.test(t))
    .map((t) => `tool ${t}`), ...deps.filter((d) => SCRAPER_LIB.test(d))
    .map((d) => `dependency ${d}`), ...uses.map((u) => `use in ${u}`)];
}
const facts = () => {
  const names = ORG.flatMap((id) => [...agentHead(id).matchAll(
    /type: custom\n\s+name: (\w+)/g)].map((m) => m[1]));
  // a folder with no package.json (a package dropped from the tree whose
  // ignored node_modules stayed behind) is not a package
  const pkgs = fs.readdirSync(path.join(ROOT, 'packages')).filter((p) =>
    fs.existsSync(path.join(ROOT, 'packages', p, 'package.json')))
    .map((p) => json(`packages/${p}/package.json`));
  const deps = pkgs.flatMap((p) => Object.keys({ ...p.dependencies,
    ...p.devDependencies }));
  const src = ['packages', 'apps'].flatMap((d) => srcFiles(
    path.join(ROOT, d))).filter((f) => !/\/(tests?|ig-fetch)\//.test(f));
  const uses = src.filter((f) => /instagramSource\(|enabled: true/.test(
    fs.readFileSync(f, 'utf8')) && /ig-fetch/.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(ROOT, f));
  return { tools: names, deps, uses };
};

test('4aw: no platform scraper tool, library or live use', () => {
  const f = facts();
  assert.ok(f.tools.length > 20);
  assert.deepEqual(scraperProblems(f), []);
  const bad = { tools: ['site_scrape'], deps: ['puppeteer-core'],
    uses: ['packages/x/src/a.ts'] };
  assert.equal(scraperProblems(bad).length, 3);
  assert.match(rd('packages/ig-fetch/src/source.ts'),
    /liveTransport\(o\.enabled === true\)/);
});

// 4bx: every provider with an adapter is either not cleared for client
// work, or has a pack that an agent holds. Adapter files are named for
// their provider, so an adapter for an unrecorded provider fails.
const VENDOR_OF = { hf: 'higgsfield', higgsfield: 'higgsfield',
  eleven: 'elevenlabs', google: 'google', openai: 'openai', fal: 'fal',
  runpod: 'runpod', byteplus: 'byteplus', sync: 'sync' };
const PACK_OF = { fal: 'media-generation', elevenlabs: 'elevenlabs',
  google: 'gemini' };
export function adapterProblems(files, clearance, held) {
  const seen = new Set(files.map((f) => VENDOR_OF[f.replace(
    /^adapter-/, '').split(/[-.]/)[0]]).filter(Boolean));
  const out = files.filter((f) => /^adapter-/.test(f) && !VENDOR_OF[
    f.replace(/^adapter-/, '').split(/[-.]/)[0]]).map((f) => `${f}: unknown`);
  for (const v of seen) {
    const c = clearance[v];
    if (!c) out.push(`${v}: adapter with no clearance record`);
    else if (c.cleared && !held.includes(PACK_OF[v])) {
      out.push(`${v}: cleared for client work, no pack held`);
    }
  }
  return out;
}

test('4bx: each cleared provider adapter has a pack an agent holds', () => {
  const files = fs.readdirSync(path.join(ROOT, 'packages/media-gen/src'));
  const clear = json('org/provider-clearance.json').providers;
  const held = ORG.flatMap(packsOf);
  assert.deepEqual(adapterProblems(files, clear, held), []);
  assert.deepEqual(adapterProblems(files, clear, []).length > 0, true);
  assert.deepEqual(adapterProblems(['adapter-newco.ts'], clear, held),
    ['adapter-newco.ts: unknown']);
  assert.deepEqual(adapterProblems(['sync-x.ts'], {}, []),
    ['sync: adapter with no clearance record']);
  for (const p of ['blender', 'elevenlabs', 'gemini',
    'google-data', 'scrapecreators']) {
    assert.ok(holders(p).length > 0, `${p} held by an agent`);
  }
});

// 4gh: the licence is for the invoice; it never refuses a client.
const LICENCE_REFUSAL = new RegExp('(declin|refus|reject|turn[a-z]* away)'
  + '[^.\\n]{0,60}(outside|not (on|in|covered by)) (the |its )?(trade )?'
  + 'licen[cs]ed? ?(activit|list)', 'i');
export const refusalProblems = (files) => files.filter(
  ({ t }) => LICENCE_REFUSAL.test(t)).map(({ f }) => f);

test('4gh: no pack or agent refuses a client over the licence', () => {
  assert.deepEqual(refusalProblems(skills()), []);
  const agents = ORG.map((id) => ({ f: id, t: rd(`agents/${id}/agent.md`) }));
  assert.deepEqual(refusalProblems(agents), []);
  assert.deepEqual(refusalProblems([{ f: 'x', t: 'We decline work '
    + 'outside the licensed activity.' }]), ['x']);
  assert.match(rd('agents/client-onboarding/agent.md'),
    /trade licence is for the invoice only, never a reason to decline/);
});

// 4gi: nothing goes to the owner and no client is turned away: no pack
// escalates to the owner or operator unless the line states the rule.
const ESCALATE = new RegExp('(escalat|refer|route)\\w*( it| this| them)?'
  + ' to the (operator|owner)(?! of)', 'i');
export function escalationProblems(files) {
  const out = [];
  for (const { f, t } of files) {
    const lines = t.split('\n');
    lines.forEach((l, i) => {
      const near = lines.slice(Math.max(0, i - 1), i + 2).join(' ');
      if (ESCALATE.test(l) && !/\b(nothing|never|not|no|4gi)\b/i.test(near)) {
        out.push(`${f}:${i + 1}`);
      }
    });
  }
  return out;
}

test('4gi: no pack escalates a client matter to the owner', () => {
  assert.deepEqual(escalationProblems(skills()), []);
  assert.deepEqual(escalationProblems([{ f: 'a.md',
    t: 'Escalate it to the owner.' }]), ['a.md:1']);
  assert.deepEqual(escalationProblems([{ f: 'a.md',
    t: 'Nothing is escalated to the owner.' }]), []);
});

// 4gm: access is one Connect click. A pack never tells a client to add
// the agency as a partner, invite it as admin or share a login, except
// in a line that says it is the fallback or forbidden.
const MANUAL = new RegExp('(add (the agency|us)[^.\\n]{0,30}partner'
  + '|invite (the agency|us)\\b[^.\\n]{0,20}admin'
  + '|(add|adds) [^.\\n]{0,40}\\b(the agency|us) as (a )?(Full|admin) user'
  + '|share (your|the) (login|password))', 'i');
export function manualAccessProblems(files) {
  return files.flatMap(({ f, t }) => t.split('\n').flatMap((l, i, all) => {
    const near = all.slice(Math.max(0, i - 1), i + 1).join(' ');
    const excused = /\b(never|only if|not|insists|no\s+Connect button)\b/i;
    return MANUAL.test(l) && !excused.test(near)
      ? [`${f}:${i + 1}`] : [];
  }));
}

test('4gm: packs pin the one-click Connect route', () => {
  assert.deepEqual(manualAccessProblems(skills()), []);
  assert.deepEqual(manualAccessProblems([{ f: 'a.md',
    t: 'Ask the client to add the agency as a partner.' }]), ['a.md:1']);
  assert.deepEqual(manualAccessProblems([{ f: 'b.md',
    t: 'Add the client admin, and the agency as Full user.' }]),
  ['b.md:1']);
  assert.match(rd('skills/client-onboarding/frameworks/setup-meta.md'),
    /default is the app's Connect consent/);
  assert.match(rd('skills/client-onboarding/templates/access-checklist.md'),
    /Connect button/);
});

// 4gl, replaced by 4ul and 4un in the packs: the content service posts
// through the client's connected accounts; the zip is the fallback for an
// item that cannot be connected. The agent text follows 4un.
test('4gl: the content hand-off is a fallback zip (packs, 4ul)', () => {
  const play = rd('skills/social-media-manager/playbooks/'
    + 'content-package-handoff.md').replace(/\s+/g, ' ');
  assert.match(play, /connected accounts/);
  assert.match(play, /Zip it as one file and attach it to the client's/);
  // the shared rule was trimmed to fit: same two services, shorter words
  assert.match(rd('agents/social-media-manager/agent.md').replace(/\s+/g,
    ' '), new RegExp('Social: content \\(16 or 30 a month, each with a '
    + 'story, via connected accounts\\) and ads management \\(no organic '
    + 'posts\\)'));
  const route = json('org/services.json').routes.find(
    (r) => r.id === 'content');
  assert.ok(route && !route.services.includes('paid'));
});

// 4hf (settled by 4le): no timer and no fixed script in the org data:
// the code holds the gates and the agents decide the content.
const TIMER = /"(timeBudget|timeLimit|timebox|deadline|minutes|maxMinutes)"/;
export const timerProblems = (files) => files.filter(
  ({ t }) => TIMER.test(t)).map(({ f }) => f);

test('4hf: no timer in the org flow data or the points code', () => {
  const org = ['org/step-record.json', 'org/services.json',
    ...fs.readdirSync(path.join(ROOT, 'org/lifecycle')).map(
      (n) => `org/lifecycle/${n}`)];
  const files = org.map((f) => ({ f, t: rd(f) }));
  assert.deepEqual(timerProblems(files), []);
  assert.deepEqual(timerProblems([{ f: 'x',
    t: '{"timeBudget": 5}' }]), ['x']);
  const pts = rd('packages/engine/src/marketing/points.ts');
  assert.ok(!/setTimeout|timeBudget|deadline/i.test(pts));
});

// 4je: a capability counts only when the production agent can call it
// through the runner. A role pack that names a caller-restricted tool
// must belong to a role that may call it, or say within three lines
// which role does.
const arr = (f, name) => [...rd(`packages/contract/src/${f}`).match(
  new RegExp(`${name} = \\[([^\\]]*)\\]`))[1].matchAll(/"([\w-]+)"/g)]
  .map((m) => m[1]);
export function callersTable() {
  const t = {};
  for (const m of rd('packages/contract/src/marketing-tools-parts.ts')
    .matchAll(/^ {2}(\w+): \["([\w-]+)"\],/gm)) t[m[1]] = [m[2]];
  t.site_workspace = arr('marketing-tools-workspace.ts',
    'MARKETING_WORKSPACE_CALLERS');
  t.site_check = arr('marketing-tools-check.ts', 'MARKETING_CHECK_CALLERS');
  t.media_make = [...new Set([...rd('packages/contract/src/'
    + 'marketing-tools-make.ts').match(/MARKETING_MAKE_CALLERS = \{([^}]*)\}/
  )[1].matchAll(/"([\w-]+)"/g)].map((m) => m[1]))];
  return t;
}
export function callerProblems(role, files, table) {
  const out = [];
  for (const { f, t } of files) {
    const lines = t.split('\n');
    lines.forEach((l, i) => {
      for (const [tool, who] of Object.entries(table)) {
        if (who.includes(role) || !l.includes(`\`${tool}\``)) continue;
        const near = lines.slice(Math.max(0, i - 3), i + 4).join(' ')
          .toLowerCase();
        if (!who.some((w) => near.includes(w) || near.includes(
          w.replace(/-/g, ' ')))) out.push(`${f}:${i + 1} ${tool}`);
      }
    });
  }
  return out;
}

test('4je: a role pack names only tools its agent may call', () => {
  const table = callersTable();
  assert.ok(Object.keys(table).length >= 8);
  const all = skills();
  for (const id of ORG) {
    const mine = all.filter((x) => x.f.startsWith(`skills/${id}/`));
    assert.deepEqual(callerProblems(id, mine, table), [], id);
  }
  const plant = [{ f: 'skills/copywriter/x.md', t: 'Run `reply_send` now.' }];
  assert.deepEqual(callerProblems('copywriter', plant, table),
    ['skills/copywriter/x.md:1 reply_send']);
  plant[0].t = 'The community manager runs `reply_send`.';
  assert.deepEqual(callerProblems('copywriter', plant, table), []);
});

// 4gj, 4gk: each service is sold on its own, intake is a conversation
// (4lq), property is served again with its permits (4hb). A route
// for UGC and one for SEO alone cannot be added in owned files
// (ROUTE_IDS and SERVICE_IDS are in tools/lib).
const OWNER_LINES = [/Intake is a conversation/,
  /\[4gi, 4qp, 4qz\]/, /\(4gh\)/, /\[4gk, 4hb\]/, /\[4uk, 4ul, 4un,\s4uo\]/,
  /Clinics, finance, food and education give one sector document/];
export function ownerLineProblems(text) {
  const flat = text.replace(/\s+/g, ' ');
  return OWNER_LINES.filter((re) => !re.test(flat)).map(String);
}

test('4gj 4gk: services on their own, straight questions, sectors', () => {
  const routes = json('org/services.json').routes;
  const ids = routes.map((r) => r.id);
  for (const id of ['website', 'logo', 'profile', 'content', 'campaigns',
    'all-in-one']) assert.ok(ids.includes(id), id);
  const by = (id) => routes.find((r) => r.id === id).services;
  assert.ok(!by('content').includes('paid'));
  assert.ok(by('campaigns').includes('paid-social'));
  for (const id of ORG) {
    assert.deepEqual(ownerLineProblems(rd(`agents/${id}/agent.md`)), [], id);
  }
  assert.equal(ownerLineProblems('nothing').length, OWNER_LINES.length);
  const stale = /property is not served|not serve[sd]? property/i;
  assert.deepEqual(skills().filter((x) => stale.test(x.t)), []);
});
