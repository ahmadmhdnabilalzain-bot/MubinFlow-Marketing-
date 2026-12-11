// The pre-send copy checker: one text and a limit in, each fault out
// with its place. "Within the rules we hold" is all it can say.
import { z } from "zod";
import { COPY_LIMITS } from "./copy-data";
import {
  copyLength, hasArabic, hashtagsIn, mentionsIn, offsetAtCount,
} from "./copy-count";
import type { CopyFinding, CopyLimit } from "./copy-types";

/** Share of a width-cut limit kept clear for Arabic text. */
export const ARABIC_MARGIN = 0.1;

export type CopyResult = {
  limit: string;
  /** No published figure is broken. Advice does not stop it. */
  ok: boolean;
  length: number;
  findings: CopyFinding[];
};
export type CopyRefusal = { refused: true; code: "invalid-input" |
  "unknown-limit"; message: string };

const Input = z.strictObject({ text: z.string().max(100_000) });

const find = (rule: CopyFinding["rule"], level: CopyFinding["level"],
  text: string, start: number, end: number, message: string,
  more: Partial<CopyFinding> = {}): CopyFinding =>
  ({ rule, level, message, start, end, excerpt: text.slice(start, end),
    ...more });

function lengthFindings(l: CopyLimit, t: string, n: number) {
  const out: CopyFinding[] = [];
  const over = (max: number, rule: CopyFinding["rule"],
    level: CopyFinding["level"], what: string) => {
    if (n <= max) return;
    const at = offsetAtCount(t, l.counting, max);
    out.push(find(rule, level, t, at, t.length,
      `${l.id}: ${n} counted; ${what} ${max}. The text from `
      + `character ${at + 1} is over`, { count: n, limit: max }));
  };
  if (l.max !== undefined) over(l.max, "over-max", "fault", "the most is");
  if (l.recommendedMax !== undefined
    && l.recommendedMax < (l.max ?? Infinity)) {
    over(l.recommendedMax, "over-recommended", "advice",
      "the platform advises at most");
  }
  if (l.showMoreAt !== undefined && n > l.showMoreAt) {
    const at = offsetAtCount(t, l.counting, l.showMoreAt);
    out.push(find("cut-by-more", "advice", t, at, t.length,
      `${l.id}: the feed shows "more" after ${l.showMoreAt}; the `
      + `part from character ${at + 1} is hidden until tapped`,
      { count: n, limit: l.showMoreAt }));
  }
  return out;
}

function marginFinding(l: CopyLimit, t: string, n: number) {
  const cap = l.max ?? l.recommendedMax;
  if (!l.cutsByWidth || cap === undefined || !hasArabic(t)) return [];
  const safe = Math.floor(cap * (1 - ARABIC_MARGIN));
  if (n <= safe || n > cap) return [];
  const at = offsetAtCount(t, l.counting, safe);
  return [find("arabic-width-margin", "advice", t, at, t.length,
    `${l.id}: Arabic text is cut by width, not by count; ${n} is `
    + `inside ${cap} but over ${safe}, the limit less 10 percent`,
    { count: n, limit: safe })];
}

function listFindings(l: CopyLimit, t: string) {
  const out: CopyFinding[] = [];
  const rows = [["too-many-hashtags", "hashtag", hashtagsIn(t),
    l.hashtagsMax], ["too-many-mentions", "mention", mentionsIn(t),
    l.mentionsMax]] as const;
  for (const [rule, name, found, max] of rows) {
    if (max === undefined || found.length <= max) continue;
    const extra = found[max]!;
    out.push(find(rule, "fault", t, extra.start, found.at(-1)!.end,
      `${l.id}: ${found.length} ${name}s; the most is ${max}. `
      + `From ${extra.text} on, they are over`,
      { count: found.length, limit: max }));
  }
  return out;
}

/** Checks a text against one limit. */
export function checkCopy(limit: CopyLimit, text: string): CopyResult {
  const n = copyLength(text, limit.counting);
  const findings = text.trim() === ""
    ? [find("empty", "fault", text, 0, 0, `${limit.id}: no text`)]
    : [...lengthFindings(limit, text, n), ...marginFinding(limit, text, n),
      ...listFindings(limit, text)];
  return { limit: limit.id, length: n, findings,
    ok: findings.every((f) => f.level === "advice") };
}

/** Checks a text against a limit by its id; refuses an unknown id. */
export function checkCopyFor(id: string, input: unknown):
CopyResult | CopyRefusal {
  const limit = COPY_LIMITS.find((x) => x.id === id);
  if (!limit) {
    return { refused: true, code: "unknown-limit",
      message: `no copy limit "${id}" is held` };
  }
  const p = Input.safeParse(input);
  if (!p.success) {
    return { refused: true, code: "invalid-input",
      message: "the input is a text of at most 100,000 characters" };
  }
  return checkCopy(limit, p.data.text);
}

/** A limit by its id, if held. */
export const getCopyLimit = (id: string) =>
  COPY_LIMITS.find((x) => x.id === id);
