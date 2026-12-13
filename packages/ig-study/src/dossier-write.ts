// A dossier as JSON and as markdown, saved next to the post's files.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { PieceDossier } from "./dossier-types";

const n = (x: number | null, unit = "") => x === null ? "unknown"
  : `${Math.round(x * 100) / 100}${unit}`;
const list = (xs: string[]) => xs.length ? xs.map((x) => `- ${x}`)
  : ["- none"];

function top(d: PieceDossier): string[] {
  const r = d.reference;
  return [`# Dossier: @${r.handle} ${r.postId}`, "",
    "## Reference", "", `- post address: ${r.url ?? "unknown"}`,
    `- date: ${r.date}`, `- fingerprint: ${r.fingerprint}`,
    ...r.files.map((f) => `- file ${path.basename(f.path)}: sha256 `
      + `${f.sha256} (${f.bytes} bytes)`),
    ...r.stills.map((s) => `- still ${s.label} at ${n(s.t, " s")}: `
      + `${s.path}`), "", "## What it is", "",
    `- kind: ${d.what.kind}`, `- topic: ${d.what.topic ?? "unknown"}`,
    `- product or offer: ${d.what.offer ?? "unknown"}`,
    `- call to action: ${d.what.callToAction ?? "unknown"}`];
}

function structure(d: PieceDossier): string[] {
  const out = ["", "## Structure", ""];
  for (const [i, s] of d.structure.entries()) {
    out.push(`${i + 1}. ${n(s.from)}-${n(s.to)} s, ${s.framing || "?"}, `
      + `${s.cameraMove || "?"}: ${s.subject || "?"} ${s.action}; into `
      + `the next: ${s.transitionOut || "?"}; text: "${s.text}"; `
      + `${s.origin}`);
  }
  out.push("", "## Effects", "");
  out.push(...(d.effects.length ? d.effects.map((e) =>
    `- ${e.kind} ${n(e.from)}-${n(e.to)} s: ${e.note}`) : ["- none"]));
  return out;
}

function sound(d: PieceDossier): string[] {
  const s = d.sound;
  const m = s.music;
  return ["", "## Sound", "",
    `- music: ${m.present ? "yes" : "no"}; ${m.title} by ${m.artist}; `
    + `mood ${m.mood || "unknown"}; ${n(m.bpm, " bpm")}; cuts on the beat `
    + `${m.cutsOnBeat === null ? "unknown"
      : `${Math.round(m.cutsOnBeat * 100)}%`}`,
    `- voice: ${s.voice.kind}; ${s.voice.language || "-"} / `
    + `${s.voice.dialect || "-"}`,
    ...s.voice.transcript.map((t) => `  - ${n(t.from)}-${n(t.to)} s: `
      + t.text),
    ...s.effects.map((e) => `- effect at ${n(e.at)} s: ${e.what}`),
    `- loudness ${n(s.lufs, " LUFS")}, true peak ${n(s.truePeakDb, " dB")}`];
}

function tail(d: PieceDossier): string[] {
  const rs = d.results;
  const x = (k: "likes" | "comments" | "views") =>
    `${k} ${n(rs[k].value)} (${n(rs[k].vsMedian, "x")} the median)`;
  return ["", "## Hook, cover, caption", "",
    `- first 2 s: ${d.hook.firstTwoSeconds ?? "unknown"}; picture or sound`
    + ` changes by 2 s: ${d.hook.changeBy2s ? "yes" : "no"}`,
    `- cover: ${d.cover.source}, sharpness ${n(d.cover.sharpness)}`,
    `- caption: ${d.caption}`,
    `- hashtags: ${d.hashtags.join(" ") || "none"}`,
    `- place: ${d.locationName ?? "unknown"}; pinned: `
    + `${d.pinned === null ? "unknown" : d.pinned}`,
    "", "## Results", "", `- ${x("likes")}, ${x("comments")}, ${x("views")}`,
    "", "## Scores (measured rules, not a judge)", "",
    ...Object.entries(d.scores).map(([k, v]) =>
      `- ${k}: ${v.score} (${v.reason})`),
    "", "## What works", "", ...list(d.worksWell),
    "", "## What is weak", "", ...list(d.weak),
    "", "## Direction to beat it", "", ...list(d.toBeat),
    "", "## Cost and unknowns", "",
    `- describe: ${n(d.cost.seconds, " s")} x ${d.cost.ratePerSecond} = `
    + `${n(d.cost.estimate)}${d.cost.cacheHit ? " (cached, none spent)" : ""}`,
    ...Object.entries(d.unknown).map(([k, v]) => `- unknown ${k}: ${v}`)];
}

export const dossierMarkdown = (d: PieceDossier) =>
  [...top(d), ...structure(d), ...sound(d), ...tail(d), ""].join("\n");

export function writeDossier(d: PieceDossier): void {
  mkdirSync(path.dirname(d.paths.json), { recursive: true });
  writeFileSync(d.paths.json, JSON.stringify(d, null, 2));
  writeFileSync(d.paths.markdown, dossierMarkdown(d));
}
