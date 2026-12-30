// The web's side of the one rule for the platforms of a client's yes
// (marketingAgreedPlatforms): where a form filed from a page is read.
import {
  marketingAgreedPlatforms, type MarketingAgreedForm,
} from "@payroll/marketing/marketing";
import { kit } from "./host";
import { loadServer } from "./load";

type Forms = typeof import(
  "../../../../packages/host-prod/src/social-form")
  & typeof import("../../../../packages/host-prod/src/ads-form");
const SOCIAL = "../../../../packages/host-prod/src/social-form.ts";
const ADS = "../../../../packages/host-prod/src/ads-form.ts";

export type FormService = "organic-social" | "paid-social";

/** The form filed from a page, when the chat holds no copy of it. The
 * content form is filed once only; the ads form can be saved again, so
 * one saved after the yes counts for nothing. */
async function filed(client: string, service: FormService,
  order: string, yesAt: string): Promise<MarketingAgreedForm | undefined> {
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

/** The platform names of the order's yes. */
export async function agreedPlatforms(client: string,
  service: FormService, order: string): Promise<string[]> {
  return marketingAgreedPlatforms((await kit()).ports.store, client,
    service, order, (yesAt) => filed(client, service, order, yesAt));
}
