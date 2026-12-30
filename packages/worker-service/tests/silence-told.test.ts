// The logo kit, the search change set and the SEO change set: silence
// counts only from a real send, and follows the client's own choice.
import { describe, expect, it } from "vitest";
import { clientTold } from "../src/client-told";
import { memoryRecords } from "../src/records";
import { logoClientSteps } from "../src/logo-client";
import type { LogoEvent } from "../src/logo-order";
import type { LogoEvents } from "../src/logo-ports";
import { deliver } from "./sender-kit";

const at = (h: number) => new Date(Date.parse("2026-12-20T06:00:00Z")
  + h * 3_600_000).toISOString();
const ports = (hours: number | null = 48) => ({ notify: { put: async () =>
  ({ ok: true }) }, store: { get: async (_c: string, col: string) =>
  col === "settings"
    ? { ok: true, record: { silenceApprovesAfterHours: hours } }
    : { ok: false, code: "not-found" },
  // the approval wakes the orders that waited for the logo (4lu)
  transaction: async (_c: string, fn: (tx: unknown) => unknown) =>
    fn({ get: async () => ({ ok: false }) }) } }) as never;
const SHOWN: LogoEvent[] = [{ kind: "intake" }, { kind: "brief-confirmed" },
  { kind: "paid" }, { kind: "routes", set: 1, routes: 5, at: at(0) },
  { kind: "picked", concept: "c1-1", at: at(0) },
  { kind: "kit", languages: ["en"] }, { kind: "kit-gates" },
  { kind: "approved" }];

async function logo(hours: number | null) {
  const records = memoryRecords();
  await records.put("logo-order-file", "demo/L1", { client: "demo",
    order: "L1", opened: at(0), regulated: false });
  await records.put("logo-work", "demo/L1", { sets: [], adjusted: 0,
    kit: {} });
  const added: string[] = [];
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => SHOWN, add: async (_c, _o, x) => {
      added.push(x.kind); } };
  const e = { records, host: { ports: ports(hours) } } as never;
  const tick = (h: number) => logoClientSteps(e, ev, "demo", at(h));
  return { records, added, tick };
}

describe("the logo kit", () => {
  it("is never accepted while its mail only waits", async () => {
    const r = await logo(48);
    await r.tick(0);
    await r.tick(120);
    expect(r.added).toEqual([]);
    await deliver(r.records, at(120));
    await r.tick(145);
    await deliver(r.records, at(145)); // its reminder
    await r.tick(167);
    expect(r.added).toEqual([]);
    await r.tick(169);
    expect(r.added).toEqual(["accepted"]);
  });
  it("follows the client's choice: 72 waits longer, never waits",
    async () => {
      for (const [hours, h] of [[72, 60], [null, 500]] as const) {
        const r = await logo(hours);
        await r.tick(0);
        await deliver(r.records, at(0));
        await r.tick(h);
        expect(r.added).toEqual([]);
      }
    });
});

describe("the one told check", () => {
  const ask = (r: ReturnType<typeof memoryRecords>, p = ports()) =>
    clientTold(p, r, "demo", { base: "x", keys: ["a", "b"],
      shownAt: at(0), now: at(100) });
  it("needs every message sent, and a readable setting", async () => {
    const r = memoryRecords();
    for (const k of ["a", "b"]) {
      await r.put("client-message", `demo/${k}`, { at: at(0) });
    }
    await r.put("client-message-sent", "demo/a", { at: at(1) });
    expect(await ask(r)).toBeNull();
    await r.put("client-message-sent", "demo/b", { at: at(5) });
    expect(await ask(r)).toEqual({ window: 48, since: at(5) });
    const broken = { store: { get: async () => ({ ok: false,
      code: "transaction-failed" }) } } as never;
    expect(await ask(r, broken)).toBeNull();
  });
});

describe("the logo kit after the runner was down", () => {
  it("is reminded first, and accepted 24 hours later", async () => {
    const r = await logo(48);
    await r.tick(1); // the kit is in front of them
    await deliver(r.records, at(1));
    await r.tick(200);
    expect(r.added).toEqual([]);
    await deliver(r.records, at(200));
    await r.tick(223);
    expect(r.added).toEqual([]);
    await r.tick(224);
    expect(r.added).toEqual(["accepted"]);
  });
});
