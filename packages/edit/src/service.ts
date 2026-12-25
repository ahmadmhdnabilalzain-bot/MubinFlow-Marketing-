// The service behind the three tools. Files are references: the port
// turns a reference into a local file and keeps what the service
// makes. Answers are data; a refusal says what and why.
import fs from "node:fs";
import path from "node:path";
import * as bench from "./bench";
import { alignByEnvelope, beatGrid } from "./audio";
import { cutOnBeat, freeze, order, remove, split, trim } from "./cut";
import { setJoin } from "./joins";
import { gradeSchema } from "./grade";
import { lookAt } from "./look";
import { writeCube } from "./lut";
import { routeRefusal } from "./refuse-route";
import type { Connected } from "./refuse-route";
import { draftEngine, type FinishingEngine } from "./finishing";
import { compareTakes, recordChoice } from "./takes";
import { EditLookInput, EditRenderInput, EditTryInput,
  type EditTryInput as TryIn } from "./tools";
import type { Change } from "./review";
import type { Timeline } from "./timeline";

export type EditFiles = {
  /** A local file for a reference. Null if there is none. */
  local(ref: string): Promise<string | null>;
  /** Keeps a local file; returns its reference. */
  keep(file: string, purpose: "media" | "evidence"): Promise<string>;
};

export type EditDeps = { files: EditFiles; work: string;
  workers?: number; engine?: FinishingEngine;
  /** A need another tool does, by the tool's name (see refuse-route). */
  connected?: Connected };

export type No = { ok: false; code: string; message: string };
const no = (code: string, message: string): No => ({ ok: false, code,
  message });

/** The timeline with every reference made a local path. */
async function localise(t: Timeline, f: EditFiles):
Promise<Timeline | No> {
  const next = structuredClone(t);
  for (const s of next.sources) {
    const p = await f.local(s.path);
    if (!p) return no("not-found", `no file for source "${s.id}"`);
    s.path = p;
  }
  if (next.look) {
    const p = await f.local(next.look.lut);
    if (!p) return no("not-found", "no file for the look");
    next.look.lut = p;
  }
  return next;
}

/** Puts the references back where the local paths were. */
function restore(done: Timeline, original: Timeline): Timeline {
  const out = structuredClone(done);
  for (const s of out.sources) {
    s.path = original.sources.find((o) => o.id === s.id)?.path ?? s.path;
  }
  return out;
}

const sheetRef = (f: EditFiles, file: string) => f.keep(file, "evidence");

async function summarise(c: Change, f: EditFiles) {
  const side = (s: Change["before"]) => ({ measures: s.measures,
    shake: s.shake });
  return { clip: c.clip, sheet: await sheetRef(f, c.sheet),
    times: c.times, before: side(c.before), after: side(c.after) };
}

type Done = { timeline: Timeline; report: Record<string, unknown> };

const folder = (d: EditDeps, name: string) => {
  const p = path.join(d.work, name);
  fs.mkdirSync(p, { recursive: true });
  return p;
};

async function look(d: EditDeps, raw: unknown) {
  const i = EditLookInput.safeParse(raw);
  if (!i.success) return no("invalid-input", i.error.message);
  if (i.data.speech) return routeRefusal("speech", d.connected);
  const dir = folder(d, `look-${i.data.piece}`);
  const files: { id: string; file: string }[] = [];
  for (const s of i.data.sources) {
    const p = await d.files.local(s.ref);
    if (!p) return no("not-found", `no file for "${s.id}"`);
    files.push({ id: s.id, file: p });
  }
  const looks = await Promise.all(files.map(async (s) => {
    const l = await lookAt(s.file, { sheetTo: path.join(dir, `${s.id}.png`),
      ...(i.data.times ? { times: i.data.times } : {}) });
    return { id: s.id, info: l.info, shots: l.shots,
      limits: l.scan?.limits, cutsAt: l.scan?.cutsAt ?? [],
      sheet: l.sheet ? await sheetRef(d.files, l.sheet) : null };
  }));
  const first = files[0] as { file: string };
  const align = i.data.align ? await Promise.all(files.slice(1).map(
    async (s) => ({ id: s.id, ...await alignByEnvelope(first.file,
      s.file) }))) : undefined;
  const beats = i.data.beats ? await beatGrid(first.file) : undefined;
  return { ok: true as const, sources: looks, align, beats };
}

type Env = { base: string; work: string; engine?: FinishingEngine };
type Finish = (c: Change, x?: object) => Promise<Done>;

async function colour(d: EditDeps, t: Timeline, op: TryIn["op"], e: Env):
Promise<Done | null> {
  const done: Finish = async (c, extra = {}) => ({ timeline: c.timeline,
    report: { ...await summarise(c, d.files), ...extra } });
  switch (op.op) {
    case "grade": return done(await bench.setGrade(t, e, op.clip,
      op.grade));
    case "expose": {
      const r = await bench.expose(t, e, op.clip, op.target
        ? { target: op.target } : {});
      return done(r.change, { grade: r.grade });
    }
    case "match": {
      const r = await bench.match(t, e, op.reference, op.target);
      return done(r.change, { grade: r.grade, distanceBefore:
        r.distanceBefore, distanceAfter: r.distanceAfter });
    }
    case "steady": return done(await bench.steady(t, e, op.clip,
      op.smoothing));
    case "denoise": return done(await bench.denoise(t, e, op.clip,
      op.strength));
    case "clean": {
      const r = await bench.clean(t, e, op.clip, op.strength);
      return done(r.change, { noiseFloorDb: Number(r.floorDb.toFixed(1)) });
    }
    case "key": {
      const r = await bench.keyClip(t, e, op.clip, op.key);
      return done(r.change, { screenShare: Number(r.coverage.toFixed(3)) });
    }
    case "local": return done(await bench.localGrade(t, e, op.clip,
      op.mask, op.grade));
    case "look": return withLook(d, t, op, e, done);
    default: return null;
  }
}

async function withLook(d: EditDeps, t: Timeline, op: Extract<TryIn["op"],
  { op: "look" }>, e: Env, done: Finish): Promise<Done> {
  const cube = path.join(e.work, "look.cube");
  writeCube(cube, gradeSchema.parse(op.from));
  const c = await bench.setLook(t, e, op.clip, { lut: cube,
    strength: op.strength, protectSkin: op.protectSkin });
  const ref = await d.files.keep(cube, "evidence");
  const tl = { ...c.timeline, look: { ...c.timeline.look!, lut: ref } };
  return done({ ...c, timeline: tl }, { lut: ref });
}

async function takes(d: EditDeps, t: Timeline, op: Extract<TryIn["op"],
  { op: "takes" }>, dir: string): Promise<Done> {
  const rows = op.takes.map((k) => ({ id: k.id, file:
    t.sources.find((s) => s.id === k.source)?.path ?? "" }));
  const tab = await compareTakes(rows, dir);
  return { timeline: t, report: { sheet: await sheetRef(d.files,
    tab.sheet), times: tab.times, note: tab.note,
  rows: tab.rows.map((r) => ({ id: r.id, seconds: r.seconds,
    measures: r.measures, shake: r.shake,
    loudnessLufs: r.loudnessLufs })) } };
}

async function cutting(d: EditDeps, t: Timeline, op: TryIn["op"],
  dir: string): Promise<Done | No> {
  const ok = (timeline: Timeline, report = {}): Done => ({ timeline,
    report });
  switch (op.op) {
    case "split": return ok(split(t, op.clip, op.at));
    case "trim": return ok(trim(t, op.clip, { ...(op.in !== undefined
      ? { in: op.in } : {}), ...(op.out !== undefined
      ? { out: op.out } : {}) }));
    case "freeze": return ok(freeze(t, op.clip, op.at,
      op.seconds, op.effect));
    case "join": return ok(setJoin(t, op.clip, op.kind, op.seconds));
    case "order": return ok(order(t, op.clips));
    case "remove": return ok(remove(t, op.clip));
    case "choose": return ok(recordChoice(t, { shot: op.shot,
      takes: op.takes, chosen: op.chosen, why: op.why }));
    case "takes": return takes(d, t, op, dir);
    case "beat-cut": {
      const src = t.sources.find((s) => s.id === op.music);
      const g = src ? await beatGrid(src.path) : null;
      if (!g) return no("no-beat", "no steady beat was found");
      const r = cutOnBeat(t, g, op.within);
      return ok(r.timeline, { bpm: g.bpm, moved: r.moved });
    }
    default: return no("invalid-input", "unknown operation");
  }
}

async function tryChange(d: EditDeps, raw: unknown) {
  const i = EditTryInput.safeParse(raw);
  if (!i.success) return no("invalid-input", i.error.message);
  if (i.data.op.op === "refuse") {
    return routeRefusal(i.data.op.need, d.connected);
  }
  const t = await localise(i.data.timeline, d.files);
  if ("ok" in t) return t;
  const dir = folder(d, `try-${i.data.piece}`);
  try {
    const r = await colour(d, t, i.data.op, { base: "/", work: dir,
      ...(d.engine ? { engine: d.engine } : {}) })
      ?? await cutting(d, t, i.data.op, dir);
    if ("ok" in r) return r;
    return { ok: true as const, timeline: restore(r.timeline,
      i.data.timeline), report: r.report };
  } catch (e) {
    return no("refused", String((e as Error).message).slice(0, 500));
  }
}

async function render(d: EditDeps, raw: unknown) {
  const i = EditRenderInput.safeParse(raw);
  if (!i.success) return no("invalid-input", i.error.message);
  const t = await localise(i.data.timeline, d.files);
  if ("ok" in t) return t;
  const engine = d.engine ?? draftEngine;
  const r = await engine.render(t, { base: "/", work: folder(d,
    `render-${i.data.piece}-${i.data.mode}`), mode: i.data.mode,
  ...(i.data.times ? { times: i.data.times } : {}),
  ...(d.workers ? { workers: d.workers } : {}) });
  if (!r.ok) return no("render-refused", r.refusals.map((x) =>
    `${x.where}: ${x.message}`).join("; ").slice(0, 500));
  const frames = await Promise.all(r.frames.map(async (f) => ({
    ref: await d.files.keep(f.path, "media"), atMs: f.atMs })));
  return { ok: true as const, frames, measures: r.measures, plan: r.plan,
    engine: engine.info,
    draft: engine.info.tier === "draft" || r.mode === "draft",
    file: r.file ? await d.files.keep(r.file, "media") : null };
}

/** The service: the three tools' handlers. */
export function createEditService(d: EditDeps) {
  return { look: (i: unknown) => look(d, i),
    try: (i: unknown) => tryChange(d, i),
    render: (i: unknown) => render(d, i) };
}
