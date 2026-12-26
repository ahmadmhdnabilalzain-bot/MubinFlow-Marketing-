// Gives a demo run folder's client its paid orders: a website, and a
// content and an advertising order with the client's yes to their
// platforms, which is what an account needs before it can be connected.
// Usage: tsx scripts/add-paid-order.ts <folder>
import path from "node:path";
import { CLIENT } from "../../../packages/pilot/tests/kit";
import { marketingChatKey } from "@payroll/contract";
import { marketingBriefHash } from "@payroll/marketing/marketing";
import { openFileHost } from "@payroll/marketing-host-file";

const folder = process.argv[2];
if (!folder) throw new Error("name the run folder");
const h = await openFileHost(path.join(folder, "host"), {});
if (!h.ok) throw new Error(h.message);
const store = h.host.ports.store;
const AT = "2026-12-07T09:00:00.000Z";
const TICKED = {
  "organic-social": ["instagram", "facebook", "threads"],
  "paid-social": ["google", "tiktok"],
} as const;

async function paid(id: string, service: string) {
  const made = await store.create(CLIENT, "signup-order", {
    id, client: CLIENT, service,
    period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
    tier: "start", lines: [{ kind: "service", description: "Fixture",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, state: "paid", paidAt: AT, notices: [],
    createdAt: "2026-12-01T09:00:00.000Z" } as never);
  if (!made.ok) throw new Error(made.message);
}

await paid("order-demo-paid", "website");
for (const [service, names] of Object.entries(TICKED)) {
  const order = `order-demo-${service}`;
  await paid(order, service);
  const chat = { client: CLIENT, order, service, status: "confirmed",
    scenario: null, turns: [], floor: {}, benchmarks: [], brief: {},
    briefVersion: 1, uploads: [], study: null, ready: true,
    confirmedAt: AT, startedAt: AT,
    orderForm: { platforms: names.map((platform) => ({ platform })) } };
  const made = await store.create(CLIENT, "intake-chat", {
    ...chat, briefYes: { order, at: AT, by: "Noor",
      hash: marketingBriefHash(chat as never) } } as never);
  if (!made.ok) throw new Error(`${made.message} ${
    marketingChatKey(CLIENT, service)}`);
}
await h.host.close();
