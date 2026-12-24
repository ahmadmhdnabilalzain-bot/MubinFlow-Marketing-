import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { marketingNoPromise } from "./marketing-assessment";

/** The rules of "rising" and the kind of source each reads (the posts
 * and strength rules read the same posts). engine's rules and calls use
 * this map. */
export const TREND_KIND_OF = {
  search: "search", posts: "posts", strength: "posts", list: "list",
} as const;
type Rule = keyof typeof TREND_KIND_OF;

const Rising = z.strictObject({
  what: text(1, 160),
  kind: z.enum(["sound", "format", "subject", "phrase", "style", "event"]),
  whereSeen: text(1, 300),
  figures: marketingProse(400),
  firstSeen: IsoDate,
  /** The rules met: two kinds of source, as trendCall asks. */
  met: z.array(z.enum(Object.keys(TREND_KIND_OF) as [Rule, ...Rule[]])),
  fit: marketingProse(400),
  risk: marketingProse(400),
});

const Passed = z.strictObject({
  what: text(1, 160),
  why: marketingProse(300),
});

const Slot = z.strictObject({
  slot: text(1, 60),
  idea: marketingNoPromise(400),
});

const Moment = z.strictObject({
  date: IsoDate,
  name: text(1, 120),
  note: marketingProse(300),
});

/** The body of a trend watch, one key per template section. */
export const MarketingTrendWatchBody = z.strictObject({
  window: marketingSection({ from: IsoDate, to: IsoDate }),
  rising: marketingTable(Rising),
  passed: marketingTable(Passed),
  slots: marketingTable(Slot),
  moments: marketingTable(Moment, { min: 1 }),
});
export type MarketingTrendWatchBody = z.infer<typeof MarketingTrendWatchBody>;

const DAY = 86_400_000;
const days = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / DAY;

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkDates(b: MarketingTrendWatchBody, ctx: Ctx) {
  const { from, to } = b.window;
  if (days(from, to) < 0 || days(from, to) > 7) {
    fail(ctx, ["window", "to"], "the window is up to a week");
  }
  b.rising.forEach((r, i) => {
    if (new Set(r.met.map((m) => TREND_KIND_OF[m])).size < 2) {
      fail(ctx, ["rising", i, "met"], "rising needs two rules met from "
        + "two different kinds of source; one kind is a sign to watch");
    }
    if (days(r.firstSeen, to) < 0) {
      fail(ctx, ["rising", i, "firstSeen"],
        "a trend is first seen by the end of the window");
    }
  });
  b.moments.forEach((m, i) => {
    const d = days(to, m.date);
    if (d < -7 || d > 30) {
      fail(ctx, ["moments", i, "date"],
        "a moment falls within the next 30 days");
    }
  });
}

/** The whole trend watch: frame and body. */
export const MarketingTrendWatch = marketingArtifact(
  "trend-watch", MarketingTrendWatchBody,
).superRefine((doc, ctx) => {
  checkDates(doc.body, ctx);
  requireBuiltFrom(doc, ctx, ["research-dossier"], "a trend watch");
});
export type MarketingTrendWatch = z.infer<typeof MarketingTrendWatch>;

/** Template heading -> body key. */
export const MARKETING_TREND_WATCH_SECTIONS = {
  "Window": "window",
  "Rising": "rising",
  "Passed": "passed",
  "Slots": "slots",
  "Moments": "moments",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_TREND_WATCH_HEADER = [] as const;
