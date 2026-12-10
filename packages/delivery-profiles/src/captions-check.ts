// The caption check: captions that break a limit are refused, and
// each breach says which caption and which rule. The reading speed is
// the one the limits set; this check never lets a faster caption pass.
import { readLength } from "./captions-text";
import type {
  Breach, CaptionCheck, CaptionLimits, Cue,
} from "./captions-types";

const EPS = 1e-6;

function checkOne(c: Cue, l: CaptionLimits): Breach[] {
  const out: Breach[] = [];
  const add = (rule: Breach["rule"], detail: string) =>
    out.push({ index: c.index, rule, detail });
  const text = c.lines.join(" ");
  const secs = c.end - c.start;
  if (readLength(text) === 0) add("empty", "the caption has no text");
  if (c.lines.length > l.maxLines) add("lines",
    `${c.lines.length} lines; ${l.maxLines} at most`);
  for (const line of c.lines) {
    if (readLength(line) > l.charsPerLine) add("line-length",
      `${readLength(line)} characters; ${l.charsPerLine} at most`);
  }
  if (secs < l.minSeconds - EPS) add("too-short",
    `${secs.toFixed(2)} s; ${l.minSeconds.toFixed(2)} s at least`);
  if (secs > l.maxSeconds + EPS) add("too-long",
    `${secs.toFixed(2)} s; ${l.maxSeconds} s at most`);
  const cps = secs > 0 ? readLength(text) / secs : Infinity;
  if (cps > l.maxCharsPerSecond + EPS) add("reading-speed",
    `${cps.toFixed(1)} characters a second; ${l.maxCharsPerSecond} at most`);
  return out;
}

/** Checks every caption and the order and gaps between them. */
export function checkCues(cues: Cue[], l: CaptionLimits): CaptionCheck {
  const breaches = cues.flatMap((c) => checkOne(c, l));
  cues.forEach((c, i) => {
    const n = cues[i + 1];
    if (!n) return;
    if (n.start < c.start) breaches.push({ index: n.index,
      rule: "order", detail: "starts before the caption before it" });
    else if (n.start < c.end - EPS) breaches.push({ index: n.index,
      rule: "overlap", detail: "starts before the last one ends" });
  });
  return breaches.length ? { ok: false, breaches } : { ok: true };
}

/** Throws with every breach named; for a path that must not ship a
 * fast caption. */
export function assertCaptions(cues: Cue[], l: CaptionLimits): void {
  const r = checkCues(cues, l);
  if (!r.ok) throw new Error("captions refused: " + r.breaches
    .map((b) => `#${b.index} ${b.rule} (${b.detail})`).join("; "));
}
