import type { LintFn } from "./banned";
import { gate } from "./gate";
import { buildPrompt, parseAnswer, type RewritePort } from "./port";
import { ruleFor } from "./rules";
import {
  productSchema, type Accepted, type CategoryRule, type Channel,
  type FeedRun, type Finding, type Product, type ProductFacts, type Rejected,
} from "./schema";

export type RunOptions = {
  channels?: Channel[];
  rules?: CategoryRule[];
  /** Left out, copy-lint runs. A function given here replaces it. */
  lint?: LintFn | undefined;
};

/** Facts the category rule asks for that the product does not have. */
export function missingFacts(p: ProductFacts, rule?: CategoryRule) {
  const have = new Set(p.attributes.map((a) => a.key));
  return (rule?.requiredAttributes ?? []).filter((k) => !have.has(k));
}

type Ctx = { port: RewritePort; rules?: CategoryRule[]; lint?: LintFn };

async function one(p: ProductFacts, channel: Channel, ctx: Ctx) {
  const rule = ruleFor(p.category, ctx.rules);
  const reject = (reasons: Finding[]): Rejected => ({
    productId: p.id, channel, reasons,
  });
  const missing = missingFacts(p, rule);
  if (missing.length > 0) {
    return reject(missing.map((k) => ({
      code: "missing_fact", lang: "both" as const, words: k,
      message: `the facts have no ${k}; nothing is invented`,
    })));
  }
  const prompt = buildPrompt(p, channel, rule);
  let raw: unknown;
  try {
    raw = await ctx.port.rewrite({ product: p, channel, rule, prompt });
  } catch (e) {
    return reject([{ code: "port_error", lang: "both",
      words: "", message: String((e as Error).message) }]);
  }
  const answer = parseAnswer(raw);
  if (!answer) {
    return reject([{ code: "bad_answer", lang: "both", words: "",
      message: "the answer is not an English and Arabic pair" }]);
  }
  const reasons = await gate({
    answer, product: p, channel, rule, lint: ctx.lint,
  });
  if (reasons.length > 0) return reject(reasons);
  return { productId: p.id, channel, answer } satisfies Accepted;
}

/** Rewrite every product; only answers that pass the gate are accepted. */
export async function rewriteFeed(
  products: Product[],
  port: RewritePort,
  opts: RunOptions = {},
): Promise<FeedRun> {
  const ctx: Ctx = { port, ...(opts.rules && { rules: opts.rules }),
    ...(opts.lint && { lint: opts.lint }) };
  const run: FeedRun = { accepted: [], rejected: [] };
  for (const raw of products) {
    const read = productSchema.safeParse(raw);
    for (const ch of opts.channels ?? (["google", "meta"] as const)) {
      const r = read.success ? await one(read.data, ch, ctx) : {
        productId: String((raw as { id?: unknown } | null)?.id ?? ""),
        channel: ch, reasons: [{ code: "bad_facts", lang: "both" as const,
          words: read.error.issues.map((i) => i.path.join(".")).join(", "),
          message: "the product's facts are not complete" }] };
      if ("answer" in r) run.accepted.push(r);
      else run.rejected.push(r);
    }
  }
  return run;
}
