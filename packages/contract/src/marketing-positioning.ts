// The positioning of a client, one shape for every service (LEDGER 4zd,
// 4ze, 4zf): who buys, what they use or do today, what that costs them
// and why this client is the stronger choice. Every line says where it
// came from: the client's own answer, the owner's rule, or a web page
// with the day it was read. No line is made up.
import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MARKETING_RUNAWAY_ITEMS, MARKETING_URL_CHARS,
} from "./marketing-bounds";

/** The length limits of one positioning. */
const SAY_MAX = 300;
const SOURCE_MAX = 700;
const DECIDES_MAX = 200;
const FINDING_MAX = 400;
const NAME_MAX = 120;

// accepts a web address by scheme: matches "https", not "javascript"
const WEB = /^https?$/;

export const MarketingPositioningLine = z.strictObject({
  say: text(1, SAY_MAX),
  source: text(1, SOURCE_MAX),
});
export type MarketingPositioningLine =
  z.infer<typeof MarketingPositioningLine>;

const lines = z.array(MarketingPositioningLine)
  .max(MARKETING_RUNAWAY_ITEMS);

export const MarketingPositioning = z.strictObject({
  buyer: z.strictObject({
    who: text(1, SAY_MAX), decides: text(1, DECIDES_MAX),
    wants: text(1, SAY_MAX), source: text(1, SOURCE_MAX),
  }),
  today: lines,
  cost: lines,
  difference: lines,
  access: lines.optional(),
  proof: lines.default([]),
  notYet: lines.default([]),
});
export type MarketingPositioning = z.infer<typeof MarketingPositioning>;

/** The intake fields that carry the positioning questions; `whyUs` was
 * already asked and is one of them. */
export const MARKETING_POSITIONING_FIELDS = ["buyer", "today", "annoys",
  "whyUs", "proof", "notReady"] as const;

/** What the research read on the web, each with its address and day.
 * `names` are the rivals met: they stay here and reach no public line. */
export const MarketingPositioningFinding = z.strictObject({
  kind: z.enum(["buyer", "today", "complaint", "words", "promise",
    "own-site"]),
  say: text(1, FINDING_MAX),
  // bound: url: a web address a browser and a server still take
  url: z.url({ protocol: WEB }).max(MARKETING_URL_CHARS),
  readAt: IsoDate,
});
export type MarketingPositioningFinding =
  z.infer<typeof MarketingPositioningFinding>;

export const MarketingPositioningResearch = z.strictObject({
  at: IsoDate,
  findings: z.array(MarketingPositioningFinding).max(MARKETING_RUNAWAY_ITEMS),
  names: z.array(text(1, NAME_MAX)).max(MARKETING_RUNAWAY_ITEMS)
    .default([]),
  /** Why nothing was found, when the research could not run. */
  failed: text(1, FINDING_MAX).optional(),
});
export type MarketingPositioningResearch =
  z.infer<typeof MarketingPositioningResearch>;

/** A web source as a positioning line writes it. */
export const marketingWebSource = (f: { url: string; readAt: string }) =>
  `${f.url} (read ${f.readAt})`;

/** What every writer of this client is told beside the positioning. */
export const MARKETING_POSITIONING_RULE = "Write for the buyer named in "
  + "`positioning`, before the first word. The first `today` and the "
  + "first `difference` are the main contrast: an opening piece stands on "
  + "them, later pieces take narrower ones. Show the contrast between what "
  + "they use or do today (and what it costs them) and what changes with "
  + "this client. A line that only lists features is weak: say what the "
  + "buyer gets back. Use no superlative that `proof` does not hold, name "
  + "no rival, and say nothing that `notYet` lists.";

const say = (label: string, l: MarketingPositioningLine[]) =>
  l.length ? [`${label}: ${l.map((x) => x.say).join("; ")}`] : [];

/** The positioning as the lines a writer or a judge is given: what is
 * said only, never a source address or a rival's name. */
export function marketingPositioningLines(p: MarketingPositioning):
string[] {
  return [`Buyer: ${p.buyer.who}. Decides: ${p.buyer.decides}. Wants: ${
    p.buyer.wants}`,
  ...say("Today, without the client", p.today),
  ...say("What that costs them", p.cost),
  ...say("Why the client is the stronger choice", p.difference),
  ...say("How it is used", p.access ?? []),
  ...say("Proof", p.proof), ...say("Do not say yet", p.notYet)];
}

/** The same, as one block of a writer's task; "" with no positioning. */
export const marketingPositioningBlock = (p?: MarketingPositioning) =>
  p ? `\n\n${MARKETING_POSITIONING_RULE}\n${
    marketingPositioningLines(p).map((l) => `- ${l}`).join("\n")}` : "";

/** The shape the social seats read: the buyer is one `say` line too. */
export const marketingPositioningForSeats = (p: MarketingPositioning) =>
  ({ ...p, buyer: { ...p.buyer,
    say: `${p.buyer.who}; decides: ${p.buyer.decides}` } });
