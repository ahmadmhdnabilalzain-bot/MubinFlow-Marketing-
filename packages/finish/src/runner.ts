// The runner of `film_finish` on the edit suite: it reads the
// timeline and its sources from the client's files, finishes on the
// engine the host chose, and stores what comes out. An export goes
// through the delivery profile and its checker. It never throws.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  getProfile, type DeliveryProfile,
} from "@payroll/marketing-delivery-profiles";
import {
  marketingEditBlenderEngine, marketingEditCheckLayers,
  marketingEditDeliver, marketingEditDraftEngine, marketingEditRead,
  marketingEditSafeOf, marketingEditStudioLayers, marketingEditHolds,
  type MarketingEditEngine,
} from "@payroll/marketing-edit";
import { pictureAct, type LayoutRender } from "./picture-runner";
import type {
  FinishAnswer, FinishOutput, FinishRequest, FinishRunner,
} from "@payroll/marketing/marketing";
import type { MarketingFiles } from "@payroll/marketing/marketing";

export type FinishRunnerOptions = {
  files: MarketingFiles;
  /** A folder for the work; a temporary one if unset. */
  work?: string;
  /** Blender's Python, when it is not where the engine looks. */
  python?: string;
  /** The Resolve engine, where the host has it installed and licensed. */
  resolve?: () => MarketingEditEngine;
  /** The studio, for a picture's layout of another ratio. */
  layout?: LayoutRender;
  now?: () => number;
};

type Rendering = Awaited<ReturnType<MarketingEditEngine["render"]>>;
const no = (code: "refused" | "failed" | "not-connected",
  message: string): FinishAnswer => ({ ok: false, code,
  message: message.slice(0, 500) });

/** What the engine refused, in its own words, joined. */
const why = (r: { refusals: { where: string; message: string }[] }) =>
  r.refusals.map((x) => `${x.where}: ${x.message}`).join("; ");

/** The device an engine reported: the GPU's name, or `cpu`. */
function deviceOf(r: Rendering): string {
  const rep = (r.ok ? r.report : {}) as { deviceUsed?: string;
    device?: { gpus?: string[] } };
  const gpu = rep.device?.gpus?.[0];
  return rep.deviceUsed === "GPU" && gpu ? gpu.slice(0, 60) : "cpu";
}

async function storeAll(o: FinishRunnerOptions, client: string,
  r: Extract<Rendering, { ok: true }>): Promise<FinishOutput | string> {
  const keep = async (file: string, extension: string) => {
    // Read in pieces: a film is never held whole.
    const put = await o.files.putFile(client, { purpose: "media",
      extension, path: file });
    return put.ok ? put.ref : null;
  };
  const frames: FinishOutput["frames"] = [];
  for (const f of r.frames) {
    const ref = await keep(f.path, "png");
    if (!ref) return "a frame could not be stored";
    frames.push({ ref, atMs: f.atMs });
  }
  const file = r.file ? await keep(r.file, "mp4") : undefined;
  if (r.file && !file) return "the film could not be stored";
  const loud = (r.report as { loudness?: unknown }).loudness;
  return { ...(file ? { file } : {}), frames, measures: { ...r.measures,
    engine: r.engine?.id ?? "unknown", draft: r.draft === true,
    ...(loud ? { loudness: loud } : {}) },
  device: deviceOf(r), machineMs: 0 };
}

const SOURCE_ID = /^[a-z][a-z0-9-]{0,39}$/;
/** The timeline of the client, with each source made a local file. */
async function readIn(o: FinishRunnerOptions, q: FinishRequest,
  dir: string) {
  const f = await o.files.read(q.client, q.timeline);
  if (!f.ok) return no("refused", `the timeline: ${f.message}`);
  let raw: { sources?: { id: string; path: string }[] };
  try { raw = JSON.parse(new TextDecoder().decode(f.bytes)); } catch {
    return no("refused", "the timeline is not JSON");
  }
  for (const s of raw.sources ?? []) {
    // The id names a file here, so it is held to the shape of an id
    // before anything is written, not only when the timeline is read.
    if (!SOURCE_ID.test(String(s?.id)) || typeof s.path !== "string") {
      return no("refused", "a source needs an id of lower-case words "
        + "with digits and hyphens, and a path");
    }
    const file = path.join(dir, `${s.id}${path.extname(s.path)}`);
    // Written to the folder in pieces: a film is never held whole.
    const g = await o.files.readToFile(q.client, s.path, file);
    if (!g.ok) return no("refused", `source ${s.id}: ${g.message}`);
    s.path = file;
  }
  const t = marketingEditRead(raw);
  return t.ok ? t.timeline : no("refused", why(t));
}

type Export = Parameters<Parameters<typeof marketingEditDeliver>[0]>[0];
type Timeline = Parameters<MarketingEditEngine["render"]>[0];
type Layers = Parameters<typeof marketingEditBlenderEngine>[0] extends
  infer B ? B extends { layers?: infer L } ? L : never : never;

/** The words of the timeline (laid in for the final acts only: a
 * rough cut, a grade or a mix is looked at without them): held
 * against the frames they sit on (and the profile's safe zone), then
 * rendered by the studio with true alpha for the Blender engine to
 * place. A layer that fails refuses the act with the reason; the
 * studio's own words are the reason. */
async function words(t: Timeline, dir: string, p?: DeliveryProfile):
  Promise<{ layers: Layers } | FinishAnswer> {
  const safe = p?.safeZone ? marketingEditSafeOf(t, p.safeZone)
    : undefined;
  const bad = await marketingEditCheckLayers(t, "/", dir, safe);
  if (bad.length) return no("refused", `words on screen: ${why(
    { refusals: bad })}`);
  const layers = await marketingEditStudioLayers(t, dir, 2, {
    ...(safe ? { safe } : {}), skipMeasure: true });
  return { layers };
}

function engineOf(o: FinishRunnerOptions, q: FinishRequest,
  exp?: Export, layers?: Layers): MarketingEditEngine | FinishAnswer {
  if (q.engine === "draft") return marketingEditDraftEngine;
  if (q.engine === "resolve") {
    return o.resolve ? o.resolve() : no("not-connected",
      "the Resolve engine is not set up on this host");
  }
  return marketingEditBlenderEngine({ ...(o.python ? { python: o.python }
    : {}), ...(exp ? { export: exp } : {}), ...(layers ? { layers }
    : {}) });
}

/** The runner, for a host with a Files port. */
export function finishRunner(o: FinishRunnerOptions): FinishRunner {
  return async (q) => {
    if (q.act === "export-picture") return pictureAct(o, q);
    const dir = fs.mkdtempSync(path.join(o.work ?? os.tmpdir(), "finish-"));
    try {
      const t = await readIn(o, q, dir);
      if ("ok" in t) return t;
      return await run(o, q, t, dir);
    } catch (e) {
      return no("failed", String((e as Error)?.message ?? e));
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  };
}

const held = (t: Parameters<typeof marketingEditHolds>[0]) => {
  const holds = marketingEditHolds(t);
  return holds.length ? { holds } : {};
};

async function run(o: FinishRunnerOptions, q: FinishRequest,
  whole: Parameters<MarketingEditEngine["render"]>[0], dir: string):
  Promise<FinishAnswer> {
  const finalAct = q.act === "export" || q.act === "composite";
  const t = finalAct ? whole : { ...whole, layers: [] };
  const p = q.act === "export" ? getProfile(q.profile ?? "") : undefined;
  if (q.act === "export" && !p) {
    return no("refused", `no delivery profile "${q.profile}"`);
  }
  const began = (o.now ?? Date.now)();
  const w = q.engine === "blender" && finalAct && t.layers.length > 0
    ? await words(t, dir, p) : { layers: undefined };
  if ("ok" in w) return w;
  const e = engineOf(o, q, undefined, w.layers);
  if ("ok" in e) return e;
  const ro = { base: "/", work: path.join(dir, "out") };
  let r: Rendering | Awaited<ReturnType<typeof marketingEditDeliver>>;
  if (p) {
    r = await marketingEditDeliver((x) => engineOf(o, q, x, w.layers) as
      MarketingEditEngine, t, { ...ro, mode: "final" }, p, q.rateClass);
  } else {
    r = await e.render(t, { ...ro, mode: q.times ? "stills" : "draft",
      ...(q.times ? { times: q.times } : {}) });
  }
  if (!r.ok) return no("refused", why(r));
  const out = await storeAll(o, q.client, r);
  if (typeof out === "string") return no("failed", out);
  const ms = (o.now ?? Date.now)() - began;
  return { ok: true, out: { ...out, machineMs: ms, ...(q.act === "export"
    && q.profile ? { delivered: q.profile, ...held(t) } : {}) } };
}
