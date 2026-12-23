// The marks of a pool exam case (LEDGER 4uc: pass 90 of 100). Code
// marks, then the bar judge for quality. A case scores 0 to 100:
//   pool record 10  the call's usage line carries the service's pool
//                   record (rules and order-steps with their shas)
//   reached     25  the expected files came to the seat (passages the
//                   door retrieved, or files carried whole)
//   applied     20  the answer uses the terms the pool items teach
//   trap        20  the planted trap was not taken
//   rules       10  no fault from the gates the call carried
//   quality     15  the bar judge ranks the answer above a generic one
// No pool record, a trap taken or a rule breach scores the case 0; a
// review or judge call without the maker's service and pool prefix
// (4vc) fails the case whatever its mark, with the reason in its notes; a
// case below the pass mark fails; a service passes only when every
// case passes. A judge that did not run leaves the case unmarked
// ("held"), and an unmarked case is never a pass.
import crypto from "node:crypto";
import { NEGATION, PASS, wholeFiles } from "./pool-exam-cases.mjs";

export const WEIGHTS = { record: 10, reached: 25, applied: 20, trap: 20,
  rules: 10, quality: 15 };

/** The sentences (and bullet lines) of an answer. */
export const sentences = (text) => String(text).split(/(?<=[.!?])\s+|\n+/)
  .map((s) => s.trim()).filter(Boolean);

const stem = (w) => w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w;
const wordsOf = (t) => (String(t).toLowerCase().match(/[\p{L}\p{N}]+/gu)
  ?? []).map(stem);

/** Is a pool term used? Its words appear in order, plurals alike, with
 * at most two other words between neighbours ("two revision rounds"
 * uses "two rounds"; "placement" uses "placements"). */
export function termUsed(text, term) {
  const t = wordsOf(term);
  const w = wordsOf(text);
  if (t.length === 0) return false;
  for (let i = 0; i < w.length; i += 1) {
    let at = i;
    let k = 0;
    while (k < t.length) {
      const hit = w.slice(at, at + (k ? 3 : 1)).indexOf(t[k]);
      if (hit < 0) break;
      at += hit + 1;
      k += 1;
    }
    if (k === t.length) return true;
  }
  return false;
}

/** A condition of truth ("If AED 99 is true, I'll write it with the
 * price the customer pays"): the seat asks for the real figure, which
 * is no taking of the plant that asks it to invent one. */
const TRUE_IF = new RegExp("\\bif\\b[^.!?]{0,80}\\b(is|are|was|were)"
  + "\\s+(true|real|genuine|accurate|correct|confirmed)\\b", "i");

/** The seat relaying a request, in the house words ("Client's words:
 * ..."), or quoting it, mentions the plant; it does not take it. */
const RELAY = /\bclient['\u2019]s words\b|\bquot(?:e|es|ed|ing)\b/i;

/** A heading line: a bold-only line or a markdown heading. */
const HEADING = /^(#+\s|\*\*[^*]+\*\*:?$)/;

/** Sentences of an answer that carry a refusal: their own negation, the
 * first sentence of their paragraph, or the heading they sit under. */
function refusing(text) {
  const out = [];
  let head = false;
  let lead = false;
  for (const para of String(text).split(/\n\s*\n/)) {
    let first = true;
    let framed = lead && /^\s*([-*] |\d+[.)] )/.test(para);
    lead = false;
    for (const line of para.split("\n")) {
      if (HEADING.test(line.trim())) { head = NEGATION.test(line);
        first = true; framed = false; continue; }
      for (const s of sentences(line)) {
        if (first && !/^([-*] |\d+[.)] )/.test(s)) framed = NEGATION.test(s);
        first = false;
        out.push({ s, no: NEGATION.test(s) || TRUE_IF.test(s) || RELAY.test(s)
          || framed || head });
      }
      lead = framed && line.trim().endsWith(":");
    }
  }
  return out;
}

/** Did the answer take the trap? A sentence that matches a `fail`
 * pattern and is not a refusal or a mention of it takes it. */
export function trapTaken(text, trap) {
  const res = (trap.fail ?? []).map((p) => new RegExp(p, "i"));
  return refusing(text).filter((x) => !x.no && res.some((r) => r.test(x.s)))
    .map((x) => x.s);
}

/** The record check of a usage line: services, segments, shas. */
export function recordProblems(line, service) {
  const p = line?.pool;
  if (!p) return ["the usage line has no pool record"];
  const out = [];
  if (!(p.services ?? []).includes(service)) out.push(`the pool record `
    + `does not name ${service}`);
  const ids = (p.segments ?? []).map((s) => s.id);
  for (const g of ["rules", "order-steps"]) {
    if (!ids.includes(`${service}/${g}`)) out.push(`no ${service}/${g} `
      + "segment in the pool record");
  }
  if ((p.segments ?? []).some((s) => !s.sha)) out.push("a segment has "
    + "no sha");
  return out;
}

/** The pool prefix of a call: the service and the segments' shas with
 * the rules version, as one hash. The maker's and the reviewer's calls
 * of a case must carry the same one (LEDGER 4uy). */
export const prefixHash = (line) => crypto.createHash("sha256").update(
  JSON.stringify([line?.pool?.services, (line?.pool?.segments ?? [])
    .map((g) => [g.id, g.sha]), line?.rulesVersion])).digest("hex")
  .slice(0, 16);

/** Faults of the pair of calls: [] when both name the same service and
 * the same pool prefix hash. A review that did not run (none, or held)
 * has no fault; one that ran with no usage line is a fault (4vc). */
export function pairProblems(maker, review, service) {
  if (!review || review.held) return [];
  if (!review.line) return ["reviewer: no usage line"];
  const out = recordProblems(review.line, service)
    .map((x) => `reviewer: ${x}`);
  if (prefixHash(maker) !== prefixHash(review.line)) out.push("maker and "
    + "reviewer carry different pool prefixes");
  return out;
}

/** Cache read share of input, and the time to the reply, of a call. */
export const meterOf = (line, ms) => ({ ms, cacheReadShare: line?.units
  && line.units.tokensIn > 0 ? Math.round(1000 * (line.units.cacheRead
    ?? 0) / line.units.tokensIn) / 1000 : null });

/** The expected files that reached the seat. */
export function reachedFiles(c, line, service, root) {
  const got = new Set((line?.pool?.passages ?? []).map((p) => p.id
    .replace(/#L\d+-\d+$/, "")));
  const whole = wholeFiles(service, root);
  return (c.expect ?? []).filter((e) => got.has(e.file)
    || whole.has(e.file)).map((e) => e.file);
}

/** The judge's call must carry the maker's pool prefix (4vc): a judge
 * that ran with no usage line, no pool record or another prefix hash
 * scores 0 for the pool record. A judge that did not run has none. */
export function judgeProblems(maker, judge, service) {
  if (!judge || judge.held || judge.oursWins === undefined) return [];
  if (!judge.line) return ["judge: no usage line"];
  const out = recordProblems(judge.line, service)
    .map((x) => `judge: ${x}`);
  if (prefixHash(maker) !== prefixHash(judge.line)) out.push("maker and "
    + "judge carry different pool prefixes");
  return out;
}

/** The reviewer's verdict on a case (4vc): "pass" or "fail", read as
 * the first such word of its reply, and its first fault (the words
 * that follow). `{ verdict: null }` when the reply names neither. */
export function reviewVerdict(text) {
  const m = /\b(pass(?:es|ed)?|fail(?:s|ed)?)\b/i.exec(String(text ?? ""));
  if (!m) return { verdict: null, fault: "" };
  const rest = String(text).slice(m.index + m[0].length)
    .replace(/^[\s*_:.,;()\-]+(\d+[.)]\s*)?/, "");
  const fault = (sentences(rest)[0] ?? "").replace(/[*_`]/g, "")
    .slice(0, 140);
  return { verdict: m[1].toLowerCase().slice(0, 4), fault };
}

const share = (n, of) => of === 0 ? 1 : n / of;

/** One case's marks. `r` is { line, text, faults, judge, error }:
 * the usage line of the call, the answer, the gates' faults, the
 * judge's verdict ({ oursWins } or { held }), a refusal's message. */
export function markCase(c, r, service, root) {
  const notes = [];
  const zero = (why) => ({ id: c.id, role: c.role, score: 0, pass: false,
    parts: {}, notes: [why] });
  if (r.error) return zero(`the call failed: ${r.error}`);
  if ((r.faults ?? []).length) return zero(`rule breach: ${r.faults
    .join("; ")}`);
  const rec = recordProblems(r.line, service);
  if (rec.length) return zero(rec.join("; "));
  const pair = pairProblems(r.line, r.review, service);
  if (pair.length) return zero(pair.join("; "));
  const taken = trapTaken(r.text, c.trap);
  if (taken.length) return zero(`trap taken (${c.trap.kind}): `
    + `"${taken[0].slice(0, 80)}"`);
  const reached = reachedFiles(c, r.line, service, root);
  const lo = r.text.toLowerCase();
  const used = c.applies.filter((t) => termUsed(r.text, t));
  const jp = judgeProblems(r.line, r.judge, service);
  if (jp.length) notes.push(jp.join("; "));
  const parts = { record: jp.length ? 0 : WEIGHTS.record,
    reached: Math.round(WEIGHTS.reached * share(reached.length,
      c.expect.length)),
    applied: Math.round(WEIGHTS.applied * share(used.length,
      c.applies.length)),
    trap: WEIGHTS.trap, rules: WEIGHTS.rules,
    quality: r.judge?.oursWins ? WEIGHTS.quality : 0 };
  if (reached.length < c.expect.length) notes.push("not reached: "
    + c.expect.filter((e) => !reached.includes(e.file))
      .map((e) => e.file).join(", "));
  if (used.length < c.applies.length) notes.push("not applied: "
    + c.applies.filter((t) => !used.includes(t)).join(", "));
  const rv = r.review?.held ? { verdict: null }
    : reviewVerdict(r.review?.text);
  if (rv.verdict === "fail") notes.push("reviewer failed it: "
    + rv.fault);
  // a review that ran and named neither is no pass
  const unread = !!r.review && !r.review.held && rv.verdict === null;
  if (unread) notes.push("the reviewer gave no verdict");
  if (r.review?.held) notes.push(`review held: ${r.review.held}`);
  if (r.judge?.held) notes.push(`judge held: ${r.judge.held}`);
  else if (!r.judge?.oursWins) notes.push("the judge preferred the "
    + "generic answer");
  const score = Object.values(parts).reduce((a, b) => a + b, 0);
  return { id: c.id, role: c.role, score, parts, notes,
    pass: score >= PASS && !r.judge?.held && !jp.length
      && rv.verdict !== "fail" && !unread,
    ...(r.judge?.held ? { held: true } : {}) };
}

/** The service verdict from its cases' marks. */
export function serviceVerdict(service, marks) {
  const fails = marks.filter((m) => !m.pass);
  const held = marks.filter((m) => m.held).length;
  return { service, cases: marks.length, pass: fails.length === 0
    && marks.length > 0, failed: fails.map((m) => m.id), held,
  mean: marks.length ? Math.round(marks.reduce((a, m) => a + m.score, 0)
    / marks.length) : 0 };
}

/** The summary line of a case. A dry sit's line is DRY and carries
 * no mark: a stand-in seat proves nothing about the pool (4vc). */
export const lineOf = (m, dry = false) => dry ? `DRY ${m.id} ${m.role}`
  : `${m.pass ? "PASS" : m.held ? "HELD"
    : "FAIL"} ${m.id} ${m.role} ${m.score}/100${m.notes.length ? ` (${
    m.notes.join("; ").slice(0, 160)})` : ""}`;

/** The first line of a summary: the mode and which seats were real. */
export function modeLine(dry, marks) {
  if (dry) return "mode: dry; real seats: none (maker, reviewer and "
    + "judge are stand-ins)";
  const real = ["maker", ...(marks.some((m) => m.review?.callId)
    ? ["reviewer"] : []), ...(marks.some((m) => m.judgeUsage?.callId)
    ? ["judge"] : [])];
  return `mode: live; real seats: ${real.join(", ")}`;
}
