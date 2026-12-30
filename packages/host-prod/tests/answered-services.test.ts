// The released row of a paid service goes on by itself on the runner:
// logo, social one by one, social month (search: answered-search.test.ts).
import { describe, expect, it, vi } from "vitest";
import type { JobPorts } from "@payroll/marketing-worker-service";
import { piece, stub } from "../../worker-service/tests/social-order-kit";
import { AFTER, maker, walk, type After, type Wired }
  from "./answered-services-kit";
import { CLIENT } from "./kit";

vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});

const logo = (after: After): Wired => async () => {
  const m = maker(after, "L-1", "logo");
  const logoOrders = { orders: async (c: string) => (c === CLIENT
    ? ["L-1"] : []),
    state: async () => (m.seen.made ? { step: "done", done: true }
      : { step: "concepts" }),
    maySpend: async () => ({ ok: true }), release: m.release,
    run: async () => m.run(() => ({ ok: true })) };
  return { seen: m.seen,
    wiring: { jobs: { logoOrders } as unknown as Partial<JobPorts> } };
};

const social = (month: boolean, after: After): Wired => async () => {
  const m = maker(after, "o1", "social-make");
  const s = stub({}, month ? {} : { oneByOne: true, count: 3,
    perPeriod: { static: 3 } });
  const made = () => ({ ok: true as const,
    pieces: ["p1", "p2", "p3"].map((id) => piece(id)) });
  s.ports.release = m.release;
  s.ports.orders = async (c) => (c === CLIENT ? ["o1"] : []);
  if (month) s.ports.makeSet = async () => m.run(made) as never;
  else s.ports.makeNext = async () => m.run(() => ({ ok: true as const,
    piece: piece("p1") })) as never;
  return { seen: m.seen, wiring: { social: s.ports } };
};

const SERVICES: [string, (a: After) => Wired][] = [
  ["logo", logo], ["social month", (a) => social(true, a)],
  ["social one by one", (a) => social(false, a)]];

describe.each(SERVICES)("%s: a released step", (name, service) => {
  it.each(AFTER)("maker %s once after the release", async (after) => {
    const got = await walk(service(after), 40);
    process.stdout.write(`ROW ${name} | ${after} | first ${got.first} | `
      + `passes ${got.passes} | tried ${got.seen.tried} | made ${
        got.seen.made} | open ${got.open}\n`);
    // it goes on by itself, and work taken leaves no row open
    expect(got.first).toBe(1);
    expect([got.seen.made, got.open]).toEqual([1, 0]);
  }, 120_000);
});
