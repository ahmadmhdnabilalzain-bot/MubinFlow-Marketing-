// A lab order for the story film: our own product facts, the real
// writer draft, stranger and creative director seats, then the studio
// render. No paid picture or video call. Run with --import tsx:
//   MARKETING_SOCIAL_MODEL=claude-sonnet-5-6 node --import tsx \
//     lab/w-motion-story/run.mjs <work folder> [plan|film]
import '../../tools/lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { OWN, openOwnOrder } from '../../tools/lib/social-own-order.mjs';
import { socialOrderWiring } from '../../tools/lib/social-order-wiring.mjs';
import { parsePieces, writerTask } from '../../tools/lib/social-loop.mjs';
import { generateWith } from '../../tools/lib/gen-loop-ports.mjs';
import { strangerReader } from '../../tools/lib/social-stranger.mjs';
import { guidesOfPiece } from '../../tools/lib/social-guides.mjs';
import { claudeAsk } from '../../tools/lib/claude-ask.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const [work, step = 'plan'] = process.argv.slice(2);
// its own order id: the live order's one-use lifts stay untouched
Object.assign(OWN, { client: 'lab-motion-story',
  order: 'lab-motion-story' });
const { client, order } = OWN;
const at = '2026-12-23T06:00:00Z';
const say = (k, v) => console.log(k, JSON.stringify(v));

// no picture is bought: a picture beat gets a picture already on file
const filed = async () => {
  const f = process.env.LAB_PLATE;
  if (!f) throw new Error('set LAB_PLATE to a filed picture');
  return { bytes: fs.readFileSync(f), standIn: false };
};

// what this lab film is to show, part of the brief every seat reads
const DIRECTION = ' For the motion piece: the buyer is the owner or '
  + 'manager of a brokerage. Show the separate systems many run today (a '
  + 'quotation system, a CRM, an ERP) that are not linked, becoming one; '
  + 'then the app the brokerage\'s own customers get; then the name. No '
  + 'emergency and no drama: confident, a little wit. The `picture` is a '
  + 'brokerage office, the manager at the desk. Say insurance things by '
  + 'name (quotes, policies, claims, commissions), and only what the '
  + 'facts say the product does. Five beats only: the three systems '
  + 'apart; what that costs the manager (a pile: one search, files that '
  + 'match it); the same three joining into "MubinFlow - Insurance '
  + 'Brokers", one system and not a link between tools, each row a team '
  + 'and what it works on; the app its individual customers get; the end. '
  + 'No client question and no chat.';
const directed = (b) => ({ ...b, goals: `${b.goals}.${DIRECTION}` });

/** The real copywriter's draft: the loop's own first step. A lab order
 * has no lift, so the loop's review stays held and no Opus runs. */
const write = async (brief, days, platform, _c, winners, forms) => {
  const r = await generateWith({ id: 'social:write', kind: 'social',
    service: 'social', task: writerTask(directed(brief), days, platform, winners,
      forms) }, claudeAsk, {});
  fs.writeFileSync(path.join(work, "raw.txt"), String(r.content ?? r.draft));
  const pieces = parsePieces(r.content ?? r.draft);
  say(r.held ? 'writer draft (review held)' : 'writer', pieces
    .map((p) => p.motion));
  return pieces;
};

async function open() {
  const { fileRecords } = await import(
    '../../packages/worker-service/src/records.ts');
  const { sdkSession, doorSession, runnerSocialAgents } = await import(
    '../../packages/runner/src/index.ts');
  const records = fileRecords(path.join(work, 'records'));
  if (!fs.existsSync(path.join(work, 'records'))) await openOwnOrder(records);
  const model = process.env.MARKETING_SOCIAL_MODEL;
  const real = runnerSocialAgents({ root, model,
    session: doorSession(sdkSession(), { model, estimateUsd: 0.12 }),
    limits: { maxTurns: 12, maxSeconds: 240, maxCostMicros: 400_000 } },
  undefined, guidesOfPiece);
  const logged = (name) => async (b, ...a) => {
    const r = await real[name](directed(b), ...a);
    say(name, name === 'repair' ? { why: a[1], motion: r.motion } : r);
    return r;
  };
  const read = strangerReader(claudeAsk);
  return socialOrderWiring({ records, model, base: path.join(work, 'base'),
    jobsRoot: path.join(work, 'jobs'), pictures: filed, memory: false,
    // no paid call looks at the video: a person does
    describe: async () => ({ text: 'not described in the lab' }),
    agents: { ...real, write, repair: logged('repair'),
      storyboard: logged('storyboard') },
    stranger: async (a) => { const r = await read(a); say('stranger', r);
      return r; } });
}

const { ports } = await open();
const month = { count: OWN.count, firstDay: '2026-12-28',
  mix: OWN.perPeriod };
const file = path.join(work, 'piece.json');
if (step === 'plan') {
  const n = Number(process.env.LAB_PIECE ?? 1);
  const got = await ports.makeNext(client, order, n, at, [], month);
  if (!got.ok) throw new Error(got.message);
  fs.writeFileSync(file, JSON.stringify(got.piece, null, 1));
  console.log(got.piece.script?.en);
} else {
  const p = JSON.parse(fs.readFileSync(file, 'utf8'));
  const made = await ports.makeVideo(client, order, p, p.script);
  say('film', made.film);
}
