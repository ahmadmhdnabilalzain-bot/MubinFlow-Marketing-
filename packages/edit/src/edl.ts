// CMX3600 EDL, written and read. One picture track: each clip is an
// event with source and record timecodes; a join is the standard pair
// (the outgoing clip's zero-length cut and a `D nnn` event); speed is
// an `M2` line; the clip's name, its source file and its grade (ASC
// SOP and SAT comment lines, and one for contrast) follow as comments.
import { cdlLines, fromCdl, readCdlLines, toCdl } from "./cdl";
import { layout } from "./layout";
import { clipSchema, timelineSchema, videoTrack, type Clip, type Timeline }
  from "./timeline";

const TC = "\\d\\d:\\d\\d:\\d\\d:\\d\\d";

export const tc = (f: number, fps: number): string => {
  const p = (n: number) => String(n).padStart(2, "0");
  const s = Math.floor(f / fps);
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${
    p(s % 60)}:${p(f % fps)}`;
};

const untc = (s: string, fps: number): number => {
  const [h, m, sec, f] = s.split(":").map(Number) as number[];
  return ((h! * 60 + m!) * 60 + sec!) * fps + f!;
};

/** The timeline as a CMX3600 EDL (text). */
export function toEdl(t: Timeline): string {
  const fps = t.canvas.fps;
  const path = new Map(t.sources.map((s) => [s.id, s.path]));
  const out = [`TITLE: ${t.title ?? "edit"}`, "FCM: NON-DROP FRAME", ""];
  const e = (n: number) => String(n).padStart(3, "0");
  let n = 0;
  for (const p of layout(t)) {
    const c = p.clip;
    const a = Math.round(c.in * fps);
    const b = a + Math.round((c.out - c.in) * fps);
    const rec = `${tc(p.start, fps)} ${tc(p.start + p.frames, fps)}`;
    n += 1;
    if (p.joinFrames > 0) {
      const prev = out.length;
      out.splice(prev, 0, ...outgoingCut(out, n, p.start, fps));
    }
    const kind = p.joinFrames > 0 ? `D    ${String(p.joinFrames).padStart(
      3, "0")}` : "C       ";
    out.push(`${e(n)}  AX       V     ${kind} ${tc(a, fps)} ${tc(b, fps)} `
      + rec);
    if (c.speed !== 100) out.push(`M2   AX       ${(fps * c.speed / 100)
      .toFixed(1)}                ${tc(a, fps)}`);
    out.push(`* FROM CLIP NAME: ${c.id}`,
      `* SOURCE FILE: ${path.get(c.source) ?? ""}`);
    if (c.grade) {
      out.push(...cdlLines(toCdl(c.grade)),
        `* MF_CONTRAST ${c.grade.contrast}`);
    }
    if (c.join) out.push(`* JOIN: ${c.join.kind}`);
    out.push("");
  }
  return out.join("\n");
}

/** The zero-length cut of the outgoing clip that precedes a dissolve:
 * it repeats the previous event's source out and the join's start. */
function outgoingCut(lines: string[], n: number, start: number,
  fps: number): string[] {
  const prev = [...lines].reverse().find((l) => /^\d{3}\s/.test(l));
  const m = prev?.match(new RegExp(`(${TC})\\s+(${TC})\\s+\\S+\\s+\\S+$`));
  if (!prev || !m) return [];
  const out = m[2] as string;
  return [`${String(n).padStart(3, "0")}  AX       V     C        ${out} `
    + `${out} ${tc(start, fps)} ${tc(start, fps)}`];
}

type Canvas = Timeline["canvas"];

const EVENT = new RegExp(`^(\\d+)\\s+(\\S+)\\s+(\\S+)\\s+(C|D)\\s*(\\d+)?`
  + `\\s+(${TC})\\s+(${TC})\\s+(${TC})\\s+(${TC})\\s*$`);

/** Reads an EDL (picture events). The canvas is given: an EDL has no
 * frame size. */
export function fromEdl(text: string, canvas: Canvas): Timeline {
  const fps = canvas.fps;
  const lines = text.split(/\r?\n/);
  const sources = new Map<string, string>();
  const items: Clip[] = [];
  const at = (i: number) => {
    const body: string[] = [];
    for (let j = i + 1; j < lines.length && !EVENT.test(lines[j] as string)
      && lines[j]; j++) body.push(lines[j] as string);
    return body;
  };
  lines.forEach((line, i) => {
    const m = EVENT.exec(line);
    if (!m || (m[4] === "C" && m[6] === m[7])) return;
    const body = at(i);
    items.push(eventClip(m, body, fps, sources, items.length));
  });
  return timelineSchema.parse({ canvas, sources: [...sources].map(
    ([path, id]) => ({ id, path })), tracks: [{ id: "v1", kind: "video",
    items }] });
}

function eventClip(m: RegExpExecArray, body: string[], fps: number,
  sources: Map<string, string>, n: number): Clip {
  const file = body.map((l) => /^\*\s*SOURCE FILE:\s*(.*)$/.exec(l)?.[1])
    .find((x) => x !== undefined) ?? "";
  if (!sources.has(file)) sources.set(file, `src-${sources.size + 1}`);
  const name = body.map((l) => /^\*\s*FROM CLIP NAME:\s*(.*)$/.exec(l)?.[1])
    .find(Boolean) ?? `k${n + 1}`;
  const a = untc(m[6] as string, fps);
  const b = untc(m[7] as string, fps);
  const speed = body.map((l) => /^M2\s+\S+\s+([\d.]+)/.exec(l)?.[1])
    .find(Boolean);
  const cdl = readCdlLines(body);
  const contrast = body.map((l) => /^\*\s*MF_CONTRAST\s+(\S+)/.exec(l)?.[1])
    .find(Boolean);
  const kind = body.map((l) => /^\*\s*JOIN:\s*(\S+)/.exec(l)?.[1])
    .find(Boolean) ?? "dissolve";
  return clipSchema.parse({ id: name, source: sources.get(file),
    in: a / fps, out: b / fps,
    speed: speed ? Number(speed) / fps * 100 : 100,
    ...(cdl ? { grade: fromCdl({ ...cdl, contrast: contrast
      ? Number(contrast) : 1 }) } : {}),
    ...(m[4] === "D" ? { join: { kind, seconds: Number(m[5]) / fps } }
      : {}) });
}

export { videoTrack };
