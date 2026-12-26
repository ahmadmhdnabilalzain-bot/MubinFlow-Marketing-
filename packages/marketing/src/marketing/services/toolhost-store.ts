// `order_pictures` with `store`: the pictures on the app store page of the
// client's own app, with the client's yes, filed like any other.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  marketingSiteOwn, type MarketingOrderPicturesInput,
} from "@payroll/contract";
import type { StoreOptions } from "@payroll/marketing-web-capture";
import { marketingOk } from "../ports";
import {
  marketingClientSaid, marketingFilePicture,
} from "./toolhost-material";
import { marketingPermission, NO_YES } from "./toolhost-consent";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";
import { marketingClientGiven } from "./toolhost-web-allow";

const refused = (why: string) =>
  marketingOk({ output: { asData: true, status: "refused", why } });

/** Why the listing may not be read: it must be one the client gave. */
async function listingWhy(env: MarketingToolEnv, url: string):
  Promise<string | null> {
  const g = await marketingClientGiven(env);
  return marketingSiteOwn(url, null, g.links)
    || await marketingClientSaid(env, url) ? null
    : "the listing is not one the client gave: ask for its address";
}

export async function marketingStorePictures(env: MarketingToolEnv,
  i: MarketingOrderPicturesInput): Promise<MarketingToolAnswer> {
  if (!i.address || !i.name || !i.shows) {
    return marketingToolNo("bad-input", "store needs address, name, shows");
  }
  // an answer is filed only about a listing that may be read at all
  const no = await listingWhy(env, i.address);
  if (no) return refused(no);
  const may = await marketingPermission(env,
    { material: i.address, use: "store" }, i.clientSaid, "");
  if (!may.ok || !may.yes) return refused(may.ok ? NO_YES : may.why);
  const { storePictures } = await import("@payroll/marketing-web-capture");
  const got = await storePictures(i.address, env.opts.store ?? {});
  if (!got.ok) return refused(got.why);
  const dir = mkdtempSync(join(tmpdir(), "mf-store-"));
  try {
    const { measurePicture } = await import("@payroll/video-tools");
    const filed: unknown[] = [];
    let n = 0;
    for (const bytes of got.pictures) {
      const file = join(dir, `store-${n += 1}.png`);
      writeFileSync(file, bytes);
      const m = measurePicture(file);
      const r = await marketingFilePicture(env, { file, product: i.product,
        name: `${i.name}-${n}`, shows: i.shows, source: i.address,
        from: "store", permission: may.line,
        width: m.width, height: m.height, covered: [] });
      if (r.ok) filed.push(r.output);
    }
    return marketingOk({ output: { status: "filed", pictures: filed,
      note: "look at each before using it" } });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export type MarketingStoreHost = StoreOptions;
