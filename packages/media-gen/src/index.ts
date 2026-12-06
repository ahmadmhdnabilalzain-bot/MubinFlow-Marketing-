// Media that makes: `estimate` and `generate` go to the adapter a
// request names; every other call goes to the form this wraps (the
// studio's). A paid call is checked in full first, made once, stored
// through Files and recorded as made. Nothing is bought unless the
// host connected a key through the Secrets port.
import {
  marketingOk, marketingRefuse, type MarketingMedia,
  type MarketingMediaRequest,
} from "@payroll/marketing/marketing";
import { fetchHttp, withTimeout } from "./http";
import { openKey } from "./keys";
import { madeRecord } from "./provenance";
import { prepare } from "./prepare";
import { readReferences } from "./refs";
import type { CostBasis, GeneratingMediaOptions } from "./types";

export type {
  CostBasis, GeneratingMediaOptions, Http, HttpRequest, HttpResponse,
  KeyConfig, KeySlot, ProviderId,
} from "./types";
export type { MadeRecord } from "./provenance";
export type { PriceTable, PriceRow } from "./prices";
export { GOOGLE_PRICES } from "./prices-google";
export { ELEVEN_PRICES } from "./prices-eleven";
export { fetchHttp } from "./http";
export { Sheet } from "./sheet";

const sleepReal = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** What `generate` says beyond the port's two fields. */
export type MadeExtras = {
  costBasis: CostBasis; hash: string; provenance: string; mark: string;
};

/** The Media port, making what the studio cannot. */
export function createGeneratingMedia(o: GeneratingMediaOptions):
MarketingMedia {
  const estimate = async (client: string, r: MarketingMediaRequest) => {
    const p = await prepare(o, client, r);
    if (!p.ok) return p;
    if ("render" in p) return o.inner.estimate(client, r);
    const refs = p.sheet.references?.length ?? 0;
    const e = p.adapter.estimate(r, p.sheet, refs, o.filmDelivery ?? "inline");
    return e.ok ? marketingOk({ estimate: e.estimate })
      : marketingRefuse(e.code, e.message);
  };
  const generate = async (client: string, r: MarketingMediaRequest) => {
    const p = await prepare(o, client, r);
    if (!p.ok) return p;
    if ("render" in p) return o.inner.generate(client, r);
    return make(o, client, r, p);
  };
  return { ...o.inner, estimate, generate };
}

async function make(o: GeneratingMediaOptions, client: string,
  r: MarketingMediaRequest,
  p: Extract<Awaited<ReturnType<typeof prepare>>, { adapter: unknown }>) {
  const k = await openKey(o.keys, p.adapter.provider);
  if (!k.ok) return marketingRefuse("not-connected" as const, k.message);
  const refs = await readReferences(o.files, client, p.sheet);
  if (!refs.ok) return refs;
  const timeoutMs = o.timeoutMs ?? 600_000;
  const out = await p.adapter.generate({ client, key: k.key, timeoutMs,
    http: withTimeout(o.http ?? fetchHttp, timeoutMs),
    filmDelivery: o.filmDelivery ?? "inline", sleep: o.sleep ?? sleepReal,
    references: refs.references }, r, p.sheet);
  if (!out.ok && out.code === "not-connected") {
    return marketingRefuse("not-connected" as const,
      `${p.adapter.provider} did not accept the key in the secret "${
        o.keys.slots[p.adapter.provider].name}"`);
  }
  if (!out.ok) return { ...out };
  return store(o, client, r, p, out.made);
}

async function store(o: GeneratingMediaOptions, client: string,
  r: MarketingMediaRequest,
  p: Extract<Awaited<ReturnType<typeof prepare>>, { adapter: unknown }>,
  made: import("./types").Made) {
  const lost = { ok: false as const, code: "render-refused" as const,
    message: "the provider billed and made the file, but it could not be "
      + "stored: the file is lost and the money is spent",
    charged: { cost: made.cost, costBasis: made.costBasis } };
  const at = await o.clock.now();
  const put = await o.files.put(client, { purpose: "media",
    bytes: made.bytes, extension: made.extension });
  if (!put.ok || !at.ok) return lost;
  const rec = madeRecord({ request: r, provider: p.adapter.provider, made,
    sheetHash: p.hash, readAt: p.adapter.table.readAt, at: at.instant });
  const ev = await o.files.put(client, { purpose: "evidence",
    extension: "json",
    bytes: new TextEncoder().encode(JSON.stringify(rec.record)) });
  if (!ev.ok) return lost;
  const extras: MadeExtras = { costBasis: made.costBasis,
    hash: rec.resultHash, provenance: ev.ref,
    mark: rec.record.mark };
  return marketingOk({ result: put.ref, actualCost: made.cost, ...extras });
}
