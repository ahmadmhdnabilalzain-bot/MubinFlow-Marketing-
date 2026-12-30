// What holds an order before payment, and what a new order carries
// forward: one set of hooks for the sign-up flow, used by the host and
// by the app, so the two cannot differ (LEDGER 5bf, 4un).
import { marketingChatKey } from "@payroll/contract";
<<<<<<< HEAD
import { heldReasons, secondReason, secondsOf }
  from "@payroll/marketing-signup";
import { fileMatter } from "@payroll/marketing-worker-service";
||||||| merged common ancestors
import { fileMatter } from "@payroll/marketing-worker-service";
=======
import {
  marketingClientHas, marketingOrderAsk, marketingServiceWaits,
} from "@payroll/marketing/marketing";
import { fileMatter, logoEvents } from "@payroll/marketing-worker-service";
>>>>>>> origin/claude/w-fourth-join
import { languagesAsked } from "../../../tools/lib/social-languages.mjs";
import { adsFormGate } from "./ads-checkout";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { socialDialectWait } from "./social-dialect";
import { readSearchForm, searchFormRecords } from "./search-form";
import { readSocialForm, socialFormRecords } from "./social-form";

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

/** Our own logo counts once the client has approved it. */
async function logoApproved(prod: ProdHost | undefined, client: string) {
  if (!prod) return false;
  const ev = logoEvents(pgRecords(prod.db, prod.time.iso));
  for (const order of await ev.orders(client)) {
    if ((await ev.list(client, order)).some((e) => e.kind === "accepted")) {
      return true;
    }
  }
  return false;
}

/** The website chat recorded no brand: a logo answer in words is not a
 * logo, and the paid order would stop to have one designed. */
async function noBrand(store: Store, client: string, o: Order) {
  if (o.service !== "website") return false;
  const r = await store.get(client, "intake-chat",
    marketingChatKey(client, "website"));
  return r.ok && r.record.order === o.id
    && r.record.brandSource?.kind === "none";
}

/** LEDGER 4lu, 5dq: no money for a service whose turn has not come. */
async function orderWait(store: Store, prod: ProdHost | undefined,
  client: string, o: Order) {
  if (o.service === undefined) return undefined;
  // the search form asks for the site: until it is filed, it speaks first
  const search = o.service === "search-optimisation" && prod
    ? await readSearchForm(searchFormRecords(prod)!, client, o.id)
    : undefined;
  if (o.service === "search-optimisation" && prod && !search) {
    return undefined;
  }
  const approved = await logoApproved(prod, client);
  const has = await marketingClientHas(store, client,
    { logoApproved: approved, siteGiven: search !== undefined });
  if (!approved && await noBrand(store, client, o)) has.logo = false;
  if (!marketingServiceWaits(o.service, has).length) return undefined;
  return { code: "order-waits",
    message: marketingOrderAsk(o.service, has) };
}

const FILL = { "organic-social": "Your content order needs its form "
  + "first: your platforms and handles, your goal and your package. "
  + "Fill it in, then pay.", "search-optimisation": "Your search order "
  + "needs its form first: your site, sector, areas, goals and "
  + "languages. Fill it in, then pay." };

/** LEDGER 5dp: the till asks for the form itself, not only the page. */
async function formWait(prod: ProdHost | undefined, client: string,
  o: Order) {
  const read = o.service === "organic-social" ? readSocialForm
    : o.service === "search-optimisation" ? readSearchForm : undefined;
  if (!read) return undefined;
  const records = o.service === "organic-social" ? socialFormRecords(prod)
    : searchFormRecords(prod);
  if (!records || await read(records, client, o.id)) return undefined;
  return { code: "form-not-filled",
    message: FILL[o.service as keyof typeof FILL] };
}

/** A practice client: its profile is marked a sample. No client can
 * mark themselves so. */
const practiceOf = (store: Store) => async (client: string) => {
  const r = await store.get(client, "profile", client);
  return r.ok && r.record.sample === true;
};

/** A live order met an unset price (5ca): the team is told once. */
const unpricedOf = (prod: ProdHost | undefined) =>
  async (client: string, o: Order) => {
    const why = `no price is set for ${o.service ?? "this order"}: the `
      + "client was stopped before payment";
    if (!prod) {
      console.error("price not set, no host to tell the team", client, o.id);
      return;
    }
    await fileMatter({ records: pgRecords(prod.db, prod.time.iso) } as never,
      `${client}/price/${o.id}`, { client, order: o.id,
        kind: "price-not-set", at: prod.time.iso(), reasons: [why] });
  };

<<<<<<< HEAD
/** Money held, or paid twice: the account manager's matter, each filed
 * once. */
const heldOf = (prod: ProdHost | undefined) =>
  async (o: Parameters<typeof heldReasons>[0]
    & { client: string; id: string }) => {
    if (!prod) {
      console.error("money to settle, no host to tell", o.client, o.id);
      return;
    }
    const records = pgRecords(prod.db, prod.time.iso);
    const matter = (reasons: string[]) => ({ client: o.client,
      order: o.id, seat: "account-manager", status: "open",
      at: prod.time.iso(), reasons,
      by: { kind: "system", id: "payments" } });
    const filed = (key: string) => records.get("senior-queue", key);
    // each kind stands at its own put: team-kinds.test reads it there
    const held = `${o.client}/${o.id}/payment-held`;
    if (o.held && !await filed(held)) {
      await records.put("senior-queue", held,
        { kind: "payment-held", ...matter(heldReasons(o)) });
    }
    for (const x of secondsOf(o)) {
      const twice = `${o.client}/${o.id}/payment-twice/${x.session}`;
      if (await filed(twice)) continue;
      await records.put("senior-queue", twice,
        { kind: "payment-twice", ...matter([secondReason(o, x)]) });
    }
||||||| merged common ancestors
=======
/** A third card failure on one order: the Account Manager has the
 * matter, once, however often it fails after. */
export const cardFailedOf = (prod: ProdHost | undefined) =>
  async (client: string, o: Order) => {
    if (!prod) {
      console.error("card failed thrice, no host to tell", client, o.id);
      return;
    }
    const records = pgRecords(prod.db, prod.time.iso);
    const key = `${client}/card-failed/${o.id}`;
    if (await records.get("senior-queue", key)) return;
    await records.put("senior-queue", key, { client,
      order: o.id, seat: "account-manager", kind: "card-failed-thrice",
      status: "open", at: prod.time.iso(), reasons: ["the card has "
        + "failed three times on this order: the client may need help"] });
>>>>>>> origin/claude/w-fourth-join
  };

/** The hooks. The ads form lives in the production host's database, so
 * without a host there is no ads form to ask for. */
export function checkoutHolds(store: Store, prod: ProdHost | undefined) {
  const ads = prod ? adsFormGate(prod) : undefined;
  const forms = socialFormRecords(prod);
  return {
    practice: practiceOf(store),
    unpriced: unpricedOf(prod),
    onHeld: heldOf(prod),
    readyToPay: async (client: string, o: Order) =>
      await orderWait(store, prod, client, o)
      ?? await ads?.readyToPay(client, o)
      ?? await socialDialectWait(store, forms, client, o)
      ?? await arabicLogoWait(store, client, o)
      // last: a form cures none of the holds above
      ?? await formWait(prod, client, o),
    ...(ads ? { opened: ads.opened } : {}),
  };
}
