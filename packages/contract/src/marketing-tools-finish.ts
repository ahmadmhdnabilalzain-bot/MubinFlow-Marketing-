// `film_finish`: the tool by which an agent finishes a film: conform
// a rough cut from the timeline, grade, mix, composite, export. The
// engine, the device and the delivery profile's checker are the
// host's; the input names the piece, the timeline and the act.
import { z } from "zod";
import { text } from "./primitives";
import { MarketingMakeKey } from "./marketing-tools-make";
import { MarketingPieceKey } from "./marketing-tools-media";
import { boundedText } from "./marketing-bounds";

/** The roles that may call each act. A pass is its own agent's. */
export const MARKETING_FINISH_CALLERS = {
  conform: ["film-editor"], grade: ["colourist"],
  mix: ["sound-designer"], composite: ["compositor"],
  export: ["film-editor"],
  "export-picture": ["graphic-designer", "generation-specialist"],
  wait: ["film-editor", "colourist", "sound-designer", "compositor",
    "graphic-designer", "generation-specialist"],
} as const;

/** The pass (a document of the roster) each act belongs to. */
export const MARKETING_FINISH_PASS = {
  conform: "rough-cut", grade: "grade-pass", mix: "sound-pass",
  composite: "composite-pass", export: "video-deliverable",
  "export-picture": "picture-export",
} as const;

/** What the tool may carry. */
export const MARKETING_FINISH_LIMITS = { timesMax: 12,
  timeMax: 600 } as const;

/** A stored file of the client: `client/purpose/name.ext`. */
const Ref = boundedText(1, 160, "id");

/** The timeline is data in a stored file; the act is a job that
 * answers at once, and `wait` has the job's result. */
export const MarketingFilmFinishInput = z.strictObject({
  client: text(1, 120),
  act: z.enum(["conform", "grade", "mix", "composite", "export",
    "export-picture", "wait"]),
  piece: MarketingPieceKey,
  key: MarketingMakeKey.optional(),
  timeline: Ref.optional(),
  profile: boundedText(1, 80, "id").optional(),
  /** `export`: the film's frame-rate class (rule 5ai); none is refused. */
  rateClass: z.enum(["animation", "cinematic", "film"]).optional(),
  /** `export-picture`: the placements (delivery profiles) to write. */
  // bound: guard: files one export call renders
  profiles: z.array(boundedText(1, 80, "id")).min(1).max(8).optional(),
  draft: z.boolean().optional(),
  times: z.array(z.number().min(0).max(MARKETING_FINISH_LIMITS.timeMax))
    .max(MARKETING_FINISH_LIMITS.timesMax).optional(),
  job: boundedText(1, 80, "id").optional(),
}).superRefine((v, ctx) => {
  const bad = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (v.act === "wait") {
    if (!v.job) bad("job", "name the job to wait for");
    for (const k of ["key", "timeline", "profile", "rateClass", "profiles",
      "draft",
      "times"] as const) if (v[k] !== undefined) bad(k, "only an act has this");
    return;
  }
  if (!v.key) bad("key", "an act has a key");
  if (!v.timeline) bad("timeline", "name the timeline's stored file");
  if (v.job) bad("job", "only a wait names a job");
  if (v.act === "export" && !v.profile) {
    bad("profile", "an export names its delivery profile");
  }
  if (v.act !== "export" && v.profile) {
    bad("profile", "only an export has a profile");
  }
  const pic = v.act === "export-picture";
  if (pic && !v.profiles) bad("profiles", "name the placements to write");
  if (!pic && v.profiles) bad("profiles", "only a picture export has these");
  if ((v.act === "export" || pic) && (v.draft || v.times)) {
    bad("draft", "an export is final: no draft, no stills");
  }
});
export type MarketingFilmFinishInput =
  z.infer<typeof MarketingFilmFinishInput>;
