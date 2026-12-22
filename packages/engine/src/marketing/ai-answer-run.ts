// Runs the fixed set through the passed-in caller, once per product
// per run, and records what each answer shows. A caller that throws
// or returns no text is recorded as failed, never as "not named": a
// failed run is not evidence the brand is absent. Prompts run one
// after another, so a host rate limit is easy to keep.
import { MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingAiAnswerSet } from "./ai-answer-set";
import { marketingAiRead } from "./ai-answer-read";
import { MarketingAiAnswerClient } from "./ai-answer-types";
import type {
  MarketingAiAnswerCode, MarketingAiCaller, MarketingAiPrompt,
  MarketingAiRecord,
} from "./ai-answer-types";

const MAX_RUNS = 5;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export type MarketingAiRunInput = {
  client: unknown;
  prompts: unknown;
  products: readonly string[];
  date: string;
  /** Repeats of the whole set; answers vary run to run. Default 1. */
  runs?: number;
  caller: MarketingAiCaller;
};

export type MarketingAiRunResult = {
  ok: true;
  fingerprint: string;
  warnings: string[];
  records: MarketingAiRecord[];
};

function validDate(d: unknown): d is string {
  if (typeof d !== "string" || !DATE.test(d)) return false;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().startsWith(d);
}

/** Runs and records. Refuses a bad set, client, date or product list. */
export async function marketingAiAnswerRun(input: MarketingAiRunInput):
  Promise<MarketingAiRunResult | MarketingRefusal<MarketingAiAnswerCode>> {
  const set = marketingAiAnswerSet(input.prompts);
  if (!set.ok) return set;
  const client = MarketingAiAnswerClient.safeParse(input.client);
  if (!client.success) {
    return marketingRefuse("bad-client",
      "The client's names are not valid: a brand, rivals and domains.");
  }
  if (!validDate(input.date)) {
    return marketingRefuse("bad-date", "The run date is not yyyy-mm-dd.");
  }
  const products = z.array(z.string().trim().min(1))
    .min(1).max(MARKETING_RUNAWAY_ITEMS)
    .safeParse(input.products);
  if (!products.success) {
    return marketingRefuse("no-products", "Name one to eight products.");
  }
  const runs = input.runs ?? 1;
  if (!Number.isInteger(runs) || runs < 1 || runs > MAX_RUNS) {
    return marketingRefuse("bad-runs",
      `Runs must be a whole number from 1 to ${MAX_RUNS}.`);
  }
  const records: MarketingAiRecord[] = [];
  for (let run = 1; run <= runs; run++) {
    for (const product of products.data) {
      for (const prompt of set.prompts) {
        records.push(await one(client.data, input, product, prompt, run));
      }
    }
  }
  return { ok: true, fingerprint: set.fingerprint,
    warnings: set.warnings, records };
}

async function one(
  client: MarketingAiAnswerClient, input: MarketingAiRunInput,
  product: string, prompt: MarketingAiPrompt, run: number,
): Promise<MarketingAiRecord> {
  const base: MarketingAiRecord = { promptId: prompt.id,
    language: prompt.language, product, run, date: input.date };
  try {
    const r = await input.caller({ product, prompt, run });
    if (!r || typeof r.answer !== "string" || r.answer.trim() === "") {
      return { ...base, failed: "the caller gave no answer text" };
    }
    return { ...base,
      ...(r.productVersion ? { productVersion: r.productVersion } : {}),
      read: marketingAiRead(client, r.answer, r.sources) };
  } catch (e) {
    return { ...base, failed: e instanceof Error ? e.message
      : "the caller failed" };
  }
}
