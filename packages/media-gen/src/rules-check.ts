// Checks a request against the rule table, free, before any paid call.
// A refusal names each rule broken and the cookbook line it rests on.
// Nothing here calls a provider.
import { RULES_TABLE } from "./rules-data";
import type {
  ModeRule, RuleBreak, RulesRequest, RulesVerdict, Slot,
} from "./rules-types";

type Brk = (rule: string, said: string) => void;

function counts(r: ModeRule, q: RulesRequest, b: Brk) {
  const m = q.media ?? {};
  const imgs = m.images ?? 0;
  const lim: [string, number | undefined, number][] = [
    ["images", r.images, imgs], ["videos", r.videos, m.videos ?? 0],
    ["audios", r.audios, m.audios ?? 0]];
  for (const [n, max, got] of lim) {
    if (max !== undefined && got > max) b(`${n}-count`, max === 0
      ? `mode ${q.mode} takes no ${n}; ${got} were attached`
      : `mode ${q.mode} takes at most ${max} ${n}; ${got} were attached`);
  }
  const frames = (m.start ? 1 : 0) + (m.end ? 1 : 0);
  if (r.imagesWithFrames !== undefined
    && imgs + frames > r.imagesWithFrames) b("images-with-frames",
    `images plus frames are at most ${r.imagesWithFrames}; `
    + `${imgs + frames} were attached`);
  if (r.frames === "none" && frames > 0) b("frames",
    `mode ${q.mode} takes no start or end frame`);
  if (r.frames === "start-only" && m.end) b("frames",
    `mode ${q.mode} takes a start frame only, no end frame`);
}

function held(q: RulesRequest): Record<Slot, boolean> {
  const m = q.media ?? {};
  return { frames: !!(m.start || m.end), images: (m.images ?? 0) > 0,
    audios: (m.audios ?? 0) > 0, "audio-flag": q.fields?.audio === true };
}

function pairs(r: ModeRule, q: RulesRequest, b: Brk) {
  const h = held(q);
  for (const [x, y] of r.never ?? []) {
    if (h[x] && h[y]) b(`never-${x}-with-${y}`,
      `${x} and ${y} are never sent together in mode ${q.mode}`);
  }
  const m = q.media ?? {};
  if (m.start && m.end && m.startRatio && m.endRatio
    && m.startRatio !== m.endRatio) b("frame-ratio",
    `first and last frames must share a ratio: ${m.startRatio} and `
    + `${m.endRatio}`);
}

function settings(r: ModeRule, q: RulesRequest, b: Brk) {
  const f = q.fields ?? {};
  for (const k of r.locked ?? []) {
    if (f[k] !== undefined) b(`locked-${k}`,
      `mode ${q.mode} ignores ${k}; it follows the source: leave it out`);
  }
  const d = r.duration;
  if (d && f.duration !== undefined && !(r.locked ?? []).includes(
    "duration")) {
    const bad = f.duration < d.min || f.duration > d.max
      || (d.only !== undefined && !d.only.includes(f.duration));
    if (bad) b("duration", `${f.duration} s is outside `
      + (d.only ? `the set ${d.only.join(", ")}` : `${d.min} to ${d.max}`)
      + ` s`);
  }
  if (r.ratios && f.ratio !== undefined && !r.ratios.includes(f.ratio)
    && !(r.locked ?? []).includes("ratio")) b("ratio",
    `ratio ${f.ratio} is not one of ${r.ratios.join(", ")}`);
  if (r.resolutions && f.resolution !== undefined
    && !r.resolutions.includes(f.resolution)) b("resolution",
    `resolution ${f.resolution} is not one of ${r.resolutions.join(", ")}`);
  if (r.sourceMax !== undefined && (f.sourceSeconds ?? 0) > r.sourceMax)
    b("source-length", `the source is ${f.sourceSeconds} s; the most is `
      + `${r.sourceMax} s`);
  const ext = (r.needs ?? []).includes("extensionMode");
  if (ext && !f.extensionMode) b("extension-mode-needed",
    `mode ${q.mode} needs extension_mode (forward or backward)`);
  if (!ext && f.extensionMode !== undefined) b("extension-mode-only",
    "extension_mode belongs to the extension mode only");
}

/** Checks one request; the verdict lists every rule it breaks. */
export function checkRules(q: RulesRequest): RulesVerdict {
  const model = RULES_TABLE.find((m) => m.id === q.model);
  if (!model) return { ok: false, breaks: [{ rule: "model-known",
    said: `no rules are held for model ${q.model}: read its page first`,
    source: "higgsfield-cookbook-4.md: pre-flight list, item 1" }] };
  const r = model.modes[q.mode];
  if (!r) return { ok: false, breaks: [{ rule: "mode-known",
    said: `model ${q.model} has no mode ${q.mode}; modes: `
      + Object.keys(model.modes).join(", "),
    source: "higgsfield-cookbook-4.md: pre-flight list, item 3" }] };
  const breaks: RuleBreak[] = [];
  const b: Brk = (rule, said) => breaks.push(
    { rule, said, source: r.source });
  counts(r, q, b); pairs(r, q, b); settings(r, q, b);
  return breaks.length ? { ok: false, breaks } : { ok: true,
    checked: 1 };
}
