import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingLanguageChoice,
  MarketingPlatform,
  MarketingPostId,
  MarketingUtm,
} from "./marketing-fields-b4b";
import {
  MarketingClock,
  MarketingCount,
  MarketingGulfTime,
  MarketingOwner,
  MarketingPercent,
  MarketingPeriod,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingAttentionRow,
  MarketingShortCase,
  checkBuiltFrom,
  checkHookLanguage,
  requireBuiltFrom,
} from "./marketing-attention-case";

const Cadence = z.strictObject({
  platform: MarketingPlatform,
  postsPerWeek: MarketingCount,
  slotTimes: z.array(MarketingClock).min(1),
  line: text(1, 300),
});

const Pillar = z.strictObject({
  pillar: text(1, 80),
  percent: MarketingPercent,
});

const Moment = z.strictObject({
  moment: text(1, 120),
  when: text(1, 80),
  estimate: z.boolean(),
  action: z.enum(["post", "adapt", "stay-silent"]),
  why: text(1, 300),
  sourceTags: z.array(text(1, 20)),
});

const Header = marketingSection({
  month: MarketingPeriod,
  goalOfTheMonth: marketingProse(800),
  platformsAndCadence: marketingTable(Cadence, { min: 1 }),
  pillarMixTarget: marketingTable(Pillar, { min: 1 }),
  calendarMoments: marketingTable(Moment),
  capacity: marketingSection({
    designerAssets: MarketingCount,
    copywriterAssets: MarketingCount,
    shootDays: z.array(IsoDate),
  }),
  standingReleaseLimits: marketingOrNotApplicable(marketingSection({
    limits: marketingProse(500),
    owner: MarketingOwner,
    ends: IsoDate,
  })),
});

const Slot = z.strictObject({
  id: MarketingPostId,
  slot: MarketingGulfTime,
  platform: MarketingPlatform,
});

const Content = z.strictObject({
  id: MarketingPostId,
  contentType: z.enum(["reel", "carousel", "static", "story-set", "text",
    "video", "short", "live"]),
  pillar: text(1, 80),
  job: z.enum(["reach", "trust", "action"]),
  series: text(1, 80),
});

const Message = z.strictObject({
  id: MarketingPostId,
  hook: text(1, 200),
  message: text(1, 300),
  language: MarketingLanguageChoice,
  callToAction: z.strictObject({
    action: text(1, 120),
    pointsTo: marketingOrNotApplicable(text(1, 200)),
    utm: z.union([MarketingUtm,
      z.strictObject({ notApplicable: text(1, 300) })]),
  }),
});

const Approval = z.strictObject({
  id: MarketingPostId,
  assetIds: z.array(text(1, 80)).min(1),
  publishStatus: z.enum(["planned", "brief-sent", "in-design", "in-copy",
    "final", "scheduled", "published", "pulled"]),
  clientApproval: text(1, 120),
});

const Reserve = marketingSection({
  reservePosts: marketingTable(z.strictObject({
    id: text(1, 40),
    description: text(1, 200),
    case: MarketingShortCase,
  }), { min: 2 }),
  changesSinceLastVersion: z.union([
    z.array(text(1, 300)).min(1),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]),
});

/** The body of a monthly content calendar, one key per template section. */
export const MarketingContentCalendarBody = z.strictObject({
  calendarHeader: Header,
  postSlots: marketingTable(Slot, { min: 1 }),
  postContent: marketingTable(Content, { min: 1 }),
  postMessage: marketingTable(Message, { min: 1 }),
  postAttentionCase: marketingTable(MarketingAttentionRow, { min: 1 }),
  postAssetsAndApprovals: marketingTable(Approval, { min: 1 }),
  reservePosts: Reserve,
}).superRefine((b, ctx) => {
  const sum = b.calendarHeader.pillarMixTarget
    .reduce((n, p) => n + p.percent, 0);
  if (Math.abs(sum - 100) > 0.001) {
    ctx.addIssue({ code: "custom", message: "pillar mix sums to 100",
      path: ["calendarHeader", "pillarMixTarget"] });
  }
  const ids = b.postSlots.map((r) => r.id);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({ code: "custom", path: ["postSlots"],
      message: "a post id names one slot only" });
  }
  b.postSlots.forEach((r, i) => {
    const m = /_(\d{4})(\d{2})_/.exec(r.id);
    if (m && `${m[1]}-${m[2]}` !== b.calendarHeader.month) {
      ctx.addIssue({ code: "custom", path: ["postSlots", i, "id"],
        message: "a post id carries the month of the calendar" });
    }
  });
  b.postAttentionCase.forEach((r, i) => {
    const m = b.postMessage.find((x) => x.id === r.id);
    const at = ["postAttentionCase", i, "case", "hook"];
    if (m && m.hook !== r.case.hook.en && m.hook !== r.case.hook.ar) {
      ctx.addIssue({ code: "custom", path: at,
        message: "the hook of the case is the hook of the message" });
    }
    if (m) checkHookLanguage(r.case.hook, m.language, ctx, at);
  });
  for (const key of ["postContent", "postMessage", "postAttentionCase",
    "postAssetsAndApprovals"] as const) {
    b[key].forEach((r, i) => {
      if (!ids.includes(r.id)) {
        ctx.addIssue({ code: "custom", path: [key, i, "id"],
          message: "every table carries the ids of the post slots" });
      }
    });
    if (new Set(b[key].map((r) => r.id)).size !== b[key].length) {
      ctx.addIssue({ code: "custom", path: [key],
        message: "each post slot has exactly one row in every table" });
    }
    if (b[key].length !== ids.length) {
      ctx.addIssue({ code: "custom", path: [key],
        message: "one row per post slot, in every table" });
    }
  }
});
export type MarketingContentCalendarBody =
  z.infer<typeof MarketingContentCalendarBody>;

/** The whole content calendar: frame and body. */
export const MarketingContentCalendar = marketingArtifact(
  "content-calendar", MarketingContentCalendarBody,
).superRefine((doc, ctx) => {
  requireBuiltFrom(doc, ctx, ["brand-guidelines"], "a content calendar");
  const refs = [...doc.body.postAttentionCase.map((r, i) =>
    ({ ref: r.case.origin.findingRef,
      path: ["body", "postAttentionCase", i, "case", "origin"] })),
  ...doc.body.reservePosts.reservePosts.map((r, i) =>
    ({ ref: r.case.origin.findingRef,
      path: ["body", "reservePosts", "reservePosts", i, "case", "origin"] }))];
  for (const x of refs) {
    checkBuiltFrom(doc, x.ref, ctx, [...x.path, "findingRef"]);
  }
});
export type MarketingContentCalendar =
  z.infer<typeof MarketingContentCalendar>;

/** Template heading -> body key. */
export const MARKETING_CONTENT_CALENDAR_SECTIONS = {
  "Calendar header": "calendarHeader",
  "Post slots": "postSlots",
  "Post content": "postContent",
  "Post message": "postMessage",
  "Post attention case": "postAttentionCase",
  "Post assets and approvals": "postAssetsAndApprovals",
  "Reserve posts": "reservePosts",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CONTENT_CALENDAR_HEADER = [] as const;
