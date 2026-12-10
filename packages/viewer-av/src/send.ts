// The shared steps of every call to the provider: gates (paid tier,
// the client's leave), the estimate against the ceiling, one call,
// the record. Nothing is sent unless the host allows it.
import { MarketingClientId } from "@payroll/contract";
import {
  marketingRefuse, type MarketingAdapterCapability, type MarketingClock,
  type MarketingFiles, type MarketingSecrets,
} from "@payroll/marketing/marketing";
import {
  ageDays, DEFAULT_CEILING_MICROS, DEFAULT_OUT_TOKENS, estimateMicros,
  priceOf, usageMicros,
} from "./cost";
import { gemini, type Film } from "./gemini";
import { fetchHttp, type Http } from "./http";
import type { AvSink } from "./record";
import { DEFAULT_MODEL, INLINE_MAX_BYTES, MAX_FILM_MS } from "./source";

export type AvConfig = {
  files: MarketingFiles; secrets: MarketingSecrets;
  cap: MarketingAdapterCapability;
  /** The client and the secret reference of the provider's key; not
   * needed when `relay` is set. */
  keyClient?: string; keyRef?: string; clock: MarketingClock;
  /** The relay base (see relay.ts): calls go to it, no key is read. */
  relay?: string;
  /** The host attests the key is the provider's paid tier, whose
   * content is not used to improve its products. Required. */
  paidTier: boolean;
  /** Whether this client's record allows material to leave for the
   * provider. Unset: nothing leaves. */
  mayLeave?: (client: string) => boolean | Promise<boolean>;
  model?: string; http?: Http; sink?: AvSink;
  ceilingMicros?: number; maxOutTokens?: number; maxSeconds?: number;
  /** How hard the model thinks: "minimal", "low", "medium" (default,
   * the cheaper setting that keeps the viewer's answers), "high". */
  thinkingLevel?: string;
  maxPriceAgeDays?: number; ffprobe?: string;
  sleep?: (ms: number) => Promise<void>;
  /** Smaller than the provider's inline limit, never larger. */
  inlineMaxBytes?: number;
};

export type Code = "not-connected" | "invalid-input" | "not-found"
  | "client-mismatch";
export type Sent = { text: string; lengthMs: number; costMicros: number;
  sentAs: "inline" | "file" | "address"; model: string } | { failed: string;
  lengthMs: number };
export type Refusal = ReturnType<typeof marketingRefuse<Code>>;
export const PROVIDER = "google-gemini";

/** The shared steps: gates, estimate, one call, the record. */
export function sender(c: AvConfig) {
  const model = c.model ?? DEFAULT_MODEL;
  const g = gemini(c.http ?? fetchHttp, async () => {
    if (c.keyClient === undefined || c.keyRef === undefined) return null;
    const o = await c.secrets.open(c.keyClient, c.keyRef, c.cap);
    return o.ok ? o.value : null;
  }, c.sleep, c.inlineMaxBytes, c.relay);

  async function gates(client: string): Promise<Refusal | null> {
    if (!MarketingClientId.safeParse(client).success) {
      return marketingRefuse("invalid-input", "client not valid");
    }
    if (!c.paidTier) return marketingRefuse("not-connected",
      "the provider's free tier may use content to improve its products");
    if (!c.mayLeave || !(await c.mayLeave(client))) {
      return marketingRefuse("not-connected",
        "this client's record does not allow material to leave");
    }
    return null;
  }

  async function priced(lengthMs: number): Promise<number | Refusal> {
    const row = priceOf(model);
    const day = await c.clock.localDate();
    if (!row || !day.ok) return marketingRefuse("not-connected",
      "no price for this model, or no clock");
    if (ageDays(row, day.date) > (c.maxPriceAgeDays ?? 30)) {
      return marketingRefuse("not-connected", "the price table is stale");
    }
    if (lengthMs >= MAX_FILM_MS) return marketingRefuse("invalid-input",
      "the film is longer than the provider's page allows");
    const e = estimateMicros(row, lengthMs, c.maxOutTokens);
    return e > (c.ceilingMicros ?? DEFAULT_CEILING_MICROS)
      ? marketingRefuse("invalid-input",
        `the estimate ${e} is over the ceiling for one film`) : e;
  }

  async function send(client: string, file: string, film: Film,
    lengthMs: number, prompt: string, kind: "viewer-av" | "describe"):
  Promise<Sent | Refusal> {
    const e = await priced(lengthMs);
    if (typeof e !== "number") return e;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), (c.maxSeconds ?? 600) * 1000);
    const t0 = Date.now();
    const limits = { thinking: c.thinkingLevel ?? "medium",
      maxOut: c.maxOutTokens ?? DEFAULT_OUT_TOKENS };
    const said = await g.say(film, model, prompt, ctl.signal, limits)
      .catch((x: Error) => ({ ok: false as const, why: x.message }))
      .finally(() => clearTimeout(timer));
    const sentAs = film.kind === "youtube" ? "address" as const
      : film.bytes.length > Math.min(c.inlineMaxBytes ?? INLINE_MAX_BYTES,
        INLINE_MAX_BYTES) ? "file" as const
        : "inline" as const;
    const row = priceOf(model);
    const paid = said.ok && said.usage && row
      ? usageMicros(row, said.usage) : undefined;
    const at = await c.clock.now();
    await c.sink?.event({ kind, at: at.ok ? at.instant : "", client, file,
      provider: PROVIDER, model, sentAs, lengthMs, prompt,
      estimateMicros: e, outcome: said.ok ? "answered" : said.why,
      ...(said.ok ? { said: said.text, costMicros: paid ?? e,
        costBasis: paid === undefined ? "by table" as const
          : "usage" as const } : {}),
      seconds: (Date.now() - t0) / 1000 });
    return said.ok ? { text: said.text, lengthMs, costMicros: paid ?? e,
      sentAs, model } : { failed: said.why, lengthMs };
  }
  return { gates, send, model };
}

