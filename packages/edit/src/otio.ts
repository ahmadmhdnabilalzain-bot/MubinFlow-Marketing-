// Export to OpenTimelineIO JSON (Timeline.1), the interchange a
// person's editing program reads. This is the shape only, written
// directly; the OTIO library is not a dependency. What does not
// travel (grades, masks, stabilising) is listed in `metadata`.
import { layout } from "./layout";
import type { Timeline } from "./timeline";

const rt = (value: number, rate: number) => ({
  OTIO_SCHEMA: "RationalTime.1", rate, value });
const range = (start: number, dur: number, rate: number) => ({
  OTIO_SCHEMA: "TimeRange.1", start_time: rt(start, rate),
  duration: rt(dur, rate) });

/** The timeline as an OTIO document (a plain object). */
export function toOtio(t: Timeline): Record<string, unknown> {
  const fps = t.canvas.fps;
  const path = new Map(t.sources.map((s) => [s.id, s.path]));
  const children: unknown[] = [];
  for (const p of layout(t)) {
    const c = p.clip;
    if (p.joinFrames > 0 && c.join) {
      children.push({ OTIO_SCHEMA: "Transition.1", name: c.join.kind,
        transition_type: "SMPTE_Dissolve",
        in_offset: rt(p.joinFrames, fps), out_offset: rt(0, fps),
        metadata: {} });
    }
    children.push({ OTIO_SCHEMA: "Clip.2", name: c.id,
      source_range: range(Math.round(c.in * fps),
        Math.round((c.out - c.in) * fps), fps),
      media_reference: { OTIO_SCHEMA: "ExternalReference.1",
        target_url: path.get(c.source) ?? "" },
      effects: c.speed === 100 && !c.ramp ? [] : [{
        OTIO_SCHEMA: "LinearTimeWarp.1", name: "speed",
        time_scalar: c.speed / 100 }],
      metadata: { editSuite: { grade: c.grade ?? null, fix: c.fix ?? null,
        reverse: c.reverse, ramp: c.ramp ?? null } } });
  }
  return { OTIO_SCHEMA: "Timeline.1", name: t.title ?? "edit",
    global_start_time: rt(0, fps),
    tracks: { OTIO_SCHEMA: "Stack.1", name: "tracks", metadata: {},
      children: [{ OTIO_SCHEMA: "Track.1", name: "V1", kind: "Video",
        children, metadata: {} }] },
    metadata: { editSuite: { notCarried: ["whole-film grade and look",
      "titles", "sound tracks", "masks", "stabilising", "ramps' curves"] } } };
}
