// `brand_kit`: the graphic designer has the brand kit built from the
// identity decision, under signed brand guidelines. The package
// checks the decision and keeps the files; its reasons come back as
// they are. A key makes the call act once.
import type { MarketingBrandKitInput } from "@payroll/contract";
import { marketingOk } from "../ports";
import { PARTS_NOTICE, partsDoor, signedDoc } from "./toolhost-parts-gate";
import { marketingBrandKitOff } from "./toolhost-parts-types";
import { marketingAuditMove } from "./toolhost-moves";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

/** `brand_kit`. */
export async function marketingToolBrandKit(env: MarketingToolEnv,
  i: MarketingBrandKitInput): Promise<MarketingToolAnswer> {
  const early = partsDoor(env, "brand_kit", i.client);
  if (early) return early;
  const g = await signedDoc(env, i.decision);
  if ("no" in g) return g.no;
  const part = env.opts.parts?.brandKit ?? marketingBrandKitOff();
  let r;
  try {
    r = await part.build(i.client, { key: i.key, identity: i.identity });
  } catch {
    return marketingToolNo("internal", "the kit failed; nothing was "
      + "kept", "unavailable");
  }
  if (!r.ok) {
    return r.code === "not-connected"
      ? marketingToolNo("not-connected", "the brand kit is not "
        + "connected", "unavailable")
      : marketingToolNo(r.code === "kit-refused" ? "kit-refused"
        : "internal", r.message.slice(0, 1500));
  }
  const a = await marketingAuditMove(env.ports, i.client, env.run.agent,
    ["kit", i.key]);
  if (!a.ok) return marketingToolNo("store-failed", a.message);
  return marketingOk({ output: { built: true, files: r.files,
    manifest: r.manifest, checks: r.checks, replayed: r.replayed,
    notice: PARTS_NOTICE } });
}
