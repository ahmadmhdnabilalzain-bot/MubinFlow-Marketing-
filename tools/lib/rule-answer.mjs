// The rule reader's answer, read and held to its form (LEDGER 5br): a
// finding names a sent file and line and quotes the draft; a note from
// code is answered; a draft is set aside only with a reason.
import { judgingObject } from "./judging-object.mjs";
import { LoopRefusal } from "./gen-loop-config.mjs";
import { jsonOf } from "./gen-loop-record.mjs";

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

function parseOne(j, files, draft) {
  if (!Array.isArray(j?.findings)) throw new LoopRefusal("the rule read "
    + `has no findings list${draft.id ? ` for draft ${draft.id}` : ""}`);
  const findings = j.findings.map((f, i) => parseFinding(f, i, files,
    draft.text));
  const aside = j.setAside;
  if (aside && !text(aside.reason)) throw new LoopRefusal("set aside "
    + "with no reason");
  return { findings, notes: parseNotes(j, draft.notes),
    setAside: aside ? aside.reason : null };
}

/** One batch's answer for the drafts it was sent, in their order. One
 * draft may be answered bare; several are answered by id. */
export function parseRead(answer, files, drafts) {
  const j = judgingObject(answer, (v) => (Array.isArray(v.findings)
    ? (v.findings.length ? "fault" : "pass") : undefined));
  if (!j) throw new LoopRefusal("the rule read is not one JSON object");
  if (drafts.length === 1 && !j.drafts) return [parseOne(j, files,
    drafts[0])];
  return drafts.map((d) => {
    const row = j.drafts?.find((x) => String(x?.id) === String(d.id));
    if (!row) throw new LoopRefusal(`the rule read skips draft ${d.id}`);
    return parseOne(row, files, d);
  });
}
