// The `council` step of a website order (LEDGER 4lm steps 3 and 4,
// 4lc): it reads the order's signed intake and brand, reads the website
// knowledge core, runs the council, and only a run that was accepted
// becomes the order's `council-record`, through the same gates as any
// step. A refused council records nothing, so `website-concept` cannot
// start without a real council run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';

register();
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const BENCH = 'docs/references/owner-concepts/gemini-five.md';
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const text = (v) => (typeof v === 'string' ? v : JSON.stringify(v ?? {}));
const uae = (ms) => new Date(ms + 4 * 3600_000).toISOString()
  .replace('Z', '+04:00');

/** The council's statements: each section of the brief is one the
 * concepts may carry (the strategy is written after the council). */
export function statementsOf(brief) {
  const rows = Object.entries(brief ?? {});
  return rows.slice(0, 12).map(([k, v], i) => ({ id: `S${i + 1}`,
    text: `${k}: ${text(v)}`.slice(0, 590) }));
}

/** The council's input from the order: its intake, brand and core. */
export async function councilInput(order, opts) {
  const { marketingReadCouncilCore, marketingReadCouncilFloor } =
    await import('../../packages/runner/src/council-core.ts');
  const own = order.intake?.kind === 'stand-in';
  const file = path.resolve(order.intake.file);
  const signed = own ? null : json(file);
  const brief = own ? fs.readFileSync(file, 'utf8') : text(signed.brief);
  const sector = own ? brief : Object.values(signed.brief ?? {}).join(' ');
  return { job: opts['job-number'] ?? (own ? 'INT-council' : ''),
    brief: brief.slice(0, 60_000),
    ...(signed?.websiteStudy ? { websiteStudy: text(signed.websiteStudy)
      .slice(0, 30_000) } : {}),
    statements: own ? statementsFromText(brief) : statementsOf(signed.brief),
    screens: opts.screens ? json(opts.screens) : [],
    core: marketingReadCouncilCore(root, { sector: sector.slice(0, 2000),
      stage: 'concept' }),
    floor: marketingReadCouncilFloor(root, sector),
    brandSource: order.brand,
    ...(order.logoJob ? { logoJob: order.logoJob } : {}),
    benchReference: fs.readFileSync(path.join(root, BENCH), 'utf8') };
}

/** For a stand-in brief (a text file): its paragraphs are statements. */
function statementsFromText(t) {
  const ps = t.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 20).slice(0, 12);
  return ps.map((p, i) => ({ id: `S${i + 1}`, text: p.slice(0, 590) }));
}

/** The step record of a run (the document comes after, from the
 * run's own record body). */
function recordOf(run, order) {
  const end = Date.now();
  return { artifact: 'council-record', role: 'creative-director',
    kind: 'make', model: run.seats.map((s) => s.model).join(', ').slice(0, 200),
    round: 1, started: uae(end - run.elapsedMs), finished: uae(end),
    files: [], findings: 0, points: [], returns: 0, decidedBy: null,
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
 * product's own (Gemini creative director and two Sonnet seats). */
async function seatsFor(job, opts) {
  if (opts.members) {
    return (await import(path.resolve(opts.members))).councilMembers(job);
  }
  const { marketingCouncilMembers } = await import(
    '../../packages/runner/src/council-members.ts');
  return marketingCouncilMembers(job, { root, dir: opts['run-dir'] });
}

/** The whole step. `deps`: refusals, needsOf (the flow's gates), write,
 * members (the configured list, or a module path in opts.members) and
 * runCouncil (for a test). Returns the run. */
export async function councilCommand(file, opts, deps) {
  const order = deps.read(file);
  const fail = (list) => {
    for (const b of list) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
  };
  if (!order.intake) return fail(['no intake on the order: the council '
    + 'reads the signed intake or the recorded stand-in brief']);
  if (order.records.some((r) => r.artifact === 'council-record')) {
    return fail(['the council has already run for this order']);
  }
  const input = await councilInput(order, opts);
  if (!input.job) return fail(['a client job needs --job-number C-NNNN-JNNN']);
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
  const members = deps.members ?? await seatsFor(input.job, opts);
  const { marketingRunCouncil } = await import(
    '../../packages/marketing/src/marketing/index.ts');
  const run = await (deps.runCouncil ?? marketingRunCouncil)(input, members);
  if (opts.out) fs.writeFileSync(opts.out, JSON.stringify(run, null, 1));
  if (run.status !== 'accepted') {
    return fail([`the council was refused: ${run.refusedWhy}`]);
  }
  const { rec, doc } = await councilRecord(run, order, input);
  const { needs, producer, row } = early;
  const bad = deps.refusals(order, rec, doc, needs, producer, row);
  if (bad.length > 0) return fail(bad);
  order.records.push(rec);
  deps.write(file, order);
  console.log(`RECORDED council-record by ${rec.role} (${run.seats.length} `
    + `members, ${Math.round(run.elapsedMs / 1000)}s, USD ${
      run.costUsd.toFixed(2)})`);
  return run;
}
