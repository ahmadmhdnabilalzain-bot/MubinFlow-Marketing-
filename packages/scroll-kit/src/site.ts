// Writing the whole site: the page, the script, the frames and the
// editable source of the text. Refuses frames that do not match their
// manifest; reports the transfer budget and the pacing faults.
import fs from "node:fs";
import path from "node:path";
import { transferBudget, type Budget } from "./budget";
import { verifyFrames } from "./manifest";
import { lintTimeline, type Issue, type Timeline } from "./pacing";
import { buildPage } from "./page";
import { runtimeSource } from "./runtime";
import { no, type Manifest, type Result } from "./types";

export type Leg = { id: string; media?: string; frameDir: string;
  manifest: Manifest; timeline: Timeline };
export type SiteInput = { outDir: string; title: string;
  posterAlt: string; lang?: string; dir?: "ltr" | "rtl"; legs: Leg[];
  target?: "desktop" | "mobile" };
export type Site = { page: string; budget: Budget; issues: Issue[] };

export function writeSite(i: SiteInput): Result<Site> {
  if (i.legs.length === 0) return no("bad-input", "no legs");
  if (new Set(i.legs.map((l) => l.id)).size !== i.legs.length)
    return no("bad-input", "leg ids repeat");
  if (i.legs.some((l) => !/^[a-z0-9-]{1,30}$/.test(l.id)))
    return no("bad-input", "a leg id is lower case letters, digits, dashes");
  for (const l of i.legs) {
    const v = verifyFrames(l.frameDir, l.manifest);
    if (!v.ok) return v;
    if (l.timeline.frameCount !== l.manifest.frames.count)
      return no("mismatch", `${l.id}: timeline and frames differ in count`);
  }
  fs.mkdirSync(i.outDir, { recursive: true });
  for (const l of i.legs) {
    const to = path.join(i.outDir, "frames", l.id);
    fs.mkdirSync(to, { recursive: true });
    for (const f of l.manifest.files)
      fs.copyFileSync(path.join(l.frameDir, f.name), path.join(to, f.name));
  }
  const sets = i.legs.map((l) => ({ id: l.id, manifest: l.manifest,
    timeline: l.timeline, ...(l.media ? { media: l.media } : {}) }));
  const page = path.join(i.outDir, "index.html");
  fs.writeFileSync(page, buildPage({ title: i.title,
    posterAlt: i.posterAlt, sets,
    ...(i.lang ? { lang: i.lang } : {}), ...(i.dir ? { dir: i.dir } : {}) }));
  fs.writeFileSync(path.join(i.outDir, "scroll-kit.js"), runtimeSource());
  const copy = Object.fromEntries(i.legs.map((l) => [l.id,
    l.timeline.stops.map((c) => ({ id: c.id, copy: c.copy ?? "" }))]));
  fs.writeFileSync(path.join(i.outDir, "copy.json"),
    JSON.stringify(copy, null, 2) + "\n");
  const issues = i.legs.flatMap((l) => lintTimeline(l.timeline));
  const budget = transferBudget(i.legs.map((l) => l.manifest), i.target);
  return { ok: true, value: { page, budget, issues } };
}
