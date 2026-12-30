// What the signed-in door refuses before it writes a client's act on an
// ad (LEDGER 4un): an approval covers the version the page showed, and
// words at the platform are not changed.
import { adChanging, adShown, moneyShown } from "./ads-mark";
import { ADS_SIGNED, adSignKey } from "./ads-signature";
import { COLL, type AdsState } from "./ads-order";
import { adsActsOf } from "./ads-preview";
import type { AdsAct } from "./ads-ports";
import type { JobEnv } from "./jobs";

export type AdsRefusal = "changing" | "changed" | "already made"
  | "unsigned";

export async function adActRefusal(records: JobEnv["records"],
  client: string, order: string, a: { kind: AdsAct["kind"];
    creative?: string; shown?: string }): Promise<AdsRefusal | null> {
  if (a.kind === "edit") return null;
  const s = await records.get<AdsState>(COLL,
    `${client}/${order}`);
  if (a.kind === "approve-money") {
    const saw = s ? moneyShown(Object.values(s.creatives)) : undefined;
    return saw === undefined || a.shown === saw ? null : "changed";
  }
  const c = s?.creatives[a.creative!];
  if (a.kind === "revise") {
    return c && s.built[c.creative.platform] ? "already made" : null;
  }
  if (!s || !c) return "changed";
  if (adChanging(s, await adsActsOf(records, client, order), a.creative!)) {
    return "changing";
  }
  if (a.shown !== adShown(c)) return "changed";
  // no signature, no approval (org/artifacts.json, copy-deliverable)
  return await records.get(ADS_SIGNED, adSignKey(client, order, c.creative))
    ? null : "unsigned";
}
