// Everything checked before a provider is called or priced: the step,
// the adapter, the price table's age, the request sheet, and whether
// reference pictures may leave. A refusal here costs nothing.
import {
  marketingOk, marketingRefuse, type MarketingMediaRequest,
} from "@payroll/marketing/marketing";
import { priceAgeDays } from "./prices";
import { readSheet } from "./sheet";
import { elevenMusic } from "./eleven-music";
import { elevenVoice } from "./eleven-voice";
import { googleFilm } from "./google-film";
import { googleImage } from "./google-image";
import type { GeneratingMediaOptions, MediaAdapter } from "./types";

/** The adapters, in the order they are asked. */
export const ADAPTERS: readonly MediaAdapter[] =
  [googleImage, googleFilm, elevenVoice, elevenMusic];

const refuse = (m: string) => marketingRefuse("invalid-input" as const, m);

/** Finds the adapter for a request, or says it is not ours. */
export function adapterFor(r: MarketingMediaRequest):
MediaAdapter | "render" | "none" {
  if (r.step === "render") return "render";
  return ADAPTERS.find((a) => a.provider === r.provider && a.makes(r))
    ?? "none";
}

/** Checks a paid request in full before anything is spent. */
export async function prepare(o: GeneratingMediaOptions, client: string,
  r: MarketingMediaRequest) {
  const adapter = adapterFor(r);
  if (adapter === "render") return marketingOk({ render: true as const });
  if (adapter === "none") {
    const known = ADAPTERS.some((a) => a.provider === r.provider);
    return known ? refuse(`no price table row makes a ${r.kind} on `
      + `${r.provider} with the model "${r.model}"`)
      : marketingRefuse("not-connected" as const,
        `no adapter is connected for the provider "${r.provider}"`);
  }
  if (r.step !== "generate") return refuse(
    `the step "${r.step}" is not made by this adapter: only "generate"`);
  const now = await o.clock.now();
  if (!now.ok) return refuse("the clock did not answer");
  const age = priceAgeDays(adapter.table, now.instant);
  const limit = o.maxPriceAgeDays ?? 45;
  if (age > limit) return refuse(`the ${adapter.provider} price table was `
    + `read on ${adapter.table.readAt}, ${age} days ago: older than the `
    + `limit of ${limit}; read the pages again before a paid call`);
  return sheetChecks(o, client, r, adapter);
}

async function sheetChecks(o: GeneratingMediaOptions, client: string,
  r: MarketingMediaRequest, adapter: MediaAdapter) {
  const s = await readSheet(o.files, client, r.requestSheet);
  if (!s.ok) return s;
  if (s.sheet.kind !== r.kind) return refuse(
    `the request sheet is for a ${s.sheet.kind}, the request for a ${r.kind}`);
  const n = s.sheet.references?.length ?? 0;
  if (n > 0 && (r.kind === "voice" || r.kind === "music")) return refuse(
    "reference pictures are not used for a voice or music");
  if (n > 0 && !(await (o.mayLeave?.(client, adapter.provider)
    ?? false))) return refuse("the sheet lists reference pictures and "
    + `this client's setting does not let material leave for `
    + `${adapter.provider}`);
  return marketingOk({ adapter, sheet: s.sheet, hash: s.hash });
}
