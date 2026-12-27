// The makers of the logo order over the real tools (LEDGER 4kg): the
// logo designer's agent makes and adjusts routes, the business kit is
// built from the signed sheet, the kit's gates and the stranger test
// run, the creative director's seat approves by matter (4rd) and the
// zip is made. Every model call is metered through the usage gateway
// (a job folder with a cap). An order's facts sit in one folder.
import './logo-tsx.mjs';
import { languagesOf } from './social-languages.mjs';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { approve } from './approval-run.mjs';
import { correctSheet } from './logo-correct.mjs';
import { loadApprovals } from './approvals.mjs';
import { makeRoutes } from './logo-routes.mjs';
import { makeKit, slugOf } from './logo-kit.mjs';
import { kitBanFaults, libraryOf } from './logo-ban-adapter.mjs';
import { cardRubric } from './card-ban-rubric.mjs';
import { logoLook } from './seat-eyes.mjs';
import { OFFERED } from './logo-routes.mjs';
import { buildLogoZip } from './logo-zip.mjs';
import { drawRoute } from './logo-routes.mjs';
import { adjustRoute } from './logo-adjust.mjs';
import { fitted } from './lettering-route.mjs';
import { withRivals } from './logo-symbol-rivals.mjs';
import { briefWithProfile } from './client-dossier.mjs';
import { arabicFaults, kitFileFaults } from './logo-open.mjs';
import { colourRows, markColours, SUGGESTED } from './logo-pantone.mjs';
import { folderTalkProblems } from './talk-gate.mjs';
import { talkProblems } from './talks.mjs';
import { writeAtomic } from './atomic-write.mjs';

const ROOT = new URL('../..', import.meta.url).pathname;
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const org = readJson(`${ROOT}org/org.json`);
const AGENTS = org.agents.map((a) => a.id);

/** The client's confirmed brief as the knowledge door reads it (LEDGER
 * 4sk): a signed-off envelope with the client's typed approval, under
 * the jobs root, by order. Called when the client confirms the brief. */
export function writeSignedBrief(root, order, brief, name, date,
  { by = 'account-manager', said = 'Confirmed' } = {}) {
  const dir = path.join(root, order);
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  const env = { artifact: 'client-brief', client: order, version: 1, date,
    author: 'client-onboarding', status: 'signed-off',
    signOff: { by, date },
    clientApproval: { name, role: 'client', date,
      proof: `typed ${said}` } };
  writeAtomic(path.join(dir, 'docs', 'client-brief.json'),
    JSON.stringify({ envelope: env, body: brief }));
  writeAtomic(path.join(dir, 'order.json'),
    JSON.stringify({ orderId: order, amendments: [] }));
}

/** The events and facts of one order, in one folder. */
export function orderStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const f = (n) => path.join(dir, n);
  const get = (n, d) => fs.existsSync(f(n)) ? readJson(f(n)) : d;
  const put = (n, v) => fs.writeFileSync(f(n),
    `${JSON.stringify(v, null, 1)}\n`);
  const save = (rel, bytes) => {
    fs.mkdirSync(path.dirname(f(rel)), { recursive: true });
    fs.writeFileSync(f(rel), bytes);
  };
  const list = async () => get('events.json', []);
  return { dir, get, put, save, events: { orders: async () => ['L1'], list,
    add: async (_c, _o, e) => put('events.json', [...await list(), e]) } };
}

/** The route in a reply, or null. */
/** The client's own pictures, when the order has them (JPEG files). */
export function picturesOf(st) {
  const f = (n) => path.join(st.dir, 'pictures', n);
  const get = (n) => (fs.existsSync(f(n)) ? fs.readFileSync(f(n)) : undefined);
  return { hero: get('hero.jpg') };
}

/** The route the client has now: its pick, with any adjustment. */
export const keepRoute = (st, { id, svg: _s, ...r }) => st.put('overrides.json',
  { ...st.get('overrides.json', {}), [id]: r });

function pickedRoute(st) {
  const o = st.get('overrides.json', {});
  const sets = st.get('sets.json', []);
  const all = sets.flatMap((s) => s.routes);
  const pick = st.get('pick.json', null);
  const base = all.find((r) => r.id === pick?.concept);
  if (!base) throw new Error('no route is picked');
  return { ...base, ...(o[base.id] ?? {}) };
}

export function currentRoute(st) {
  const r = pickedRoute(st);
  return { ...r, svg: drawRoute(r, st.get('sheet.json').tradeName.en) };
}

/** `profile` is the client's one profile (4zq): { records, client }. The
 * routes are made from the form's brief with it in. */
export function makers({ st, ask, seatAsk, readBack, profile, symbols }) {
  const briefed = async () => {
    const brief = st.get('brief.json');
    return profile ? briefWithProfile(profile.records, profile.client,
      brief, { task: 'design' }) : brief;
  };
  const ok = { ok: true };
  const fail = (message) => ({ ok: false, code: 'failed', message });
  return {
    maySpend: async () => st.get('events.json', [])
      .some((e) => e.kind === 'paid') ? { ok: true }
      : { ok: false, reason: 'payment comes first (4rp)' },
    async routes(_c, _o, set) {
      const sets = st.get('sets.json', []);
      const earlier = sets.flatMap((s) => s.routes.map((r) => r.mark))
        .filter((m) => m !== 'symbol');
      const sector = st.get('sheet.json').sector;
      if (!sector) return fail('the sheet records no sector (4ta ruling 8)');
      // a symbol is made only from a picture request (5be)
      if (!symbols) {
        return fail('no picture maker is wired: a symbol is never drawn '
          + 'by code (5be)');
      }
      const r = await makeRoutes({ brief: await briefed(),
        name: st.get('sheet.json').tradeName.en,
        nameAr: st.get('sheet.json').tradeName.ar, set, earlier, ask, sector,
        symbols: { ...await withRivals(symbols, st.dir), taken: sets
          .flatMap((s) => s.routes)
          .map((r) => ({ id: r.id, d: r.symbol.master.d })) } });
      if (!r.ok) {
        st.save(`routes/problems-set${set}.txt`, r.problems.join('\n'));
        return fail(r.problems.join('; '));
      }
      st.put('sets.json', [...sets, { set, routes: r.routes }]);
      for (const x of r.routes) st.save(`routes/set${set}/${x.id}.svg`, x.svg);
      return ok;
    },
    adjust: async (_c, _o, said) => adjustRoute(st, ask, 'feedback.txt', said,
      await withRivals(symbols, st.dir)),
    revise: async (_c, _o, said) => adjustRoute(st, ask, 'revision.txt', said,
      await withRivals(symbols, st.dir)),
    async fix(_c, _o, said) {
      if (said?.length) {
        const r = await correctSheet(st, ask, said);
        if (!r.ok) return r;
      }
      const fixes = st.get('corrections.json', {});
      const sheet = { ...st.get('sheet.json'), ...fixes };
      st.put('sheet.json', sheet);
      return ok;
    },
    async kit() {
      try {
        const fit = await fitted(pickedRoute(st), st.get('sheet.json'),
          { letter: symbols?.letter });
        if (!fit.ok) return fail(fit.faults.join('; '));
        if (fit.changed) keepRoute(st, fit.route);
        const k = await makeKit(currentRoute(st), st.get('sheet.json'),
          picturesOf(st));
        fs.rmSync(path.join(st.dir, 'kit'), { recursive: true, force: true });
        for (const x of k.files) st.save(`kit/${x.path}`, x.bytes);
        st.put('kit-checks.json', k.checks);
        return { ok: true,
          languages: languagesOf(st.get('sheet.json')) };
      } catch (e) { return fail(e.message); }
    },
    gates: async () => gates(st, readBack),
    // a ruling on the kit: the designer changes the route and builds again
    async approve(_c, o) {
      return approveKit(st, seatAsk, o, async (_artifact, why) => {
        const r = await adjustRoute(st, ask, 'ruling.txt', why,
          await withRivals(symbols, st.dir));
        const k = r.ok ? await this.kit() : r;
        if (!k.ok) throw new Error(k.message);
      });
    },
    async deliver() {
      // the zip is made only on the client's own pick and payment (4kv)
      const kinds = st.get('events.json', []).map((e) => e.kind);
      if (!kinds.includes('paid') || !kinds.includes('picked')) {
        return fail('the client has not picked a logo and paid (4kv)');
      }
      const open = folderTalkProblems(st.dir);
      if (open.length) return fail(open.join('; '));
      const files = listKit(st.dir);
      // every file is opened and looked at before the client gets it
      const faults = await openFaults(st.get('sheet.json'), files,
        pickedRoute(st));
      if (faults.length) return fail(faults.join('; '));
      const sheet = st.get('sheet.json');
      const z = buildLogoZip(sheet.tradeName.en, files,
        languagesOf(sheet));
      st.save('delivery/logo-kit.zip', z.bytes);
      st.put('delivery/listing.json', { sha256: z.sha256, files: z.listing });
      return ok;
    },
  };
}

async function openFaults(sheet, files, route) {
  const ar = languagesOf(sheet).includes('ar') && sheet.tradeName.ar;
  return [...await kitFileFaults(files), ...ar ? await arabicFaults(files,
    slugOf(sheet.tradeName.en), ar, { drawn: Boolean(route.lettering?.ar) })
    : []];
}

export function listKit(dir) {
  const root = path.join(dir, 'kit');
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push({ path: path.relative(root, p),
        bytes: fs.readFileSync(p) });
    }
  };
  walk(root);
  return out;
}

const ST = await import(new URL(
  '../../packages/stranger-test/src/index.ts', import.meta.url).href);
/** A lockup's name is read back from 24 pixels high: the kit states a
 * larger minimum for a lockup, and no reader can take a whole name at
 * 16 pixels. The smaller sizes are held by the silhouette check. */
export const READ_SIZES = [24, 32, 64, 256];

/** The kit's own checks, then the stranger test on the picked logo:
 * silhouette, confusion with generic marks and the name read back (the
 * reader is injected). The blind viewers need a model session that is
 * not wired: that check is recorded as not run. */
/** The logo bans (4ta) over the built kit: every fault, none hidden. */
async function bansOf(st) {
  const sheet = st.get('sheet.json');
  return kitBanFaults(listKit(st.dir), currentRoute(st), sheet,
    slugOf(sheet.tradeName.en), { library: libraryOf(OFFERED
      .map((l) => l.id)) });
}

async function gates(st, readBack) {
  const checks = st.get('kit-checks.json', []);
  const bad = checks.filter((c) => !c.ok);
  const b = st.get('brief.json');
  const name = st.get('sheet.json').tradeName.en;
  const svg = currentRoute(st).svg;
  const brief = { name, sector: 'cafe', feelings: [String(b.feel ?? 'warm')],
    lang: 'en' };
  const found = [await ST.silhouetteCheck(svg),
    await ST.confusionCheck(svg), await ST.readBackCheck(svg, brief,
      readBack, READ_SIZES)];
  // a missing Pantone leaves its row out: it never fails an order (the
  // route check asked for every one before the client saw the route)
  const bans = (await bansOf(st)).filter((f) => !/^ban-74 pantone/.test(f));
  const route = currentRoute(st);
  st.put('gates.json', { kitChecks: checks.length, stranger: found,
    logoBans: bans, pantone: { note: SUGGESTED, rows: colourRows(
      markColours(route, name), route.spec) } });
  const failed = [...bad.map((c) => `kit: ${c.name}`), ...bans.map(
    (f) => `logo bans (4ta): ${f}`), ...found
    .filter((c) => c.verdict === 'failed').map((c) => `${c.id}: ${c.summary}`)];
  return failed.length ? { ok: false, code: 'failed',
    message: failed.join('; ') } : { ok: true };
}

/** What the kit is now: every file of it. */
const kitMark = (st) => listKit(st.dir).map((f) => [f.path,
  createHash('sha256').update(f.bytes).digest('hex')]);

async function approveKit(st, seatAsk, order, rework) {
  const talks = st.get('talks.json', []);
  const r = await approve({ artifact: 'business-kit', order,
    matrix: loadApprovals(ROOT), agents: AGENTS,
    // the seat sees the sheet and the applications, as pictures
    ask: async (q) => seatAsk({ ...q, rubric: cardRubric(),
      files: await logoLook(path.join(st.dir, 'kit')) }, st),
    maker: 'logo-designer', rework, work: () => kitMark(st), talks,
    heldAt: { dir: st.dir },
    save: () => st.put('talks.json', talks) });
  st.put('approval.json', r);
  // (b) no kit is passed on while a talk on it is open
  const open = talkProblems(talks);
  if (r.status !== 'signed-off' || open.length) {
    return { ok: false, code: 'failed',
      message: open.join('; ') || `held at ${r.by}`,
      ...(r.status === 'held'
        ? { stopped: { matter: 'business-kit', seat: r.by } } : {}) };
  }
  return { ok: true };
}
