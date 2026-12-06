import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingCount,
  MarketingMeasure,
  MarketingOwner,
  MarketingQuantity,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Post = z.strictObject({
  post: text(1, 200),
  result: text(1, 200),
  reason: marketingProse(300),
});

const Miss = z.strictObject({
  post: text(1, 200),
  cause: marketingProse(300),
});

const NumberRow = z.strictObject({
  platform: text(1, 40),
  metric: text(1, 80),
  thisWeek: MarketingQuantity,
  lastWeek: MarketingQuantity,
  fourWeekMedian: MarketingQuantity,
});

const PathRow = z.strictObject({
  step: text(1, 80),
  count: MarketingQuantity,
  method: text(1, 200),
});

const Finding = z.strictObject({
  observation: text(1, 200),
  likelyCause: text(1, 200),
  confidence: z.enum(["high", "medium", "low"]),
  evidence: text(1, 300),
});

const Change = z.strictObject({
  change: text(1, 200),
  owner: MarketingOwner,
  date: IsoDate,
  signal: text(1, 200),
});

const DAY = 86_400_000;
const days = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / DAY);

const Body = z.strictObject({
  verdict: marketingSection({
    weekStart: IsoDate,
    weekEnd: IsoDate,
    summary: marketingProse(500),
  }),
  whatHappened: marketingSection({
    published: MarketingCount,
    planned: MarketingCount,
    misses: marketingTable(Miss),
    topThree: marketingTable(Post, { min: 3, max: 3 }),
    bottomThree: marketingTable(Post, { min: 3, max: 3 }),
    community: marketingSection({
      volume: MarketingCount,
      answeredInWindow: MarketingMeasure,
      escalations: marketingSection({
        count: MarketingCount,
        detail: marketingProse(600),
      }),
    }),
  }),
  numbers: marketingSection({
    rows: marketingTable(NumberRow, { min: 1 }),
    notes: z.array(text(1, 300)),
  }),
  conversionPath: marketingTable(PathRow, { min: 1 }),
  findings: marketingTable(Finding, { min: 2, max: 4 }),
  changesForNextWeek: marketingTable(Change, { min: 1 }),
});

/** The body of the weekly social report, one key per section. */
export const MarketingSocialReportBody = Body.superRefine((b, ctx) => {
  const { weekStart, weekEnd } = b.verdict;
  const monday = new Date(`${weekStart}T00:00:00Z`).getUTCDay() === 1;
  if (!monday) {
    ctx.addIssue({ code: "custom", path: ["verdict", "weekStart"],
      message: "the week starts on a Monday" });
  }
  if (days(weekStart, weekEnd) !== 6) {
    ctx.addIssue({ code: "custom", path: ["verdict", "weekEnd"],
      message: "the week ends on the Sunday, six days after the Monday" });
  }
  const per = new Map<string, number>();
  b.numbers.rows.forEach((r) =>
    per.set(r.platform, (per.get(r.platform) ?? 0) + 1));
  for (const [platform, n] of per) {
    if (n < 4 || n > 6) {
      const at = b.numbers.rows.findIndex((r) => r.platform === platform);
      ctx.addIssue({ code: "custom", path: ["numbers", "rows", at],
        message: `${platform} has ${n} metrics: four to six per platform` });
    }
  }
  const { published, planned, misses } = b.whatHappened;
  if (misses.length !== Math.max(planned.value - published.value, 0)) {
    ctx.addIssue({ code: "custom", path: ["whatHappened", "misses"],
      message: "each post planned and not published is a miss with a cause" });
  }
});
export type MarketingSocialReportBody =
  z.infer<typeof MarketingSocialReportBody>;

/** The whole weekly social report: frame and body. */
export const MarketingSocialReport =
  marketingArtifact("social-report", MarketingSocialReportBody);
export type MarketingSocialReport = z.infer<typeof MarketingSocialReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_SOCIAL_REPORT_SECTIONS = {
  "Verdict": "verdict",
  "What happened": "whatHappened",
  "Numbers": "numbers",
  "Conversion path": "conversionPath",
  "Findings": "findings",
  "Changes for next week": "changesForNextWeek",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SOCIAL_REPORT_HEADER = [] as const;
