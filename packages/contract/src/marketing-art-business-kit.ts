import { z } from "zod";
import { text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

/** The editions of a kit item: one language or both. */
export const MARKETING_KIT_EDITIONS = ["english", "arabic", "both"] as const;

const Item = z.strictObject({
  item: text(1, 120),
  edition: z.enum(MARKETING_KIT_EDITIONS),
  size: text(1, 120),
  quantity: z.number().int().min(1).max(1_000_000),
});

const Proof = z.strictObject({
  item: text(1, 120),
  result: z.enum(["pass", "pending"]),
  note: text(1, 400),
});

/** The body of a business kit, one key per template section. */
export const MarketingBusinessKitBody = z.strictObject({
  idea: marketingProse(1200),
  items: marketingTable(Item, { min: 1 }),
  proofs: marketingTable(Proof, { min: 1 }),
}).superRefine((b, ctx) => {
  const proved = new Set(b.proofs.map((p) => p.item));
  b.items.forEach((it, i) => {
    if (!proved.has(it.item)) {
      ctx.addIssue({ code: "custom", path: ["items", i, "item"],
        message: "every item has a proof row" });
    }
  });
});
export type MarketingBusinessKitBody =
  z.infer<typeof MarketingBusinessKitBody>;

/** The whole business kit: frame and body. */
export const MarketingBusinessKit =
  marketingArtifact("business-kit", MarketingBusinessKitBody);
export type MarketingBusinessKit = z.infer<typeof MarketingBusinessKit>;

/** Template heading -> body key. */
export const MARKETING_BUSINESS_KIT_SECTIONS = {
  "The idea": "idea",
  "Items": "items",
  "Proofs": "proofs",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_BUSINESS_KIT_HEADER = [] as const;
