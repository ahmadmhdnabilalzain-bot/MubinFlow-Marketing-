// Text rules that need no font: digits, punctuation, direction.
import type { DigitSet, Finding } from "./types";
import { type Run, isArabicLetter, locate } from "./runs";

const WESTERN = /[0-9]+/g;
const INDIC = /[\u{660}-\u{669}]+/gu;
const PERSIAN = /[\u{6F0}-\u{6F9}]+/gu;
const OVERRIDE = /[\u{202A}-\u{202E}]/u;
// letter forms only: not the honorifics, the rial sign, the ornate
// brackets or the byte order mark that share their blocks
const PRESENT = new RegExp("[\\u{FB50}-\\u{FBB1}\\u{FBD3}-\\u{FD3D}"
  + "\\u{FD50}-\\u{FDC7}\\u{FE70}-\\u{FEFC}]", "u");
const PAIRS: Record<string, string> = { ",": "\u{60C}", ";": "\u{61B}",
  "?": "\u{61F}" };

function at(text: string, i: number, span: string, run: Run): Finding["where"] {
  return { line: locate(text, i), index: i, span, run: run.n };
}

function digitGroups(run: Run): { set: string; at: number; s: string }[] {
  const out: { set: string; at: number; s: string }[] = [];
  const add = (re: RegExp, set: string) => {
    for (const m of run.text.matchAll(re)) {
      out.push({ set, at: run.start + (m.index ?? 0), s: m[0] });
    }
  };
  add(WESTERN, "western");
  add(INDIC, "arabic-indic");
  add(PERSIAN, "persian");
  return out.sort((a, b) => a.at - b.at);
}

export function digitFindings(text: string, run: Run,
  chosen: DigitSet): Finding[] {
  const groups = digitGroups(run);
  const sets = new Set(groups.map((g) => g.set));
  const out: Finding[] = [];
  if (sets.size > 1) {
    const g = groups[0] as { at: number; s: string };
    out.push({ kind: "digits-mixed", level: "error",
      message: `digit sets mixed in one run: ${[...sets].join(", ")}`,
      where: at(text, g.at, run.text.trim(), run) });
  }
  for (const g of groups.filter((x) => x.set !== chosen)) {
    out.push({ kind: "digits-wrong-set", level: "error",
      message: `${g.set} digits, the brief chose ${chosen}`,
      where: at(text, g.at, g.s, run) });
  }
  return out;
}

function nearLetter(t: string, i: number, step: number): boolean {
  for (let j = i + step; j >= 0 && j < t.length; j += step) {
    if (t[j] === " ") continue;
    return isArabicLetter(t[j] as string);
  }
  return false;
}

export function punctuationFindings(text: string, run: Run): Finding[] {
  const out: Finding[] = [];
  [...run.text].forEach((c, i) => {
    const arabic = PAIRS[c];
    if (!arabic) return;
    const t = run.text;
    const digits = /\d/.test(t[i - 1] ?? "") && /\d/.test(t[i + 1] ?? "");
    if (digits || !(nearLetter(t, i, -1) || nearLetter(t, i, 1))) return;
    out.push({ kind: "punctuation-latin", level: "error",
      message: `Latin "${c}" in an Arabic run, use "${arabic}"`,
      where: at(text, run.start + i, c, run) });
  });
  return out;
}

export function directionFindings(text: string, run: Run): Finding[] {
  const out: Finding[] = [];
  const ov = OVERRIDE.exec(run.text);
  if (ov) {
    out.push({ kind: "direction", level: "error",
      message: "a direction override forces the run's order",
      where: at(text, run.start + ov.index, ov[0], run) });
  }
  const pf = PRESENT.exec(run.text);
  if (pf) {
    out.push({ kind: "presentation-forms", level: "error",
      message: "presentation forms (visual order) instead of letters",
      where: at(text, run.start + pf.index, pf[0], run) });
  }
  return out;
}
