// What the set-up steps take. Names, sector and place are free text
// and carry the card rule; the rest are contract shapes.
import {
  IsoDate, Lang, MarketingBilingualName, MarketingClientId,
    MarketingClientSettings,
  MarketingContentKind,
  MarketingPlatformId, Money, marketingData, marketingLooksLikeCardNumber,
} from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const session = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const client = MarketingClientId;
const noCard = (v: string) => !marketingLooksLikeCardNumber(v);
const free = (max: number) => marketingData(max)
  .refine(noCard, { message: MARKETING_CARD_ISSUE });

/** Step 1: the business. Free: sector, where. */
export const MarketingSetupBusinessIn = z.strictObject({
  session, client, names: MarketingBilingualName,
  sector: free(120),
  languages: z.array(Lang).min(1).refine(
    (l) => new Set(l).size === l.length, { message: "no repeats" }),
  where: free(120).optional(),
});

/** The kinds of content, or the experts decide. */
export const MarketingSetupContentIn = z.strictObject({
  session, client,
  choice: z.discriminatedUnion("mode", [
    z.strictObject({ mode: z.literal("boxes"),
      kinds: z.array(MarketingContentKind).min(1).refine(
        (k) => new Set(k).size === k.length, { message: "no repeats" }) }),
    z.strictObject({ mode: z.literal("experts") }),
  ]),
});

/** The two sums for the plan's period; each may be left out. With
 * no period yet, `start` and `days` open one (the start defaults to
 * the day itself). */
export const MarketingSetupBudgetsIn = z.strictObject({
  session, client, contentCreating: Money.optional(),
  boostingAndOthers: Money.optional(),
  start: IsoDate.optional(),
  days: z.number().int().min(1).max(366).optional(),
});

/** The platforms ticked, each with the address of its account. */
export const MarketingSetupPlatformsIn = z.strictObject({
  session, client,
  platforms: z.array(z.strictObject({
    platform: MarketingPlatformId, url: z.httpUrl() })).max(20)
    .refine((p) => new Set(p.map((x) => x.platform)).size === p.length,
      { message: "no repeats" }),
});

/** After how many hours of silence a piece counts as approved. */
export const MarketingSetupSilenceIn = z.strictObject({
  session, client,
  hours: z.number().int().min(1).max(720).nullable(),
});

/** The five choices and the Arabic box (`LEDGER.md` 4br, 4bm). A
 * choice left out is left as it was; none is free text. */
export const MarketingSetupChoicesIn = MarketingClientSettings.pick({
  offers: true, leads: true, focus: true, messages: true, comments: true,
  considerArabic: true,
}).extend({ session, client });
