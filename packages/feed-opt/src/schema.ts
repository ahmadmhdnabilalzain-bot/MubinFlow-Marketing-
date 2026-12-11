import { z } from "zod";

export const channelSchema = z.enum(["google", "meta"]);
export type Channel = z.infer<typeof channelSchema>;
export const langSchema = z.enum(["en", "ar"]);
export type Lang = z.infer<typeof langSchema>;

export const attributeSchema = z.object({
  key: z.string().min(1),
  value: z.string().min(1),
  valueAr: z.string().min(1).optional(),
});
export type Attribute = z.infer<typeof attributeSchema>;

/** The facts about one product. Nothing outside these may be written. */
export const productSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  brand: z.string().min(1),
  name: z.string().min(1),
  nameAr: z.string().min(1).optional(),
  description: z.string().default(""),
  attributes: z.array(attributeSchema).default([]),
  /** Claims the client can prove; only these may use a risky word. */
  claims: z.array(z.string()).default([]),
});
export type Product = z.input<typeof productSchema>;
export type ProductFacts = z.output<typeof productSchema>;

const copySchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});
export type Copy = z.infer<typeof copySchema>;

/** What the model port must return for one product and channel. */
export const answerSchema = z.object({ en: copySchema, ar: copySchema });
export type Answer = z.infer<typeof answerSchema>;

export const categoryRuleSchema = z.object({
  category: z.string().min(1),
  /** Attribute keys that must be known before a rewrite is tried. */
  requiredAttributes: z.array(z.string()).default([]),
  /** Attribute keys, in order, that follow the name in the title. */
  titleOrder: z.array(z.string()).default([]),
  /** Words a title may not carry for this category. */
  bannedInTitle: z.array(z.string()).default([]),
});
export type CategoryRule = z.output<typeof categoryRuleSchema>;

export type Finding = {
  code: string;
  lang: Lang | "both";
  words: string;
  message: string;
};

export type Rejected = {
  productId: string;
  channel: Channel;
  reasons: Finding[];
};

export type Accepted = {
  productId: string;
  channel: Channel;
  answer: Answer;
};

export type FeedRun = { accepted: Accepted[]; rejected: Rejected[] };
