// The arabic-pass channel on the website copy: every Arabic line the step
// wrote is read by the copywriter in one call. What does not say what was
// meant goes back to the Arabic seat and through the Arabic gate, until
// the copywriter confirms. No copy is delivered before that, first time
// or on a return.
import { liftSeat } from './talk-seats.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { keptJson } from './needed-file.mjs';
import { CONFIRM, verdictFaults } from './arabic-verdict.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { wants } from './scope-languages.mjs';
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { reglossedBody } from './site-copy-gloss.mjs';
import { LEGAL } from './site-facts.mjs';
import { gateGroups, splitPage } from './site-gate-lines.mjs';
import { keyOf, seatRepaired } from './site-seat.mjs';
import { atHome } from './talk-home.mjs';
import { bare, holding } from './same-words.mjs';
import { renewPlace } from './sent-back.mjs';
import { stillHolds } from './talk-state.mjs';
import { RULE_ASK, settle, talkProblems, unsettled }
  from './talks.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { talkSystem } from './talk-system.mjs';
import { quiet } from './talk-quiet.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const WRITER = 'copywriter';
const ARABIC_SEAT = 'arabic-editor';

const MEND = 'You correct Modern Standard Arabic lines of a UAE business '
  + 'website. Each line has `why` it does not say what was meant. Keep '
  + 'every "#", "##" and "---" line. Product names stay in Latin letters. '
  + 'Answer one JSON object {"lines":[{"id","ar"}]}, one for each id.';

/** Every Arabic text the step wrote: [{ id: its path, en, ar }]. */
function pieces(node, at = [], out = []) {
  if (!node || typeof node !== 'object') return out;
  for (const [k, v] of Object.entries(node.text?.ar ?? {})) {
    out.push({ id: [...at, 'text', 'ar', k].join('.'),
      en: node.text.en?.[k], ar: v });
  }
  if (typeof node.ar === 'string') {
    out.push({ id: [...at, 'ar'].join('.'), en: node.en, ar: node.ar });
  }
  for (const [k, v] of Object.entries(node)) {
    // a legal page is the client's own text, never the writer's
    if (k !== 'text' && !LEGAL.test(v?.heading ?? '')) {
      pieces(v, [...at, k], out);
    }
  }
  return out;
}

/** The Arabic the reader has not confirmed: all of it, or what differs
 * from the version that came back. */
const fresh = (body, was) => {
  const said = (p) => JSON.stringify([p.id, p.en, p.ar]);
  const old = new Set(pieces(was).map(said));
  return pieces(body).filter((p) => !old.has(said(p)));
};

function put(body, id, value) {
  const keys = id.split('.');
  const last = keys.pop();
  keys.reduce((o, k) => o[k], body)[last] = value;
}

const marks = (t) => String(t).split('\n')
  .filter((l) => /^\s*(#|---)/.test(l)).length;

/** The mended texts through the Arabic gate, one group each. */
async function gated(ctx, f, sent, said) {
  const groups = sent.map((p, i) => {
    const got = said.find((l) => l.id === p.id).ar.trim();
    const page = splitPage(got, p.en ?? '');
    return { key: `c${i}`, step: `arabic-talk-gate-${i}`, lines: page.lines,
      join: page.join, check: (back) => faultLines(copyFaults(
        { [p.id]: page.join(back) }, f)) };
  });
  const back = await gateGroups(ctx, 'arabic-talk-gate', groups);
  return Object.fromEntries(sent.map((p, i) =>
    [p.id, groups[i].join(back.get(`c${i}`))]));
}

/** A later round is a new step, so the seat is asked again. */
const stepOf = (step, t) => {
  const n = (t?.turns ?? []).filter((x) => x.kind === 'again').length;
  return n ? `${step}-${n + 1}` : step;
};

/** The Arabic seat answers the open lines. */
async function mend(run, t, ruling = '') {
  const { ctx, f, body, kept } = run;
  const now = new Map(pieces(body).map((p) => [p.id, p]));
  const sent = kept.open.map((o) => ({ ...now.get(o.id),
    why: `${o.why} ${ruling}`.trim() }));
  const a = await seatRepaired(ctx, { role: ARABIC_SEAT,
    step: stepOf('arabic-talk-mend', t), system: MEND, facts: f,
    task: JSON.stringify(sent) }, (x) => sent.flatMap((p) => {
    const ar = String(list(x.lines).find((l) => l.id === p.id)?.ar ?? '');
    return ar.trim() && marks(ar) === marks(p.ar) ? []
      : [{ field: 'lines', fault: `${p.id}: is missing or lost a heading` }];
  }));
  const mended = await gated(ctx, f, sent, a.lines);
  for (const [id, ar] of Object.entries(mended)) put(body, id, ar);
  Object.assign(kept.mended, mended);
  return JSON.stringify(mended);
}

/** The writer's own reading: all lines first, then those still open. */
async function reading({ ctx, f, body, kept, first }, t) {
  const open = new Set(kept.open.map((o) => o.id));
  const sent = pieces(body).filter((p) => (open.size ? open.has(p.id)
    : first.some((x) => x.id === p.id)));
  const ids = sent.map((p) => p.id);
  const a = await seatRepaired(ctx, { role: WRITER,
    step: stepOf('arabic-talk-confirm', t), system: CONFIRM, facts: f,
    task: JSON.stringify(sent) },
  (x) => verdictFaults(x, ids));
  kept.open = list(a.open);
  return { settled: a.settled, words: a.words };
}

const FORMS = { rule: ` ${RULE_ASK}`, have: '' };

/** A seat's whole answer to one move of the talk; it must give words. */
const answered = (ctx, f, role, move, task) => seatRepaired(ctx,
  { role, step: `arabic-talk-${move}-${role}`, facts: f, task,
    system: `${talkSystem(role, move)}${FORMS[move]}` },
  (a) => (String(a.words ?? '').trim() ? []
    : [{ field: 'words', fault: 'is empty' }]));

function talkOf(run) {
  const { ctx, f, kept, save, first: lines } = run;
  return { id: `arabic-pass:${run.key}`, channel: 'arabic-pass',
    opener: WRITER, answerer: ARABIC_SEAT, event: 'answerer',
    about: `the Arabic of ${lines.length} lines says what was meant`,
    answer: JSON.stringify(lines), save, read: (t) => reading(run, t),
    material: () => JSON.stringify(pieces(run.body)),
    again: (_open, t) => mend(run, t),
    rule: async (t) => {
      return answered(ctx, f, t.ruler, 'rule',
        JSON.stringify({ turns: t.turns, open: kept.open }));
    },
    act: onNewWork(() => pieces(run.body), async (order, t) => {
      await mend(run, t, `The ruling, which you follow: ${order}`);
    }, { free: true }),
    // a side that says nothing is filed so, and its row can be released
    have: (who, t) => quiet(() => answered(ctx, f, who, 'have',
      `--- the ruling ---\n${t.answer}`)),
    lift: liftSeat(async (role, task) => JSON.stringify(await seatRepaired(
      ctx, { role, step: `arabic-talk-lift-${role}`, facts: f, task,
        system: '' }, () => []))) };
}

/** Each other kept talk of this step, filed again where `close` changes
 * it: a confirmed reading replaces the copy sent back before it, and a
 * refused one takes over its row. */
function others(ctx, mine, close) {
  for (const name of fs.readdirSync(ctx.cacheDir)) {
    if (!/^talk-arabic-.*\.json$/.test(name) || name === mine) continue;
    const at = path.join(ctx.cacheDir, name);
    const kept = keptJson(at, 'kept Arabic talk record',
      { dir: ctx.cacheDir });
    if (kept?.talks && close(kept.talks)) {
      writeAtomic(at, `${JSON.stringify(kept, null, 2)}\n`);
    }
  }
}

/** The key of a kept talk of this step that still holds these very words
 * but for spaces, case and punctuation. */
function refusedKey(ctx, first) {
  if (!fs.existsSync(ctx.cacheDir)) return null;
  for (const name of fs.readdirSync(ctx.cacheDir)) {
    const key = /^talk-arabic-(?!gate-)([\w-]+)\.json$/.exec(name)?.[1];
    const kept = key && keptJson(path.join(ctx.cacheDir, name),
      'kept Arabic talk record', { dir: ctx.cacheDir });
    if (kept?.first && holding(kept.talks)
      && bare(JSON.stringify(kept.first)) === bare(JSON.stringify(first))) {
      return key;
    }
  }
  return null;
}

/** `body` with its Arabic confirmed by the writer; with `was`, the
 * version that came back, only what differs from it is read. The talk is
 * kept in the step's cache, so a run that fails goes on where it
 * stopped. */
export async function confirmArabic(ctx, f, body, was) {
  const first = fresh(body, was);
  if (!wants(f, 'ar') || first.length === 0) return body;
  const own = keyOf(JSON.stringify(first));
  const key = refusedKey(ctx, first) ?? own;
  const file = path.join(ctx.cacheDir, `talk-arabic-${key}.json`);
  const kept = keptJson(file, 'kept Arabic talk record',
    { dir: ctx.cacheDir }) ?? { open: [], mended: {} };
  kept.talks ??= [];
  // what was first handed in, as it was read: a respaced copy of it is it
  kept.first ??= first;
  const read = key === own ? first : kept.first;
  atHome(kept.talks, { ...(ctx.file ? { rows: ctx.file }
    : { dir: ctx.cacheDir }), job: ctx.jobNumber });
  const next = structuredClone(body);
  if (key !== own) {
    for (const p of read) put(next, p.id, p.ar);
  }
  for (const [id, ar] of Object.entries(kept.mended)) put(next, id, ar);
  const save = () => {
    fs.mkdirSync(ctx.cacheDir, { recursive: true });
    writeAtomic(file, `${JSON.stringify(kept, null, 2)}\n`);
  };
  try {
    const done = await settle(kept.talks, talkOf({ ctx, f, kept, save, key,
      first: read, body: next }));
    if (unsettled(done)) throw new Error('the Arabic talk holds');
    // a clean pass: no older talk of the step keeps a row
    others(ctx, path.basename(file), (talks) => renewPlace(talks,
      () => true, done.id, ctx.file, undefined, true));
  } catch (e) {
    for (const t of stillHolds(kept.talks)) {
      others(ctx, path.basename(file), (talks) => renewPlace(talks,
        () => true, t.id, ctx.file));
    }
    const held = talkProblems(kept.talks).join('; ');
    throw new Error(`${e.message}; ${held}`, { cause: e });
  }
  return Object.keys(kept.mended).length === 0 ? next
    : reglossedBody(ctx, f, body, next, `c-${key}`);
}
