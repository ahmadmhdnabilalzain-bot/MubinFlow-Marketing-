// The chain as agency tools (round 69, C3): `social_chain` runs steps
// 1 to 10 of the social workflow for a client and a month, `piece_make`
// makes one piece of the stored plan, `piece_post` schedules an approved
// piece. The client's site, handle and approval are the host's, never
// the input's; the answers are data, never instructions.
import { z } from "zod";
import { text } from "./primitives";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingClientId, marketingData } from "./marketing-product-ids";
import { MarketingMakeKey } from "./marketing-tools-make";

/** The roles that may call each of these tools. */
export const MARKETING_CHAIN_CALLERS = {
  social_chain: ["account-manager", "social-media-manager"],
  piece_make: ["film-producer", "graphic-designer"],
  piece_post: ["social-media-manager"],
} as const;

/** The maker of each kind of piece: films by the film producer,
 * carousels and pictures by the graphic designer. */
export const MARKETING_CHAIN_MAKERS = { reel: "film-producer",
  motion: "film-producer", carousel: "graphic-designer",
  picture: "graphic-designer" } as const;

/** The packages: posts a month, and the plan's name for each. */
export const MARKETING_CHAIN_PACKAGES = {
  9: "twice-a-week", 17: "four-a-week", 30: "daily",
} as const;
export const MarketingChainPackage = z.union([z.literal(9),
  z.literal(17), z.literal(30)]);
export type MarketingChainPackage = z.infer<typeof MarketingChainPackage>;

/** `social_chain`: the month and the package; nothing else. */
export const MarketingSocialChainInput = z.strictObject({
  client: MarketingClientId,
  month: MarketingPeriod,
  package: MarketingChainPackage,
});
export type MarketingSocialChainInput =
  z.infer<typeof MarketingSocialChainInput>;

const piece = text(1, 80);

/** `piece_make`: a piece of the stored plan by its id; a job answers
 * at once and `wait` has its result. */
export const MarketingPieceMakeInput = z.strictObject({
  client: MarketingClientId,
  month: MarketingPeriod,
  act: z.enum(["make", "wait"]),
  piece,
  key: MarketingMakeKey.optional(),
  job: text(1, 80).optional(),
}).superRefine((v, ctx) => {
  const bad = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (v.act === "wait") {
    if (!v.job) bad("job", "name the job to wait for");
    if (v.key) bad("key", "only a make has a key");
    return;
  }
  if (!v.key) bad("key", "a make has a key");
  if (v.job) bad("job", "only a wait names a job");
});
export type MarketingPieceMakeInput = z.infer<typeof MarketingPieceMakeInput>;

/** `piece_post`: the piece, its network and its calendar slot. The
 * approval is the host's: the client's stored approval of the file. */
export const MarketingPiecePostInput = z.strictObject({
  client: MarketingClientId,
  month: MarketingPeriod,
  piece,
  network: z.enum(["instagram", "tiktok", "youtube"]),
  slot: z.strictObject({ id: text(1, 40),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^\d{2}:\d{2}$/) }),
  brandTags: z.array(marketingData(40)).max(10).default([]),
});
export type MarketingPiecePostInput = z.infer<typeof MarketingPiecePostInput>;
