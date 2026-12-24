// The one shared rule reader (LEDGER 5br): an agent that did not write
// the piece reads the service's whole rule sections line by line and
// judges the draft by meaning. A word found by code is only a note to
// it, and every note is answered. A fault goes back to the writer and
// the same reader reads again; a draft is set aside only when the reader
// says it cannot be corrected, with the reason. A finding that is still
// open blocks the piece.
//
//   readRules({ draft, services, role?, notes?, ask, root? })
//   mendRules({ ..., write, rounds? })
// ask({ system, task, carried, files }) -> { text, model }
// notes: [{ word, where?, why? }]   write(draft, findings) -> new draft
import { isOpus, LoopRefusal } from "./gen-loop-config.mjs";
import { jsonOf } from "./gen-loop-record.mjs";
import { readAnswer } from "./gen-loop-answer.mjs";
import { assertWhole, batchesOf, sectionsOf } from "./rule-sections.mjs";

export const ROUNDS = 2;
export const SYSTEM = "Rule read. You did not write this piece. Read the "
  + "numbered rule sections line by line and judge the draft by meaning, "
  + "in context; a word alone is never a fault. Answer one JSON object: "
  + '{"findings":[{"file","line","words","why","fix"}],'
  + '"notes":[{"index","breaks":true|false,"why"}],'
  + '"setAside":null or {"reason"}}. file and line name the rule, words '
  + "are copied from the draft. setAside only when the draft cannot be "
  + "corrected.";

const flat = (s) => String(s).replace(/\s+/g, " ").toLowerCase().trim();
const text = (v) => typeof v === "string" && v.trim() !== "";

function parseFinding(f, i, files, draft) {
  for (const k of ["file", "words", "why", "fix"]) {
    if (!text(f?.[k])) throw new LoopRefusal(`finding ${i} has no ${k}`);
  }
  const lines = files.get(f.file);
  if (!lines) throw new LoopRefusal(`finding ${i} cites ${f.file}, which `
    + "was not sent");
  if (!Number.isInteger(f.line) || f.line < 1 || f.line > lines) {
    throw new LoopRefusal(`finding ${i} names no line of ${f.file}`);
  }
  if (!flat(draft).includes(flat(f.words))) throw new LoopRefusal(
    `finding ${i} quotes words the draft does not hold`);
  return { file: f.file, line: f.line, words: f.words, why: f.why,
    fix: f.fix };
}

function parseNotes(j, notes) {
  const got = Array.isArray(j.notes) ? j.notes : [];
  return notes.map((n, i) => {
    const a = got.find((x) => x?.index === i);
    if (!a || typeof a.breaks !== "boolean" || !text(a.why)) {
      throw new LoopRefusal(`note ${i} ("${n.word}") is not answered`);
    }
    return { ...n, breaks: a.breaks, answer: a.why };
  });
}

/** The reader's answer on one batch, or a refusal. */
export function parseRead(answer, { files, draft, notes }) {
  const j = jsonOf(answer, "the rule read");
  if (!Array.isArray(j.findings)) throw new LoopRefusal("the rule read "
    + "has no findings list");
  const findings = j.findings.map((f, i) => parseFinding(f, i, files,
    draft));
  const aside = j.setAside;
  if (aside && !text(aside.reason)) throw new LoopRefusal("set aside "
    + "with no reason");
  return { findings, notes: parseNotes(j, notes),
    setAside: aside ? aside.reason : null };
}

const noteList = (notes) => notes.length ? `\n\n--- notes from code (not `
  + "faults; answer each) ---\n" + notes.map((n, i) =>
  `${i}. "${n.word}"${n.where ? ` at ${n.where}` : ""}`
    + `${n.why ? `: ${n.why}` : ""}`).join("\n") : "";

async function readBatch(o, batch, files, notes) {
  const earlier = o.earlier?.length ? "\n\n--- your earlier findings ---\n"
    + JSON.stringify(o.earlier) : "";
  const task = `--- the draft ---\n${o.draft}${noteList(notes)}${earlier}`;
  return readAnswer(async (t) => {
    const a = await o.ask({ system: SYSTEM, carried: batch.text,
      task: `${batch.text}\n\n--- job ---\n${t}`, files: o.files ?? [] });
    if (!isOpus(a.model)) throw new LoopRefusal(`the rule reader was `
      + `served by ${a.model}`);
    return a.text;
  }, task, (answer) => parseRead(answer, { files, draft: o.draft, notes }));
}

/** A note answered in any batch that says it breaks a rule, breaks it. */
const joinNotes = (rows) => rows[0].map((n, i) =>
  rows.map((r) => r[i]).find((x) => x.breaks) ?? n);

/** Reads the whole sections once: { findings, answers, setAside,
 * sections: [{ id, sha, files: [{ path, sha, lines }] }], chars }. */
export async function readRules(o) {
  const sections = o.sections ?? sectionsOf(o.services,
    { role: o.role, root: o.root });
  const batches = batchesOf(sections, o.batchChars);
  assertWhole(sections, batches);
  const files = new Map(sections.flatMap((s) => s.files)
    .map((f) => [f.path, f.lines]));
  const notes = o.notes ?? [];
  const parts = [];
  for (const b of batches) parts.push(await readBatch(o, b, files, notes));
  return { findings: parts.flatMap((p) => p.findings),
    answers: notes.length ? joinNotes(parts.map((p) => p.notes)) : [],
    setAside: parts.map((p) => p.setAside).find(Boolean) ?? null,
    batches: batches.length,
    chars: batches.reduce((n, b) => n + b.text.length, 0),
    sections: sections.map((s) => ({ id: s.id, sha: s.sha, files:
      s.files.map(({ path, sha, lines }) => ({ path, sha, lines })) })) };
}

/** The record of one read and its rounds, as filed with the piece. */
const recordOf = (r, status, rounds, history) => ({ reader: "rule-reader",
  status, rounds, sections: r.sections, batches: r.batches, chars: r.chars,
  answers: r.answers, findings: r.findings, history,
  ...(r.setAside ? { reason: r.setAside } : {}) });

/** A note the reader says breaks a rule, with no finding to mend, is a
 * fault all the same: it is never dropped. */
const open = (r) => r.findings.length > 0
  || r.answers.some((a) => a.breaks);

/** Read, mend and read again with the same reader. Returns
 * { draft, record }: record.status "clear", "blocked" (a finding is
 * still open) or "set-aside" (the reader, with its reason). */
export async function mendRules(o) {
  let draft = o.draft;
  const history = [];
  for (let round = 0; ; round += 1) {
    const r = await readRules({ ...o, draft,
      earlier: history.at(-1)?.findings });
    history.push({ findings: r.findings });
    const status = r.setAside ? "set-aside" : !open(r) ? "clear"
      : round >= (o.rounds ?? ROUNDS) ? "blocked" : null;
    if (status) return { draft, record: recordOf(r, status, round, history) };
    draft = await o.write(draft, r.findings.length ? r.findings
      : r.answers.filter((a) => a.breaks));
  }
}
