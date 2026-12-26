// The `council` step of a website order (LEDGER 4lm steps 3 and 4,
// 4lc): it reads the order's signed intake and brand, reads the website
// knowledge core, runs the council, and only a run that was accepted
// becomes the order's `council-record`, through the same gates as any
// step. A refused council records nothing, so `website-concept` cannot
// start without a real council run.
import { readCost } from './rule-price.mjs';
import { ownerJudges } from './judge-by.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  floorProblem, liveProblems, orderHash, seededRng, worstLines, writeStamp,
} from './council-gate.mjs';
import { resumable } from './council-resume.mjs';
import { amendedSuite, comingNamed } from './visual-flow-amend.mjs';
import { isCountedGroup } from './counted-group.mjs';
import { orderContext } from './order-context.mjs';
import { leadersContext } from './leaders-context.mjs';
import {
  heldUsd, jobDir, readCap, readUsage,
} from './usage.mjs';
import { isUncapped } from './claude-uncapped.mjs';
import { councilAgain, keepSuperseded, withoutCouncil } from
  './council-redo.mjs';
import { paperPath } from './paper.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const BENCH = 'docs/references/owner-concepts/gemini-five.md';
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const text = (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? {}));
const uae = (ms) => new Date(ms + 4 * 3600_000).toISOString()
  .replace('Z', '+04:00');

/** The council's statements: the strategist's, from the order's signed
 * business read, when it holds at least five (`S<n> ` paragraphs);
 * else each section of the brief is one the concepts may carry. */
export function statementsOf(brief) {
  const rows = Object.entries(brief ?? {});
  return rows.map(([k, v], i) => ({ id: `S${i + 1}`,
    text: `${k}: ${text(v)}` }));
}

/** The brief's sections that record the current site (a rework reads
 * it for facts only, LEDGER 4ih): their keys start `current website`. */
const OLD_SITE = /^current website\b/i;
const withoutOldSite = (t) => t.split(/\n\s*\n/).filter((p) =>
  !OLD_SITE.test(p.trim())).join('\n\n');

/** The family, screens and rework of the order (LEDGER 4ih, 4lc). */
export async function scopeOf(order, opts, signed, brief, screens) {
  const { marketingFamilyOfLines } = await import(
    '../../packages/marketing/src/marketing/index.ts');
  const lines = signed ? signed.brief?.snapshot?.serviceLines
    : /"serviceLines":(\[[^\]]*\])/.exec(brief)?.[1];
  const list = typeof lines === 'string' ? JSON.parse(lines) : lines ?? [];
  const products = marketingFamilyOfLines(list);
  const given = Array.isArray(screens) ? screens : screens.screens ?? [];
  const old = [...(signed?.websiteStudy ? [text(signed.websiteStudy)] : []),
    ...(opts['old-copy'] ?? '').split(',').filter(Boolean).flatMap(
      (f) => oldCopyLines(fs.readFileSync(f, 'utf8')))];
  const rework = order.scenario !== 'upgrade' && (order.ownSite
    || Boolean(signed?.websiteStudy));
  return { screens: given,
    ...(products.length > 1 ? { family: { products,
      screenOf: Array.isArray(screens) ? {} : screens.screenOf ?? {} } }
      : {}),
    ...(rework ? { rework: { oldCopy: old } } : {}) };
}

/** The lines of a current site's copy from a file: the string
 * literals of a script joined, or the lines of a document, as
 * sentences of four words or more. */
export function oldCopyLines(src) {
  const lit = [...src.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g)]
    .map((m) => m[1] ?? m[2]);
  const flat = (lit.length > 20 ? lit.join(' ') : src).replace(/\s+/g, ' ');
  return flat.split(/(?<=[.!?])\s+/).filter((x) => x.split(' ').length >= 4);
}

/** Where the floor guidelines are read from: the repository, or
 * (a trial or a test) --floor-root or MF_FLOOR_ROOT. */
const floorRootOf = (opts) => opts?.['floor-root']
  ?? process.env.MF_FLOOR_ROOT ?? root;

/** The names of the coming-soon products a brief's service lines give:
 * "Legal (coming soon)" or "Coming soon: Legal, F&B". A counted line
 * ("Six sector products (coming soon)") gives none and is a fault,
 * unless the order's amendments name the coming products (`named`). */
function comingNamesOf(lines, named) {
  const names = [];
  for (const l of lines.map(String).filter((x) => /coming soon/i.test(x))) {
    if (isCountedGroup(l)) {
      if (named) continue;
      throw new Error(`the signed brief counts its `
        + `coming-soon products without naming them ("${l.slice(0, 60)}"): `
        + 'ask the client for the names (mistake am-13)');
    }
    const list = /coming soon\s*:\s*(.+)$/i.exec(l)?.[1];
    // only the "(coming soon)" or "- coming soon" tail goes; a hyphen
    // inside a name ("MubinFlow - Legal") stays
    names.push(...(list ? list.split(/,|;|\band\b/) : [l.replace(
      /\s*[(\-\u2013]*\s*coming soon.*$/i, '')]).map((n) => n.trim())
      .filter(Boolean));
  }
  return names;
}

/** The products one hero-stock row names: "MubinFlow - A, B, C" is
 * three products, each with the row's prefix; a single name is itself. */
export function splitProducts(row) {
  const parts = row.split(/,\s*/).map((p) => p.trim()).filter(Boolean);
  const pre = /^(.+? - )/.exec(parts[0] ?? '')?.[1];
  return parts.map((p) => (pre && !p.includes(' - ') ? `${pre}${p}` : p))
    .map((p) => p.slice(0, 60));
}

/** The suite as the order's signed client brief records it: the hero
 * stock (in stock = live, not = live next) and the coming-soon products
 * by name, with the order's amendments applied over it (LEDGER 4py).
 * Never a bare count (am-13): a counted line is a fault unless the
 * amendments name the coming products. Undefined when the brief records
 * no hero stock or nothing is live. */
export function suiteRecordOf(order) {
  const rec = (order.records ?? []).find((r) => r.artifact === 'client-brief'
    && r.files?.[0] && fs.existsSync(r.files[0]));
  if (!rec) return undefined;
  const body = json(rec.files[0]).body ?? {};
  const stock = body.offerAndSalesProcess?.heroStock;
  if (!Array.isArray(stock) || stock.length === 0) return undefined;
  const name = (x) => String(x.product).trim().slice(0, 60);
  const names = (x) => splitProducts(String(x.product));
  const lines = body.snapshot?.serviceLines ?? body.serviceLines ?? [];
  const named = comingNamed(order);
  const { live, next, coming } = amendedSuite({
    live: stock.filter((x) => x.inStock === true).flatMap(names),
    next: stock.filter((x) => x.inStock === false).flatMap(names),
    coming: comingNamesOf(lines, named) }, order);
  return live.length === 0 ? undefined : { live, next, coming,
    ...(coming.length > 0 ? { comingCount: coming.length } : {}) };
}

/** The council's input from the order: its intake, brand and core. */
export async function councilInput(order, opts) {
  const { marketingReadCouncilCore, marketingReadCouncilFloor } =
    await import('../../packages/runner/src/council-core.ts');
  const { marketingStatementsOfRead } = await import(
    '../../packages/marketing/src/marketing/index.ts');
  const own = order.intake?.kind === 'stand-in';
  const file = paperPath(order, order.intake.file);
  const signed = own ? null : json(file);
  const raw = own ? fs.readFileSync(file, 'utf8') : text(signed.brief);
  const scope = await scopeOf(order, opts, signed, raw,
    opts.screens ? json(opts.screens) : []);
  const brief = scope.rework ? withoutOldSite(raw) : raw;
  const sector = own ? brief : Object.values(signed.brief ?? {}).join(' ');
  const said = order.businessRead?.file && fs.existsSync(
    order.businessRead.file) ? marketingStatementsOfRead(fs.readFileSync(
      order.businessRead.file, 'utf8')) : [];
  const own5 = said.length >= 5 ? said : own ? statementsFromText(brief)
    : statementsOf(signed.brief);
  return { job: opts['job-number'] ?? (own ? 'INT-council' : ''),
    brief,
    orderContext: `${leadersContext()}${orderContext(order,
      { rework: Boolean(scope.rework) })}`,
    ...(signed?.websiteStudy && !scope.rework ? { websiteStudy: text(
      signed.websiteStudy) } : {}),
    statements: own5, ...scope,
    ...(suiteRecordOf(order) ? { suiteRecord: suiteRecordOf(order) } : {}),
    core: marketingReadCouncilCore(root, { sector: sector.slice(0, 2000),
      stage: 'concept' }),
    floor: marketingReadCouncilFloor(floorRootOf(opts), sector),
    brandSource: order.brand,
    ...(order.logoJob ? { logoJob: order.logoJob } : {}),
    benchReference: fs.readFileSync(path.join(root, BENCH), 'utf8') };
}

/** Whether the floor guidelines of the order's sector are written
 * (LEDGER 4mj): the step before the council. `rootDir` is the repo. */
export async function floorReady(order, rootDir = floorRootOf()) {
  const { marketingReadCouncilFloor } = await import(
    '../../packages/runner/src/council-core.ts');
  const file = paperPath(order, order.intake?.file ?? './.');
  const own = order.intake?.kind === 'stand-in';
  const sector = !fs.existsSync(file) ? '' : own
    ? fs.readFileSync(file, 'utf8')
    : Object.values(json(file).brief ?? {}).join(' ');
  return floorProblem({ floor: marketingReadCouncilFloor(rootDir,
    sector) }) === null;
}

/** For a stand-in brief (a text file): its paragraphs are statements. */
function statementsFromText(t) {
  const ps = t.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 20);
  return ps.map((p, i) => ({ id: `S${i + 1}`, text: p }));
}

/** The step record of a run (the document comes after, from the
 * run's own record body). */
function recordOf(run, order) {
  const end = Date.now();
  return { artifact: 'council-record', role: 'creative-director',
    kind: 'make', model: run.seats.map((s) => s.model).join(', ').slice(0, 200),
    round: 1, started: uae(end - run.elapsedMs), finished: uae(end),
    files: [], findings: 0, points: [],
    talks: [], returns: 0, decidedBy: null,
    done: true, costUsd: run.costUsd,
    orderFileVersion: order.orderVersion ?? 1 };
}

/** The step record and document of an accepted run. */
export async function councilRecord(run, order, _input) {
  const { marketingCouncilRecordBody } = await import(
    '../../packages/marketing/src/marketing/index.ts');
  return { rec: recordOf(run, order),
    doc: { body: marketingCouncilRecordBody(run) } };
}

/** The seats: a module named by --members (for a trial), else the
 * product's own (an Opus creative director and two Sonnet seats). */
async function seatsFor(job, opts) {
  if (opts.members) {
    return (await import(path.resolve(opts.members))).councilMembers(job);
  }
  const { marketingCouncilMembers } = await import(
    '../../packages/runner/src/council-members.ts');
  return marketingCouncilMembers(job, { root, dir: opts['run-dir'] });
}

/** The managing director's seat, from the same place as the members. */
async function directorFor(job, opts) {
  if (opts.members) {
    return (await import(path.resolve(opts.members))).councilDirector?.(job);
  }
  const { marketingCouncilDirector } = await import(
    '../../packages/runner/src/council-members.ts');
  return marketingCouncilDirector(job, { root, dir: opts['run-dir'] });
}

/** The 4mq gate (council-gate.mjs) with its facts gathered: the
 * run's own input checks, the worst case, the cap of the job. */
function liveProblemsOf(input, members, opts, council) {
  const root = process.env.MF_JOBS_ROOT;
  const dir = root && input.job ? jobDir(root, input.job) : null;
  // LEDGER 4nd: the cap covers the seats that are not Claude only
  const capped = members.filter((m) => !isUncapped(m.vendor));
  return liveProblems({ input, opts, now: Date.now(),
    preflight: council.marketingCouncilPreflight(input, members),
    worst: council.marketingCouncilWorstCase(input, capped),
    cap: dir ? readCap(dir) : null,
    held: dir ? heldUsd(readUsage(dir)) : 0 });
}

/** --preflight: what the live run would cost at worst, seat by seat,
 * and whether the 4mq gate would let it start; nothing is asked. */
function preflight(input, members, opts, council, fail) {
  const worst = council.marketingCouncilWorstCase(input, members);
  console.log('WORST CASE (no call is made):');
  for (const l of worstLines(worst)) console.log(`  ${l}`);
  console.log(`  ${readCost('website', 1, 12000).line}`);
  const held = liveProblemsOf(input, members, opts, council);
  if (held.length === 0) console.log('GATE: a live run may start');
  else fail(held);
  return worst;
}

/** The whole step. `deps`: refusals, needsOf (the flow's gates), write,
 * members (the configured list, or a module path in opts.members) and
 * runCouncil (for a test). Returns the run. */
export async function councilCommand(file, opts, deps) {
  let order = deps.read(file);
  const fail = (list) => {
    for (const b of list) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
  };
  if (!order.intake) return fail(['no intake on the order: the council '
    + 'reads the signed intake or the recorded stand-in brief']);
  const again = councilAgain(order, opts);
  const old = again ? withoutCouncil(order) : undefined;
  if (again) order = old.order;
  else if (order.records.some((r) => r.artifact === 'council-record')) {
    return fail(['the council has already run for this order']);
  }
  const input = await councilInput(order, opts);
  if (!input.job) return fail(['a client job needs --job-number C-NNNN-JNNN']);
  if (input.rework?.oldCopy.length === 0) return fail(['a rework needs the '
    + 'current site\'s copy (--old-copy file,...): without it the code '
    + 'cannot check that no statement or concept quotes it']);
  // every refusal that the order alone decides is read now, before a
  // paid call: a run must never pay and then be refused for an input
  const shell = { rec: recordOf({ seats: [{ model: 'preflight' }],
    elapsedMs: 0, costUsd: 0 }, order) };
  const early = deps.needsOf('council-record', order);
  const first = deps.refusals(order, shell.rec, { preflight: true },
    early.needs, early.producer, early.row);
  if (first.length > 0) {
    return fail(first.map((b) => `${b} (found before any paid call)`));
  }
  const council = await import(
    '../../packages/marketing/src/marketing/index.ts');
  const rehearsal = opts.rehearse !== undefined;
  const injected = deps.members !== undefined;
  let members = deps.members ?? (rehearsal
    ? council.marketingCouncilRehearsalMembers(input)
    : await seatsFor(input.job, opts));
  if (rehearsal && !opts['run-dir']) {
    return fail(['a rehearsal files its stamp in --run-dir: give one']);
  }
  const noFloor = floorProblem(input);
  if (rehearsal && noFloor) console.log(`REFUSED (live run) ${noFloor}`);
  if (opts.preflight !== undefined) {
    return preflight(input, members, opts, council, fail);
  }
  if (!rehearsal && !injected) {
    const held = liveProblemsOf(input, members, opts, council);
    if (held.length > 0) {
      return fail(held.map((b) => `${b} (found before any paid call)`));
    }
  }
  const resume = !rehearsal && opts['run-dir'] && !opts['no-resume']
    ? resumable(members, opts['run-dir']) : null;
  if (resume) members = resume.members;
  const director = rehearsal || injected ? deps.director
    : await directorFor(input.job, opts);
  const run = await (deps.runCouncil ?? council.marketingRunCouncil)(input,
    members, { rng: seededRng(orderHash(input)),
      repair: opts['no-repair'] === undefined, director,
      ownerJudged: ownerJudges(order) });
  if (resume) {
    console.log(`resumed ${resume.stats.hits} answers, asked ${
      resume.stats.asked}`);
  }
  if (opts.out && !rehearsal) {
    fs.writeFileSync(opts.out, JSON.stringify(run, null, 1));
  }
  if (run.status !== 'accepted') {
    return fail([`the council was refused: ${run.refusedWhy}`]);
  }
  const { rec, doc } = await councilRecord(run, order, input);
  const { needs, producer, row } = early;
  const bad = deps.refusals(order, rec, doc, needs, producer, row);
  if (bad.length > 0) return fail(bad);
  if (rehearsal) {
    writeStamp(opts['run-dir'], orderHash(input));
    console.log(`REHEARSAL PASSED: the whole flow, every gate and the `
      + `record step (${run.seats.length} scripted members, USD 0)`);
    return run;
  }
  if (again) {
    keepSuperseded(path.join(path.dirname(file), 'superseded'), old.gone);
  }
  order.councilAmendments = (order.amendments ?? []).length;
  order.records.push(rec);
  // the code's gate (councilProblems) is the council-record's sign-off,
  // and the concept step reads the run it was made from (LEDGER 4lc)
  order.signed = [...new Set([...(order.signed ?? []), 'council-record'])];
  if (opts.out) {
    order.councilRun = { file: path.relative(process.cwd(), opts.out),
      coreHash: run.coreHash };
  }
  deps.write(file, order);
  console.log(`RECORDED council-record by ${rec.role} (${run.seats.length} `
    + `members, ${Math.round(run.elapsedMs / 1000)}s, USD ${
      run.costUsd.toFixed(2)})`);
  return run;
}
