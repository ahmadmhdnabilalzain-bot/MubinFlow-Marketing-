// Build the dossier of one studied piece. The measured fields come
// from ffmpeg and the frames; the read fields come from the
// Describer, paid once per file fingerprint (the cache).
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import type { PieceDetail } from "@payroll/marketing-viewer-av";
import { readBeats } from "./beats";
import {
  fileRef, fingerprint, hashtagsOf, imageStills, ratio, videoStills,
  type Medians,
} from "./dossier-parts";
import type {
  DescribeCost, PieceDossier, PostMeta, SoundDossier,
} from "./dossier-types";
import { grey } from "./ff";
import { laplacianVariance, sharpness } from "./pixels";
import type { PieceStudy } from "./piece";
import { scoreAll, verdicts } from "./scores";
import type { Seams } from "./types";
import { loudness } from "./watch";

export interface DossierContext {
  seams: Seams; handle: string; dir: string; cacheDir: string;
  ratePerSecond: number; medians: Medians;
}

type Cached = { detail: PieceDetail; seconds: number; estimate: number };

/** The detail of a film, from the cache or one paid call. */
async function detailOf(p: PieceStudy, fp: string, c: DossierContext):
Promise<{ detail: PieceDetail | null; cost: DescribeCost; why?: string }> {
  const seconds = p.measures.durationS ?? 0;
  const file = path.join(c.cacheDir, `${fp}.json`);
  if (existsSync(file)) {
    const k = JSON.parse(readFileSync(file, "utf8")) as Cached;
    return { detail: k.detail, cost: { seconds: k.seconds,
      ratePerSecond: c.ratePerSecond, estimate: k.estimate,
      cacheHit: true } };
  }
  const estimate = seconds * c.ratePerSecond;
  const cost = { seconds, ratePerSecond: c.ratePerSecond, estimate,
    cacheHit: false };
  try {
    const detail = await c.seams.describer.describeDetail(p.files[0]!,
      { durationS: seconds, shots: p.shots.map((s) => s.span) });
    mkdirSync(c.cacheDir, { recursive: true });
    writeFileSync(file, JSON.stringify({ detail, seconds, estimate }));
    return { detail, cost };
  } catch (e) {
    return { detail: null, cost, why: (e as Error).message };
  }
}

function stillDetail(p: PieceStudy): PieceDetail {
  return { topic: "", offer: "", callToAction: null,
    hook: { what: "" }, effects: [],
    shots: p.files.map((_, i) => ({ from: 0, to: 0, framing: "",
      cameraMove: "none (a still)", subject: "", action: "",
      transitionOut: "swipe", text: "", origin: "unclear" as const,
      ...(i === p.files.length - 1 ? { transitionOut: "none" } : {}) })),
    sound: { music: { present: false, mood: "" },
      voice: { kind: "none", language: "", dialect: "", transcript: [] },
      effects: [] } };
}

async function coverOf(p: PieceStudy, meta: PostMeta, c: DossierContext,
  first: string) {
  const sharp = async (f: string) => sharpness(laplacianVariance(
    (await grey(f, "null", 320, 180, 1))[0] ?? new Uint8Array(320 * 180),
    320, 180));
  if (meta.coverUrl) {
    const dest = path.join(c.dir, "cover.jpg");
    try {
      await c.seams.fetcher.fetch(meta.coverUrl, dest);
      return { source: "cover-image" as const, still: dest,
        sharpness: await sharp(dest) };
    } catch { /* falls back to the first frame */ }
  }
  return { source: "first-frame" as const, still: first,
    sharpness: await sharp(first) };
}

async function soundOf(p: PieceStudy, d: PieceDetail, meta: PostMeta):
Promise<SoundDossier> {
  const file = p.files[0]!;
  const video = p.measures.durationS !== null;
  const cuts = p.shots.slice(1).map((s) => s.span.startS);
  const beats = video && p.measures.music
    ? await readBeats(file, cuts) : { bpm: null, cutsOnBeat: null };
  const ld = video && p.measures.lufs !== null ? await loudness(file)
    : { lufs: null, peakDb: null };
  const m = meta.music;
  return { music: { present: p.measures.music || d.sound.music.present,
    title: typeof m === "object" ? m.title : m ?? "unknown",
    artist: typeof m === "object" ? m.artist : "unknown",
    mood: d.sound.music.mood, bpm: beats.bpm,
    cutsOnBeat: beats.cutsOnBeat },
  voice: d.sound.voice, effects: d.sound.effects,
  lufs: ld.lufs, truePeakDb: ld.peakDb };
}

const filled = (u: Record<string, string>, key: string, v: unknown,
  why: string) => {
  if (v === null || v === "" || (Array.isArray(v) && v.length === 0)) {
    u[key] = why;
    return null;
  }
  return v;
};

type Got = Awaited<ReturnType<typeof detailOf>>;
type Gaps = Record<string, string>;

const whyOf = (got: Got) => got.why
  ? `the describer failed: ${got.why}` : "the film was not described";

/** Notes what a failed read leaves unknown, and what it gives. */
function readFields(u: Gaps, d: PieceDetail, got: Got, video: boolean) {
  const why = whyOf(got);
  if (!got.detail) for (const k of ["structure", "effects", "voice"]) {
    u[k] = why;
  }
  const hook = filled(u, "hook.firstTwoSeconds", d.hook.what,
    video ? why : "a still has no first two seconds");
  if (!video || !got.detail) u["effects"] ??= "a still has no effects "
    + "to time";
  const topic = filled(u, "what.topic", d.topic, why) as string | null;
  const offer = filled(u, "what.offer", d.offer,
    got.detail ? "no product or offer is shown" : why) as string | null;
  const cta = filled(u, "what.callToAction", d.callToAction,
    got.detail ? "no call to action was seen" : why) as string | null;
  return { hook: hook as string | null, topic, offer, cta };
}

function soundGaps(u: Gaps, sound: SoundDossier, got: Got) {
  filled(u, "sound.music.mood", sound.music.mood,
    sound.music.present ? whyOf(got) : "no music");
  if (sound.music.title === "unknown") u["sound.music.title"] =
    "the post carries no music attribution";
  if (sound.music.bpm === null) u["sound.music.bpm"] =
    "no steady tempo was found";
  if (sound.lufs === null) u["sound.lufs"] = "the file has no sound";
}

function metaGaps(u: Gaps, p: PieceStudy, meta: PostMeta) {
  if (!meta.locationName) u["locationName"] = "the post names no place";
  if (meta.pinned === undefined) u["pinned"] = "the source did not say";
  if (p.post.views === null) u["results.views"] =
    "the provider gave no view count";
}

async function detailFor(p: PieceStudy, fp: string, c: DossierContext,
  video: boolean): Promise<Got> {
  if (video) return detailOf(p, fp, c);
  return { detail: stillDetail(p), cost: { seconds: 0,
    ratePerSecond: c.ratePerSecond, estimate: 0, cacheHit: false } };
}

const stillsOf = (p: PieceStudy, c: DossierContext, video: boolean) =>
  video ? videoStills(p.files[0]!, p.frames,
    p.shots.map((s) => s.span.startS), p.measures.durationS ?? 0,
    path.join(c.dir, "frames")) : Promise.resolve(imageStills(p.files));

const resultsOf = (p: PieceStudy, c: DossierContext) =>
  ({ likes: ratio(p.post.likes, c.medians.likes),
    comments: ratio(p.post.comments, c.medians.comments),
    views: ratio(p.post.views, c.medians.views) });

const pathsOf = (c: DossierContext) => ({
  json: path.join(c.dir, "dossier.json"),
  markdown: path.join(c.dir, "dossier.md") });

export async function buildDossier(p: PieceStudy, c: DossierContext):
Promise<PieceDossier> {
  const meta = p.post as PieceStudy["post"] & PostMeta;
  const files = p.files.map(fileRef);
  const fp = fingerprint(files);
  const video = p.measures.durationS !== null;
  const u: Gaps = {};
  const got = await detailFor(p, fp, c, video);
  const d = got.detail ?? stillDetail(p);
  const read = readFields(u, d, got, video);
  const stills = await stillsOf(p, c, video);
  const cover = await coverOf(p, meta, c, stills.find((s) =>
    s.label === "first frame")!.path);
  const sound = await soundOf(p, d, meta);
  soundGaps(u, sound, got);
  const sc = scoreAll({ m: p.measures, detail: got.detail,
    coverSharpness: cover.sharpness, cutsOnBeat: sound.music.cutsOnBeat });
  const v = verdicts(sc, p.faults);
  metaGaps(u, p, meta);
  return { version: 1, reference: { handle: c.handle, postId: p.post.id,
    url: meta.url ?? null, date: p.post.takenAt, files, fingerprint: fp,
    stills },
  what: { kind: p.measures.kind, topic: read.topic, offer: read.offer,
    callToAction: read.cta },
  structure: d.shots, effects: d.effects, sound,
  hook: { firstTwoSeconds: read.hook,
    changeBy2s: p.measures.hookChangeBy2s },
  cover, caption: p.post.caption,
  hashtags: meta.hashtags ?? hashtagsOf(p.post.caption),
  locationName: meta.locationName ?? null, pinned: meta.pinned ?? null,
  results: resultsOf(p, c), scores: sc, ...v, cost: got.cost, unknown: u,
  paths: pathsOf(c) };
}
