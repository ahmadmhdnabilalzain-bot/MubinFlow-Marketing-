// What the service tests share: a seeded host, people signed in, a
// piece with its steps, jobs, and a finance that counts.
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingBilling, marketingMeter, marketingOk, marketingFixture,
  type MarketingMemoryHost,
} from "../../../src/marketing";
import { fx, job, seededHost, uid } from "../kit";

import { giveList } from "./list-kit";
export { fx, job, uid };

export const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" };
export const MEMBER = { userId: "u-member-1", name: "Mia Member",
  role: "client-member" };
export const OPERATOR = { userId: "u-op-1", name: "Olu Operator",
  role: "operator" };

/** The operator's settings, from the fixture, with changes. */
export function settingsWith(more: object = {}) {
  const s = MarketingOperatorSettings.parse(
    { ...marketingFixture("operator-settings"), ...more });
  return async () => s;
}

/** A rig: host, meter, billing, sessions and a finance that counts. */
export async function rig(more: object = {}, listed = true) {
  const { host, client } = await seededHost();
  // a client who has all in hand: every billing road asks for it
  for (const s of listed ? ["organic-social", "paid-social"] : []) {
    await giveList(host.ports.store, client, "order-1", s);
  }
  const books: unknown[] = [];
  const finance = { record: async (_c: string, e: unknown) => {
    books.push(e); return marketingOk({ kept: true, note: "kept" });
  } };
  const say: { charge?: object; read?: object } = {};
  const real = host.ports.payments;
  const bend = (x: any, o?: object) => (x.ok && o
    ? { ...x, charge: { ...x.charge, ...o } } : x);
  const payments = { ...real,
    charge: async (...a: Parameters<typeof real.charge>) =>
      bend(await real.charge(...a), say.charge),
    readByKey: async (...a: Parameters<typeof real.readByKey>) =>
      bend(await real.readByKey(...a), say.charge),
    readCharge: async (...a: Parameters<typeof real.readCharge>) =>
      bend(await real.readCharge(...a), say.read) };
  const ports = { ...host.ports, finance, payments };
  const settings = settingsWith(more);
  const meter = marketingMeter(ports, settings);
  const billing = marketingBilling(ports, host.capabilities.billing,
    // test orders: they may use a held price
    settings, { dryOrders: true });
  const sign = (who: object, c: string | null = client) =>
    (host.test.identity.signIn(who, c) as any).session as string;
  const cards = new Map<string, Promise<string>>();
  const card = (c = client) => {
    if (!cards.has(c)) {
      cards.set(c, host.ports.payments.saveCard(c,
        { providerRef: "pm_demo_a1" }).then((s: any) => s.cardRef));
    }
    return cards.get(c) as Promise<string>;
  };
  return { host, client, books, ports, say, meter, billing, sign, card,
    owner: sign(OWNER), member: sign(MEMBER), operator: sign(OPERATOR, null),
    settings };
}
export type Rig = Awaited<ReturnType<typeof rig>>;

/** Stores the nth piece, with two declared steps. */
export async function addPiece(r: Rig, n: number, more = {}, c = r.client) {
  const piece = fx("piece", c, { id: uid(n), jobs: [], actualCost: 0,
    state: "in-production", ...more });
  const w = await r.host.ports.store.create(c, "piece", piece);
  if (!w.ok) throw new Error(w.message);
  return piece;
}

/** Stores a media job of a piece. */
export async function addJob(r: Rig, n: number, piece: string,
  more: object = {}, c = r.client) {
  const state = (more as any).state ?? "rejected";
  const extra = state === "accepted" ? { asset: uid(n + 5000) } : {};
  const j = job(n, c, { piece, stepId: "shot-1-gen", actualCost: 900000,
    state, result: "files/demo-bakery/out.mp4", attempt: 1,
    createdAt: `2026-12-06T09:${String(n % 60).padStart(2, "0")}:00Z`,
    ...extra, ...more });
  const w = await r.host.ports.store.create(c, "media-job", j);
  if (!w.ok) throw new Error(w.message);
  return j;
}

export type { MarketingMemoryHost };
