process.env.MF_USAGE_SERVICE ??= 'website';
// The interface beat (LEDGER 4oa, 4nh, 4kg): each pair in
// org/interface-pairs.json is the rival's agent-facing piece beside
// ours, made now by the real server over HTTP, judged in two rounds
// (one in each order) by the seat of the web developer's pack. The
// verdict goes to lab/w-gap-mcp/verdicts/<pair>.json.
//   node --import tsx tools/interface-beat.mjs [--pair id] [--seed n]
// MF_JOBS_ROOT defaults to lab/w-gap-mcp/jobs (job INT-interface-beat).
import 'tsx';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { flat } from './lib/horizonx-catalogue.mjs';
import { meteredSay } from './lib/judge-talk.mjs';
import { noNewPiece, pairTalk, stopIfRuled, versionOf }
  from './lib/pair-talk.mjs';
import { keepJson, readKept } from './lib/talks.mjs';
import {
  clip, judgePrompt, normalisePair, orders, overall, parseJudgement,
  rivalFiles, rivalText, unmask, verdictPath,
} from './lib/interface-beat.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
const JOB = 'INT-interface-beat';
const ROLE = 'web-developer';

export function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--pair' || k === '--seed') a[k.slice(2)] = argv[++i];
    else throw new Error(`unknown argument ${k}`);
  }
  return a;
}

const freePort = () => new Promise((ok, no) => {
  const s = net.createServer();
  s.once('error', no);
  s.listen(0, '127.0.0.1', () => {
    const { port } = s.address();
    s.close(() => ok(port));
  });
});

const library = () => import('../packages/library-mcp/src/index.ts');

/** Ours: { text } the judge reads, files fetched from or tools called on
 * the real server, and { version }, the fingerprint of the piece we made:
 * what it publishes, never a live reply to a call. */
export async function oursOf(spec, base, lib = library) {
  if (spec.http) {
    const { marketingGet } = await lib();
    const out = [];
    for (const p of spec.http) {
      const r = await marketingGet(base + p);
      out.push(`=== GET ${p} (${r.status}) ===\n${r.text}`);
    }
    return { text: clip(out.join('\n\n')), version: versionOf(...out) };
  }
  const { marketingConnect } = await lib();
  const c = await marketingConnect(`${base}/mcp`);
  const out = [`=== initialize ===\n${JSON.stringify({
    server: c.getServerVersion(), capabilities: c.getServerCapabilities(),
    instructions: c.getInstructions() }, null, 1)}`];
  if (spec.mcp.list) {
    out.push(`=== tools/list ===\n${JSON.stringify((await c.listTools())
      .tools, null, 1)}`);
  }
  const version = versionOf(...out);
  for (const call of spec.mcp.calls ?? []) {
    const r = await c.callTool(call);
    out.push(`=== tool ${call.name} ${JSON.stringify(call.arguments)} `
      + `===\n${clip(r.content[0].text, 5000)}`);
  }
  await c.close();
  return { text: clip(out.join('\n\n')), version };
}

/** The judge's answer, asked again once when it is not valid JSON. */
async function answer(d, task) {
  let cost = 0;
  for (let i = 0; ; i++) {
    const r = await d.judge({ task });
    cost += r.costUsd;
    try {
      return { j: parseJudgement(r.text), cost, model: r.model,
        text: r.text };
    } catch (e) {
      if (i === 1) throw e;
      console.error(`judge answer refused (${e.message}); asking again`);
    }
  }
}

async function round(d, p, rival, ours, n, oursIsA) {
  const [a, b] = oursIsA ? [ours, rival] : [rival, ours];
  const r = await answer(d, judgePrompt({ what: p.what, a, b }));
  return { round: n, oursIsA, ...unmask(r.j, oursIsA), costUsd: r.cost,
    model: r.model, answer: r.text };
}

/** Files the pair's verdict, keeping its talk, and runs the talk with the
 * maker: the judge's reasons are answered, not only filed. */
export async function fileBeat(file, v, say, ours, theirs = '') {
  const { talks, ruledOn } = readKept(file, {});
  keepJson(file, { ...v, ...(talks ? { talks } : {}),
    ...(ruledOn ? { ruledOn } : {}) });
  const passed = v.outcome === 'ours';
  return stopIfRuled(await pairTalk(file, v, { job: JOB,
    maker: 'web-developer', say, passed, text: ours,
    rival: { text: theirs },
    channel: 'interface-beat', handed: `verdict of ${v.date}`,
    words: passed ? 'the blind judge found ours the better'
      : `the blind judge found: ${v.rounds.map((r) => r.reason)
        .join(' ')}` }));
}

async function judgePair(d, p, claims, base) {
  const rival = rivalText(root, p.rival, claims);
  const { text: ours, version } = await oursOf(p.ours, base);
  const waits = noNewPiece(J(verdictPath(p.id)), { version });
  if (waits) {
    console.log(`${p.id}: ${waits}`);
    process.exitCode = 1;
    return null;
  }
  const [first, second] = orders(d.shuffle);
  const rounds = [await round(d, p, rival, ours, 1, first),
    await round(d, p, rival, ours, 2, second)];
  const v = { pair: p.id, rows: p.rows, date: d.now(), rounds,
    version,
    outcome: overall(rounds), model: rounds[0].model,
    costUsd: rounds.reduce((s, r) => s + r.costUsd, 0) };
  await fileBeat(J(verdictPath(p.id)), v,
    meteredSay({ job: JOB, step: 'interface-beat' }), ours, rival);
  return v;
}

export async function main(argv) {
  const a = parseArgs(argv);
  const cfg = JSON.parse(fs.readFileSync(J('org/interface-pairs.json'),
    'utf8'));
  const pairs = cfg.pairs.map(normalisePair)
    .filter((p) => !a.pair || p.id === a.pair);
  if (!pairs.length) throw new Error('no pair matches');
  await ensureReferences({ pack: [ROLE], pictures: rivalFiles(pairs) });
  process.env.MF_JOBS_ROOT ??= J('lab/w-gap-mcp/jobs');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { checkedSeat, shuffler } = await import('./lib/floor-run.mjs');
  const { marketingListen } = await import(
    '../packages/library-mcp/src/index.ts');
  const seat = JSON.parse(fs.readFileSync(J('org/runtime.json'),
    'utf8')).models[ROLE];
  const { text: system } = buildSystem(ROLE);
  const d = { shuffle: shuffler(a.seed === undefined ? undefined
    : Number(a.seed)), now: () => new Date().toISOString(),
  judge: checkedSeat(async ({ task }) => {
    const r = await withUsage({ job: JOB, step: 'interface-beat',
      role: ROLE }, () => claudeAsk({ channel: 'pair-judge',
        model: seat, system, task }));
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat) };
  const claims = new Map(['c'].flatMap((k) => JSON.parse(fs.readFileSync(
    J(`org/horizonx-catalogue/${k}.json`), 'utf8')))
    .filter((r) => r.id).map((r) => [r.id, r]));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const server = await marketingListen({ baseUrl: base }, port);
  try {
    for (const p of pairs) {
      const v = await judgePair(d, p, claims, base);
      if (!v) continue;
      console.log(`${p.id}: ${v.outcome}; ours ${v.rounds.map((r) => r.ours)
        .join('/')} vs ${v.rounds.map((r) => r.rival).join('/')}; USD `
        + `${v.costUsd.toFixed(3)}`);
    }
  } finally { server.close(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(flat(e.message));
    process.exitCode = 1;
  });
}
