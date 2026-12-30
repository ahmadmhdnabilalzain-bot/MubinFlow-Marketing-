// The cases of tools/social-seat-guides.test.mjs, run under tsx: every
// seat of the social order is driven through the real door with the
// model stubbed at its boundary (the claude command line and the
// runner's session). What is printed is what the model received.
import { jobHome } from './job-home.mjs';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { useSpawn } from './claude-spawn.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { readUsage, withUsage } from './usage.mjs';
import { writeBrief } from './social-order-text.mjs';
import { byPieceAgents, withPiece } from './action-steps.mjs';
import { loopWriter } from './social-loop.mjs';
import { ideaChooser } from './social-ideas-first.mjs';
import { buyerReader } from './social-buyer.mjs';
import { strangerReader } from './social-stranger.mjs';
import { designerAgent } from './social-layout-agent.mjs';
import { makeDirections } from './social-directions.mjs';
import { readComment } from './comment-reading.mjs';
import { judgeWishes } from './wish-checks.mjs';
import { screenSeer } from './social-monitors.mjs';
import { drafter } from './social-buyer-profile.mjs';
import { seatsOf } from './social-film-seats.mjs';
import { SONNET }
  from './claude-pair.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seat-guides-'));
process.env.MF_JOBS_ROOT = root;
process.env.MF_GAPS_DIR = path.join(root, 'gaps');
// stubbed calls are no spend: never the repository's ledger
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const MODEL = SONNET;
const ORDER = 'o-seats';
const JOB = 'INT-social-seats';
const sent = [];

// the claude command line: keeps what it is sent, answers one word
useSpawn((_cmd, args) => {
  const p = new EventEmitter();
  p.stdout = new EventEmitter();
  p.stderr = new EventEmitter();
  const alias = args[args.indexOf('--model') + 1];
  // the stable guides ride in the cached system text (call cost): the
  // model receives that and the message
  const file = args.indexOf('--system-prompt-file');
  const system = file >= 0 ? fs.readFileSync(args[file + 1], 'utf8')
    : args[args.indexOf('--system-prompt') + 1];
  p.stdin = Object.assign(new EventEmitter(), { end: (line) => {
    sent.push([system, ...JSON.parse(line).message.content
      .filter((b) => b.text).map((b) => b.text)].join('\n'));
    queueMicrotask(() => {
      p.stdout.emit('data', `${JSON.stringify({ type: 'result',
        result: '[]', session_id: 's', total_cost_usd: 0,
        usage: { input_tokens: 1, output_tokens: 1 },
        modelUsage: { [alias]: {} } })}\n`);
      p.emit('close', 0);
    });
  } });
  return p;
});

const runner = await import('../../packages/runner/src/index.ts');
const session = { run: async (r) => {
  sent.push(`${r.system}\n${r.first}`);
  return { state: 'done', reason: 'finished', costMicros: 0, turns: 1,
    usage: { inputTokens: 1, outputTokens: 1 } };
} };
const agents = byPieceAgents(runner.runnerSocialAgents({ root:
  path.resolve(import.meta.dirname, '../..'),
  session: runner.doorSession(session, { estimateUsd: 0.1 }),
  limits: { maxTurns: 2, maxSeconds: 30, maxCostMicros: 100000 } }));

const brief = { business: 'Qamar Test Bakery', sector: 'bakery',
  offer: 'bread ready by 3 pm', goals: 'orders', tone: 'warm',
  languages: ['en'], positioning: { buyer: { say: 'Office managers' },
    today: [{ say: 'They queue' }], cost: [{ say: 'Lost time' }],
    difference: [{ say: 'Ready by 3 pm' }] } };
writeBrief(root, ORDER, brief, '2026-12-21');
const jobDir = jobHome(root, JOB);
fs.mkdirSync(jobDir, { recursive: true });
const door = (step, role, fn) => withUsage({ job: JOB, step, role,
  order: ORDER, service: 'social-content', root }, fn);

const out = {};
/** One seat: the step of its first call, and the text it received. */
async function seat(name, fn) {
  const from = sent.length;
  const had = readUsage(jobDir).length;
  let error = '';
  // the stub's answer is no real answer: the seat may refuse it
  await fn().catch((e) => { error = String(e.message); });
  const lines = readUsage(jobDir).slice(had)
    .filter((l) => l.outcome !== 'pending' && l.pool);
  out[name] = { error, text: sent[from] ?? '',
    step: lines[0]?.step, guides: lines[0]?.pool.guides ?? null };
}

const piece = (kind, more = {}) => ({ kind, platform: 'instagram',
  day: '2026-12-28', picture: 'Loaves on marble',
  caption: { en: 'Bread by 3 pm.' }, ...more });
for (const [k, p] of [['post', piece('post')],
  ['carousel', piece('carousel')], ['reel', piece('reel', { film: {} })]]) {
  await seat(`repair ${k}`, () => door('social-repair', 'copywriter',
    () => agents.repair(brief, p, ['shorter'])));
  await seat(`revise ${k}`, () => door('social-revise', 'copywriter',
    () => agents.revise(brief, p, 'warmer')));
}
const pics = [{ path: path.join(root, 'p1.png'), mediaType: 'image/png' }];
await seat('senior carousel', () => door('social-seat',
  'creative-director', () => agents.seat(brief, piece('carousel'),
    'creative-director', undefined, pics)));
const writer = byPieceAgents({ write: loopWriter(claudeAsk) });
await seat('write carousel', () => door('social-write', 'copywriter',
  () => writer.write(brief, ['2026-12-28'], 'instagram', '', [],
    ['a carousel'])));
const ideas = { ideas: [] };
await seat('ideas', () => ideaChooser(claudeAsk)({ brief, kind: 'post',
  opening: false, used: [], door: (step, role, fn) => door(step, role,
    () => withPiece(['post'], fn)) }));
// the choice needs ideas: a seat that answers them, then the real one
await seat('idea choice', () => ideaChooser(async (c) => (/<ideas>/.test(
  c.task) ? claudeAsk(c) : { text: JSON.stringify({ ideas: Array.from(
    { length: 4 }, (_, i) => ({ line: `Ready ${i}`, scene: 'A tray '
      + 'arrives at a desk', contrast: 'no queue', difference: 'Ready by '
      + '3 pm', opens: { who: 'buyer', at: 'office' } })) }) }))({ brief,
  kind: 'post', opening: false, used: [],
  door: (step, role, fn) => door(step, role, fn), ...ideas }));
// these cases are about the seats' guides: the maker takes what it is given
const taken = async () => '{"settled":true,"words":"I work from it."}';
await seat('buyer', () => door('social-buyer', 'creative-director',
  () => buyerReader(claudeAsk)({ w: piece('post'),
    positioning: brief.positioning })));
await seat('stranger', () => door('social-stranger', 'creative-director',
  () => strangerReader(claudeAsk)({ w: piece('post') })));
await seat('design post repair', () => door('social-design',
  'graphic-designer', () => withPiece(['post'],
    () => designerAgent(claudeAsk)({ task: 'Lay it out.' }))));
await seat('design post first', () => door('social-design',
  'graphic-designer', () => withPiece(['post'],
    () => designerAgent(claudeAsk)({ task: 'Lay it out.', first: true }))));
await seat('positioning', () => door('social-positioning',
  'marketing-strategist', () => drafter({ ask: claudeAsk, brief, say: taken })(
    { missing: ['buyer'] })));
await seat('direction', () => door('social-direction',
  'marketing-strategist', () => makeDirections({ ask: claudeAsk,
    model: MODEL, brief, say: taken })));
await seat('comment', () => door('comment-read', 'account-manager',
  () => readComment({ ask: claudeAsk, model: MODEL, comment: 'no', told:
    brief, service: 'social' })));
await seat('wish check', () => door('wish-check', 'creative-director',
  () => judgeWishes({ ask: claudeAsk, model: MODEL, piece: piece('post'),
    wishes: [{ id: 'w1', say: 'never a queue' }] })));
await seat('screens', () => door('social-monitors', 'creative-director',
  () => screenSeer(claudeAsk, MODEL)(Buffer.from('x'), 1)));
await seat('lock', () => door('social-lock', 'creative-director',
  () => claudeAsk({ work: 'bench',
    step: 'lock-person', model: MODEL, task: 'Look.' })));
const film = seatsOf({ job: JOB, order: ORDER, piece: 'p3', withUsage:
  (ctx, fn) => withUsage({ ...ctx, root }, fn) });
await seat('film script', () => film.write(claudeAsk)('Write the script.'));
await seat('film reading', () => film.door('social-script-read',
  'creative-director', () => buyerReader(claudeAsk)({ positioning:
    brief.positioning, w: { picture: 'x', film: { shots: [] },
      caption: { en: 'x' } } })));
await seat('unlisted step', () => door('social-new-thing', 'copywriter',
  () => claudeAsk({ work: 'bench', model: MODEL, task: 'Write one line.' })));
await seat('own declaration', () => door('social-repair', 'copywriter',
  () => claudeAsk({ work: 'bench', model: MODEL, task: 'Write.',
    actions: ['client-message'] })));
out.gapsFile = fs.readFileSync(path.join(root, 'gaps', 'gaps.jsonl'),
  'utf8');
useSpawn(null);
console.log(JSON.stringify(out));
