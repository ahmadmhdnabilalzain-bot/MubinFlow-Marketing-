// The account manager's release of a build the manager ruled against
// (org/talk-channels.json, build-compare), and the builds it buys. Only the
// release tool's own turn on the talk is a release: a row that goes because
// a late yes closed its talk is none. A ruling is built on in one round of
// its own, past the repairs (two repairs, then the ruled ones). The round
// stays on the order until a release: no pass refills it. What ends it is
// written at once, and what is held is read from the order at each run.
// one build once both have confirmed it, and a second only where the ruler,
// having seen the first, says no in its own words. `kind` is the
// comparison: build-match or bar-compare.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { MAKER, owedRuling, owedTalk, stillNo } from './build-talk.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { fileHeld, rowGone, rowOn } from './held-file.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { markOf } from './really-changed.mjs';
import { dueAfter } from './talk-due.mjs';

const rowsOf = (ctx, kind) => openRows(ctx.file, ctx.jobNumber)
  .filter((r) => r.matter.startsWith(`${kind}/${MAKER}/`));

/** The releases the release tool has written on the talk `id`. */
const releasesOn = (order, id) => (order.talks ?? []).find((t) =>
  t.id === id)?.turns.filter((x) => x.released).length ?? 0;

const ALONE = ` The site is built again only once the ${MAKER}'s row of this `
  + 'build is answered.';

/** Another seat's row of this comparison buys nothing by itself: it says
 * which row does. */
function othersSay(ctx, kind) {
  for (const r of openRows(ctx.file, ctx.jobNumber)) {
    if (!r.matter.startsWith(`${kind}/`) || r.why.endsWith(ALONE)
      || r.matter.startsWith(`${kind}/${MAKER}/`)) continue;
    changeRows(ctx.file, ctx.jobNumber, r.matter,
      (was) => ({ ...was, why: `${was.why}${ALONE}` }));
  }
}

/** Keeps on the order the builder's row its hold filed, with the releases
 * its talk had then. */
export function rowFiled(ctx, kind) {
  const row = rowsOf(ctx, kind)[0];
  if (row) othersSay(ctx, kind);
  const order = readOrder(ctx.file);
  if (!row || order.releaseRows?.[kind]?.matter === row.matter) return;
  writeOrder(ctx.file, { ...order, releaseRows: { ...order.releaseRows,
    [kind]: { matter: row.matter,
      releases: releasesOn(order, row.matter) } } });
}

/** True where a release not yet taken sends the build back. */
function released(ctx, kind) {
  const order = readOrder(ctx.file);
  const held = order.releaseRows?.[kind];
  return Boolean(ctx.maker && held && !rowsOf(ctx, kind).length
    && releasesOn(order, held.matter) > held.releases
    && owedRuling(order, kind));
}

/** The mark of the built folder by the one rule for "really changed"
 * (really-changed.mjs): text laid out otherwise is the same build. */
export function shownNow(ctx) {
  const order = readOrder(ctx.file);
  const rel = buildRecordOf(order)?.rec.buildDir;
  const dir = rel && path.resolve(path.dirname(ctx.file), rel);
  if (!dir || !fs.existsSync(dir)) return buildOf(order, ctx.file)?.sha256;
  return markOf(fs.readdirSync(dir, { recursive: true }).map(String).sort()
    .filter((f) => fs.statSync(path.join(dir, f)).isFile())
    .map((f) => {
      const bytes = fs.readFileSync(path.join(dir, f));
      return [f, /\.(html?|css|m?js|json|svg|txt)$/i.test(f)
        ? bytes.toString('utf8')
        : createHash('sha256').update(bytes).digest('hex')];
    }));
}

/** The build ruled against, kept under the ruling's own number and print
 * when the ruling is made; every later try is handed this one. `seen`: the
 * ruled build the manager has since said no to. Undefined where no ruling
 * or no build folder is. */
export function keepRefused(ctx, kind, seen = '') {
  const order = readOrder(ctx.file);
  const talk = owedTalk(order, kind);
  const rel = buildRecordOf(order)?.rec.buildDir;
  if (!talk || !rel) return undefined;
  const base = path.dirname(path.resolve(ctx.file));
  const name = createHash('sha256').update(`${talk.id}|${seen}`)
    .digest('hex').slice(0, 12);
  const kept = path.join(base, 'refused', `${name}${seen}`);
  if (!fs.existsSync(kept)) {
    const part = `${kept}.part`;
    fs.rmSync(part, { recursive: true, force: true });
    fs.cpSync(path.resolve(base, rel), part, { recursive: true });
    fs.renameSync(part, kept);
  }
  return kept;
}

export const roundOf = (ctx, kind) =>
  readOrder(ctx.file).releasedRounds?.[kind];

/** True where the order's one round has ended: nothing more is bought
 * until a release. */
export const spentRound = (ctx, kind) => Boolean(roundOf(ctx, kind)?.done);

/** True where the round a release opened runs: its ruler alone talks of
 * it until it ends. */
export const releasedRound = (ctx, kind) => !spentRound(ctx, kind)
  && Boolean(roundOf(ctx, kind)?.released);

/** True while a round runs: a released one, or one on an ordinary ruling
 * for as long as that ruling's talk is still owed. */
export const roundOpen = (ctx, kind) => {
  const round = roundOf(ctx, kind);
  return Boolean(round) && !round.done && (Boolean(round.released)
    || round.on === owedTalk(readOrder(ctx.file), kind)?.id);
};

const roundsWith = (order, kind, round) =>
  ({ ...order.releasedRounds, [kind]: round });

export function keepRound(ctx, kind, round) {
  const order = readOrder(ctx.file);
  writeOrder(ctx.file, { ...order,
    releasedRounds: roundsWith(order, kind, round) });
}

const ended = (round) =>
  ({ ...round, done: true, released: undefined, asks: undefined });

/** The work passed: a round that bought a build is over. */
export function closeRound(ctx, kind) {
  const round = roundOf(ctx, kind);
  if (round && !round.done) keepRound(ctx, kind, ended(round));
}

/** The round is over and the work is not passed. The end, the held row and
 * `also` (what the order is told) are one write; a later run that finds the
 * same writes nothing. `row`: { matter, seat, why }. */
export function endRound(ctx, kind, row, also = {}) {
  const order = readOrder(ctx.file);
  const next = { ...order, ...also, releasedRounds: roundsWith(order, kind,
    ended(roundOf(ctx, kind) ?? { built: 0 })) };
  // the end is of the talk on this matter: a release answers both
  if (row.matter) {
    rowOn(next, { order: ctx.jobNumber, talk: row.matter, owner: 'talk',
      ...row });
  }
  if (JSON.stringify(next) !== JSON.stringify(order)) {
    writeOrder(ctx.file, next);
  }
}

/** True where the round's build shows a visitor nothing new. */
export const unchanged = (ctx, kind) => {
  const round = roundOf(ctx, kind);
  return Boolean(round?.built) && round.seen === shownNow(ctx);
};

/** Asks of the ruler that threw before the order is held. */
const ASKS = 3;

/** The ruler's word on the round's build: { no } ('' for a yes or for
 * silence), or { wait } where the call did not come through. Such an ask is
 * counted and the next waits as the one clock does; after the third the
 * order is held, the Account Manager is told, and it is still asked. */
async function seenBy(ctx, kind, note) {
  const { asks, no } = roundOf(ctx, kind);
  if (no !== undefined) return { no };
  const now = new Date().toISOString();
  if (asks && (Date.parse(now) - Date.parse(asks.first)) / 60_000
    < dueAfter(asks.n - 1)) return { wait: asks.why };
  const t = owedTalk(readOrder(ctx.file), kind);
  try {
    const said = await stillNo(ctx, kind, note);
    if (asks?.n >= ASKS) rowGone(ctx.file, t.id);
    return { no: said };
  } catch (e) {
    const failed = { n: (asks?.n ?? 0) + 1, first: asks?.first ?? now,
      why: `${t.ruler} could not be asked about the changed build: `
        + e.message };
    keepRound(ctx, kind, { ...roundOf(ctx, kind), asks: failed });
    if (failed.n >= ASKS) {
      fileHeld(ctx.file, { order: ctx.jobNumber, matter: t.id,
        seat: t.ruler, talk: t.id, owner: 'talk',
        why: `${kind} is held: ${failed.why}` });
    }
    return { wait: failed.why };
  }
}

/** A release opens a round, unless one is still running: then only what it
 * waited for is asked at once. True where a new one opened. The release is
 * taken in one write: the round, the repairs counted anew under `key`, and
 * what the order was told taken back. */
export function takeRelease(ctx, kind, key) {
  if (!released(ctx, kind)) return false;
  const order = readOrder(ctx.file);
  const was = roundOf(ctx, kind);
  const running = was && !was.done;
  const fresh = !running || !was.released;
  const { [kind]: _gone, ...releaseRows } = order.releaseRows;
  const next = { ...order, releaseRows, releasedRounds: roundsWith(order,
    kind, { ...(running ? was : { built: 0 }), asks: undefined,
      released: true }) };
  if (fresh) {
    next[key] = [...next[key] ?? [], { kind: 'round',
      record: buildRecordOf(order).stamp,
      at: new Date().toISOString() }];
    if (kind === 'build-match') delete next.buildMatchTold;
  }
  writeOrder(ctx.file, next);
  return fresh;
}

/** The round's next build, counted before it is paid for: { words }, or
 * { wait } for the ruler, or {} where nothing more is bought. `note`: what
 * the comparison of the build as it stands says. */
export async function nextInRound(ctx, kind, note) {
  const on = owedTalk(readOrder(ctx.file), kind)?.id;
  const was = roundOf(ctx, kind);
  // one round until it passes or ends: a ruling on the ruled build itself
  // opens no new one
  const round = was ? { ...was, on } : { built: 0, on };
  const ruling = owedRuling(readOrder(ctx.file), kind);
  if (!ruling || round.done || round.built > 1 || unchanged(ctx, kind)) {
    return {};
  }
  if (!round.built) {
    keepRound(ctx, kind, { ...round, built: 1, seen: shownNow(ctx) });
    return { words: ruling };
  }
  const { no, wait } = await seenBy(ctx, kind, note);
  if (wait) return { wait };
  keepRound(ctx, kind, { ...roundOf(ctx, kind), no });
  if (!no) return {};
  keepRound(ctx, kind, { ...roundOf(ctx, kind), built: 2,
    seen: shownNow(ctx), no, asks: undefined });
  return { words: `${ruling} Having seen the changed build: ${no}`,
    seen: '-seen' };
}

/** One build of the round by `build(words)`: { again } what it returned,
 * `over` true where nothing more is bought, `wait` why nothing is yet.
 * Once the round has ended only a release buys another. */
export async function roundBuild(ctx, kind, note, build) {
  const on = owedTalk(readOrder(ctx.file), kind)?.id;
  const was = roundOf(ctx, kind) ?? { built: 0, on };
  if (was.done) return { over: true };
  const { words, wait, seen } = await nextInRound(ctx, kind, note);
  if (wait) return { wait };
  if (!words) return { over: true };
  const again = await build(words, keepRefused(ctx, kind, seen));
  // not connected: the build may still be made later, in a second try
  // the two tries are each ruled build's own
  const unmade = (was.unmadeOf === was.built ? was.unmade : 0) + 1;
  const later = !again.ok && again.code === 'not-connected' && unmade < 2;
  if (later) keepRound(ctx, kind, { ...was, unmade, unmadeOf: was.built });
  return { again, over: !again.ok && !later };
}
