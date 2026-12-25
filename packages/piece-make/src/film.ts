// The cut: dressed shots and the mixed sound laid on an edit timeline,
// rendered by the engine the route names (Blender, or FFmpeg as the
// fallback), exported with the delivery profile's settings and
// checked against the profile. A route that cannot run falls back to
// the other, and the log says so.
import {
  marketingEditBlenderEngine, marketingEditDraftEngine,
  marketingEditExportFromProfile, marketingEditFindBlender,
  marketingEditNormaliseLoudness,
  marketingEditRead, type MarketingEditEngine,
  type MarketingEditExportSettings, type MarketingEditTimeline,
} from "@payroll/marketing-edit";
import { checkFile, getProfile, type DeliveryProfile }
  from "@payroll/marketing-delivery-profiles";
import fs from "node:fs";
import type { Log } from "./log";
import { AIM_NUDGE } from "./sound";
import type { Canvas } from "./overlay";
import type { Refs } from "./types";

export interface CutShot { file: string; seconds: number }
export interface Film {
  file: string; engine: string; route: "ffmpeg" | "blender";
  renderMs: number; fallback: string | null;
}

export function timelineOf(shots: CutShot[], sound: string | null,
  c: Canvas): MarketingEditTimeline {
  const sources = [...shots.map((s, i) => ({ id: `s${i + 1}`,
    path: s.file })), ...(sound ? [{ id: "mix", path: sound }] : [])];
  const r = marketingEditRead({ canvas: c, sources, tracks: [
    { id: "v1", kind: "video", items: shots.map((s, i) => ({
      id: `c${i + 1}`, source: `s${i + 1}`, in: 0, out: s.seconds })) },
    ...(sound ? [{ id: "a1", kind: "audio", items: [{ id: "sd1",
      source: "mix", at: 0 }] }] : [])] });
  if (!r.ok) throw new Error(r.refusals.map((x) => `${x.where}: `
    + x.message).join("; "));
  return r.timeline;
}

type Made = (e: MarketingEditExportSettings) => MarketingEditEngine;

function engines(refs: Refs, log: Log): { route: Film["route"];
  make: Made; note: string | null } {
  if (refs.route === "blender") {
    const py = refs.blenderPython ?? marketingEditFindBlender();
    if (py && fs.existsSync(py)) {
      return { route: "blender", note: null, make: (e) =>
        marketingEditBlenderEngine({ python: py, export: e }) };
    }
    log.add("route", "Blender's Python was not found: the FFmpeg route "
      + "makes the film instead");
    return { route: "ffmpeg", make: () => marketingEditDraftEngine,
      note: "Blender not found" };
  }
  return { route: "ffmpeg", make: () => marketingEditDraftEngine,
    note: null };
}

async function once(t: MarketingEditTimeline, make: Made, work: string,
  exp: MarketingEditExportSettings) {
  return make(exp).render(t, { base: "/", work, mode: "final" });
}

/** Loudness to the aim, then the profile's own check of the file. */
async function settle(file: string, p: DeliveryProfile, log: Log) {
  const norm = await marketingEditNormaliseLoudness(file, {
    targetLufs: (p.loudness?.targetLufs ?? -14) + AIM_NUDGE,
    maxTruePeakDb: p.loudness?.maxTruePeakDb ?? -1 }, { codec: "AAC",
    kbps: p.audio?.bitRateKbps?.deliver ?? 128 });
  if (norm) log.add("loudness", `film ${norm.beforeLufs} to `
    + `${norm.afterLufs} LUFS, true peak ${norm.afterTruePeakDb} dB in `
    + `${norm.passes.length} pass(es)`);
  // a piece made here is a reel or an ad: a plain film
  const ck = await checkFile(file, p, { rateClass: "film" });
  for (const w of ck.warnings ?? []) log.add("limits", w);
  if (!ck.ok) throw new Error(`the profile ${p.id} refuses the file: `
    + ck.differences.join("; "));
}

/** Renders and checks the film; throws with the engine's words. */
export async function renderFilm(t: MarketingEditTimeline, refs: Refs,
  work: string, log: Log): Promise<Film> {
  const p = getProfile(refs.network)!;
  const exp = marketingEditExportFromProfile(p, t);
  if ("ok" in exp) throw new Error(exp.refusals.map((x) => x.message)
    .join("; "));
  let { route, make, note } = engines(refs, log);
  const t0 = Date.now();
  let r = await once(t, make, work, exp);
  if (!r.ok && route === "blender") {
    note = r.refusals.map((x) => x.message).join("; ");
    log.add("route", `Blender refused (${note}): FFmpeg route instead`);
    route = "ffmpeg";
    r = await once(t, () => marketingEditDraftEngine, `${work}-ff`, exp);
  }
  if (!r.ok || !r.file) throw new Error(r.ok ? "no file" : r.refusals
    .map((x) => x.message).join("; "));
  const renderMs = Date.now() - t0;
  await settle(r.file, p, log);
  log.add("render", `${r.engine?.id ?? route} rendered ${r.file} in `
    + `${renderMs} ms; the profile check passed`);
  return { file: r.file, engine: r.engine?.id ?? route, route, renderMs,
    fallback: note };
}
