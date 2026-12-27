// Per pass: A's record cannot be read, B is still served, A has one row;
// once A's record reads again it is served and the row closes.
import { describe, expect, it } from "vitest";
import { commerceSweep } from "../src/commerce-shop";
import { replyWaitStep } from "../src/reply-wait-step";
import { jobRowsStep } from "../src/job-rows-step";
import { renewPass } from "../src/threads-renew";
import { pgRecords } from "../src/kv";
import { freshDb, hand, host } from "./kit";

const A = "demo-a";

/** A host where A's reads throw while `broken`; what B was asked for. */
async function rig() {
  const db = await freshDb();
  const real = await host(db, { now: hand(undefined, 50) });
  const state = { broken: true, read: [] as string[] };
  const own = real.ports.store;
  const note = (name: "list" | "get") =>
    async (client: string, kind: string, x?: never) => {
      // the pass's own rows are read and written as ever
      const rowRead = kind === "alarm"
        && String(x ?? "").startsWith("talk-held/cannot-read");
      if (client === A && state.broken && !rowRead) {
        throw new Error("a record that does not parse");
      }
      state.read.push(`${client} ${name} ${kind}`);
      return (own[name] as never as (...a: unknown[]) => unknown)
        .call(own, client, kind, x);
    };
  const store = new Proxy(own, { get: (t, k) => k === "list" || k === "get"
    ? note(k) : k === "operatorViewClientIds"
      ? async () => ({ ok: true, clients: [A, "demo-b"] })
      : (t as never)[k] });
  const h = { ...real, ports: { ...real.ports, store } } as typeof real;
  const rows = async () => (await pgRecords(db, real.time.iso)
    .list<{ status: string; reasons: string[] }>("senior-queue",
      `${A}/cannot-read/`)).map((x) => x.value)
    .filter((x) => x.status === "open");
  return { h, state, rows };
}

const PASSES: [string, (h: Awaited<ReturnType<typeof host>>) =>
Promise<unknown>][] = [
  ["replies that wait", (h) => replyWaitStep(h).run(h as never)],
  ["job rows", (h) => jobRowsStep(h, {}).run(h as never)],
  ["grant renewals", (h) => renewPass(h)],
];

describe("one client's bad record", () => {
  for (const [name, pass] of PASSES) {
    it(`${name}: B is served, A has one row, then served`, async () => {
      const r = await rig();
      await pass(r.h);
      await pass(r.h);
      expect(r.state.read.some((x) => x.startsWith("demo-b "))).toBe(true);
      const rows = await r.rows();
      expect(rows).toHaveLength(1);
      expect(rows[0]!.reasons[0]).toContain("does not parse");
      r.state.broken = false;
      r.state.read.length = 0;
      await pass(r.h);
      expect(r.state.read.some((x) => x.startsWith(`${A} `))).toBe(true);
      expect(await r.rows()).toHaveLength(0);
    });
  }
});
