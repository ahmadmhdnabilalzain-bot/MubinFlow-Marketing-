// Outside talent who signed up to work for the agency (LEDGER 4wc,
// 4ga, 4gb, 4gc): UGC creators and photographers or videographers.
// It is a sign-up only: no client can order their work yet. The
// IBAN is sealed; the record keeps its secret reference and the last
// four characters. Followers and engagement are what the person
// stated, never checked. The creator's own price is kept as given;
// the client price (theirs plus 20%, 4hp) is not stored.
import { z } from "zod";
import { MarketingId } from "./marketing-id";
import {
  MarketingClientId, MarketingPositiveMoney,
} from "./marketing-product-ids";
import { Timestamp, text } from "./primitives";
import { boundedText } from "./marketing-bounds";

export const MarketingTalentKind = z.enum(["creator", "shooter"]);
export type MarketingTalentKind = z.infer<typeof MarketingTalentKind>;

const Price = z.strictObject({
  option: text(2, 40),
  aed: MarketingPositiveMoney,
});

const Account = z.strictObject({
  platform: text(2, 30),
  handle: boundedText(1, 60, "id"),
  followers: z.number().int().min(0).max(1_000_000_000),
  /** Percent, as stated. */
  engagement: z.number().min(0).max(100),
});

const Sample = z.strictObject({
  ref: boundedText(1, 200, "id"),
  category: text(2, 40),
  media: z.enum(["photo", "video"]),
});

const Address = z.strictObject({
  line: text(3, 120),
  city: text(2, 60),
  emirate: text(2, 40),
  postcode: boundedText(1, 20, "id").optional(),
});

/** One talent sign-up. Key: its id. */
export const MarketingTalent = z.strictObject({
  id: MarketingId,
  /** The operator's own client, which holds the agency's records. */
  client: MarketingClientId,
  role: z.literal("talent"),
  kind: MarketingTalentKind,
  email: boundedText(3, 254, "standard"),
  name: text(2, 80),
  age: z.number().int().min(18).max(99),
  nationality: text(2, 60),
  languages: z.array(text(2, 30)).min(1).max(10),
  availability: text(2, 300),
  address: Address,
  accounts: z.array(Account).max(10),
  /** Followers and engagement come from the person, not the profile. */
  statedNotChecked: z.literal(true),
  prices: z.array(Price).min(1).max(20),
  /** The sealed IBAN's reference, and the only part ever shown. */
  ibanRef: boundedText(1, 200, "id"),
  ibanLast4: z.string().regex(/^[A-Z0-9]{4}$/),
  /** The UAE advertiser permit, kept private to the agency. */
  permit: text(1, 200).optional(),
  samples: z.array(Sample).max(24),
  consentAt: Timestamp,
  createdAt: Timestamp,
}).superRefine((r, ctx) => {
  const bad = (path: string[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  if (r.kind === "creator" && r.permit === undefined) {
    bad(["permit"], "a creator signs up with the advertiser permit");
  }
  if (r.kind === "creator" && r.accounts.length === 0) {
    bad(["accounts"], "a creator names a social account");
  }
  if (r.kind === "shooter" && r.samples.length === 0) {
    bad(["samples"], "a shooter uploads sample work");
  }
});
export type MarketingTalent = z.infer<typeof MarketingTalent>;
