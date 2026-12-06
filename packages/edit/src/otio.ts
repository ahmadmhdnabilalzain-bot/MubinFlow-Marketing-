// OpenTimelineIO (Timeline.1) JSON, written and read back. The shape
// is OTIO's; the library is not a dependency. Structure is written the
// way a professional program reads it (clips with a source range and a
// media reference, a time warp, transitions); what OTIO has no field
// for (grades, masks, repairs, titles, decisions) travels in metadata
// under `mubinflow`, with each clip's grade also as ASC CDL values.
import { toCdl } from "./cdl";
import { layout } from "./layout";
import { clipSchema, timelineSchema, videoTrack, type Clip, type Timeline }
  from "./timeline";

const rt = (value: number, rate: number) => ({
  OTIO_SCHEMA: "RationalTime.1", rate, value });
const range = (start: number, dur: number, rate: number) => ({
  OTIO_SCHEMA: "TimeRange.1", start_time: rt(start, rate),
  duration: rt(dur, rate) });

type Obj = Record<string, unknown>;

function clipNode(t: Timeline, c: Clip, path: string): Obj {
  const fps = t.canvas.fps;
  const len = Math.round((c.out - c.in) * fps);
  return { OTIO_SCHEMA: "Clip.2", name: c.id,
    source_range: range(Math.round(c.in * fps), len, fps),
    media_reference: { OTIO_SCHEMA: "ExternalReference.1",
      target_url: path, metadata: {} },
    effects: c.speed === 100 ? [] : [{ OTIO_SCHEMA: "LinearTimeWarp.1",
      name: "speed", effect_name: "LinearTimeWarp",
      time_scalar: c.speed / 100, metadata: {} }],
    metadata: { mubinflow: { clip: c, cdl: c.grade ? toCdl(c.grade)
      : null } } };
}

/** The timeline as an OTIO document (a plain object). */
export function toOtio(t: Timeline): Obj {
  const fps = t.canvas.fps;
  const path = new Map(t.sources.map((s) => [s.id, s.path]));
  const children: Obj[] = [];
  for (const p of layout(t)) {
    if (p.joinFrames > 0 && p.clip.join) {
      children.push({ OTIO_SCHEMA: "Transition.1", name: p.clip.join.kind,
        transition_type: "SMPTE_Dissolve", in_offset: rt(p.joinFrames, fps),
        out_offset: rt(0, fps), metadata: { mubinflow: {
          join: p.clip.join } } });
    }
    children.push(clipNode(t, p.clip, path.get(p.clip.source) ?? ""));
  }
  return { OTIO_SCHEMA: "Timeline.1", name: t.title ?? "edit",
    global_start_time: rt(0, fps),
    tracks: { OTIO_SCHEMA: "Stack.1", name: "tracks", metadata: {},
      children: [{ OTIO_SCHEMA: "Track.1", name: "V1", kind: "Video",
        children, metadata: {} }] },
    metadata: { mubinflow: { timeline: t, look: t.look ?? null,
      grade: t.grade ?? null, notCarriedByOtio: ["grade", "look", "masks",
        "repairs", "titles", "sound levels", "ramps"] } } };
}

const num = (v: unknown, d = 0) => (typeof v === "number" ? v : d);
const val = (o: unknown): number => num((o as Obj | undefined)?.value);

/** Reads an OTIO document back into a timeline. Structure comes from
 * the OTIO fields; the rest from `mubinflow` metadata where present. */
export function fromOtio(doc: unknown): Timeline {
  const d = doc as Obj;
  const meta = ((d.metadata as Obj | undefined)?.mubinflow ?? {}) as Obj;
  const base = timelineSchema.parse(meta.timeline ?? { canvas: {
    width: 1920, height: 1080, fps: 30 }, sources: [{ id: "s1",
    path: "none" }], tracks: [{ id: "v1", kind: "video", items: [{
    id: "x", source: "s1", in: 0, out: 1 }] }] });
  const fps = base.canvas.fps;
  const track = ((d.tracks as Obj).children as Obj[]).find((c) =>
    c.kind === "Video") as Obj;
  const ids = new Map(base.sources.map((s) => [s.path, s.id]));
  const sources = [...base.sources];
  const items: Clip[] = [];
  let join: Clip["join"];
  for (const n of track.children as Obj[]) {
    if (n.OTIO_SCHEMA === "Transition.1") {
      const kept = ((n.metadata as Obj).mubinflow as Obj | undefined)?.join;
      join = { props: {}, ...(kept as object), kind: String(n.name),
        seconds: val(n.in_offset) / fps } as Clip["join"];
      continue;
    }
    const url = String(((n.media_reference as Obj).target_url));
    if (!ids.has(url)) {
      ids.set(url, `src-${sources.length + 1}`);
      sources.push({ id: ids.get(url) as string, path: url } as never);
    }
    items.push(clipFrom(n, ids.get(url) as string, fps, join));
    join = undefined;
  }
  const next = structuredClone(base);
  next.sources = sources;
  const v = videoTrack(next);
  if (v) v.items = items;
  return timelineSchema.parse(next);
}

function clipFrom(n: Obj, source: string, fps: number, join: Clip["join"]):
Clip {
  const kept = ((n.metadata as Obj).mubinflow as Obj | undefined)?.clip;
  const sr = n.source_range as Obj;
  const tw = (n.effects as Obj[]).find((e) => e.OTIO_SCHEMA
    === "LinearTimeWarp.1");
  const start = val(sr.start_time) / fps;
  return clipSchema.parse({ ...(kept as object), id: String(n.name),
    source, in: start, out: start + val(sr.duration) / fps,
    speed: tw ? num(tw.time_scalar, 1) * 100 : 100,
    ...(join ? { join } : { join: undefined }) });
}
