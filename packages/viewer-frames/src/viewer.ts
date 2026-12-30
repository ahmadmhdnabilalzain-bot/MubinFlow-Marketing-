// 4ox-allowed: shows a still only; a film is refused before any cut.
// The viewer: samples frames, shows them to a model with the fixed
// questions, returns the contract's report. It cannot hear.
import {
  MarketingClientId, MarketingFileRef, MarketingViewerReport,
} from "@payroll/contract";
import {
  marketingRefuse, type MarketingClock, type MarketingFiles,
  type MarketingViewer,
} from "@payroll/marketing/marketing";
import type {
  ModelSession, RunLimits, SessionEnd, ToolReply,
} from "@payroll/marketing-runner";
import {
  cutFrames, dropFiles, earlyFrames, frameReply, isStill, tmpWrite, type Cut,
  type Ref,
} from "./frames";
import { firstMessage, SYSTEM, SYSTEM_STILL } from "./prompt";
import { CANNOT_HEAR, QUESTIONS } from "./questions";
import type { ViewerSink } from "./record";
import { allNone, buildAnswers, submitSchema } from "./report";

export type ViewerConfig = {
  files: MarketingFiles; session: ModelSession; model: string;
  clock: MarketingClock; sink?: ViewerSink;
  /** Most frames shown (2 to 16). Default 8. */
  maxFrames?: number;
  /** Reference frames to lay beside the file: image file references. */
  references?: string[];
  limits?: RunLimits; ffmpeg?: string; ffprobe?: string;
};

/** Why a film is refused (LEDGER 4ox). */
export const FILM_REFUSED = "a film is never shown to a model as "
  + "frames (4ox); it is read through its motion note";
const MAX_PICTURE_BYTES = 100 * 1024 * 1024;

/** The first bytes of an opened file if it is not a picture (they are
 * enough to refuse it), else the whole picture. */
async function headOrWhole(files: MarketingFiles, client: string,
  file: string, open: { stream: AsyncIterable<Uint8Array>; size: number }) {
  const it = open.stream[Symbol.asyncIterator]();
  const first = await it.next();
  await it.return?.();
  const head = first.done ? new Uint8Array() : first.value;
  if (!isStill(head)) return { ok: true as const, bytes: head };
  if (open.size > MAX_PICTURE_BYTES) return marketingRefuse("invalid-input",
    "the picture is larger than a viewer takes");
  return files.read(client, file);
}
const LIMITS: RunLimits = { maxTurns: 6, maxSeconds: 240,
  maxCostMicros: 1_000_000 };
type Out = Awaited<ReturnType<MarketingViewer["watch"]>>;
type Answers = ReturnType<typeof allNone>;
const tools = (still: boolean) => [
  { name: "show_frames", description: "Shows the frames in order.",
    inputSchema: { properties: {} } },
  { name: "submit_report", description: "Submits the answers, once.",
    inputSchema: submitSchema(still) as Record<string, unknown> }];

/** The viewer over frames. */
export function createFrameViewer(c: ViewerConfig): MarketingViewer {
  const limits = c.limits ?? LIMITS;
  const bins = { ffmpeg: c.ffmpeg ?? "ffmpeg",
    ffprobe: c.ffprobe ?? "ffprobe" };

  async function opened(client: string, file: string) {
    if (!MarketingClientId.safeParse(client).success
      || !MarketingFileRef.safeParse(file).success) {
      return marketingRefuse("invalid-input", "client or file not valid");
    }
    // Only the first bytes are read to see what the file is; a picture
    // is then read whole, a film (refused below) never is.
    const open = await c.files.readStream(client, file);
    const r = open.ok ? await headOrWhole(c.files, client, file, open)
      : open;
    if (r.ok) return r;
    return marketingRefuse(r.code === "not-found"
      || r.code === "client-mismatch" ? r.code : "invalid-input",
    r.message);
  }

  async function finish(file: string, model: string, cost: number,
    answers: Answers): Promise<Out> {
    const at = await c.clock.now();
    if (!at.ok) return marketingRefuse("not-connected", "no clock");
    const ok = MarketingViewerReport.safeParse({ file, model, answers,
      cost, reportedAt: at.instant });
    return ok.success ? { ok: true, report: ok.data }
      : marketingRefuse("invalid-input", "report did not match its schema");
  }

  async function store(client: string, cuts: Cut[]): Promise<string[]> {
    const out: string[] = [];
    for (const k of cuts) {
      const p = await c.files.put(client, { purpose: "evidence",
        bytes: k.bytes, extension: "jpg" });
      out.push(p.ok ? p.ref : `not-stored:${p.code}`);
    }
    return out;
  }

  async function ask(cuts: Cut[], refs: Ref[], still: boolean) {
    const calls: { name: string; input: unknown }[] = [];
    const t = { said: "", submitted: undefined as unknown };
<<<<<<< HEAD
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), limits.maxSeconds * 1000);
||||||| merged common ancestors
    const ctl = new AbortController();
    const quiet = quietWatch(limits, () => ctl.abort());
=======
>>>>>>> origin/claude/w-fourth-join
    const end: SessionEnd = await c.session.run({
      system: still ? SYSTEM_STILL : SYSTEM, model: c.model,
      first: firstMessage(cuts.length, refs.length, earlyFrames(cuts),
<<<<<<< HEAD
        still), tools: tools(still), native: [], limits, signal: ctl.signal,
      emit: (e) => { if (e.kind === "message") t.said += `${e.text}\n`; },
||||||| merged common ancestors
        still), tools: tools(still), native: [], limits, signal: ctl.signal,
      emit: (e) => {
        quiet.heard();
        if (e.kind === "message") t.said += `${e.text}\n`;
      },
=======
        still), tools: tools(still), native: [], limits,
          signal: new AbortController().signal,
      emit: (e) => {
        if (e.kind === "message") t.said += `${e.text}\n`;
      },
>>>>>>> origin/claude/w-fourth-join
      dispatch: async (name, input): Promise<ToolReply> => {
        calls.push({ name, input });
        if (name === "show_frames") return frameReply(cuts, refs);
        if (name === "submit_report" && t.submitted === undefined) {
          t.submitted = input;
          return { text: "Report received.", images: [] };
        }
        return { text: "Refused.", images: [] };
<<<<<<< HEAD
      } }).finally(() => clearTimeout(timer));
||||||| merged common ancestors
      } }).finally(() => quiet.done());
=======
      } });
>>>>>>> origin/claude/w-fourth-join
    return { end, calls, ...t };
  }

  async function watch(client: string, file: string): Promise<Out> {
    const f = await opened(client, file);
    if (!f.ok) return f;
    // 4ox: a model is never given frames cut from a film; a film is
    // read through its motion note (packages/viewer-av/src/notes.ts)
    if (!isStill(f.bytes)) return marketingRefuse("invalid-input",
      FILM_REFUSED);
    const cuts = await cutFrames(f.bytes, c.maxFrames ?? 8, bins);
    if (!cuts) return marketingRefuse("invalid-input",
      "the file could not be read as a video with a length or a picture");
    let refs: Ref[] = [];
    try {
      refs = await references(client);
      return await shownTo(client, file, cuts, refs);
    } finally { dropFiles([...cuts, ...refs]); }
  }
  async function shownTo(client: string, file: string, cuts: Cut[],
    refs: Ref[]): Promise<Out> {
    const shown = await store(client, cuts);
    const t0 = Date.now();
    const still = cuts[0]?.role === "still";
    const r = await ask(cuts, refs, still);
    const at = await c.clock.now();
    await c.sink?.event({ kind: "viewer", at: at.ok ? at.instant : "",
      client, file, model: c.model, questions: QUESTIONS.map((q) => q.id),
      frames: cuts.map((k, i) => ({ ref: shown[i]!, atMs: k.atMs,
        role: k.role })), references: refs.map((x) => x.label),
      system: still ? SYSTEM_STILL : SYSTEM, calls: r.calls, said: r.said,
      submitted: r.submitted,
      end: r.end, seconds: (Date.now() - t0) / 1000 });
    const answers = r.submitted === undefined
      ? allNone(`the model run ended: ${r.end.reason}`, still)
      : buildAnswers(r.submitted, cuts, still);
    return finish(file, c.model, r.end.costMicros, answers);
  }

  async function references(client: string): Promise<Ref[]> {
    const out: Ref[] = [];
    for (const [i, ref] of (c.references ?? []).entries()) {
      const r = await c.files.read(client, ref);
      if (r.ok) out.push({ label: `reference ${i + 1}`,
        path: tmpWrite(r.bytes, `ref${i}.jpg`) });
    }
    return out;
  }

  async function listen(client: string, file: string): Promise<Out> {
    const f = await opened(client, file);
    if (!f.ok) return f;
    return finish(file, "none (cannot hear)", 0, allNone(CANNOT_HEAR));
  }
  return { watch, listen };
}
