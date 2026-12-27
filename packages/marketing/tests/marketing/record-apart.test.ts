// Support and the watch pass go client by client: A's unreadable record is
// one row for A, B is still read, and A is read once it reads again.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingMemoryStore, marketingWatchAfter,
} from "../../src/marketing";

const A = "demo-a";

function rig() {
  const own = marketingMemoryStore();
  const state = { broken: true, read: [] as string[] };
  const store = new Proxy(own, { get: (t, k) => k === "list"
    ? async (client: string, kind: string, f?: never) => {
      if (client === A && state.broken && kind !== "alarm") {
        throw new Error("a record that does not parse");
      }
      state.read.push(`${client} ${kind}`);
      return own.list(client, kind as never, f);
    } : k === "operatorViewClientIds"
      ? async () => ({ ok: true, clients: [A, "demo-b"] })
      : (t as never)[k] });
  const env = { store, now: () => "2026-12-07T09:00:00.000Z" };
  const rows = async () => {
    const l = await own.list(A, "alarm");
    return l.ok ? l.records.map((r) => r.record)
      .filter((a) => !a.closedAt) : [];
  };
  return { env: env as never, state, rows };
}

const PASSES: [string, (env: never) => Promise<unknown>][] = [
  ["support", (env) => marketingAnswerSupport(env,
    async () => ({ ok: false, message: "no draft" }))],
  ["watch", (env) => marketingWatchAfter(env, {} as never)],
];

describe("a pass over every client", () => {
  for (const [name, pass] of PASSES) {
    it(`${name}: A's bad record holds nobody else`, async () => {
      const r = rig();
      await pass(r.env);
      await pass(r.env);
      expect(r.state.read.some((x) => x.startsWith("demo-b "))).toBe(true);
      expect(await r.rows()).toHaveLength(1);
      r.state.broken = false;
      r.state.read.length = 0;
      await pass(r.env);
      expect(r.state.read.some((x) => x.startsWith(`${A} `))).toBe(true);
      expect(await r.rows()).toHaveLength(0);
    });
  }
});
