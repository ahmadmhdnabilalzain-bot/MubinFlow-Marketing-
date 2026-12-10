// Reads: contacts and deals (HubSpot or Zoho), lists and flows
// (Klaviyo). Each opens the client's key for the call, follows the
// provider's cursor up to the page limit and says if it stopped early.
import { marketingRefuse } from "@payroll/marketing/marketing";
import { openKey, type Ans } from "./call";
import type { CrmCtx, Provider } from "./ctx";
import * as hubspot from "./hubspot";
import * as klaviyo from "./klaviyo";
import { pages, type Page } from "./page";
import * as zoho from "./zoho";

type PageFn = (ctx: CrmCtx, client: string, key: string,
  cursor: string | undefined) => Ans<Page<object>>;
type In = { provider?: unknown; cursor?: unknown } | null | undefined;

async function read(ctx: CrmCtx, client: string, p: Provider,
  input: In, fn: PageFn): Ans<object> {
  const k = await openKey(ctx, client, p);
  if (!k.ok) return k;
  return pages(ctx, input?.cursor, (c) => fn(ctx, client, k.key, c));
}

const crm = (input: In): "hubspot" | "zoho" | undefined =>
  input?.provider === "hubspot" || input?.provider === "zoho"
    ? input.provider : undefined;
const noProvider = () => marketingRefuse("invalid-input",
  "provider: hubspot or zoho");

export function readContacts(ctx: CrmCtx, client: string, input: In):
  Ans<object> {
  const p = crm(input);
  if (!p) return Promise.resolve(noProvider());
  return read(ctx, client, p, input, p === "hubspot"
    ? hubspot.contactsPage : zoho.contactsPage);
}

export function readDeals(ctx: CrmCtx, client: string, input: In):
  Ans<object> {
  const p = crm(input);
  if (!p) return Promise.resolve(noProvider());
  return read(ctx, client, p, input, p === "hubspot"
    ? hubspot.dealsPage : zoho.dealsPage);
}

export const readLists = (ctx: CrmCtx, client: string, input: In) =>
  read(ctx, client, "klaviyo", input, klaviyo.listsPage);
export const readFlows = (ctx: CrmCtx, client: string, input: In) =>
  read(ctx, client, "klaviyo", input, klaviyo.flowsPage);
