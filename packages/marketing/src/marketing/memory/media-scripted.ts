// A scripted Media for tests and the pilot: it estimates by a fixed
// price for each kind of media and makes a small deterministic file
// through Files. No model runs, no request leaves, nothing is bought.
// A provider can be set "not connected", as an adapter with no key is.
import { createHash } from "node:crypto";
import { marketingOk, marketingRefuse } from "../ports/common";
import type { MarketingFiles } from "../ports/files";
import type { MarketingMedia, MarketingMediaRequest } from "../ports/media";

/** Millionths of a dollar for one call, by kind of media. */
const PRICES: Record<string, number> = { image: 40_000, video: 600_000,
  voice: 20_000, music: 100_000, sound: 15_000 };
const EXT: Record<string, string> = { image: "png", video: "mp4",
  voice: "mp3", music: "mp3", sound: "mp3" };

export type ScriptedMediaOptions = {
  files: MarketingFiles;
  /** Providers with no key: estimate and generate refuse for them. */
  notConnected?: readonly string[];
  /** What a call costs; the estimate if unset. Called for each make. */
  actual?: (r: MarketingMediaRequest, n: number) => number;
  /** The price of an estimate; fixed by kind if unset. */
  price?: (r: MarketingMediaRequest) => number;
};

/** The scripted Media; `log` holds every request it was asked to make. */
export function marketingScriptedMedia(o: ScriptedMediaOptions) {
  const log: { client: string; request: MarketingMediaRequest }[] = [];
  const off = (r: MarketingMediaRequest) =>
    (o.notConnected ?? []).includes(r.provider);
  const none = () => marketingRefuse("not-connected", "off");
  const price = (r: MarketingMediaRequest) =>
    o.price?.(r) ?? PRICES[r.kind] ?? 0;
  const media: MarketingMedia = {
    analyse: async () => none(),
    render: async () => none(),
    renderPiece: async () => none(),
    estimate: async (_c, r) => off(r) ? marketingRefuse("not-connected",
      `${r.provider} is not connected: its key is missing`)
      : marketingOk({ estimate: price(r) }),
    generate: async (client, r) => {
      if (off(r)) return marketingRefuse("not-connected",
        `${r.provider} is not connected: its key is missing`);
      log.push({ client, request: r });
      const sheet = await o.files.read(client, r.requestSheet);
      if (!sheet.ok) return marketingRefuse("not-found", sheet.message);
      const tag = createHash("sha256").update(sheet.bytes)
        .update(String(log.length)).digest("hex").slice(0, 16);
      const put = await o.files.put(client, { purpose: "media",
        extension: EXT[r.kind] ?? "bin",
        bytes: new TextEncoder().encode(`scripted ${r.kind} ${tag}`) });
      if (!put.ok) return marketingRefuse("render-refused", put.message);
      return marketingOk({ result: put.ref, actualCost:
        o.actual?.(r, log.length) ?? price(r) });
    },
  };
  return { media, log };
}
