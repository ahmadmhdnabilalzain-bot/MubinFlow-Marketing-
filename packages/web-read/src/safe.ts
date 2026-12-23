// A plain fetch that is safe to aim at the open web: public http(s)
// addresses only (the contract's rule, and every name's answers are
// judged), redirects followed by hand and judged at each hop, at most
// one request a second to a host, and a cap on the bytes taken.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import {
  marketingSiteAddressCheck, marketingSiteIpPrivate,
} from "@payroll/contract";
import { shutOut } from "./deny";
import { pace } from "./pace";
import { pinnedFetch } from "./pinned";
import { AGENT, MAX_PAGE_BYTES, MIN_GAP_MS } from "./types";

export class Refusal extends Error {}
/** A chain longer than the five redirects that are followed. */
export class TooManyRedirects extends Refusal {}

export type Fetched = { status: number; finalUrl: string;
  type: string; body: Buffer; capped: boolean;
  notes: string[] };

export type SafeOptions = { timeoutMs?: number; allowLocal?: boolean;
  gapMs?: number; maxBytes?: number; accept?: string;
  /** How one hop is asked for, in place of the pinned connection. */
  send?: typeof fetch };

/** Throws a Refusal if the address may not be requested. */
export async function judge(url: string, local: boolean): Promise<void> {
  if (local) return;
  const a = marketingSiteAddressCheck(url);
  if (!a.ok) throw new Refusal(`refused: ${a.why}`);
  if (isIP(a.host.replace(/^\[|\]$/g, ""))) return;
  let ips: string[];
  try {
    ips = (await lookup(a.host, { all: true })).map((x) => x.address);
  } catch {
    if (process.env["HTTPS_PROXY"] || process.env["https_proxy"]) return;
    throw new Refusal("refused: the name could not be resolved");
  }
  if (ips.some(marketingSiteIpPrivate)) {
    throw new Refusal("refused: the name resolves to a private address");
  }
}

async function take(res: Response, max: number) {
  const chunks: Buffer[] = [];
  let n = 0;
  let capped = false;
  const reader = res.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    if (n > max) { capped = true; await reader.cancel(); break; }
    chunks.push(Buffer.from(value));
  }
  return { body: Buffer.concat(chunks), capped };
}

/** The connection goes to the address it has judged. Tests that serve
 * from this machine, and a host that sends all of Node's requests out
 * through a proxy (which then resolves the names), keep `fetch`. */
function sender(local: boolean): typeof fetch {
  const proxied = process.env["NODE_USE_ENV_PROXY"] === "1"
    && (process.env["HTTPS_PROXY"] ?? process.env["https_proxy"]);
  return local || proxied ? fetch : pinnedFetch();
}

/** Fetches one address, up to five redirects, judged at each hop. */
export async function safeFetch(url: string, o: SafeOptions = {}):
  Promise<Fetched> {
  const max = o.maxBytes ?? MAX_PAGE_BYTES;
  const send = o.send ?? sender(o.allowLocal === true);
  let here = url;
  for (let hop = 0; hop < 6; hop++) {
    await judge(here, o.allowLocal === true);
    // a redirect may not lead to a site that shuts us out
    const shut = shutOut(here);
    if (shut !== null) throw new Refusal(shut);
    await pace(new URL(here).hostname, o.gapMs ?? MIN_GAP_MS);
    const res = await send(here, { redirect: "manual",
      signal: AbortSignal.timeout(o.timeoutMs ?? 20000),
      headers: { "user-agent": AGENT, accept: o.accept
        ?? "text/html,application/pdf;q=0.9,*/*;q=0.5" } });
    const to = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && to) {
      here = new URL(to, here).href;
      continue;
    }
    const { body, capped } = await take(res, max);
    return { status: res.status, finalUrl: here, body, capped,
      type: (res.headers.get("content-type") ?? "").toLowerCase(),
      notes: capped ? [`page cut at ${max} bytes`] : [] };
  }
  throw new TooManyRedirects("too many redirects");
}
