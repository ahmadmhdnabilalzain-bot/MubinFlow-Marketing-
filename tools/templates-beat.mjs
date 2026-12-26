process.env.MF_USAGE_SERVICE ??= 'website';
// The template beat check (LEDGER 4oa, 4nt): each of our templates
// (packages/page-templates) is shot at 1440x900 and 390x844 and judged
// blind, by the floor judge's seat (Claude, org/runtime.json, metered),
// beside the HorizonX capture its row names (org/template-pairs.json).
// Verdicts go to org/template-verdicts.json; pictures and the judge's
// answers to lab/w-gap-templates/pairs/.
//   node --import tsx tools/templates-beat.mjs [--template id]
//     [--round 1] [--seed n]
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { meteredSay } from './lib/judge-talk.mjs';
import { noNewPiece, pairTalk, stopIfRuled, versionOf }
  from './lib/pair-talk.mjs';
import { readHeld } from './lib/references.mjs';
import { beatParse, beatTask, beatVerdict, fileVerdict, readVerdicts }
  from './lib/templates-beat.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
export const VERDICTS = J('org/template-verdicts.json');
export const PAIRS = J('org/template-pairs.json');
const JOB = 'INT-templates-beat';

export function parseArgs(argv) {
  const a = { round: 1 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--template', '--round', '--seed'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  a.round = Number(a.round);
  return a;
}

const file = (name, bytes) => ({ name, bytes: new Uint8Array(bytes) });

/** Files the verdict and runs its talk with the maker of the template. */
export async function fileBeat(file, v, say, pictures, theirs = []) {
  const rec = readVerdicts(fs.existsSync(file)
    ? fs.readFileSync(file, 'utf8') : '');
  fs.writeFileSync(file, `${JSON.stringify(fileVerdict(rec, v), null, 1)}\n`);
  return stopIfRuled(await pairTalk(file, v, { job: JOB,
    maker: 'web-developer', say, pictures, rival: { pictures: theirs },
    channel: 'templates-beat', piece: `${v.template}--${v.rival.slug}`,
    words: v.outcome === 'win' ? 'it beats the rival'
      : [v.reasons?.ours, v.reasons?.verdict].flat().filter(Boolean)
        .join(' ') }));
}

/** Our template as two stills, in the pair's settings. */
async function shootOurs(pair, dir) {
  const { marketingTemplateRender } = await import(
    '../packages/page-templates/src/index.ts');
  const { launch } = await import(
    '../packages/page-templates/live/browser.ts');
  const html = marketingTemplateRender(pair.template,
    { preview: true, settings: pair.settings ?? {} }).html;
  const b = await launch();
  // the stills can differ run to run; the page itself says what changed
  const out = Object.assign([], { version: versionOf(html) });
  try {
    for (const [name, w, h] of [['desktop', 1440, 900],
      ['phone', 390, 844]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h },
        deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluate(() => document.querySelectorAll('.mt-rise')
        .forEach((e) => e.classList.add('in')));
      await page.waitForTimeout(1200);
      const f = J(dir, `ours-${name}.png`);
      await page.screenshot({ path: f });
      out.push(file(`ours-${name}.png`, fs.readFileSync(f)));
      await ctx.close();
    }
  } finally { await b.close(); }
  return out;
}

const rivalFiles = (pair) => ['desktop-first.png', 'phone-first.png']
  .map((n) => file(`rival-${n}`, readHeld(root, `lab/w-hx-b/shots/${
    pair.rival.slug}/${n}`)));

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= J('lab/w-gap-templates/jobs');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    './lib/floor-run.mjs');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const cfg = JSON.parse(fs.readFileSync(PAIRS, 'utf8'));
  const pairs = cfg.pairs.filter((p) => !a.template
    || p.template === a.template);
  if (pairs.length === 0) throw new Error('no pair matches');
  const shuffle = shuffler(a.seed === undefined ? undefined
    : Number(a.seed));
  const judge = checkedSeat(async ({ task, files }) => {
    const r = await withUsage({ job: JOB, step: 'beat-check',
      role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
        model: seat, system,
      task, files }));
    return r;
  }, seat);
  for (const p of pairs) {
    const dir = `lab/w-gap-templates/pairs/${p.template}--${
      p.rival.slug}--r${a.round}`;
    fs.mkdirSync(J(dir), { recursive: true });
    const by = { ours: await shootOurs(p, dir), rival: rivalFiles(p) };
    const waits = noNewPiece(VERDICTS, { version: by.ours.version,
      piece: `${p.template}--${p.rival.slug}`, pictures: by.ours });
    if (waits) {
      console.log(`${p.template}: ${waits}`);
      process.exitCode = 1;
      continue;
    }
    const order = shuffle(['ours', 'rival']);
    const blind = (L, who) => by[who].map((f, n) => ({
      name: `${L}-${n + 1}.png`, bytes: f.bytes }));
    const files = { A: blind('A', order[0]), B: blind('B', order[1]) };
    const r = await judge({ task: beatTask({ A: files.A.map((f) => f.name),
      B: files.B.map((f) => f.name) }), files: [...files.A, ...files.B] });
    fs.writeFileSync(J(dir, 'answer.txt'), `${r.model} USD ${r.costUsd}\n`
      + `${r.text}\n`);
    const v = beatVerdict({ pair: p, round: a.round, order,
      answer: beatParse(r.text), model: r.model, costUsd: r.costUsd,
      now: () => new Date().toISOString() });
    v.version = by.ours.version;
    await fileBeat(VERDICTS, v, meteredSay({ job: JOB, step: 'beat-check' }),
      by.ours, by.rival);
    console.log(`${p.template} vs ${p.rival.slug} r${a.round}: `
      + `${v.outcome}; ours ${v.oursOverall} vs ${v.rivalOverall}; falls `
      + `${v.falls.map((f) => `${f.criterion} ${f.ours}<${f.rival}`)
        .join(', ') || 'none'}; USD ${v.costUsd}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
