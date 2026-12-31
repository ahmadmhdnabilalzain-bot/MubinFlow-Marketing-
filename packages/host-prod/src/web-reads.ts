// What the intake chat's browser asks of paid sources on this host
// (LEDGER 5dq): the Google listing and a web search, each only when its
// vendor is on and its key stored. Spend past a line is flagged to the
// operator and stops no work (5ds).
import {
  marketingKeyedId, type MarketingChatSearch,
  type MarketingListingFinder,
} from "@payroll/marketing/marketing";
import { placeListing } from "@payroll/marketing-connect-google";
import { createTrendReader } from "@payroll/marketing-public-provider";
import type { VendorDeps } from "./vendors";

type Deps = Pick<VendorDeps, "config" | "vault" | "ports" | "cap"
  | "clock" | "http">;

export type WebReads = { listing?: MarketingListingFinder;
  /** The search of one client's chat. */
  searchFor?: (client: string) => MarketingChatSearch;
  /** Told when the data provider's spend passes its line. */
  overTotal: (client: string | undefined, micros: number) =>
    Promise<void> };

/** The search source takes letters, digits and a few marks; longer
 * than it takes is refused by it, never cut. */
const term = (words: string) => words.replace(/[^\p{L}\p{N}_ .'-]+/gu,
  " ").replace(/\s+/g, " ").trim();

function flag(d: Deps, asked: () => string): WebReads["overTotal"] {
  return async (client, micros) => {
    const of = client ?? asked();
    const at = await d.clock.now();
    const day = at.ok ? at.instant.slice(0, 10) : "";
    const sent = await d.ports.notify.put(of, {
      to: { kind: "operator" }, kind: "to-read",
      refersTo: ["team-queue", "provider-spend"],
      idempotencyKey: marketingKeyedId("provider-spend", of,
        `${day}/${micros}`) });
    // not sent: the provider asks again at the next call
    if (!sent.ok) throw new Error(sent.message);
  };
}

export function hostWebReads(d: Deps): WebReads {
  const v = d.config.vendors;
  let asking = "operator";
  const out: WebReads = { overTotal: flag(d, () => asking) };
  const on = (x: { on: boolean; keySecret?: string | undefined }) =>
    x.on && d.vault.has(x.keySecret);
  const keys = (name: string | undefined) => ({
    secrets: d.ports.secrets, cap: d.cap.adapter,
    holder: d.config.holder, slot: { name: name ?? "(not named)",
      ref: d.vault.ref(name)! } });
  if (on(v.google)) {
    const { slot, ...k } = keys(v.google.keySecret);
    out.listing = placeListing({ keys: { ...k,
      slots: { places: slot, youtube: slot, pagespeed: slot } },
    ...(d.http?.google ? { http: d.http.google } : {}) } as never);
  }
  if (!on(v.publicProvider)) return out;
  const reader = createTrendReader({ clock: d.clock,
    keys: keys(v.publicProvider.keySecret) as never,
    overTotal: out.overTotal,
    ...(d.http?.provider ? { http: d.http.provider } : {}) });
  out.searchFor = (client) => async (words) => {
    asking = client;
    const before = reader.spentMicros();
    const r = await reader.read({ kind: "news", term: term(words),
      region: "AE" });
    const micros = Math.max(0, reader.spentMicros() - before);
    return r.ok ? { ok: true, micros, results: r.news }
      : { ok: false, message: r.message, micros };
  };
  return out;
}
