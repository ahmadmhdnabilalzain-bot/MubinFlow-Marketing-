// The adjustment chat and the change order on the host (LEDGER 4lo,
// 4ea, 4mm): after delivery the client talks to the account manager;
// the free revision opens a round, a further change opens a change
// order. The price is the owner's and is not set (4mm): with none the
// quote refuses and the job waits. Payment is the existing checkout
// path; a paid order starts the round. Loaded by file address.
import {
  marketingAdjustChat, marketingChangeOrderOrderId,
  marketingChangeOrderPaid, marketingChangeOrderQuote,
  marketingChangeOrderRound, type MarketingAdjustAgent,
  type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { AGENCY_VAT_BP } from "@payroll/marketing-signup";
import { loadServer } from "./load";
import { signupWorld } from "./signup";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";

const envOf = (k: HostKit): MarketingJobEnv => ({ store: k.ports.store,
  now: () => new Date().toISOString() });
const byClient = (s: Seat) => ({ kind: "client" as const,
  id: s.signer.userId });
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const fail = (code: string, message: string) =>
  ({ ok: false as const, code, message });

const slot = globalThis as unknown as { __mubinAdjust?: MarketingAdjustAgent };

/** The host sets who holds the adjustment chat. */
export const setAdjustAgent = (a: MarketingAdjustAgent) => {
  slot.__mubinAdjust = a;
};

const noAgent: MarketingAdjustAgent = async () => {
  throw new Error("no adjustment agent is set on this host");
};

async function agentOf(): Promise<MarketingAdjustAgent> {
  if (slot.__mubinAdjust) return slot.__mubinAdjust;
  const model = process.env["MARKETING_CHAT_MODEL"];
  if (!model) return noAgent;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return (slot.__mubinAdjust = m.runnerAdjustAgentOf(model));
}

/** The price of a change order in fils, as the owner sets it; null
 * while the owner has set none (LEDGER 4mm). */
export function ownerChangePrice(): number | null {
  const n = Number(process.env["MARKETING_CHANGE_ORDER_PRICE_FILS"]);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

/** The client says something in the adjustment chat. A change order
 * it opens is quoted at once if the owner has set a price. */
export async function adjustSay(k: HostKit, seat: Seat, client: string,
  job: string, f: FormData) {
  const chat = marketingAdjustChat({ ports: k.ports,
    agent: await agentOf() });
  const r = await chat.reply(client, job, text(f, "words"),
    byClient(seat));
  if (r.ok && r.changeOrder) {
    await quoteChange(k, client, job, r.changeOrder);
  }
  return r;
}

const orderId = (job: string, n: number) =>
  marketingChangeOrderOrderId(job, n);

/** Quotes a change order at the owner's price and makes its order
 * for the client to pay. With no price set it refuses and waits. */
export async function quoteChange(k: HostKit, client: string, job: string,
  n: number) {
  const price = ownerChangePrice();
  if (price === null) return fail("no-price",
    "no price: the owner sets it");
  const env = envOf(k);
  const key = { client, job, n };
  const q = await marketingChangeOrderQuote(env, key,
    { kind: "person", id: "owner-price" }, price);
  if (!q.ok) return q;
  const co = await k.ports.store.get(client, "job-change-order",
    `${job}/${String(n).padStart(3, "0")}`);
  const w = await signupWorld();
  await w.book.saveOrder({ id: orderId(job, n), client,
    month: env.now().slice(0, 7), tier: "change",
    lines: [{ kind: "service", quantity: 1, unitFils: price,
      netFils: price, description: `Change ${n}: ${co.ok
        ? co.record.request.slice(0, 200) : job}` }],
    netFils: price, vat: { rateBp: AGENCY_VAT_BP, amountFils:
      Math.round(price * AGENCY_VAT_BP / 10_000) },
    grossFils: price + Math.round(price * AGENCY_VAT_BP / 10_000),
    creditFils: 0, state: "awaiting-payment", notices: [],
    createdAt: env.now() } as never);
  return { ok: true as const };
}

/** The client asks to pay: the existing checkout path's page. */
export async function payChange(seat: Seat, client: string, job: string,
  n: number) {
  void seat;
  const w = await signupWorld();
  const back = `/client/job/${job}`;
  const r = await w.flow.pay(client, orderId(job, n),
    { success: back, cancel: back });
  return r.ok ? { ok: true as const, url: r.url }
    : fail(r.code, r.message);
}

/** The order is paid: the change order is paid, and its round opens. */
export async function startChange(k: HostKit, seat: Seat, client: string,
  job: string, n: number) {
  const env = envOf(k);
  const key = { client, job, n };
  const have = await k.ports.store.get(client, "job-change-order",
    `${job}/${String(n).padStart(3, "0")}`);
  if (!have.ok) return fail("no-change-order", "no such change order");
  if (have.record.state === "quoted") {
    const p = await marketingChangeOrderPaid(env, key, byClient(seat),
      orderId(job, n));
    if (!p.ok) return p;
  }
  return marketingChangeOrderRound(env, key, byClient(seat));
}
