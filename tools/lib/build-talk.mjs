// The build-compare channel (org/talk-channels.json): the seat that
// compares a build and the seat that answers for what it found. The build
// handed over is the answer; the comparing seat's own verdict on it is
// the confirmation. A repair answers again, the next comparison reads it.
import { buildRecordOf } from './build-folder.mjs';
import { ready } from './build-ruled.mjs';
import { seatModel } from './floor-run.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { ownerJudges } from './judge-by.mjs';
import { RULE_FORM, ruling } from './judge-talk.mjs';
import { settle } from './talks.mjs';
import { withUsage } from './usage.mjs';

export const OPENER = 'creative-director';
export const MAKER = 'web-developer';
const CHANNEL = 'build-compare';

const RULE = 'Rule on this talk: the comparing seat and the answering seat '
  + 'did not agree and no round is left.';
const HAVE = 'Say in one line that you have this ruling and what you now do.';

const shown = (t) => (t.turns ?? []).map((x) => `${x.by} (${x.kind}): ${
  x.text}`).join('\n');

function seatsOf({ file, jobNumber, deps }) {
  const say = async (role, task) => (await withUsage({ job: jobNumber,
    step: 'talk', role, service: 'website', root: deps.jobsRoot,
    spend: readOrder(file).spend }, () => deps.ask({
    channel: CHANNEL, model: deps.model ?? seatModel(), step: 'talk',
    task }))).text;
  return { rule: async (t) => ruling(await say(t.ruler,
    `${RULE}${RULE_FORM}\n${shown(t)}`)),
    have: (who, t) => say(who, `${HAVE}\n--- the ruling ---\n${t.answer}`) };
}

/** One talk brought up to what is known: the build now, and the verdict
 * of the seat on one build. */
async function one(ctx, talks, save, { kind, to, build, entry, spent }) {
  // a build the manager has ruled on is not opened again
  if (talks.some((t) => t.to === to && t.id.startsWith(`${kind}/`)
    && t.state === 'confirmed' && t.turns.some((x) => x.kind === 'ruling')
    && t.turns.findLast((x) => x.kind === 'answer')?.text
      === ready(entry.record))) return;
  const open = talks.find((t) => t.channel === CHANNEL && t.to === to
    && t.id.startsWith(`${kind}/`) && t.state !== 'confirmed');
  const why = entry.blame[to];
  const verdict = { record: entry.record, settled: why === undefined,
    words: why ?? entry.holds };
  await settle(talks, { id: open?.id ?? `${kind}/${to}/${entry.record}`,
    spent: spent && why !== undefined,
    channel: CHANNEL, opener: OPENER, answerer: to,
    about: `Does the built site pass ${kind}?`,
    answer: ready(entry.record),
    read: async (_t, answer) => (answer.includes(verdict.record)
      ? verdict : null),
    again: async (_words, t) => (t.turns.findLast((x) => x.kind
      === 'answer').text === ready(build) ? null : ready(build)),
    ...seatsOf(ctx), save });
}

/** Brings the talks of one kind of comparison (`build-match`,
 * `bar-compare`) up to its latest `entry`: { record, holds, blame:
 * { seat: why } }. The owner comparing is a person, not a talk. */
export async function buildTalks(ctx, kind, entry, { spent = false } = {}) {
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
    if (to !== OPENER) await one(ctx, talks, save, { kind, to, build, entry,
      spent });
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
