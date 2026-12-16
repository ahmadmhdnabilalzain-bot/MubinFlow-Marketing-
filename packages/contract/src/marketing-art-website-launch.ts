import { z } from "zod";
import { text } from "./primitives";
import {
  MarketingGulfTime,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Check = z.strictObject({
  check: z.enum(["domain", "redirects", "tracking", "backups", "rollback"]),
  confirmed: marketingProse(400),
  ready: z.boolean(),
});

const Watch = z.strictObject({
  when: text(1, 80),
  checked: marketingProse(300),
  owner: text(1, 80),
});

const CHECKS = ["domain", "redirects", "tracking", "backups", "rollback"];

/** The body of a website launch: what goes live, when and by whom. */
export const MarketingWebsiteLaunchBody = z.strictObject({
  goLive: marketingSection({
    when: MarketingGulfTime,
    what: marketingProse(600),
    releasedBy: text(1, 120),
  }),
  signedVersions: marketingSection({
    build: z.number().int().min(1),
    qa: z.number().int().min(1),
  }),
  checklist: marketingTable(Check, { min: 5, max: 5 }),
  clientApprovalLine: marketingProse(500),
  postLaunchWatch: marketingTable(Watch, { min: 3, max: 20 }),
}).superRefine((b, ctx) => {
  const seen = b.checklist.map((c) => c.check);
  if (CHECKS.some((c) => !seen.includes(c as never))) {
    ctx.addIssue({ code: "custom", path: ["checklist"],
      message: "the checklist has each of the five checks once" });
  }
});
export type MarketingWebsiteLaunchBody =
  z.infer<typeof MarketingWebsiteLaunchBody>;

/** The whole website launch: frame and body. */
export const MarketingWebsiteLaunch =
  marketingArtifact("website-launch", MarketingWebsiteLaunchBody);
export type MarketingWebsiteLaunch = z.infer<typeof MarketingWebsiteLaunch>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_LAUNCH_SECTIONS = {
  "Go-live": "goLive",
  "Signed versions": "signedVersions",
  "Checklist": "checklist",
  "Client approval line": "clientApprovalLine",
  "Post-launch watch": "postLaunchWatch",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_LAUNCH_HEADER = [] as const;
