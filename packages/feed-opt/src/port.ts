import { answerSchema, type Answer, type Channel } from "./schema";
import type { CategoryRule, ProductFacts } from "./schema";
import { LIMITS } from "./limits";

export type RewriteRequest = {
  product: ProductFacts;
  channel: Channel;
  rule: CategoryRule | undefined;
  prompt: string;
};

/** The model sits behind this port. Tests pass recorded answers. */
export type RewritePort = {
  rewrite(req: RewriteRequest): Promise<unknown>;
};

const CHANNEL_NAME: Record<Channel, string> = {
  google: "Google Merchant Center",
  meta: "the Meta catalogue",
};

export function buildPrompt(
  product: ProductFacts,
  channel: Channel,
  rule: CategoryRule | undefined,
): string {
  const lim = LIMITS[channel];
  const facts = product.attributes
    .map((a) => `- ${a.key}: ${a.value}${a.valueAr ? ` / ${a.valueAr}` : ""}`)
    .join("\n");
  const order = rule?.titleOrder.length
    ? `Title order: brand, name, then ${rule.titleOrder.join(", ")}.`
    : "Title order: brand, then name.";
  return [
    `Write a title and description for ${CHANNEL_NAME[channel]}, in`,
    "English and in Arabic. Use only the facts below. Add no number,",
    "colour, material, size or claim that is not listed.",
    `Title at most ${lim.titleMax} characters; description at most`,
    `${lim.descriptionMax}. No capitals throughout, emoji, or offers.`,
    order,
    `Brand: ${product.brand}`,
    `Name: ${product.name}${product.nameAr ? ` / ${product.nameAr}` : ""}`,
    `Facts:\n${facts || "- none"}`,
    `Description: ${product.description || "none"}`,
    'Reply as JSON: {"en":{"title","description"},"ar":{...}}.',
  ].join("\n");
}

/** Answers recorded once and replayed, keyed by `<id>:<channel>`. */
export function recordedPort(
  recorded: Record<string, unknown>,
): RewritePort {
  return {
    async rewrite(req) {
      const key = `${req.product.id}:${req.channel}`;
      if (!(key in recorded)) throw new Error(`no recorded answer: ${key}`);
      return recorded[key];
    },
  };
}

export function parseAnswer(raw: unknown): Answer | null {
  const r = answerSchema.safeParse(raw);
  return r.success ? r.data : null;
}
