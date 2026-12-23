// A client links their own Stripe account to their shop. The key and
// the signing secret are sealed for that client in the secret store;
// only references are kept beside them. Money goes to their account:
// ours is never used. Not linked, the shop is pay on delivery.
import {
  liveHttp, registerShopHook, removeShopHook, SHOP_KEY, shopDoor,
  TEST_KEY, type HookCode, type Http,
} from "@payroll/marketing-pay-stripe";
import { storedOrders, type PayDoor } from "@payroll/marketing-site-shop";
import type { ProdHost } from "./build";
import { originOf } from "./commerce-booking";
import {
  LINKS, readLink, type ShopLink,
} from "./commerce-settings";
import { pgRecords } from "./kv";
import { PAY } from "./vault";

export type ConnectCode = HookCode | "test-key" | "not-ready"
  | "no-origin" | "linked";
export type Connected = { ok: true } | { ok: false; code: ConnectCode };

const records = (h: ProdHost) => pgRecords(h.db, () => h.time.iso());
const no = (code: ConnectCode): Connected => ({ ok: false, code });

async function open(h: ProdHost, client: string, ref: string):
Promise<string | null> {
  const r = await h.ports.secrets.open(client, ref,
    h.pg.capabilities.adapter);
  return r.ok && r.value ? r.value : null;
}

const forget = async (h: ProdHost, client: string, ...refs: string[]) => {
  for (const ref of refs) {
    await h.ports.secrets.forget(client, ref, h.pg.capabilities.adapter);
  }
};

/** Where Stripe sends this client's events. */
export const eventUrl = (h: ProdHost, client: string) =>
  `${originOf(h)}/site/${client}/shop/stripe`;

/** Whether the key may be taken at all, before Stripe is asked. */
function refused(h: ProdHost, key: string): ConnectCode | null {
  if (!SHOP_KEY.test(key)) return "bad-key";
  if (TEST_KEY.test(key) && process.env.NODE_ENV === "production") {
    return "test-key";
  }
  // without the database seal a key would be lost at the next restart
  if (!h.report().parts.some((p) => p.id === "secrets"
    && p.state === "on")) return "not-ready";
  return originOf(h).startsWith("https://") ? null : "no-origin";
}

async function seal(h: ProdHost, client: string, value: string) {
  const r = await h.ports.secrets.seal(client, { purpose: PAY, value });
  if (!r.ok) throw new Error(`the key was not sealed: ${r.code}`);
  return r.ref;
}

/** Links the account: our address is registered on it and both secrets
 * are sealed. One account at a time. */
export async function connectShop(h: ProdHost, client: string,
  typed: string, http: Http = liveHttp): Promise<Connected> {
  const key = typed.trim();
  const early = refused(h, key);
  if (early) return no(early);
  if (await readLink(h, client)) return no("linked");
  const hook = await registerShopHook(key, eventUrl(h, client), http);
  if (!hook.ok) return no(hook.code);
  const link: ShopLink = { account: hook.id,
    keyRef: await seal(h, client, key),
    hookRef: await seal(h, client, hook.secret),
    live: !TEST_KEY.test(key), linkedAt: h.time.iso() };
  if (await records(h).putIfAbsent(LINKS, client, link)) return { ok: true };
  // another request linked first: ours is taken off again
  await removeShopHook(key, hook.id, http);
  await forget(h, client, link.keyRef, link.hookRef);
  return no("linked");
}

const HOUR = 3_600_000;

/** An order a buyer could still be paying: a page is open for it. */
async function paying(h: ProdHost, client: string): Promise<boolean> {
  return (await storedOrders(h.ports.store, client).all()).some((o) =>
    !!o.payRef && (o.state === "awaiting-payment" || (o.state === "cancelled"
      && h.time.ms() - Date.parse(o.placedAt) < HOUR)));
}

/** Unlinks and forgets the key. Refused while a payment page is open:
 * money paid into it could no longer be seen here. */
export async function disconnectShop(h: ProdHost, client: string,
  http: Http = liveHttp): Promise<
{ ok: true } | { ok: false; code: "open-orders" | "not-linked" }> {
  const link = await readLink(h, client);
  if (!link) return { ok: false, code: "not-linked" };
  if (await paying(h, client)) return { ok: false, code: "open-orders" };
  const key = await open(h, client, link.keyRef);
  await h.db.query("delete from host_kv where area = $1 and key = $2",
    [`svc/${LINKS}`, client]);
  // a key Stripe no longer takes leaves an endpoint that we answer 404
  if (key) await removeShopHook(key, link.account, http);
  await forget(h, client, link.keyRef, link.hookRef);
  return { ok: true };
}

/** The door of this client's linked account, or none. `account` must be
 * the linked one: a reference typed anywhere else opens nothing. */
export async function linkedDoor(h: ProdHost, client: string,
  account: string, http?: Http): Promise<PayDoor | undefined> {
  const link = await readLink(h, client);
  if (link?.account !== account) return undefined;
  return shopDoor({ account, client, http, now: h.time.ms,
    key: () => open(h, client, link.keyRef) });
}

export const hookSecretOf = async (h: ProdHost, client: string) => {
  const link = await readLink(h, client);
  return link ? open(h, client, link.hookRef) : null;
};

/** Keeps (or clears) that Stripe did not answer, for the client. */
export async function noteDown(h: ProdHost, client: string,
  down: boolean): Promise<void> {
  await records(h).change!<ShopLink>(LINKS, client, (link) => {
    if (!link || (!down && !link.downAt)) return undefined;
    const { downAt: _was, ...rest } = link;
    return down ? { ...rest, downAt: h.time.iso() } : rest;
  });
}
