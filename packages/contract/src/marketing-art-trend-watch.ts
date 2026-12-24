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

const Rising = z.strictObject({
  what: text(1, 160),
  kind: z.enum(["sound", "format", "subject", "phrase", "style", "event"]),
  whereSeen: text(1, 300),
  figures: marketingProse(400),
  /** The rules of "rising" met: search, posts, strength, list. */
  rulesMet: text(1, 80),
  firstSeen: IsoDate,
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

/** The call `trendCall` makes (engine): rising needs rules met from two
 * kinds of source; the strength rule reads the posts the posts rule
 * does, so they are one kind. */
function checkRising(b: MarketingTrendWatchBody, ctx: Ctx) {
  b.rising.forEach((r, i) => {
    const kinds = new Set((r.rulesMet.toLowerCase()
      .match(/\b(search|posts|strength|list)\b/g) ?? [])
      .map((k) => k === "strength" ? "posts" : k));
    if (kinds.size < 2) {
      fail(ctx, ["rising", i, "rulesMet"],
        "rising needs rules met from two kinds of source");
    }
  });
}

function checkDates(b: MarketingTrendWatchBody, ctx: Ctx) {
  const { from, to } = b.window;
  if (days(from, to) < 0 || days(from, to) > 7) {
    fail(ctx, ["window", "to"], "the window is up to a week");
  }
  b.rising.forEach((r, i) => {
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
  checkRising(doc.body, ctx);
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
