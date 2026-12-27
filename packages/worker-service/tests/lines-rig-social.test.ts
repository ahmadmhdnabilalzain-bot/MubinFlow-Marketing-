// Forty days of a month of posts on the order's own walk, hourly: healthy,
// and with a paid part that was never made. Prints every delay line with
// its day. A rig to run by hand: npx vitest run lines-rig-social
import { it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { delayFollow } from "../src/delay-lines";
import { orderNet } from "../src/order-net";
import { rig, stub } from "./social-order-kit";

const C = "demo-bakery";

async function forty(name: string, set: (s: ReturnType<typeof stub>) => void) {
  const s = stub({}, { count: 1 });
  const r = rig(s);
  const store = Object.assign(Object.create(marketingMemoryStore()), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  (r.e as unknown as { host: { ports: { store: unknown } } }).host.ports
    .store = store;
  set(s);
  const seen = new Set<string>();
  for (let h = 0; h <= 40 * 24; h += 1) {
    await r.tick();
    // what the service also does each tick
    await orderNet(r.e, C, r.now());
    await delayFollow(r.e, C, r.now());
    for (const m of await r.msgs()) {
      if (m.kind !== "delay" || seen.has(m.key)) continue;
      seen.add(m.key);
      process.stdout.write(`LINE ${name} d${Math.floor(h / 24)} ${m.key} | ${
        m.en}\n`);
    }
    r.hours(1);
  }
  const state = await r.state();
  process.stdout.write(`LINE ${name} end: ${seen.size} delay lines; `
    + `${state?.pieces.map((p: { status: string }) => p.status)}\n`);
}

it("healthy", () => forty("healthy", () => undefined), 600_000);

it("a paid part missing", () => forty("part-missing", (s) => {
  s.ports.senior = async () => ({ held: [{ order: "o1",
    matter: "p1/part-missing/voice", why: "a paid part was not made",
    at: "2026-12-21T08:00:00Z" }] }) as never;
}), 600_000);
