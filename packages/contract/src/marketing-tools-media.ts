// The two tools beside the eight: reading what the client gave at
// intake, and sending a film to the renderer. Their limits and their
// callers are data here; the host reads them and the tests prove them.
import { z } from "zod";
import { filmSizeProblem } from "../../../org/film-sizes.mjs";
import { Money } from "./primitives";
import { MarketingFileRef, marketingData } from "./marketing-product-ids";
import { MARKETING_PATH_CHARS } from "./marketing-bounds";

/** The parts of the intake an agent may ask for, one at a time. */
export const MarketingIntakePart = z.enum([
  "profile", "links", "notes", "choices", "budgets", "files",
  "sorted", "sizing",
]);
export type MarketingIntakePart = z.infer<typeof MarketingIntakePart>;

/** `intake_read`: an optional part name. For the `sizing` part alone,
 * the account manager may add a sum and days to ask what they buy. */
export const MarketingIntakeReadInput = z.strictObject({
  part: MarketingIntakePart.optional(),
  /** With part "files": which paper, by name, and which part of its
   * text (from 1); without them each paper's first part and fields. */
  // bound: path
  file: z.string().min(1).max(MARKETING_PATH_CHARS).optional(),
  n: z.number().int().min(1).max(200).optional(),
  budget: Money.optional(),
  days: z.number().int().min(1).max(366).optional(),
}).superRefine((v, ctx) => {
  if ((v.file === undefined) !== (v.n === undefined)) {
    ctx.addIssue({ code: "custom", path: ["n"],
      message: "file and n go together" });
  }
  if ((v.budget !== undefined || v.days !== undefined)
    && v.part !== "sizing") {
    ctx.addIssue({ code: "custom", path: ["part"],
      message: "a budget or days go with the sizing part" });
  }
});
export type MarketingIntakeReadInput =
  z.infer<typeof MarketingIntakeReadInput>;

/** The roles that may call `intake_read`; every other agent learns
 * the client from the signed client brief. */
export const MARKETING_INTAKE_READERS =
  ["client-onboarding", "account-manager"] as const;

/** The one role that may ask the sizing of a sum and days of its own. */
export const MARKETING_SIZING_ASKER = "account-manager" as const;

/** The roles that may call `intake_read` for the `sizing` part alone:
 * the pieces the stated budget and days hold. */
export const MARKETING_SIZING_READERS =
  ["marketing-strategist", "social-media-manager"] as const;

/** The documents whose maker may call `media_render`. A landing page
 * build may render only the `shot` route (see `toolhost-render.ts`). */
export const MARKETING_RENDER_ARTIFACTS =
  ["video-deliverable", "design-deliverable",
    "landing-page-build"] as const;

/** The one route a landing page build may render. */
export const MARKETING_RENDER_WEB_ROUTE = "shot" as const;

/** What one render may carry and how many one task may make. */
export const MARKETING_RENDER_LIMITS = {
  maxFileChars: 60000, maxFiles: 12, maxTotalChars: 200000,
  maxStills: 12, maxSeconds: 600,
  perTask: { stills: 6, draft: 3, final: 2, model: 3, frames: 1 },
  /** Over every task of one piece, so revision rounds end. */
  perPiece: { stills: 24, draft: 12, final: 6, model: 9, frames: 3 },
  /** Renders of one task that failed; then no more are started. */
  failedPerTask: 6,
} as const;

/** The most a model file may hold: the web must be able to load it. */
export const MARKETING_MODEL_LIMITS = {
  maxBytes: 20 * 1024 * 1024, maxTriangles: 500_000,
  maxTexturePx: 2048,
} as const;

/** The three routes of the render service. */
export const MarketingRenderRoute = z.enum(["scene", "composition", "shot"]);
export type MarketingRenderRoute = z.infer<typeof MarketingRenderRoute>;

/** What a render makes: stills, a half-size draft, the final, a 3D
 * model file (GLB) or a scroll sequence's frame set (a tar for
 * `workspace_import`); the last two from the `shot` route only. */
export const MarketingRenderMode =
  z.enum(["stills", "draft", "final", "model", "frames"]);
export type MarketingRenderMode = z.infer<typeof MarketingRenderMode>;

const L = MARKETING_RENDER_LIMITS;
const SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/;

/** A path inside a scene: segments of letters, digits, `_`, `-` and
 * inner dots; no `.` or `..` segment, no empty segment, no slash at
 * either end. */
export function marketingRenderPathOk(p: string): boolean {
  return p.length >= 1 && p.length <= 120 && !p.includes("..")
    && p.split("/").every((s) => SEGMENT.test(s));
}

/** One further file of a scene: its path in the scene and its text. */
export const MarketingRenderFile = z.strictObject({
  path: z.string().refine(marketingRenderPathOk,
    { message: "a path of plain segments inside the scene" }),
  // bound: security: code run in a sandbox
  text: z.string().max(L.maxFileChars),
});

/** The key of a piece: the slot's key, as a task carries it. */
export const MarketingPieceKey = z.string()
  .regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/);

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

type Draw = { route: string; source: string; mode: string;
  files?: { path: string; text: string }[] | undefined;
  times?: number[] | undefined;
  size?: { width: number; height: number } | undefined };

function checkFiles(v: Draw, ctx: Ctx) {
  const files = v.files ?? [];
  if (files.length > 0 && v.route !== "scene") {
    fail(ctx, ["files"], "only a scene has further files");
  }
  if (files.length > L.maxFiles) {
    fail(ctx, ["files"], `at most ${L.maxFiles} further files`);
  }
  const paths = files.map((f) => f.path.toLowerCase());
  if (new Set(paths).size !== paths.length || paths.includes("index.html")) {
    fail(ctx, ["files"], "one file for each path (letter case is not a "
      + "difference), and none is index.html");
  }
  const total = files.reduce((n, f) => n + f.text.length, v.source.length);
  if (total > L.maxTotalChars) {
    fail(ctx, ["files"], `at most ${L.maxTotalChars} characters in all`);
  }
}

function checkModel(v: Draw, ctx: Ctx) {
  if (v.mode === "frames" && v.route !== "shot") {
    fail(ctx, ["mode"], "a frame set is made from a shot (route shot) only");
  }
  if (v.mode === "model" && v.route !== "shot") {
    fail(ctx, ["mode"], "a model is made from a shot (route shot) only");
  }
}

/** A moving render is a film: 1080p or 720p only (5ay). */
function checkFilmSize(v: Draw, ctx: Ctx) {
  const moving = v.mode === "draft" || v.mode === "final";
  const why = moving && v.size
    ? filmSizeProblem(v.size.width, v.size.height) : null;
  if (why) ctx.addIssue({ code: "custom", path: ["size"], message: why });
}

function checkTimes(v: Draw, ctx: Ctx) {
  const t = v.times;
  if (v.mode !== "stills") {
    if (t !== undefined) fail(ctx, ["times"], "only stills have times");
    return;
  }
  if (t === undefined || t.length === 0) {
    fail(ctx, ["times"], "stills need the times to show, in seconds");
  } else if (t.length > L.maxStills) {
    fail(ctx, ["times"], `at most ${L.maxStills} stills`);
  }
}

/** The host stores the source, makes the render and returns what it
 * measured and the frames. The caller is the run's, never the input's. */
export const MarketingMediaRenderInput = z.strictObject({
  piece: MarketingPieceKey,
  route: MarketingRenderRoute,
  // bound: security: code run in a sandbox
  source: z.string().min(1).max(L.maxFileChars),
  files: z.array(MarketingRenderFile).optional(),
  mode: MarketingRenderMode,
  times: z.array(z.number().min(0).max(L.maxSeconds)).optional(),
  /** The size asked, in pixels and frames a second. The piece is made
   * at the smallest size its destinations show, never above this. */
  size: z.strictObject({ width: z.number().int().min(1).max(8192),
    height: z.number().int().min(1).max(8192),
    frameRate: z.number().positive().max(240).optional() }).optional(),
}).superRefine((v, ctx) => {
  checkFiles(v, ctx);
  checkModel(v, ctx);
  checkFilmSize(v, ctx);
  checkTimes(v, ctx);
});
export type MarketingMediaRenderInput =
  z.infer<typeof MarketingMediaRenderInput>;

const ms = z.number().int().min(0);

/** What the render service measured; the words of a refusal about a
 * request are data, listed in `blocked`. */
/** The facts of a model file, as the exporter counted them. */
export const MarketingModelFacts = z.strictObject({
  triangles: z.number().int().min(0),
  materials: z.number().int().min(0),
  bytes: z.number().int().min(0),
  /** Whether the meshes are Draco compressed: some Blender builds
   * lack the library and the file is then plain, and says so. */
  draco: z.boolean().optional(),
  bounds: z.strictObject({
    min: z.tuple([z.number(), z.number(), z.number()]),
    max: z.tuple([z.number(), z.number(), z.number()]),
  }),
});
export type MarketingModelFacts = z.infer<typeof MarketingModelFacts>;

export const MarketingRenderMeasures = z.strictObject({
  model: MarketingModelFacts.optional(),
  framesWritten: z.number().int().min(0),
  // bound: guard: timestamps one sample returns
  jumpsAtMs: z.array(ms).max(200),
  sizeBytes: z.number().int().min(0).optional(),
  frameRate: z.number().positive().optional(),
  lengthMs: ms.optional(),
  loudnessLufs: z.number().min(-70).max(0).optional(),
  // bound: guard: the blocked requests one capture lists
  blockedData: z.array(marketingData(300)).max(20),
});
export type MarketingRenderMeasures =
  z.infer<typeof MarketingRenderMeasures>;

/** What the Media port answers: files by reference, never bytes. */
export const MarketingRenderOutput = z.strictObject({
  file: MarketingFileRef.optional(),
  contactSheet: MarketingFileRef.optional(),
  frames: z.array(z.strictObject({ ref: MarketingFileRef, atMs: ms }))
    // bound: guard: stills one call writes to disk
    .max(L.maxStills),
  measures: MarketingRenderMeasures,
});
export type MarketingRenderOutput = z.infer<typeof MarketingRenderOutput>;

/** The hold a deliverable carries for each question the viewer did
 * not answer: a row of its `stillToConfirm`, held for the client's own
 * look and listen, whose item begins with this text and the question.
 * A design deliverable has no such table: its `summary.limits` holds
 * the same text. */
export const MARKETING_VIEWER_HOLD = {
  itemPrefix: "viewer not answered: ",
  /** For a question the viewer answered and found a problem in. */
  foundPrefix: "the viewer found a problem: ",
  heldFor: "final-listen",
  who: "client", designField: ["summary", "limits"],
} as const;

/** Whether a deliverable's words carry a hold of the viewer: of a
 * question it did not answer, or one it found a problem in. The one
 * place that reads both prefixes. */
export function marketingHoldWords(words: string): boolean {
  return words.includes(MARKETING_VIEWER_HOLD.itemPrefix)
    || words.includes(MARKETING_VIEWER_HOLD.foundPrefix);
}

/** The questions that need sound. For a file that has a sound track
 * they are held unless answered; `not-applicable` is accepted only
 * for a file with no sound. */
export const MARKETING_VIEWER_SOUND_QUESTIONS = [
  "lips-and-sound", "names-and-prices-said", "voice-tone",
  "music-mood-and-tempo",
] as const;

/** The longest a render job may stay queued before the host calls it
 * failed, in minutes: a crash must not block the piece for ever. */
export const MARKETING_RENDER_STALE_MINUTES = 15;
