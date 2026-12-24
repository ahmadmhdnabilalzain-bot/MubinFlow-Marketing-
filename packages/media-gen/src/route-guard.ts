// The checks every routed tool passes before money is spent, the same
// ones `prepare.ts` runs for a sheet: a clock that answers, a price
// table within its age limit, the client's setting that lets material
// leave for the provider, and the provider's key opened through the
// Secrets port. A refusal here costs nothing and names no key.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { filmSizeNameProblem } from "../../../org/film-sizes.mjs";
import gateFile from "../../../org/gate.json" with { type: "json" };
import clearanceFile from "../../../org/provider-clearance.json"
  with { type: "json" };
import { priceAgeDays, type PriceTable } from "./prices";
import { openKey } from "./keys";
import type { GeneratingMediaOptions, ProviderId } from "./types";

const refuse = (m: string) => marketingRefuse("invalid-input" as const, m);

/** Checks the table's age, the client's leave setting and the key. */
export async function routeGuard(o: GeneratingMediaOptions,
  client: string, provider: ProviderId, table: PriceTable,
  opts: { key?: boolean; free?: boolean } = {}) {
  const now = await o.clock.now();
  if (!now.ok) return refuse("the clock did not answer");
  const age = priceAgeDays(table, now.instant);
  const limit = o.maxPriceAgeDays ?? 45;
  if (age > limit) return refuse(`the ${provider} price table was read `
    + `on ${table.readAt}, ${age} days ago: older than the limit of `
    + `${limit}; read the pages again before a paid call`);
  if (!(await (o.mayLeave?.(client, provider) ?? false))) return refuse(
    "this client's setting does not let material leave for "
    + provider);
  if (opts.free !== true) {
    const pass = o.firstShot.consume(client, { provider });
    if (!pass.ok) return refuse(pass.message);
  }
  if (opts.key === false) return marketingOk({ key: "", at: now.instant });
  const k = await openKey(o.keys, provider);
  if (!k.ok) return marketingRefuse("not-connected" as const, k.message);
  return marketingOk({ key: k.key, at: now.instant });
}

/** What a client-work route is about to use, for `clientWorkGuard`. */
export type RouteUse = {
  /** Model and tier names, row key and any size, as written. */
  model: string;
  row?: string;
  /** The size asked for, such as `720p`, `1080p`, `2K` or `4K`. */
  size?: string;
  /** A film: held to 1080p and 720p, with no ask to lift it (5ay). */
  film?: boolean;
};

const BARRED = /(^|[^a-z0-9])(flash|lite|mini|draft)([^a-z0-9]|$)/i;
const SIZE_480 = /(^|[^0-9])480p?([^0-9]|$)/i;
const SIZE_4K = /(^|[^a-z0-9])(4k|8k|uhd)([^a-z0-9]|$)/i;
const PIXELS = /(\d{3,5})\s*[x*\u00d7]\s*(\d{3,5})/i;

/** 4K by name, or by a pixel size whose long side reaches it. */
function is4k(text: string): boolean {
  const px = PIXELS.exec(text);
  return SIZE_4K.test(text)
    || (px !== null && Math.max(Number(px[1]), Number(px[2])) >= 3840);
}

/** Refuses Flash, Lite, Mini, draft and 480p rows for client work
 * (ledger 4db), a film in any size but 1080p or 720p (5ay), and any 4K
 * at all: none is made until the owner says so (4vz, 4wf; the written
 * ask of 4dc no longer lifts it). Pure: spends nothing, reads no key. */
export function clientWorkGuard(u: RouteUse) {
  const text = [u.model, u.row ?? "", u.size ?? ""].join(" ");
  const bar = BARRED.exec(text);
  if (bar) return refuse(`"${bar[2]}" rows are not used for client work: `
    + `${u.model}`);
  if (SIZE_480.test(text)) return refuse(
    `480p is not used for client work: ${u.model}`);
  const why = u.film ? filmSizeNameProblem(u.size ?? "")
    ?? (is4k(text) ? filmSizeNameProblem("4K") : null) : null;
  if (why) return refuse(`${why}: ${u.model}`);
  if (is4k(text)) return refuse(
    `4K is not made until the owner says so (5ay, 4vz): ${u.model}`);
  return undefined;
}

/** The gate file as `org/gate.json` holds it. */
export type GateFile = { paidGeneration: string };

/** Whether the owner has opened the paid-generation gate (4fj, 4hc).
 * Anything but the exact word "open" counts as closed. */
export function gateIsOpen(f: GateFile = gateFile): boolean {
  return f.paidGeneration === "open";
}

/** Refuses every paid generation while the gate is closed (4fj). */
export function gateGuard(open: boolean = gateIsOpen()) {
  return open ? undefined : refuse("the paid-generation gate is closed "
    + "until the owner confirms it (4fj): nothing was sent");
}

/** The clearance file: each provider's flag for client work. */
export type ClearanceFile = { providers: Record<string,
  { cleared: boolean }> };

/** Refuses a provider not cleared for client work (4cj). A provider
 * the file does not list is not cleared. */
export function clearanceGuard(provider: string,
  f: ClearanceFile = clearanceFile) {
  return f.providers[provider]?.cleared === true ? undefined
    : refuse(`${provider} is not cleared for client work (4cj): `
      + "nothing was sent");
}

/** Refuses a paid job with no client brief id: the first paid
 * generation is a real brief, never a test (4bt). */
export function briefGuard(briefId: string | undefined) {
  return briefId !== undefined && briefId.trim() !== "" ? undefined
    : refuse("a paid job needs a client brief id; a test or a sample "
      + "is not paid for (4bt): nothing was sent");
}
