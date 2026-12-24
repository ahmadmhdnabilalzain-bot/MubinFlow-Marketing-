// The tools an agent reaches the bench by, and the service behind
// them. Three tools are proposed to stand beside `media_render`
// (docs in README.md): `edit_look`, `edit_try` and `edit_render`.
// Files come and go as references through a port; nothing here knows
// a path an agent could name. Who may call, and the bounds, are data.
import { z } from "zod";
import { gradeSchema, maskSchema } from "./grade";
import { keySchema } from "./key";
import { timelineSchema } from "./timeline";

/** Who may call: the maker of the piece's video deliverable, in its
 * task, once its production plan is signed (as `media_render`). */
export const EDIT_TOOL_CALLERS = ["video-deliverable"] as const;

export const EDIT_TOOL_LIMITS = {
  maxSources: 12, maxClips: 200, maxStills: 12, maxSeconds: 600,
  maxTakes: 6, maxLookSeconds: 900,
  /** Calls of one task, and over one piece (so rounds end). */
  perTask: { look: 20, try: 30, stills: 6, draft: 3, final: 2 },
  perPiece: { look: 60, try: 90, stills: 24, draft: 12, final: 6 },
} as const;

const L = EDIT_TOOL_LIMITS;
const ref = z.string().min(1).max(200);
const id = z.string().regex(/^[a-z][a-z0-9-]{0,39}$/);
const piece = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/);

/** `edit_look`: what a source is, before anything is cut. */
export const EditLookInput = z.strictObject({
  piece, sources: z.array(z.strictObject({ id, ref })).min(1)
    .max(L.maxSources),
  /** Frames at these seconds of each source, as a contact sheet. */
  times: z.array(z.number().min(0).max(L.maxLookSeconds))
    .max(L.maxStills).optional(),
  /** Offsets of the other sources against the first, by sound. */
  align: z.boolean().default(false),
  /** A beat grid for the first source, taken as music. */
  beats: z.boolean().default(false),
  /** Speech as timed words: always refused until a recogniser is
   * connected, and the refusal says what would do it. */
  speech: z.boolean().default(false),
});
export type EditLookInput = z.infer<typeof EditLookInput>;

const clip = id;
export const EditTryOp = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("grade"), clip, grade: gradeSchema }),
  z.strictObject({ op: z.literal("expose"), clip,
    target: z.number().min(0.2).max(0.7).optional() }),
  z.strictObject({ op: z.literal("match"), reference: clip,
    target: clip }),
  z.strictObject({ op: z.literal("steady"), clip,
    smoothing: z.number().min(1).max(40).optional() }),
  z.strictObject({ op: z.literal("denoise"), clip,
    strength: z.number().min(1).max(10).optional() }),
  z.strictObject({ op: z.literal("clean"), clip,
    strength: z.number().min(1).max(10).optional() }),
  z.strictObject({ op: z.literal("key"), clip, key: keySchema }),
  z.strictObject({ op: z.literal("freeze"), clip, at: z.number().min(0.1),
    seconds: z.number().min(0.2).max(10).default(1.5),
    effect: z.string().trim().min(1).max(80) }),
  z.strictObject({ op: z.literal("join"), clip,
    kind: z.string().min(1).max(40).nullable(),
    seconds: z.number().min(0.1).max(5).default(0.5) }),
  z.strictObject({ op: z.literal("local"), clip, mask: maskSchema,
    grade: gradeSchema }),
  z.strictObject({ op: z.literal("look"), from: gradeSchema,
    strength: z.number().min(0).max(1).default(1),
    protectSkin: z.boolean().default(true), clip }),
  z.strictObject({ op: z.literal("takes"),
    takes: z.array(z.strictObject({ id, source: id })).min(2)
      .max(L.maxTakes) }),
  z.strictObject({ op: z.literal("choose"), shot: z.string().min(1)
    .max(80), takes: z.array(id).min(2), chosen: id,
    why: z.string().min(10).max(600) }),
  z.strictObject({ op: z.literal("split"), clip, at: z.number().min(0.1) }),
  z.strictObject({ op: z.literal("trim"), clip,
    in: z.number().min(0).optional(), out: z.number().min(0).optional() }),
  z.strictObject({ op: z.literal("order"), clips: z.array(clip).min(1) }),
  z.strictObject({ op: z.literal("remove"), clip }),
  z.strictObject({ op: z.literal("beat-cut"), music: id,
    within: z.number().min(0.02).max(0.5).default(0.12) }),
  z.strictObject({ op: z.literal("refuse"), need: z.enum(["speech",
    "relight", "cutout", "removal", "enlarge", "newframes"]) }),
]);

/** `edit_try`: one operation on the timeline, shown against before. */
export const EditTryInput = z.strictObject({
  piece, timeline: timelineSchema, op: EditTryOp });
export type EditTryInput = z.infer<typeof EditTryInput>;

/** `edit_render`: stills, then a draft, then the final. */
export const EditRenderInput = z.strictObject({
  piece, timeline: timelineSchema,
  mode: z.enum(["stills", "draft", "final"]),
  times: z.array(z.number().min(0).max(L.maxSeconds)).max(L.maxStills)
    .optional(),
}).superRefine((v, ctx) => {
  if (v.mode === "stills" && !v.times?.length) ctx.addIssue({
    code: "custom", path: ["times"], message: "stills need times" });
  if (v.mode !== "stills" && v.times) ctx.addIssue({ code: "custom",
    path: ["times"], message: "only stills have times" });
  const n = v.timeline.tracks.reduce((s, t) => s + t.items.length, 0);
  if (n > L.maxClips) ctx.addIssue({ code: "custom", path: ["timeline"],
    message: `at most ${L.maxClips} items` });
});
export type EditRenderInput = z.infer<typeof EditRenderInput>;

/** The tools, as data for the contract: name, input, callers. */
export const EDIT_TOOLS = {
  edit_look: { input: EditLookInput, readOnly: true },
  edit_try: { input: EditTryInput, readOnly: false },
  edit_render: { input: EditRenderInput, readOnly: false },
} as const;
