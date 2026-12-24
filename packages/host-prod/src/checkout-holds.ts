// What holds an order before payment, and what a new order carries
// forward: one set of hooks for the sign-up flow, used by the host and
// by the app, so the two cannot differ (LEDGER 5bf, 4un).
import { marketingChatKey } from "@payroll/contract";
import { languagesAsked } from "../../../tools/lib/social-languages.mjs";
import { adsFormGate } from "./ads-checkout";
import type { ProdHost } from "./build";
import { socialDialectWait } from "./social-dialect";
import { socialFormRecords } from "./social-form";

type Store = ProdHost["ports"]["store"];
type Order = { id: string; service?: string | undefined;
  createdAt: string };

const ARABIC_LOGO = "A logo kit in Arabic only is not ready yet: the "
  + "Arabic lettering and guide are still being made. Nothing is charged. "
  + "Choose English and Arabic, or wait.";

/** An Arabic-only logo order is refused before payment, not after. */
async function arabicLogoWait(store: Store, client: string, o: Order) {
  if (o.service !== "logo-identity") return undefined;
  const r = await store.get(client, "intake-chat",
    marketingChatKey(client, "logo-identity"));
  if (!r.ok || r.record.order !== o.id) return undefined;
  const asked = languagesAsked(r.record.floor["language"]?.value);
  return asked && !asked.includes("en")
    ? { code: "arabic-logo-not-ready", message: ARABIC_LOGO } : undefined;
}

/** The hooks. The ads form lives in the production host's database, so
 * without a host there is no ads form to ask for. */
export function checkoutHolds(store: Store, prod: ProdHost | undefined) {
  const ads = prod ? adsFormGate(prod) : undefined;
  const forms = socialFormRecords(prod);
  return {
    readyToPay: async (client: string, o: Order) =>
      await ads?.readyToPay(client, o)
      ?? await socialDialectWait(store, forms, client, o)
      ?? await arabicLogoWait(store, client, o),
    ...(ads ? { opened: ads.opened } : {}),
  };
}
