// LEDGER 5bf, 4rh: a client may ask for a dialect in words on screen
// and captions. The answer is read from the order's briefing chat; the
// Arabic check cannot judge a dialect yet, so such an order is held,
// with that reason, before payment.
import { dialectAsked, dialectHold }
  from "../../../tools/lib/social-dialect.mjs";
import { marketingChatKey } from "@payroll/contract";
import type { ProdHost } from "./build";

const SERVICE = "organic-social";
type Store = ProdHost["ports"]["store"];

/** The dialect the order's client asked for in the chat, if any. The
 * website study's languages are not the client's words. */
export async function socialDialect(store: Store, client: string,
  order: string): Promise<string | undefined> {
  const r = await store.get(client, "intake-chat",
    marketingChatKey(client, SERVICE));
  if (!r.ok || r.record.order !== order) return undefined;
  const chat = r.record;
  const said = chat.prefilled?.["language"] === "site-study"
    ? undefined : chat.floor["language"]?.value;
  return dialectAsked(said)
    ?? (chat.arabicVariety === "gulf" ? "Emirati dialect" : undefined);
}

/** The sign-up flow's hook: why a content order cannot be paid yet. */
export async function socialDialectWait(store: Store, client: string,
  o: { id: string; service?: string | undefined }):
Promise<{ code: "dialect-held"; message: string } | undefined> {
  if (o.service !== SERVICE) return undefined;
  const message = dialectHold(await socialDialect(store, client, o.id));
  return message ? { code: "dialect-held", message } : undefined;
}
