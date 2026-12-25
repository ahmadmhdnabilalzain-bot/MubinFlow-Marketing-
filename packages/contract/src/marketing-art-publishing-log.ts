import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingCount,
  MarketingGulfTime,
  MarketingMeasure,
  MarketingOwner,
  marketingTable,
} from "./marketing-fields";
import { MarketingLogId } from "./marketing-fields-b5";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";
import { MarketingLanguageChoice } from "./marketing-order-languages";

const Post = z.strictObject({
  logId: MarketingLogId,
  calendarId: boundedText(1, 60, "id"),
  platform: text(1, 40),
  planned: MarketingGulfTime,
  published: MarketingGulfTime,
  method: text(1, 200),
});

const LENGTH_UNIT = { reel: "seconds", video: "seconds",
  carousel: "count", story: "count" } as const;

const Content = z.strictObject({
  logId: MarketingLogId,
  formatAndLength: z.strictObject({
    format: text(1, 40),
    length: MarketingMeasure,
  }).superRefine((f, ctx) => {
    const want = (LENGTH_UNIT as Record<string, string>)[f.format];
    if (want !== undefined && f.length.unit !== want) {
      ctx.addIssue({ code: "custom", path: ["length", "unit"],
        message: `a ${f.format} is measured in ${want}` });
    }
  }),
  assets: z.array(text(1, 120)).min(1),
  captionLanguages: MarketingLanguageChoice,
});

const Utm = z.strictObject({
  source: text(1, 60),
  medium: text(1, 60),
  campaign: text(1, 120),
  content: text(1, 120),
});

const Tracked = z.strictObject({
  logId: MarketingLogId,
  link: text(1, 300),
  utm: Utm,
  linkInBioSlot: z.number().int().min(1),
});

const NoLink = z.strictObject({
  logId: MarketingLogId,
  notApplicable: text(1, 300),
});

const SignOff = z.strictObject({ by: MarketingAgentId, date: IsoDate });

const Approval = z.strictObject({
  name: text(1, 80),
  role: text(1, 120),
  date: IsoDate,
  proof: text(1, 300),
});

const Release = z.strictObject({
  level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  standingRelease: text(1, 120).optional(),
}).superRefine((r, ctx) => {
  if (r.level === 0 && r.standingRelease !== undefined) {
    ctx.addIssue({ code: "custom", path: ["standingRelease"],
      message: "a release at level 0 names no standing release" });
  }
});

const Released = z.strictObject({
  logId: MarketingLogId,
  signOff: SignOff,
  clientApproval: Approval,
  release: Release,
});

const Deviation = z.strictObject({
  what: text(1, 300),
  agreedBy: MarketingOwner,
});

const Check = z.strictObject({
  logId: MarketingLogId,
  thirtyMinuteCheck: z.discriminatedUnion("result", [
    z.strictObject({ result: z.literal("pass") }),
    z.strictObject({ result: z.literal("fail"), fixed: text(1, 300) }),
  ]),
  deviations: z.array(Deviation),
});

const Reading = z.strictObject({
  logId: MarketingLogId,
  reach: MarketingCount,
  views: MarketingCount,
  saves: MarketingCount,
  comments: MarketingCount,
  linkTaps: MarketingCount,
});

/** The body of the publishing log, one key per template section. */
export const MarketingPublishingLogBody = z.strictObject({
  publishedPosts: marketingTable(Post, { min: 1 }),
  contentAsPublished: marketingTable(Content, { min: 1 }),
  tracking: marketingTable(z.union([Tracked, NoLink]), { min: 1 }),
  signOffAndRelease: marketingTable(Released, { min: 1 }),
  checks: marketingTable(Check, { min: 1 }),
  reading: marketingTable(Reading, { min: 1 }),
});
export type MarketingPublishingLogBody =
  z.infer<typeof MarketingPublishingLogBody>;

const TABLES = [
  "contentAsPublished", "tracking", "signOffAndRelease", "checks", "reading",
] as const;

/** The whole publishing log: frame and body. */
export const MarketingPublishingLog = marketingArtifact(
  "publishing-log", MarketingPublishingLogBody,
).superRefine((doc, ctx) => {
  const seen = new Set<string>();
  doc.body.publishedPosts.forEach((p, i) => {
    if (seen.has(p.logId)) {
      ctx.addIssue({ code: "custom", message: "one row per post",
        path: ["body", "publishedPosts", i, "logId"] });
    }
    seen.add(p.logId);
  });
  for (const key of TABLES) {
    doc.body[key].forEach((row, i) => {
      if (!seen.has(row.logId)) {
        ctx.addIssue({ code: "custom", path: ["body", key, i, "logId"],
          message: "a log id of the published posts" });
      }
    });
  }
});
export type MarketingPublishingLog = z.infer<typeof MarketingPublishingLog>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_PUBLISHING_LOG_SECTIONS = {
  "Published posts": "publishedPosts",
  "Content as published": "contentAsPublished",
  "Tracking": "tracking",
  "Sign-off and release": "signOffAndRelease",
  "Checks": "checks",
  "Reading": "reading",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PUBLISHING_LOG_HEADER = [] as const;
