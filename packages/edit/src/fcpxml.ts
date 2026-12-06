// FCPXML 1.10, written and read (the dialect this module writes: it
// reads its own output and the plain parts of others'). Each clip is
// an asset-clip on the spine at its offset, with a time map for speed;
// a join is a `transition`; the clip's grade is metadata (FCPXML has no
// CDL element), as ASC CDL values and the full grade; the look is
// named in the sequence's metadata.
import { toCdl } from "./cdl";
import { layout } from "./layout";
import { clipSchema, timelineSchema, type Clip, type Timeline }
  from "./timeline";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unesc = (s: string) => s.replace(/&quot;/g, '"').replace(/&gt;/g, ">")
  .replace(/&lt;/g, "<").replace(/&amp;/g, "&");

/** Frames as FCPXML time: a rational of seconds. */
const time = (f: number, fps: number) => (f === 0 ? "0s" : `${f}/${fps}s`);

const md = (k: string, v: string) => `<md key="${k}" value="${esc(v)}"/>`;

function clipXml(t: Timeline, p: ReturnType<typeof layout>[number],
  asset: Map<string, string>): string {
  const fps = t.canvas.fps;
  const c = p.clip;
  const a = Math.round(c.in * fps);
  const srcLen = Math.round((c.out - c.in) * fps);
  const map = c.speed === 100 ? "" : `<timeMap><timept time="0s" value="`
    + `0s" interp="linear"/><timept time="${time(p.frames, fps)}" value="`
    + `${time(srcLen, fps)}" interp="linear"/></timeMap>`;
  const meta = [md("com.mubinflow.clip", JSON.stringify(c)),
    ...(c.grade ? [md("com.mubinflow.cdl", JSON.stringify(toCdl(c.grade)))]
      : [])].join("");
  return `<asset-clip ref="${asset.get(c.source)}" name="${esc(c.id)}" `
    + `offset="${time(p.start, fps)}" start="${time(a, fps)}" duration="`
    + `${time(p.frames, fps)}" tcFormat="NDF">${map}<metadata>${meta}`
    + "</metadata></asset-clip>";
}

/** The timeline as an FCPXML document (text). */
export function toFcpxml(t: Timeline): string {
  const fps = t.canvas.fps;
  const placed = layout(t);
  const asset = new Map(t.sources.map((s, i) => [s.id, `a${i + 1}`]));
  const longest = (id: string) => Math.max(1, ...placed.filter((p) =>
    p.clip.source === id).map((p) => Math.round(p.clip.out * fps)));
  const assets = t.sources.map((s) => `<asset id="${asset.get(s.id)}" `
    + `name="${esc(s.id)}" start="0s" duration="${time(longest(s.id), fps)}`
    + `" hasVideo="1" format="r1"><media-rep kind="original-media" src="`
    + `${esc(s.path)}"/></asset>`).join("");
  const spine = placed.flatMap((p) => [...(p.joinFrames > 0 && p.clip.join
    ? [`<transition name="${esc(p.clip.join.kind)}" offset="${time(p.start,
      fps)}" duration="${time(p.joinFrames, fps)}"/>`] : []),
  clipXml(t, p, asset)]).join("");
  const total = Math.max(...placed.map((p) => p.start + p.frames));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<fcpxml version="1.10">`
    + `<resources><format id="r1" name="edit" frameDuration="1/${fps}s" `
    + `width="${t.canvas.width}" height="${t.canvas.height}"/>${assets}`
    + `</resources><library><event name="edit"><project name="${esc(
      t.title ?? "edit")}"><sequence format="r1" duration="${time(total,
      fps)}" tcStart="0s" tcFormat="NDF"><spine>${spine}</spine>`
    + `<metadata>${md("com.mubinflow.timeline", JSON.stringify(t))}`
    + `${t.look ? md("com.mubinflow.look", t.look.lut) : ""}</metadata>`
    + "</sequence></project></event></library></fcpxml>\n";
}

const attrs = (s: string): Record<string, string> => Object.fromEntries(
  [...s.matchAll(/([\w:.-]+)="([^"]*)"/g)].map((m) => [m[1],
    unesc(m[2] as string)]));

const frames = (v: string | undefined, fps: number): number => {
  if (!v || v === "0s") return 0;
  const m = /^(\d+)\/(\d+)s$/.exec(v);
  return m ? Math.round(Number(m[1]) * fps / Number(m[2])) : 0;
};

/** Reads an FCPXML document back into a timeline. */
export function fromFcpxml(xml: string): Timeline {
  const fmt = attrs(/<format\s([^>]*)\/?>/.exec(xml)?.[1] ?? "");
  const fps = Number(/1\/(\d+)s/.exec(fmt.frameDuration ?? "")?.[1] ?? 30);
  const assetRe = /<asset\s([^>]*)>\s*<media-rep\s([^>]*)\/>/g;
  const src = new Map([...xml.matchAll(assetRe)]
    .map((m) => [attrs(m[1] as string).id as string, {
      id: attrs(m[1] as string).name as string,
      path: attrs(m[2] as string).src as string }]));
  const kept = /key="com.mubinflow.timeline" value="([^"]*)"/.exec(xml);
  const base = kept ? JSON.parse(unesc(kept[1] as string)) : {};
  const items: Clip[] = [];
  let join: Clip["join"];
  const re = new RegExp("<transition\\s([^>]*)/>|<asset-clip\\s([^>]*)>"
    + "(.*?)</asset-clip>", "g");
  for (const m of xml.matchAll(re)) {
    if (m[1]) {
      const a = attrs(m[1]);
      join = { kind: a.name as string, seconds: frames(a.duration, fps)
        / fps, props: {} };
      continue;
    }
    items.push(clipFrom(attrs(m[2] as string), m[3] as string, fps,
      src, join));
    join = undefined;
  }
  return timelineSchema.parse({ ...base, canvas: { width: Number(fmt.width),
    height: Number(fmt.height), fps }, sources: [...src.values()],
  tracks: [...(base.tracks ?? []).filter((t: { kind: string }) =>
    t.kind === "audio"), { id: "v1", kind: "video", items }] });
}

function clipFrom(a: Record<string, string>, inner: string, fps: number,
  src: Map<string, { id: string; path: string }>, join: Clip["join"]): Clip {
  const kept = /key="com.mubinflow.clip" value="([^"]*)"/.exec(inner)?.[1];
  const base = kept ? JSON.parse(unesc(kept)) : {};
  const start = frames(a.start, fps);
  const dur = frames(a.duration, fps);
  const tm = [...inner.matchAll(/<timept\s([^>]*)\/>/g)].map((m) =>
    attrs(m[1] as string));
  const srcLen = tm.length === 2 ? frames(tm[1]?.value, fps) : dur;
  return clipSchema.parse({ ...base, id: a.name, source: src.get(
    a.ref as string)?.id, in: start / fps, out: (start + srcLen) / fps,
  speed: speedOf(tm.length === 2 && dur ? srcLen / dur * 100 : 100,
    base.speed),
  ...(join ? { join: { ...(base.join ?? {}), ...join } }
    : { join: undefined }) });
}

/** The speed read from the time map, unless the metadata's is within
 * a per cent of it (rounding to whole frames makes 33.3 read 33.0). */
const speedOf = (read: number, kept: number | undefined): number =>
  (kept !== undefined && Math.abs(kept - read) < 1 ? kept
    : Number(read.toFixed(2)));
