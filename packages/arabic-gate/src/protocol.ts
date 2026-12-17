// What a seat is asked and how it answers (LEDGER 4me). The answer is
// plain lines, so a long line broken at a space by a gateway still
// reads: a line that starts with a keyword begins a record; any other
// line continues the one before.
//   VERDICT: pass | faults
//   FAULT <line id>: <what is wrong> | FIX: <the corrected Arabic>
//   CLEAR <ref>: <why the checker's finding is not a fault>
//   LINE <line id>: <the corrected Arabic>
import type { MarketingArabicFinding, MarketingArabicLine } from "./types";

export type RefFinding = MarketingArabicFinding & { ref: string };
export type ReviewAnswer = { verdict: "pass" | "faults";
  faults: { line: string; fault: string; fix?: string | undefined }[];
  clears: { ref: string; because: string }[] };

const RULES = "Modern Standard Arabic for readers in the United Arab "
  + "Emirates. A provider's screen labels are quoted as its own screen "
  + "shows them, in Latin letters, and are not translated. A placeholder "
  + "such as {domain} stays as it is. Spelling, hamza, ta marbuta, "
  + "agreement, register (no spoken Gulf words), punctuation (Arabic "
  + "marks), numbers and meaning against the English are all in scope.";

const show = (lines: readonly MarketingArabicLine[]) => lines.map((l) =>
  `[${l.id}] AR: ${l.ar}` + (l.en ? `\n[${l.id}] EN: ${l.en}` : ""))
  .join("\n");

export function reviewTask(role: "editor" | "second",
  lines: readonly MarketingArabicLine[], found: readonly RefFinding[],
): string {
  const f = found.length === 0 ? "none." : found.map((x) =>
    `${x.ref} [${x.line}] (${x.source}) "${x.excerpt}": ${x.message}`
    + (x.fix ? ` (suggests: ${x.fix})` : "")).join("\n");
  return `You are the ${role === "editor" ? "Arabic editor" : "second "
    + "reviewer, from another model family,"} of a fixed Arabic text a `
    + `client will read. ${RULES}\n\nThe text:\n${show(lines)}\n\n`
    + `Findings of the checkers run on this machine (each must be a CLEAR `
    + `with a reason, or a FAULT):\n${f}\n\nAnswer only in these lines: `
    + "one VERDICT line (pass only if no fault stands), a FAULT line for "
    + "each fault (the line id, what is wrong, and FIX: the corrected "
    + "line), and a CLEAR line for each finding above that is not a "
    + "fault. Do not review the English.";
}

export function rewriteTask(lines: readonly MarketingArabicLine[],
  faults: ReviewAnswer["faults"]): string {
  const f = faults.map((x) => `[${x.line}] ${x.fault}`
    + (x.fix ? ` (suggested: ${x.fix})` : "")).join("\n");
  return `You are the writer of this fixed Arabic text. ${RULES}\n\n`
    + `The text:\n${show(lines)}\n\nFaults to put right:\n${f}\n\n`
    + "Answer with one LINE record for every line you change, in the form "
    + "LINE <line id>: <the corrected Arabic>. Change nothing else.";
}

type Rec = { key: string; id: string; body: string };

function records(text: string): Rec[] {
  const out: Rec[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.replace(/^[\s*>-]+/, "").trim();
    const m = /^(VERDICT|FAULT|CLEAR|LINE)\s*(?:\[?([^\]:\s]*)\]?)?\s*:\s*(.*)$/
      .exec(line);
    if (m) out.push({ key: m[1]!, id: m[2] ?? "", body: m[3]!.trim() });
    else if (line && out.length) out[out.length - 1]!.body += ` ${line}`;
  }
  return out;
}

/** The review a seat gave, or null when it is not in the form. */
export function parseReview(text: string): ReviewAnswer | null {
  const rs = records(text);
  const v = rs.find((r) => r.key === "VERDICT");
  const verdictWord = /^(pass|faults)\b/i.exec(v?.body ?? "")?.[1];
  if (!verdictWord) return null;
  const faults = rs.filter((r) => r.key === "FAULT").map((r) => {
    const [fault, fix] = r.body.split(/\|\s*FIX:\s*/);
    return { line: r.id, fault: fault!.trim() || "fault",
      ...(fix?.trim() ? { fix: fix.trim() } : {}) };
  });
  const clears = rs.filter((r) => r.key === "CLEAR")
    .map((r) => ({ ref: r.id, because: r.body }));
  const verdict = verdictWord.toLowerCase() === "pass" && faults.length === 0
    ? "pass" : "faults";
  return { verdict, faults, clears };
}

/** The lines after a rewrite; null when the writer broke the form. */
export function parseRewrite(text: string,
  lines: readonly MarketingArabicLine[]): MarketingArabicLine[] | null {
  const changed = new Map(records(text).filter((r) => r.key === "LINE")
    .map((r) => [r.id, r.body]));
  const ids = new Set(lines.map((l) => l.id));
  if ([...changed.keys()].some((k) => !ids.has(k))) return null;
  if ([...changed.values()].some((v) => v === "")) return null;
  return lines.map((l) => ({ ...l, ar: changed.get(l.id) ?? l.ar }));
}
