// The composition route: the studio's own components. The studio
// renders a whole film from a composition file; stills and a draft are
// taken from that film, so nothing here changes what the studio makes.
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import fs from "node:fs";
import path from "node:path";
import {
  marketingStudioDrawnRefusals, marketingStudioRender,
  marketingStudioStill, marketingStudioValidate,
} from "@payroll/marketing-studio";
import { ff } from "./ff";
import { withoutAnchors } from "./retime";
import { withSoundEvents } from "./sound-events";
import { studioRoot } from "./studio-root";
import type { RouteInput, RouteMade, RouteRefused } from "./types";

type Comp = { canvas?: { fps?: number; frames?: number };
  sources?: { path?: string }[]; fonts?: { file?: string }[] };

/** Where the composition sits so that `../assets/...` finds the
 * studio's assets: a folder of its own, with a link to them. */
function lay(work: string, source: string): string {
  const dir = path.join(work, "compositions");
  fs.mkdirSync(dir, { recursive: true });
  const link = path.join(work, "assets");
  if (!fs.existsSync(link)) {
    fs.symlinkSync(path.join(studioRoot(), "assets"), link, "dir");
  }
  const file = path.join(dir, "piece.json");
  fs.writeFileSync(file, source);
  return file;
}

/** Every file a composition names must sit inside the studio's assets
 * (or the working folder): nothing outside is read for an agent. */
function outside(c: Comp, file: string): string[] {
  const inside = (p: string) => {
    const full = path.resolve(path.dirname(file), p);
    const ok = [path.dirname(path.dirname(file)), studioRoot()];
    return ok.some((r) => full === r || full.startsWith(`${r}${path.sep}`));
  };
  const named = [...(c.sources ?? []).map((s) => s.path),
    ...(c.fonts ?? []).map((f) => f.file)];
  return named.flatMap((p) => typeof p === "string" && !inside(p)
    ? [`${p}: a file outside the studio's folders is not read`] : []);
}

/** The refusal of a composition, in the studio's words, or null. A
 * final is the delivery: it must also be a finished piece, with motion
 * blur and depth of field (LEDGER 4ae). A draft and stills are not. */
function refusal(source: string, file: string, i: RouteInput) {
  let raw: unknown;
  try { raw = JSON.parse(source); } catch {
    return "the composition is not valid JSON";
  }
  const drawn = marketingStudioDrawnRefusals(raw);
  if (drawn.length) return drawn.join("; ");
  const v = marketingStudioValidate(raw, { finished: i.mode === "final" });
  if (!v.ok) return v.refusals.map((r) => `${r.where}: ${r.message}`)
    .join("; ");
  const c = raw as Comp;
  const fps = c.canvas?.fps ?? 30;
  const secs = (c.canvas?.frames ?? 0) / fps;
  if (secs > i.limits.maxSeconds || (c.canvas?.frames ?? 0)
    > i.limits.maxFrames) {
    return `the composition runs ${secs.toFixed(1)} s; the limit is `
      + `${i.limits.maxSeconds} s and ${i.limits.maxFrames} frames`;
  }
  return outside(c, file).join("; ") || null;
}

/** Cuts a half-size copy at the composition's own rate: the draft. */
async function halve(final: string, out: string) {
  await ff("ffmpeg", ["-v", "error", "-y", "-i", final, "-vf",
    chain("scale=trunc(iw/4)*2:trunc(ih/4)*2", END_709), "-c:v",
      "libx264", "-crf",
    "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "copy",
    out]);
}

/** Renders a composition as stills, a draft or a final. */
export async function routeComposition(i: RouteInput):
Promise<RouteMade | RouteRefused> {
  let source = i.source;
  try {
    source = withoutAnchors(withSoundEvents(i.source, i.work));
  } catch (e) {
    return { ok: false, message: String((e as Error).message).slice(0, 500) };
  }
  const file = lay(i.work, source);
  const why = refusal(source, file, i);
  if (why) return { ok: false, message: why };
  const film = path.join(i.work, "composition.mp4");
  if (i.mode === "stills") return stillsOf(file, source, i);
  try {
    await marketingStudioRender(file, film, { finished: i.mode === "final",
      ...(i.opts.workers === undefined ? {} : { workers: i.opts.workers }) });
  } catch (e) {
    return { ok: false, message: String((e as Error).message).slice(0, 500) };
  }
  if (i.mode === "final") return { ok: true, blocked: [], frames: [], film };
  const draft = path.join(i.work, "composition-draft.mp4");
  await halve(film, draft);
  return { ok: true, blocked: [], frames: [], film: draft };
}

/** Stills straight from the page, lossless: no film is made, so the
 * PNG is what the composition draws and not a frame of an encode. */
async function stillsOf(file: string, source: string, i: RouteInput):
  Promise<RouteMade | RouteRefused> {
  const fps = (JSON.parse(source) as Comp).canvas?.fps ?? 30;
  const frames = [];
  try {
    for (const t of i.times) {
      const f = path.join(i.work, `still-${t}.png`);
      fs.writeFileSync(f, await marketingStudioStill(file,
        Math.round(t * fps), i.opts.workers));
      frames.push({ path: f, atMs: Math.round(t * 1000) });
    }
  } catch (e) {
    return { ok: false, message: String((e as Error).message).slice(0, 500) };
  }
  return { ok: true, blocked: [], frames };
}
