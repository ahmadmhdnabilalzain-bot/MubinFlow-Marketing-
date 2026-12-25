import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { marketingProse, marketingSection } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";

/** What the client picks one of (LEDGER 5bb): live 3D, film, or 3D made
 * in advance. A film or made 3D is a `website-motion`; live 3D is made in
 * the build. */
export const MARKETING_MOTION_CHOICES =
  ["live-3d", "film", "made-3d"] as const;
export type MarketingMotionChoice = (typeof MARKETING_MOTION_CHOICES)[number];

/** True when the choice has motion to make apart from the build. */
export const marketingMotionIsMoving = (c: MarketingMotionChoice) =>
  c !== "live-3d";

const Choice = marketingSection({
  motion: z.enum(MARKETING_MOTION_CHOICES),
  job: z.enum(["client", "agency-only"]),
  decidedBy: z.strictObject({ name: text(1, 80),
    role: z.enum(["client", "owner"]) }),
  date: IsoDate,
  note: marketingProse(400),
});

/** The body of the motion choice, one key per template section. */
export const MarketingWebsiteMotionChoiceBody = z.strictObject({
  choice: Choice,
});
export type MarketingWebsiteMotionChoiceBody =
  z.infer<typeof MarketingWebsiteMotionChoiceBody>;

/** The whole motion choice: frame and body. The client chooses on a
 * client job and the owner on our own site; nobody else does. */
export const MarketingWebsiteMotionChoice = marketingArtifact(
  "website-motion-choice", MarketingWebsiteMotionChoiceBody,
).superRefine((doc, ctx) => {
  const c = doc.body.choice;
  const want = c.job === "client" ? "client" : "owner";
  if (c.decidedBy.role !== want) {
    ctx.addIssue({ code: "custom",
      path: ["body", "choice", "decidedBy", "role"],
      message: `on a ${c.job} job the ${want} chooses the motion` });
  }
  requireBuiltFrom(doc, ctx, ["website-concept-pictures"],
    "the motion choice");
});
export type MarketingWebsiteMotionChoice =
  z.infer<typeof MarketingWebsiteMotionChoice>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_MOTION_CHOICE_SECTIONS = {
  "Choice": "choice",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_MOTION_CHOICE_HEADER = [] as const;
