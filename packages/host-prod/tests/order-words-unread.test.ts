// LEDGER 5dp: words that cannot be read, or a chat that names no one
// order, are a silence with one row, never a failed call; the ruling goes
// on once they can be read and the row closes.
import { expect, it, vi } from "vitest";
import type { ProdHost } from "../src/build";
import { forOrder, inChat, watchLostRulings }
  from "../src/order-words";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";
import { freshDb, host } from "./kit";

const at = "2026-12-20T10:00:00.000Z";
const chat = (order: string, service: string) => ({ client: "c1", order,
  service, floor: {}, turns: [{ from: "client", text: `W ${order}`, at }] });
const rule = () => asRuling(async () =>
  chatFirst(async () => ruledTask("q")));

async function world(chats: object[]) {
  const real = await host(await freshDb()) as ProdHost;
  const state = { broken: false };
  const store = new Proxy(real.ports.store, { get: (t, k) => k !== "list"
    ? Reflect.get(t, k) : (c: string, kind: string, keep?: never) => {
      if (kind !== "intake-chat") return t.list(c, kind as never, keep);
      return Promise.resolve(state.broken
        ? { ok: false, message: "DISK GONE" }
        : { ok: true, records: chats.map((record) => ({ record })) });
    } });
  const h = { ...real, ports: { ...real.ports, store } } as ProdHost;
  const rows = async () => {
    const got = await real.ports.store.list("c1", "alarm");
    return got.ok ? got.records.map((r) => r.record as
      { subject: string; closedAt?: string }) : [];
  };
  return { h, state, rows };
}
const silent = async (run: () => Promise<unknown>) =>
  expect(await run().then(() => null, (e) => e)).toMatchObject(
    { noAnswer: true });

it("unreadable words: silent, one row, closed once read", async () => {
  const w = await world([chat("o1", "website")]);
  const run = () => forOrder(w.h, "c1", "o1", "website", rule);
  w.state.broken = true;
  await silent(run);
  await silent(run);
  expect((await w.rows()).map((r) => [r.subject, !!r.closedAt]))
    .toEqual([["ruling held: order o1 cannot be read", false]]);
  w.state.broken = false;
  expect(await run()).toContain("W o1");
  expect((await w.rows()).map((r) => !!r.closedAt)).toEqual([true]);
}, 60_000);

it("a chat that names no one order: the same", async () => {
  const chats = [chat("o1", "website"), chat("o2", "logo-identity")];
  const w = await world(chats);
  const run = () => inChat(w.h, "c1", {}, rule);
  await silent(run);
  await silent(run);
  expect((await w.rows()).map((r) => r.subject))
    .toEqual(["ruling held: the chat names no one order"]);
  chats.pop();
  expect(await run()).toContain("W o1");
  expect((await w.rows()).map((r) => !!r.closedAt)).toEqual([true]);
}, 60_000);

it("no words on file is a silence too", async () => {
  const w = await world([]);
  await silent(() => forOrder(w.h, "c1", "o1", "website", rule));
}, 60_000);

it("two clients' lost rulings with no job keep their own rows", async () => {
  const w = await world([]);
  watchLostRulings(w.h, "c1");
  const lost = (more: object) => expect(withUsage({ role: "quality-reviewer",
    step: "release-gate", ...more }, rule)).rejects.toThrow(/no order/);
  await lost({ client: "C-0001" });
  await lost({ client: "C-0002" });
  await vi.waitFor(async () => expect((await w.rows()).map((r) => r.subject)
    .sort()).toEqual(["C-0001", "C-0002"].map((c) => "ruling with no order: "
    + `quality-reviewer at release-gate, job none, ${c}`)));
}, 60_000);
