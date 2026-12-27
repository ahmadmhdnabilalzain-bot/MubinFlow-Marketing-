// The logo orders of the several-orders walk, made by the services that
// make them: one delivered, one waiting for approval, one unpaid.
import {
  fileRecords, logoAct, logoEvents, logoOrderPorts, markLogoPaid,
  openLogoOrder, standInMakers,
} from "@payroll/marketing-worker-service";
import { payOrder } from "../concept-seed";
import { CLIENT, type jobWorld } from "../job-world";
import { keepZip } from "@payroll/marketing-worker-service";

type World = Awaited<ReturnType<typeof jobWorld>>;

export async function logoWorld(w: World, folder: string) {
  const records = fileRecords(folder);
  const ev = logoEvents(records);
  const early = () => new Date(Date.now() - 3_600_000).toISOString();
  const ports = logoOrderPorts(ev,
    standInMakers(records, ev.list, keepZip), early);
  const choose = async (inDays: number) => {
    const start = new Date(Date.now() + inDays * 86_400_000)
      .toISOString().slice(0, 10);
    const c = await w.w.flow.choose(CLIENT, "lean", { start, days: 30 },
      "logo-identity");
    if (!c.ok) throw new Error(c.message);
    return c.order.id;
  };
  const run = async (order: string, ...steps: string[]) => {
    for (const s of steps) {
      const r = await ports.run(CLIENT, order, s, early());
      if (!r.ok) throw new Error(`${s}: ${r.message}`);
    }
  };
  const toReview = async (inDays: number) => {
    const order = await choose(inDays);
    await payOrder(w.kit, order);
    await openLogoOrder(records, { client: CLIENT, order, at: early(),
      business: "Kestrel Bakery", regulated: false, confirmedAt: early(),
      intake: { name: "Kestrel Bakery", feelings: "warm",
        uses: "signs" } });
    await markLogoPaid(records, CLIENT, order, { paid: true, event: {
      id: `evt-${inDays}`, amount: 1000, currency: "AED", at: early() } });
    await run(order, "routes");
    const env = { records, host: { ports: w.kit.ports } } as never;
    const picked = await logoAct(env, ev, CLIENT, order,
      { kind: "pick", concept: "c1-1" },
      new Date(Date.now() - 7_200_000).toISOString());
    if (!picked.ok) throw new Error(picked.message);
    await run(order, "kit", "kit-gates", "approval");
    return order;
  };
  const delivered = await toReview(90);
  const accept = await logoAct({ records, host: { ports: w.kit.ports } } as
    never, ev, CLIENT, delivered, { kind: "accept" }, early());
  if (!accept.ok) throw new Error(accept.message);
  await run(delivered, "delivery");
  const review = await toReview(150);
  const unpaid = await choose(210);
  return { delivered, review, unpaid };
}
