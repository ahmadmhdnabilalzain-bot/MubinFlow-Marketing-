// The Arabic gate as the website documents call it (W-SITE-DOCS). The
// gate's writer answers one line per id, so a page goes to it one line
// each and is put together here, its "#", "##", "---" and blank lines
// kept by code. An approved answer is kept on disk: a restart pays the
// two Arabic seats nothing twice.
import fs from 'node:fs';
import path from 'node:path';
import { writerGate } from './arabic-talk.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { placeGone } from './held-file.mjs';
import { keyOf, seatRepaired } from './site-seat.mjs';
import { gatedAgain } from './site-gate-again.mjs';
import { engineFaults } from './site-engine-check.mjs';

const ARABIC = /[\u0600-\u06FF]/;
const MARK = /^\s*(?:(?:#{1,3}|[-*])\s+)?/;

const recordFile = (ctx, step, lines) => {
  const file = path.join(ctx.cacheDir,
    `gate-${step}-${keyOf(JSON.stringify(lines))}.json`);
  ctx.gateRecords?.add(path.basename(file, '.json'));
  return file;
};
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const keep = (ctx, file, lines) => {
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  writeAtomic(file, `${JSON.stringify(lines, null, 2)}\n`);
};

const QUOTED = 'Quoted in our style sheet as a term never to be used. '
  + 'Not copy: keep it exactly, correct only a misspelling. Meaning: ';
/** Alef, ya and ta marbuta variants and vowel marks are spelling. */
const skeleton = (t) => String(t).trim().replace(/[\u064B-\u0652]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

/** An abbreviation in brackets stays out of the meaning: the gate asks
 * for every English code to stand in the Arabic too. */
const meaning = (en) => String(en ?? '').replace(/\s*\([A-Z]{2,}\)/g, '');

const asSent = ({ quoted, ...l }) => (quoted
  ? { ...l, en: `${QUOTED}${meaning(l.en)}` } : l);

/** Where a first answer waits for its second gate. */
function firstAnswer(ctx, step, sent) {
  if (!ctx.cacheDir) return undefined;
  const file = path.join(ctx.cacheDir,
    `first-${step}-${keyOf(JSON.stringify(sent))}.json`);
  return {
    read: () => (fs.existsSync(file) ? read(file) : null),
    write: (value) => keep(ctx, file, value),
    drop: () => fs.rmSync(file, { force: true }),
  };
}

/** The seats of an arabic-pass talk, as the website documents call. */
export const siteSay = (ctx) => async (role, move, task, t) => {
  const plain = move === 'rule' || move === 'have';
  const a = await seatRepaired(ctx, { role, task, facts: null,
    step: `arabic-talk-wrote-${move}-${role}-${t?.turns.length ?? 0}`,
    system: plain ? TALK_FORM[move]
      : 'Answer with the JSON object asked for, nothing else.' }, () => []);
  return plain ? a : JSON.stringify(a);
};

/** One gate call for `lines`; a quoted term replaced is left out. */
async function ask(ctx, lines, step) {
  const known = lines.filter((l) => l.quoted).map((l) => l.ar);
  const sent = lines.map(asSent);
  const bad = engineFaults(sent);
  if (bad.length > 0) throw new Error(`${step}: a line cannot pass the `
    + `free check, so no gate is paid: ${bad.join('; ')}`);
  const twice = (l, s, o) => gatedAgain(ctx.pageGate, l, s, o,
    firstAnswer(ctx, step, l));
  // the writer answers a refusal; where nothing else reads the lines
  // later (`confirmChanges`), a change too
  const gate = !ctx.cacheDir ? twice : writerGate(twice, () => ({
    dir: ctx.cacheDir, changes: Boolean(ctx.confirmChanges),
    order: ctx.file, job: ctx.jobNumber, piece: step,
    say: siteSay(ctx) }));
  const r = await gate(sent, step, { known });
  if (!r.approved) throw new Error(`${step}: held by the Arabic gate: ${
    r.heldBecause ?? 'not approved'}`);
  const back = new Map((r.lines ?? lines).map((l) => [l.id, l.ar]));
  // a line the gate dropped stays dropped: the check must see it
  return lines.filter((l) => back.has(l.id)).map((l) => ({ ...l,
    ar: back.get(l.id),
    replaced: l.quoted && skeleton(back.get(l.id)) !== skeleton(l.ar) }));
}

/** The ids a fault names: "id: ..." or "line id ...". */
const named = (faults, lines) => lines.filter((l) => faults.some((f) =>
  f.startsWith(`${l.id}:`) || f.startsWith(`line ${l.id} `)));

/** A broken line falls back to its own text and is asked again alone;
 * the other lines keep their pass. */
async function held(ctx, step, lines, check) {
  const first = await ask(ctx, lines, step);
  const clean = (rows) => rows.map(({ quoted, replaced, ...l }) => l);
  const faults = check(clean(first));
  const broken = lines.filter((l) => first.some((x) => x.id === l.id
    && x.replaced) || !first.some((x) => x.id === l.id)
    || named(faults, lines).includes(l));
  if (broken.length === 0) return { out: clean(first), faults };
  const again = new Map((await ask(ctx, broken, step))
    .map((l) => [l.id, l]));
  const had = new Map(first.map((l) => [l.id, l]));
  const out = clean(lines.map((l) => again.get(l.id) ?? had.get(l.id))
    .filter(Boolean));
  const lost = [...again.values()].filter((l) => l.replaced)
    .map((l) => `line ${l.id} was replaced`);
  return { out, faults: [...lost, ...check(out)] };
}

/** `step`'s document passed whole: no line of it, kept, moved or
 * dropped, holds the order any more. */
const passedWhole = (ctx, step) => placeGone(ctx.file ?? ctx.cacheDir,
  step, () => true);

/** The gate's lines once they pass `check`; throws when they do not. */
async function asked(ctx, step, lines, check) {
  const { out, faults } = await held(ctx, step, lines, check);
  if (faults.length > 0) throw new Error(`${step}: the Arabic gate's `
    + `rewrite broke the page: ${faults.join('; ')}`);
  return out;
}

/** The gate's lines for `lines`, kept once they pass `check`. A line
 * marked `quoted` is a term, not copy. */
export async function gateOnce(ctx, step, lines, check = () => []) {
  const file = recordFile(ctx, step, lines);
  if (fs.existsSync(file)) return read(file);
  const out = await asked(ctx, step, lines, check);
  passedWhole(ctx, step);
  keep(ctx, file, out);
  return out;
}

const own = (all, { key }) => all.filter((l) => l.id.startsWith(`${key}.`))
  .map((l) => ({ ...l, id: l.id.slice(key.length + 1) }));

/** A group's fault under the ids of the shared call, so the line it
 * names is the one asked again. */
const faultOf = (g, fault) => {
  const l = g.lines.find((x) => named([fault], [x]).length > 0);
  return l ? fault.replace(l.id, `${g.key}.${l.id}`) : `${g.key}: ${fault}`;
};

/** One group's lines as the check reads them: an approved line as it
 * was, a sent one as the gate answered it (a dropped one stays dropped). */
function merged(g, out, approved) {
  const got = new Map(own(out, g).map((l) => [l.id, l]));
  return g.lines.flatMap((l) => {
    if (approved.has(l.ar)) return [l];
    return got.has(l.id) ? [got.get(l.id)] : [];
  });
}

/** The new lines of every due group in one call, and each group's own
 * faults. */
async function judged(ctx, step, due) {
  const approved = ctx.approved ?? new Set();
  const sent = due.flatMap((g) => g.lines.filter((l) => !approved.has(l.ar))
    .map((l) => ({ ...l, id: `${g.key}.${l.id}` })));
  const faultsIn = (g, back) => g.check(merged(g, back, approved));
  const { out, faults } = sent.length === 0 ? { out: [], faults: [] }
    : await held(ctx, step, sent, (back) => due.flatMap((g) =>
      faultsIn(g, back).map((fault) => faultOf(g, fault))));
  return due.map((g) => ({ g, lines: merged(g, out, approved),
    faults: [...faults.filter((x) => x.startsWith(`line ${g.key}.`)),
      ...faultsIn(g, out)] }));
}

/** Several texts in one gate call: a gate call costs far more than a
 * line, so pages share one. `groups`: [{ key, step, lines, check }],
 * each kept by its own text, so only what changed is sent again; a line
 * in `ctx.approved` passed an earlier gate and is not sent. A group that
 * passes is kept even when another fails. A Map of key to lines. */
export async function gateGroups(ctx, step, groups) {
  const filed = groups.map((g) => ({ ...g,
    file: recordFile(ctx, g.step, g.lines) }));
  // a kept answer is read by today's rules: a new rule asks again
  const due = filed.filter((g) => !fs.existsSync(g.file)
    || g.check(read(g.file)).length > 0);
  const failed = [];
  for (const r of due.length ? await judged(ctx, step, due) : []) {
    if (r.faults.length === 0) keep(ctx, r.g.file, r.lines);
    else failed.push(...r.faults.map((x) => faultOf(r.g, x)));
  }
  if (failed.length > 0) throw new Error(`${step}: the Arabic gate's `
    + `rewrite broke the page: ${failed.join('; ')}`);
  passedWhole(ctx, step);
  return new Map(filed.map((g) => [g.key, read(g.file)]));
}

const textLines = (text) => String(text).split('\n')
  .map((raw, at) => ({ at, mark: MARK.exec(raw)[0],
    text: raw.replace(MARK, '').trim() }));

const textsIn = (v) => {
  if (typeof v === 'string') return [v];
  return v && typeof v === 'object' ? Object.values(v).flatMap(textsIn) : [];
};

/** Every Arabic line of a filed document, as the gate reads lines. */
export const arabicLinesOf = (body) => new Set(textsIn(body)
  .flatMap((t) => [t.trim(), ...textLines(t).map((r) => r.text)])
  .filter((t) => ARABIC.test(t)));

/** A page's lines as the gate is sent them: its text, then `ids`. */
export function pageLines(en, ar, ids) {
  const page = splitPage(ar.arabic ?? '', en.english ?? '');
  return { page, lines: [...page.lines, ...ids.filter((id) => ar[id])
    .map((id) => ({ id, ar: ar[id] }))] };
}

/** A page's Arabic as gate lines, and how to put the answer back. */
export function splitPage(arabic, english) {
  const rows = textLines(arabic);
  const en = textLines(english).filter((r) => r.text);
  const ar = rows.filter((r) => r.text);
  const sent = rows.filter((r) => ARABIC.test(r.text));
  const lines = sent.map((r) => ({ id: `arabic-${r.at}`, ar: r.text,
    en: en.length === ar.length ? en[ar.indexOf(r)].text : undefined }));
  const join = (back) => {
    const by = new Map(back.map((l) => [l.id, l.ar]));
    const out = String(arabic).split('\n');
    for (const r of sent) {
      const said = String(by.get(`arabic-${r.at}`) ?? r.text);
      out[r.at] = `${r.mark}${said.replace(MARK, '').trim()}`;
    }
    return out.join('\n');
  };
  return { lines, join };
}
