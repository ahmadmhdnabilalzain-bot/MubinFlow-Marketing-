// The platforms a client said yes to for one order: the one place the
// sign-in gates read them. A form rewritten later adds nothing: that
// needs the reopened line and a new yes in the chat.
// SWITCHES HERE to the client-brief v1 artifact of the order (its hash
// is the order's briefYes) once that is joined; until then the chat
// record and the filed form, as they stood at the yes, stand for it.
import { marketingChatKey } from "@payroll/contract";
import { marketingBriefHash } from "@payroll/marketing/marketing";
import { kit } from "./host";
import { loadServer } from "./load";

type Forms = typeof import(
  "../../../../packages/host-prod/src/social-form")
  & typeof import("../../../../packages/host-prod/src/ads-form");
const SOCIAL = "../../../../packages/host-prod/src/social-form.ts";
const ADS = "../../../../packages/host-prod/src/ads-form.ts";

export type FormService = "organic-social" | "paid-social";
type Listed = { platforms?: { platform: string }[] };

/** The form filed from a page, when the chat holds no copy of it. The
 * content form is filed once only; the ads form can be saved again, so
 * one saved after the yes counts for nothing. */
async function filed(client: string, service: FormService,
  order: string, yesAt: string): Promise<Listed | undefined> {
  const prod = (await kit()).prod;
  if (service === "organic-social") {
    const m = await loadServer<Forms>(SOCIAL);
    const r = m.socialFormRecords(prod);
    return r ? m.readSocialForm(r, client, order) : undefined;
  }
  if (!prod) return undefined;
  const m = await loadServer<Forms>(ADS);
  const f = await m.adsFormStore(prod.db, prod.time.iso).read(order);
  return f?.client === client && f.savedAt <= yesAt ? f : undefined;
}

/** The platform names of the order's yes; none when there is no yes to
 * the brief as it is, or the chat has gone on to another order. */
export async function agreedPlatforms(client: string,
  service: FormService, order: string): Promise<string[]> {
  const r = await (await kit()).ports.store.get(client, "intake-chat",
    marketingChatKey(client, service));
  if (!r.ok) return [];
  const chat = r.record;
  const yes = chat.briefYes;
  if (chat.order !== order || yes?.order !== order
    || yes.hash !== marketingBriefHash(chat)) return [];
  const form = chat.orderForm ? chat.orderForm as Listed
    : await filed(client, service, order, yes.at);
  return form?.platforms?.map((p) => p.platform) ?? [];
}
