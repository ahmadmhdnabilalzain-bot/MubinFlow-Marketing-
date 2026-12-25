// LEDGER 5bf, 4rh: a client may ask for a dialect in words on screen
// and captions, on the order's form or in its briefing chat. The Arabic
// check cannot judge a dialect yet, so such an order is held, with that
// reason, before payment. Formal Arabic asked in the chat ends the hold.
import { dialectAsked, dialectHold, formalAsked }
  from "../../../tools/lib/social-dialect.mjs";
import { marketingChatKey } from "@payroll/contract";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { readSocialForm } from "./social-form";

const SERVICE = "organic-social";
type Store = ProdHost["ports"]["store"];

/** A variety the chat recorded, as the dialect asked for. */
const varietyAsked = (v: string | undefined) => v === undefined
  || v === "msa" ? undefined
  : v === "gulf" ? "Emirati dialect" : `${v} dialect`;

/** The dialect the order's client asked for, if any. The website
 * study's languages are not the client's words. */
export async function socialDialect(store: Store,
  forms: ServiceRecords | undefined, client: string, order: string):
Promise<string | undefined> {
  const r = await store.get(client, "intake-chat",
    marketingChatKey(client, SERVICE));
  const chat = r.ok && r.record.order === order ? r.record : undefined;
  const said = chat?.prefilled?.["language"] === "site-study"
    ? undefined : chat?.floor["language"]?.value;
  const asked = dialectAsked(said)
    ?? varietyAsked(chat?.arabicVariety);
  if (asked || formalAsked(said)) return asked;
  const form = forms && await readSocialForm(forms, client, order);
  return form ? form.answers.dialect : undefined;
}

/** Why a content order cannot be paid yet. */
export async function socialDialectWait(store: Store,
  forms: ServiceRecords | undefined, client: string,
  o: { id: string; service?: string | undefined }):
Promise<{ code: "dialect-held"; message: string } | undefined> {
  if (o.service !== SERVICE) return undefined;
  const message = dialectHold(
    await socialDialect(store, forms, client, o.id));
  return message ? { code: "dialect-held", message } : undefined;
}
