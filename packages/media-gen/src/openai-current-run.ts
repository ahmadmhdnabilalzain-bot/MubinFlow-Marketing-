// One GPT Image 2.6 call from a checked input, beside `openai-image.ts`
// (which it does not touch). The key is opened through `keys.ts` for
// this call alone; the price is checked before the call; a refusal is
// in plain words; a timed-out call says money may have been taken.
// Stand-in tests only: nothing here makes a live call by itself.
// The estimate is the host's output-token ceiling times `n` at the
// table's rate, plus the prompt (a character counted as a token, so
// the sum is never low) and, for an edit, the host's input ceiling.
// GIF and SVG are refused for an estimate: the pages do not say what
// either costs ("not found"), so a figure would be a guess.
import {
  errorWords, keyRefused, providerWords, refuse, unknownCharge,
} from "./answer";
import { openKey } from "./keys";
import { priceAgeDays, priceOf } from "./prices";
import { OPENAI_PRICES } from "./prices-openai";
import { currentRefusal, CurrentInput } from "./openai-current-spec";
import {
  currentBody, EDIT_URL, extensionOf, GEN_URL, isEdit,
} from "./openai-current-body";
import type {
  Ceilings, Failure, Http, KeyConfig, Made,
} from "./types";

const NO_OUT = "not found: openai's pages give no output tokens for a "
  + "size and quality; the host sets a ceiling from a measured run";
const NO_IN = "not found: openai's pages give no input tokens for a "
  + "reference picture; the host sets a ceiling from a measured run";
const NO_PRICE = "not found: openai's pages give no price for a gif or "
  + "an svg, so no estimate is made";

export type CurrentEnv = { keys: KeyConfig; http: Http;
  ceilings: Ceilings; now: string; maxPriceAgeDays?: number };
/** What an estimate needs; without `now` the age is not checked
 * (the router has checked the table's age already). */
export type CurrentPricing = { ceilings: Ceilings; now?: string;
  maxPriceAgeDays?: number };

/** The checked input, or the reason in words. */
export function readCurrent(raw: unknown): CurrentInput | Failure {
  const p = CurrentInput.safeParse(raw);
  if (!p.success) return refuse("the picture request is not valid at "
    + p.error.issues.slice(0, 4).map((x) => x.path.join(".") || "(top)")
      .join(", "));
  const why = currentRefusal(p.data);
  return why ? refuse(why) : p.data;
}

/** The most the call may cost, in millionths of a dollar. */
export function currentEstimate(raw: unknown, env: CurrentPricing):
{ ok: true; estimate: number } | Failure {
  const i = readCurrent(raw);
  if ("ok" in i) return i;
  const age = env.now ? priceAgeDays(OPENAI_PRICES, env.now) : 0;
  if (age > (env.maxPriceAgeDays ?? 45)) return refuse(
    `the openai price table is ${age} days old; it is read again first`);
  if (i.outputFormat === "gif" || i.outputFormat === "svg")
    return refuse(NO_PRICE);
  const out = env.ceilings.openaiImageOutputTokens;
  if (!out) return refuse(NO_OUT);
  const inCap = env.ceilings.openaiImageInputTokens;
  const edit = isEdit(i);
  if (edit && !inCap) return refuse(NO_IN);
  return { ok: true, estimate: priceOf(OPENAI_PRICES, "image:out",
    out * i.n) + priceOf(OPENAI_PRICES, "image:in-text", i.prompt.length)
    + (edit ? priceOf(OPENAI_PRICES, "image:in-image", inCap!) : 0) };
}

type Usage = { input_tokens_details?: { image_tokens?: number;
  text_tokens?: number }; output_tokens?: number };
type Answer = { data?: { b64_json?: string }[]; usage?: Usage;
  output_format?: string };

function costOf(u: Usage | undefined): number | null {
  if (!u || u.output_tokens === undefined) return null;
  return priceOf(OPENAI_PRICES, "image:out", u.output_tokens)
    + priceOf(OPENAI_PRICES, "image:in-text",
      u.input_tokens_details?.text_tokens ?? 0)
    + priceOf(OPENAI_PRICES, "image:in-image",
      u.input_tokens_details?.image_tokens ?? 0);
}

/** The pictures of an answer, the cost shared over them. */
export function readAnswer(body: Uint8Array, i: CurrentInput,
  table: number): { ok: true; made: Made[] } | Failure {
  let j: Answer;
  try { j = JSON.parse(new TextDecoder().decode(body)); } catch {
    return providerWords("openai: the answer was not JSON");
  }
  const all = (j.data ?? []).map((d) => d.b64_json).filter(Boolean);
  const cost = costOf(j.usage);
  if (all.length === 0) return cost === null
    ? providerWords("openai: the answer holds no picture")
    : { ok: false, code: "render-refused", message: "openai: the "
      + "answer holds no picture", charged: { cost, costBasis: "usage" } };
  const each = Math.ceil((cost ?? table) / all.length);
  return { ok: true, made: all.map((b) => ({ model: i.model,
    cost: each, costBasis: cost === null ? "by table" : "usage",
    bytes: new Uint8Array(Buffer.from(b!, "base64")),
    extension: extensionOf(i.outputFormat) })) };
}

/** Makes the pictures: checks, prices, opens the key, calls once. */
export async function runCurrent(raw: unknown, env: CurrentEnv):
Promise<{ ok: true; made: Made[]; estimate: number } | Failure> {
  const i = readCurrent(raw);
  if ("ok" in i) return i;
  const e = currentEstimate(i, env);
  if (!e.ok) return e;
  const k = await openKey(env.keys, "openai");
  if (!k.ok) return { ok: false, code: "not-connected",
    message: k.message };
  let res;
  try {
    res = await env.http({ method: "POST",
      url: isEdit(i) ? EDIT_URL : GEN_URL,
      headers: { "content-type": "application/json",
        authorization: `Bearer ${k.key}` }, body: currentBody(i) });
  } catch {
    return unknownCharge("openai: the call went out and no answer "
      + "came; whether money was taken is not known");
  }
  if (res.status === 401) return keyRefused("openai", "");
  if (res.status < 200 || res.status > 299) return providerWords(
    `openai ${errorWords(res, k.key)}`);
  const r = readAnswer(res.body, i, e.estimate);
  return r.ok ? { ok: true, made: r.made, estimate: e.estimate } : r;
}
