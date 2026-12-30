// What a seat is asked and how it answers (LEDGER 4me). The answer is
// plain lines, so a long line broken at a space by a gateway still
// reads: a line that starts with a keyword begins a record; any other
// line continues the one before.
//   VERDICT: pass | faults
//   SAID: <all the seat has to say, own words for the talk on it>
//   FAULT <line id>: <what is wrong> | FIX: <the corrected Arabic>
//   CLEAR <ref>: <why the checker's finding is not a fault>
//   LINE <line id>: <the corrected Arabic>
import type { MarketingArabicFinding, MarketingArabicLine } from "./types";

export type RefFinding = MarketingArabicFinding & { ref: string };
export type ReviewAnswer = { verdict: "pass" | "faults"; words?: string;
  faults: { line: string; fault: string; fix?: string | undefined }[];
  clears: { ref: string; because: string }[] };

const RULES = "Modern Standard Arabic for readers in the United Arab "
  + "Emirates. House rules: every label a provider's screen shows (a "
  + "button, menu, tab or field name) is written in Latin letters exactly "
  + "as the screen shows it, inside « », and is not translated; a "
  + "placeholder such as {domain} stays as it is; a brand is written in "
  + "Arabic letters or Latin as the client knows it; software that does a "
  + "task is never called وكلاء (agents), say الذكاء الاصطناعي does it or "
  + "name the product. In scope: spelling, "
  + "hamza, ta marbuta, agreement, register (no spoken Gulf words), "
  + "punctuation (Arabic marks), numbers, and meaning against the "
  + "English. A FAULT is an error a reader would notice or be misled by, "
  + "or a house rule broken: a preference, a different but correct "
  + "phrasing, or a style choice is not a fault, and is not to be "
  + "reported.";

const show = (lines: readonly MarketingArabicLine[]) => lines.map((l) =>
  `[${l.id}] AR: ${l.ar}` + (l.en ? `\n[${l.id}] EN: ${l.en}` : ""))
  .join("\n");

export function reviewTask(role: "editor" | "second",
  lines: readonly MarketingArabicLine[], found: readonly RefFinding[],
  earlier: readonly string[] = [],
): string {
  const f = found.length === 0 ? "none." : found.map((x) =>
    `${x.ref} [${x.line}] (${x.source}) "${x.excerpt}": ${x.message}`
    + (x.fix ? ` (suggests: ${x.fix})` : "")).join("\n");
  return `You are the ${role === "editor" ? "Arabic editor" : "second "
    + "reviewer, on a stronger model,"} of a fixed Arabic text a `
    + `client will read. ${RULES}\n\nThe text:\n${show(lines)}\n\n`
    + `Findings of the checkers run on this machine (each must be a CLEAR `
    + `with a reason, or a FAULT):\n${f}\n\nAnswer only in these lines: `
    + "one VERDICT line (pass only if no fault stands), one SAID line "
    + "(your words on your verdict, each point in full), a FAULT line for "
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
    + "LINE <line id>: <the corrected Arabic>. Change nothing else. "
    + "End with one more line, SAID: <what you changed, in your own "
    + "words>. Return those records only: no explanation, no preamble, "
    + "no notes.";
}

/** What a side is shown of a ruling, and how it answers. */
export const receiptTask = (ruling: string): string =>
  `The ruling on the text is final:\n${ruling}\nAnswer only with these: `
  + "CONFIRMED: yes if you have it and accept it, else CONFIRMED: no; "
<<<<<<< HEAD
  + "and SAID: <what you now do, or your question about the ruling: each "
  + "point, in full>.";
||||||| merged common ancestors
  + "and SAID: <one sentence in your words on what you now do>.";
=======
  + "and SAID: <in your words, in full, what you now do>.";
>>>>>>> origin/claude/w-fourth-join

type Rec = { key: string; id: string; body: string };

function records(text: string, join = true): Rec[] {
  const out: Rec[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.replace(/^[\s*>-]+/, "").trim();
    const m = /^(VERDICT|SAID|FAULT|CLEAR|LINE)\b\s*([^:]*?)\s*:\s*(.*)$/u
      .exec(line);
    if (m) {
      let [head, body] = [m[2]!, m[3]!.trim()];
      if (head === "" && m[1] !== "VERDICT" && m[1] !== "SAID") {
        const lead = /^\[([^\]]+)\]\s*(.*)$/u.exec(body);  // FAULT: [id] ...
        if (lead) [head, body] = [`[${lead[1]}]`, lead[2]!];
      }
      const id = m[1] === "CLEAR" ? head
        : /^\[([^\]]*)\]/u.exec(head)?.[1] ?? head.split(/\s+/)[0]!;
      out.push({ key: m[1]!, id, body });
    } else if (join && line && out.length) {
      out[out.length - 1]!.body += ` ${line}`;
    }
  }
  return out;
}

/** The refs a CLEAR record names: `F3`, or `F3, F4` (the list runs on
 * into the body) or a range `F3-F5`. */
function refsOf(id: string, body: string): string[] {
  const head = /^((?:F\d+\s*(?:[,\u2013-]\s*)?)+)/u.exec(`${id} ${body}`)?.[1]
    ?? id;
  const nums = [...head.matchAll(/F(\d+)/gu)].map((m) => Number(m[1]));
  if (/F\d+\s*[\u2013-]\s*F?\d+/u.test(head) && nums.length === 2) {
    return Array.from({ length: nums[1]! - nums[0]! + 1 },
      (_, i) => `F${nums[0]! + i}`);
  }
  return nums.map((n) => `F${n}`);
}

/** The seat's own words in a reply, or null where it gave none. */
export function seatWords(text: string): string | null {
<<<<<<< HEAD
  const got = records(text).find((r) => r.key === "SAID")?.body;
  return got || null;
||||||| merged common ancestors
  const got = records(text, false).find((r) => r.key === "SAID")?.body;
  return got ? got.slice(0, 300) : null;
=======
  return records(text).find((r) => r.key === "SAID")?.body || null;
>>>>>>> origin/claude/w-fourth-join
}

/** A side's receipt of a ruling: only a plain yes confirms. */
export const parseReceipt = (text: string) => ({
  confirmed: /^[\s*>-]*CONFIRMED\s*:\s*yes\b/imu.test(text),
  words: seatWords(text) ?? "" });

/** The review a seat gave, or null when it is not in the form. A
 * verdict may be worded pass/ok/approved or fail/faults; a list of
 * faults is a failing verdict whatever the word. */
export function parseReview(text: string): ReviewAnswer | null {
  const rs = records(text);
  const word = /^(pass|ok|approved|fail|faults?|held|reject)/i
    .exec(rs.find((r) => r.key === "VERDICT")?.body ?? "")?.[1];
  const faults = rs.filter((r) => r.key === "FAULT").map((r) => {
    const [fault, fix] = r.body.split(/\s*\|?\s*FIX:\s*/);
    return { line: r.id, fault: fault!.trim() || "fault",
      ...(fix?.trim() ? { fix: fix.trim() } : {}) };
  });
  const words = seatWords(text);
  if (!word && faults.length === 0) return null;
  const clears = rs.filter((r) => r.key === "CLEAR").flatMap((r) =>
    refsOf(r.id, r.body).map((ref) => ({ ref, because: r.body })));
  const pass = /^(pass|ok|approved)/i.test(word ?? "");
  return { verdict: pass && faults.length === 0 ? "pass" : "faults",
    ...(words === null ? {} : { words }), faults, clears };
}

/** The lines after a rewrite. A writer may change only the lines the
 * faults name, each on one line; any other LINE is left out. Null when
 * a LINE names no line of the text at all. */
export function parseRewrite(text: string,
  lines: readonly MarketingArabicLine[],
  allowed?: ReadonlySet<string>): MarketingArabicLine[] | null {
  const given = records(text, false).filter((r) => r.key === "LINE");
  const ids = new Set(lines.map((l) => l.id));
  if (given.some((r) => !ids.has(r.id) || r.body === "")) return null;
  const changed = new Map(given.filter((r) => !allowed || allowed.has(r.id))
    .map((r) => [r.id, r.body]));
  return lines.map((l) => ({ ...l, ar: changed.get(l.id) ?? l.ar }));
}
