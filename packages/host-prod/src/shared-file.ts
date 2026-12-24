// A file of the client's that an outside service must fetch (an ad's
// picture or film): a real address on our own site, signed, that runs
// out. Only what the file store itself calls public gets one.
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingFiles,
} from "@payroll/marketing/marketing";

const PATH = "/api/shared/";

export type SharedDeps = { master: Buffer | null; origin?: string;
  nowMs(): number };

const sign = (master: Buffer, body: string) => createHmac("sha256", master)
  .update(`shared-file/${body}`).digest("base64url");

/** The file store, with addresses that can really be fetched. */
export function sharedFiles(files: MarketingFiles, d: SharedDeps):
MarketingFiles {
  return { ...files, publicAddress: async (client, ref, ttl) => {
    const ok = await files.publicAddress(client, ref, ttl);
    if (!ok.ok) return ok;
    if (!d.master || !d.origin?.startsWith("https://")) {
      return marketingRefuse("not-public", "this host has no public "
        + "address to share a file from");
    }
    const until = d.nowMs() + ttl * 1000;
    const body = Buffer.from(JSON.stringify([client, ref, until]))
      .toString("base64url");
    return marketingOk({ url: `${new URL(d.origin).origin}${PATH}${body}.${
      sign(d.master, body)}`, expiresAt: new Date(until).toISOString() });
  } };
}

/** The file a shared address names, while it lasts; else nothing. */
export function openShared(d: SharedDeps, token: string):
{ client: string; ref: string } | undefined {
  const [body, mac, ...rest] = token.split(".");
  if (!d.master || !body || !mac || rest.length) return;
  const good = Buffer.from(sign(d.master, body)), got = Buffer.from(mac);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return;
  try {
    const [client, ref, until] = JSON.parse(Buffer.from(body, "base64url")
      .toString("utf8")) as [string, string, number];
    return d.nowMs() < until ? { client, ref } : undefined;
  } catch { return; }
}
