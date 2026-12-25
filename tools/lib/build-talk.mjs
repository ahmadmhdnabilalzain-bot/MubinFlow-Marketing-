// The build-compare channel (org/talk-channels.json): the seat that
// compares a build and the seat that answers for what it found. A build
// handed over is a fact on the talk, nobody's words; the comparing seat's
// own verdict on it is the confirmation. A repair hands over again.
import { buildRecordOf } from './build-folder.mjs';
import { seatModel } from './floor-run.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { ownerJudges } from './judge-by.mjs';
import { raiseNow } from './talk-seats.mjs';
import { HAVE_ASK, settle } from './talks.mjs';
import { withUsage } from './usage.mjs';

export const OPENER = 'creative-director';
export const MAKER = 'web-developer';
const CHANNEL = 'build-compare';
const ready = (kind, stamp) => `Build ${stamp} is ready to compare for ${
  kind}.`;
/** The last build handed over on the talk. */
const handed = (t) => t.turns.findLast((x) => x.kind === 'event')?.text;

const RULE = 'Rule on this talk: the comparing seat and the answering seat '
  + 'did not agree after three rounds. Answer with your decision in a few '
  + 'lines.';
const HAVE = 'Say whether you have this ruling and what you now do. '
  + HAVE_ASK;

const shown = (t) => (t.turns ?? []).map((x) => `${x.by} (${x.kind}): ${
  x.text}`).join('\n');

function seatsOf({ file, jobNumber, deps }) {
  const say = async (role, task) => (await withUsage({ job: jobNumber,
    step: 'talk', role, service: 'website', root: deps.jobsRoot,
    spend: readOrder(file).spend }, () => deps.ask({
    channel: CHANNEL, model: deps.model ?? seatModel(), step: 'talk',
    task }))).text;
  return { rule: (t) => say(t.ruler, `${RULE}\n${shown(t)}`),
    have: (who, t) => say(who, `${HAVE}\n--- the ruling ---\n${t.answer}`) };
}

/** One talk brought up to what is known: the build now, and the verdict
 * of the seat on one build. */
async function one(ctx, talks, save, { kind, to, build, entry }) {
  const open = talks.find((t) => t.channel === CHANNEL && t.to === to
    && t.id.startsWith(`${kind}/`) && t.state !== 'confirmed');
  const why = entry.blame[to];
  const verdict = { record: entry.record, settled: why === undefined,
    words: why ?? entry.holds };
  await settle(talks, { id: open?.id ?? `${kind}/${to}/${entry.record}`,
    channel: CHANNEL, opener: OPENER, answerer: to, event: 'opener',
    // a talk taken up keeps its question; only a new matter states one
    about: ready(kind, entry.record),
    read: async (_t, answer) => (answer === ready(kind, verdict.record)
      ? verdict : null),
    again: async (_words, t) => (handed(t) === ready(kind, build)
      ? null : { event: ready(kind, build) }),
    ...seatsOf(ctx), save });
}

/** Brings the talks of one kind of comparison (`build-match`,
 * `bar-compare`) up to its latest `entry`: { record, holds, blame:
 * { seat: why } }. The owner comparing is a person, not a talk. */
export async function buildTalks(ctx, kind, entry) {
  const order = readOrder(ctx.file);
  if (!entry || ownerJudges(order)) return;
  const build = buildRecordOf(order).stamp;
  const talks = order.talks ?? [];
  const save = () => writeOrder(ctx.file, { ...readOrder(ctx.file), talks });
  const waiting = talks.filter((t) => t.channel === CHANNEL
    && t.id.startsWith(`${kind}/`) && t.state !== 'confirmed');
  const seats = new Set([MAKER, ...Object.keys(entry.blame),
    ...waiting.map((t) => t.to)]);
  for (const to of seats) {
    if (to !== OPENER) await one(ctx, talks, save, { kind, to, build, entry });
  }
}

/** No further build of this kind will be made: every talk still open
 * goes to the manager, who rules. */
export async function buildRuled(ctx, kind, fact) {
  const order = readOrder(ctx.file);
  const talks = order.talks ?? [];
  const save = () => writeOrder(ctx.file, { ...readOrder(ctx.file), talks });
  const open = talks.filter((t) => t.channel === CHANNEL
    && t.id.startsWith(`${kind}/`) && t.state !== 'confirmed');
  for (const t of open) {
    await raiseNow(talks, t.id, { fact, up: seatsOf(ctx), save });
  }
}

/** A build-match entry as the talk reads it. */
export const matched = (m) => m && { record: m.record,
  holds: m.note || 'It matches the approved picture.',
  blame: m.verdict === 'match' ? {}
    : { [MAKER]: m.note || 'It differs from the approved picture.' } };

/** A bar-compare entry as the talk reads it. */
export function ranked(e) {
  if (!e) return e;
  const blame = {};
  for (const r of e.weaker ? e.returns : []) {
    blame[r.seat] = [blame[r.seat], r.why].filter(Boolean).join('; ');
  }
  return { record: e.record, blame,
    holds: e.why ?? 'The comparison names nothing for you to change.' };
}
