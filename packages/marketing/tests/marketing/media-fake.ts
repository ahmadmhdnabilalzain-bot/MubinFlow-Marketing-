// A scripted Media and Viewer for the tests of the render tool: they
// write their frames and films through the Files port, as an adapter
// will, and say what they were asked, so a test can check both.
import {
  marketingFixture, marketingOk, marketingRefuse, type MarketingFiles,
  type MarketingMedia, type MarketingViewer,
} from "../../src/marketing";

export type FakeMediaOptions = {
  /** The service's own words: every render is refused with them. */
  refuse?: string;
  /** Refuses with this port code instead (`not-connected`). */
  off?: boolean;
  /** Answers with a shape the contract does not know. */
  badShape?: boolean;
  /** Frames named that no file holds. */
  lostFrames?: boolean;
  /** The analysis is refused (`not-connected`). */
  noAnalysis?: boolean;
  /** The analysis says the file has a sound track. */
  audio?: boolean;
  /** Runs while a render is in flight (after the request is taken). */
  during?: (() => Promise<void>) | undefined;
  /** Frames and files named under another purpose of the client. */
  foreignRef?: boolean;
  /** What a model render counts; the defaults are well inside limits. */
  model?: { triangles?: number; bytes?: number; omit?: boolean };
};

const enc = (s: string) => new TextEncoder().encode(s);

/** A fake renderer; `log` holds every request it was given. */
export function fakeMedia(files: MarketingFiles,
  o: FakeMediaOptions = {}) {
  const log: { client: string; request: unknown }[] = [];
  let n = 0;
  const media: MarketingMedia = {
    analyse: async (client, file) => {
      if (o.noAnalysis) return marketingRefuse("not-connected", "off");
      const a = marketingFixture("analysis") as { id: string };
      return marketingOk({ analysis: { ...a, client, file,
        id: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
        parts: { ...(a as any).parts, ...(o.audio ? { technical: {
          status: "present", container: "mp4", durationMs: 2000,
          audio: { codec: "aac", channels: 2, sampleRateHz: 48000,
            startMs: 0 } } } : {}), viewerReport: {
          status: "missing", why: "set by the host" } } } as never });
    },
    render: async () => marketingRefuse("not-connected", "off"),
    estimate: async () => marketingRefuse("not-connected", "off"),
    generate: async () => marketingRefuse("not-connected", "off"),
    renderPiece: async (client, request) => {
      log.push({ client, request });
      await o.during?.();
      if (o.off) return marketingRefuse("not-connected", "off");
      if (o.refuse) return marketingRefuse("render-refused", o.refuse);
      if (o.badShape) {
        return marketingOk({ rendered: { nonsense: 1 } as never });
      }
      n += 1;
      const put = async (name: string, ext: string) => {
        const r = await files.put(client, { purpose: o.foreignRef
          ? "logo" : "media",
          bytes: enc(`${name}-${n}`), extension: ext });
        if (!r.ok) throw new Error(r.message);
        return r.ref;
      };
      const times = request.times ?? [0, 500];
      const frames = request.mode === "stills" ? await Promise.all(
        times.map(async (t, k) => ({ ref: o.lostFrames
          ? `${client}/media/gone-${k}.png` : await put(`f${k}`, "png"),
        atMs: Math.round(t * 1000) }))) : [];
      const isModel = request.mode === "model";
      const m = o.model ?? {};
      const file = request.mode === "stills" ? undefined
        : await put(request.mode, isModel ? "glb" : "mp4");
      const facts = isModel && !m.omit ? { model: { materials: 2,
        triangles: m.triangles ?? 12000, bytes: m.bytes ?? 90000,
        bounds: { min: [-0.1, 0, -0.1] as [number, number, number],
          max: [0.1, 0.3, 0.1] as [number, number, number] } } } : {};
      return marketingOk({ rendered: { ...(file ? { file } : {}), frames,
        measures: { framesWritten: frames.length || 60, jumpsAtMs: [],
          blockedData: [], ...facts, ...(file && !isModel
            ? { sizeBytes: 2000, frameRate: 30, lengthMs: 2000 }
            : isModel ? { sizeBytes: m.bytes ?? 90000 } : {}) } } });
    },
  };
  return { media, log, options: o, renders: () => n };
}

export type FakeViewerOptions = {
  /** A viewer that cannot hear: sound questions are not answered. */
  deaf?: boolean; off?: boolean; wrongFile?: boolean;
  /** Sound questions marked not applicable; the viewer throws. */
  soundNotApplicable?: boolean; throws?: boolean;
  /** What the viewer says of the first frame (an attention question). */
  firstFrame?: "problem" | "not-applicable" | "not-answered";
  /** A problem found, or a confidence, on any one question. */
  on?: { question: string; problemFound?: boolean; confidence?: number };
};

/** A fake viewer that answers the fixed list for the file. */
export function fakeViewer(o: FakeViewerOptions = {}): MarketingViewer {
  const watch: MarketingViewer["watch"] = async (_client, file) => {
    if (o.throws) throw new Error("viewer fell over");
    if (o.off) return marketingRefuse("not-connected", "off");
    const r = marketingFixture("viewer-report") as { answers: any[] };
    const SOUND = ["lips-and-sound", "names-and-prices-said", "voice-tone",
      "music-mood-and-tempo"];
    const frame = (a: any) => a.question !== "first-frame-stops-a-scroll"
      || o.firstFrame === undefined ? a : o.firstFrame === "problem"
      ? { ...a, problemFound: true } : { question: a.question,
        result: o.firstFrame, reasonData: "No answer." };
    const on = o.on;
    const set = (a: any) => on === undefined || a.question !== on.question
      ? a : { ...a, ...(on.problemFound === undefined ? {}
        : { problemFound: on.problemFound }),
      ...(on.confidence === undefined ? {}
        : { confidence: on.confidence }) };
    const answers = r.answers.map(frame).map(set).map((a) =>
      o.soundNotApplicable
      && SOUND.includes(a.question) ? { question: a.question,
        result: "not-applicable", reasonData: "No sound." }
      : o.deaf && SOUND.includes(a.question)
      ? { question: a.question, result: "not-answered",
        reasonData: "This viewer cannot hear." } : a);
    return marketingOk({ report: { ...r, answers, cost: 0,
      reportedAt: "2026-12-06T09:00:00Z",
      file: o.wrongFile ? "x/other.mp4" : file } as never });
  };
  return { watch, listen: watch };
}
