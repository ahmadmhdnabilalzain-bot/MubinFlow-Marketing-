// The one shared rule reader (LEDGER 5br): an agent that did not write
// the piece reads the service's whole rule sections line by line and
// judges the drafts by meaning. A word found by code is only a note to
// it, and every note is answered. A fault goes back to the writer and
// the same reader reads again; a draft is set aside only when the reader
// says it cannot be corrected, with the reason. A finding that is still
// open blocks the piece.
//
// One reader takes all the drafts of a round at once (12 cards, a
// month's captions). The sections are cached system text, the drafts are
// the message. A mend round rereads only the changed drafts, against the
// batches that held a finding; then one last whole read of what changed.
//
//   readRules({ draft, services, role?, notes?, ask, root? })
//   mendRules({ draft, ..., write(draft, findings) })
//   mendRound({ drafts: [{ id, text, notes? }], ...,
//     write(draft, findings, id), kept? })   kept: the readings' folder
// ask({ system, task, files }) -> { text, model }
import { keptRead } from "./rule-kept.mjs";
import { isOpus, LoopRefusal } from "./gen-loop-config.mjs";
import { readAnswer } from "./gen-loop-answer.mjs";
import { parseRead } from "./rule-answer.mjs";
import { assertWhole, batchesOf, sectionsOf } from "./rule-sections.mjs";
import { withStable } from "./stable-mark.mjs";
import { file, finishTalk, letStand, opening, tellStuck }
  from "./rule-filed.mjs";
import { answerRead, carryRead, closeRead, hearRead, openReads, raiseRead,
  ruledOwed } from "./rule-talks.mjs";
import { MARKETING_TALK_ROUNDS as TALK }
  from '../../packages/contract/src/marketing-rounds.ts';

export { parseRead };
export const ROUNDS = 2;
export const SYSTEM = "Rule read. You did not write this piece. Read the "
  + "numbered rule sections below line by line and judge each draft by "
  + "meaning, in context; a word alone is never a fault. Answer one JSON "
  + 'object: {"findings":[{"file","line","words","why","fix"}],'
  + '"notes":[{"index","breaks":true|false,"why"}],'
  + '"setAside":null or {"reason"}}. file and line name the rule, words '
  + "are copied from the draft. setAside only when the draft cannot be "
  + 'corrected. Given several drafts, answer {"drafts":[{"id",...the '
  + "same keys}]} with one row a draft.";

export const isRuleSystem = (s) => String(s).startsWith("Rule read.");

const noteList = (notes) => notes.length ? `\n\n--- notes from code (not `
  + "faults; answer each) ---\n" + notes.map((n, i) =>
  `${i}. "${n.word}"${n.where ? ` at ${n.where}` : ""}`
    + `${n.why ? `: ${n.why}` : ""}`).join("\n") : "";

const earlierOf = (d) => d.earlier?.length
  ? `\n\n--- your earlier findings ---\n${JSON.stringify(d.earlier)}` : "";

/** The message of one call: the drafts and their notes, nothing else. */
export const messageOf = (drafts) => drafts.map((d) =>
  `--- ${drafts.length > 1 ? `draft ${d.id}` : "the draft"} ---\n${d.text}`
  + noteList(d.notes) + earlierOf(d)).join("\n\n");

async function readBatch(o, ctx, batch, drafts) {
  const asked = [batch.text, messageOf(drafts)];
  return keptRead(o.kept, asked, ctx.seen, () =>
    readAnswer(async (task, read) => {
    const a = await o.ask({ channel: 'rule-read', read,
      system: withStable(SYSTEM, [batch.text]), task,
      files: o.files ?? [] });
    if (!isOpus(a.model)) throw new LoopRefusal(`the rule reader was `
      + `served by ${a.model}`);
    return a.text;
  }, messageOf(drafts), (answer) => parseRead(answer, ctx.files, drafts)));
}

/** The sections opened, cut and proved whole, once for a round. */
function opened(o) {
  const sections = o.sections ?? sectionsOf(o.services,
    { role: o.role, root: o.root });
  const batches = batchesOf(sections, o.batchChars);
  assertWhole(sections, batches);
  const files = new Map(sections.flatMap((s) => s.files)
    .map((f) => [f.path, f.lines]));
  return { batches, files, seen: new Map(),
  meta: { batches: batches.length,
    chars: batches.reduce((n, b) => n + b.text.length, 0),
    sections: sections.map((s) => ({ id: s.id, sha: s.sha, files:
      s.files.map(({ path, sha, lines }) => ({ path, sha, lines })) })) } };
}

/** A note answered in any batch that says it breaks a rule, breaks it. */
const joinNotes = (rows) => rows.length ? rows[0].map((n, i) =>
  rows.map((r) => r[i]).find((x) => x.breaks) ?? n) : [];

/** Reads each batch of `plan` (a batch index -> its drafts) once, and
 * gathers each draft's rows: Map id -> { findings, answers, setAside,
 * hit: batches that held a fault }. */
async function pass(o, ctx, plan) {
  const got = new Map();
  for (const [at, drafts] of plan) {
    const rows = await readBatch(o, ctx, ctx.batches[at], drafts);
    rows.forEach((r, i) => {
      const g = got.get(drafts[i].id) ?? { findings: [], notes: [],
        setAside: null, hit: new Set() };
      g.findings.push(...r.findings);
      g.notes.push(r.notes);
      g.setAside ??= r.setAside;
      if (r.findings.length || r.notes.some((n) => n.breaks)) g.hit.add(at);
      got.set(drafts[i].id, g);
    });
  }
  for (const g of got.values()) g.answers = joinNotes(g.notes);
  return got;
}

const wholePlan = (ctx, drafts) => new Map(drafts.length
  ? ctx.batches.map((_, at) => [at, drafts]) : []);

/** A note the reader says breaks a rule, with no finding to mend, is a
 * fault all the same: it is never dropped. */
const open = (r) => r.findings.length > 0
  || r.answers.some((a) => a.breaks);

/** The drafts this round reads: all but those a waiting ruling settled. */
const live = (state) => [...state.values()].filter((s) => !s.done);

// a draft under a ruling gets the ruled rework alone, never a plain one
const toMend = (state) => live(state).filter((s) =>
  !s.last.setAside && !letStand(s) && !ruledOwed(s) && open(s.last));

/** The writer's new draft, with the ruling's own words where one stands. */
async function mend(o, s, ruling) {
  const found = s.last.findings.length ? s.last.findings
    : s.last.answers.filter((a) => a.breaks);
  const order = ruling && `The ruling, which you follow: ${ruling}`;
  const all = order ? [...found, { why: order, fix: order, words: '' }]
    : found;
  s.draft = { ...s.draft, text: await o.write(s.draft.text, all,
    s.draft.id), earlier: s.last.findings };
  s.rounds += 1;
}

/** One mend round: the writer corrects each open draft, and only those
 * are read again, only against the batches that held their fault; what
 * now stands clear is read whole once more, and then the reader says
 * whether its talk is settled. */
async function mendOnce(o, ctx, state, list, ruled = []) {
  const plan = new Map();
  for (const s of list) {
    const found = s.last.findings.length ? s.last.findings
      : s.last.answers.filter((a) => a.breaks);
    await answerRead(o, s, async () => {
      s.draft = { ...s.draft, text: await o.write(s.draft.text,
        [...found, ...ruled], s.draft.id), earlier: s.last.findings };
      s.rounds += 1;
      await o.save();
    });
    for (const at of s.last.hit) plan.set(at, [...plan.get(at) ?? [],
      s.draft]);
  }
  apply(state, await pass(o, ctx, plan));
  const final = list.filter((s) => !s.last.setAside && !open(s.last))
    .map((s) => s.draft);
  apply(state, await pass(o, ctx, wholePlan(ctx, final)));
  for (const s of list) await hearRead(o, s, !open(s.last));
}

/** The ruled rework of each draft a ruling still waits on. */
async function carryRuled(o, ctx, state) {
  // a draft taken up from file may read clean with its ruling not carried
  for (const s of live(state)) {
    await carryRead(o, s, (order) => mendOnce(o, ctx, state, [s], [{
      file: "the manager's ruling", line: 1, words: "",
      why: `The manager ruled: ${order}`, fix: order }]),
    () => !open(s.last));
  }
}

function apply(state, got) {
  for (const [id, r] of got) {
    const s = state.get(id);
    s.last = r;
    s.history.push({ findings: r.findings });
  }
}

const UNREAD = { findings: [], answers: [], setAside: null };

const recordOf = (ctx, s) => {
  const r = s.last ?? UNREAD;
  const status = r.setAside ? "set-aside"
    // a finding is a rule, never a matter of taste: no ruling lifts it
    : openReads(s.talks) || open(r) ? "blocked" : "clear";
  return { reader: "rule-reader", status, rounds: s.rounds, ...ctx.meta,
    answers: r.answers, findings: r.findings, history: s.history,
    talks: s.talks,
    ...(r.setAside ? { reason: r.setAside } : {}) };
};

/** A round with nowhere to file would lose a held talk: refused before any
 * call. `kept` holds its drafts and talks, `rows` (the job's folder) its
 * held rows, `job` names the order. */
function mustFile(o) {
  const gone = ["kept", "rows", "job"].filter((k) => !o[k]);
  if (gone.length) {
    throw new Error(`the rule read files nowhere: no ${gone.join(", ")}: `
      + "nothing is read or written");
  }
}

/** Reads, mends and reads again every draft of a round. Returns a Map
 * id -> { draft, record }: record.status "clear", "blocked" (a finding
 * still open) or "set-aside" (the reader, with its reason). */
export async function mendRound(given) {
  mustFile(given);
  const ctx = opened(given);
  // `d.talks`: what an earlier record of the draft holds, never dropped
  const state = new Map(given.drafts.map(({ talks, ...d }) => [d.id, {
    rounds: 0, history: [], talks: [...talks ?? []],
    draft: { ...d, notes: d.notes ?? [],
      by: d.by ?? given.role ?? "copywriter" } }]));
  // every turn and every new draft is filed as it is made
  const o = { ...given, save: async () => {
    for (const s of state.values()) file(given.kept, s);
    await given.save?.();
  } };
  for (const s of state.values()) {
    await opening(o, s);
    s.broughtRuled = ruledOwed(s);
  }
  const all = () => live(state).map((s) => s.draft);
  apply(state, await pass(o, ctx, wholePlan(ctx, all())));
  for (const s of toMend(state)) await raiseRead(o, s);
  // a talk left open on a draft that now reads clean: the reader ends it
  for (const s of live(state)) {
    if (!openReads(s.talks) || s.last.setAside
      || open(s.last)) continue;
    await answerRead(o, s);
    await hearRead(o, s, true);
  }
  for (let n = 0; n < TALK && toMend(state).length; n += 1) {
    await mendOnce(o, ctx, state, toMend(state));
  }
  for (const s of state.values()) await closeRead(o, s);
  await carryRuled(o, ctx, state);
  for (const s of live(state)) await finishTalk(o, s);
  for (const s of live(state)) await tellStuck(o, s, open(s.last));
  return new Map([...state].map(([id, s]) => [id,
    { draft: s.draft.text, record: recordOf(ctx, s) }]));
}

/** One draft through the round: { draft, record }. */
export async function mendRules(o) {
  const out = await mendRound({ ...o, drafts: [{ id: "draft",
    text: o.draft, notes: o.notes, talks: o.talks }],
  write: (text, found) => o.write(text, found) });
  return out.get("draft");
}

/** Reads the whole sections once: { findings, answers, setAside,
 * sections, batches, chars }. */
export async function readRules(o) {
  const ctx = opened(o);
  const got = await pass(o, ctx, wholePlan(ctx, [{ id: "draft",
    text: o.draft, notes: o.notes ?? [] }]));
  const { findings, answers, setAside } = got.get("draft");
  return { findings, answers, setAside, ...ctx.meta };
}
