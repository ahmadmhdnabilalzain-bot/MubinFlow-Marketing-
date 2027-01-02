// Two tabs while a client's second order is on: opening it, and then
// approving it, loses no words and asks nothing twice. The second tab
// goes through the desk; the order is opened by the chat's own start,
// which no page of the app calls for a service that has a chat.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { CLIENT } from "./job-world";
import { at, closeHost, faults, openHost, owner, press, put, quiet,
  race, record,
  SEEDS, send, settle, spanOf, TALK, w } from "./two-tabs-kit";
import { runChat } from "../src/server/chat";

vi.mock("../src/server/chat-presence", () => ({
  judgePresence: async () => ({ check: false, more: true }) }));
// new orders are held until released; the gate is not what is walked here
vi.mock("../src/server/load", async (real) => {
  const { loadServer } = await real<typeof import("../src/server/load")>();
  return { loadServer: async (name: string) => name === "intake-release.ts"
    ? { hostRelease: () => async () => [] } : loadServer(name) };
});
process.env["MARKETING_AUTH"] = "scripted";

const NEXT = "o-2";
const orderOf = async (id: string) => (await (w.kit.ports.store as any)
  .get(CLIENT, "signup-order", id)).record;

beforeAll(async () => {
  await openHost();
  const made = await (w.kit.ports.store as any).create(CLIENT,
    "signup-order", { ...await orderOf(w.orderId), id: NEXT });
  if (!made.ok) throw new Error(made.message);
}, 120_000);
afterAll(closeHost);

/** The first order's yes given and its money in. */
async function paidFirst() {
  await send("w", "We deliver in Dubai.");
  await settle();
  const yes = await press();
  if (!yes.ok) throw new Error(yes.message);
  await put("signup-order", w.orderId,
    { ...await orderOf(w.orderId), state: "paid" });
}
const start = async () => {
  const open = () => runChat({ kind: "start", client: CLIENT, order: NEXT,
    service: TALK } as never);
  let r = await open();
  // words from the other tab landed first: the order is opened again
  if (!r.ok && r.code === "changed") r = await open();
  if (!r.ok) throw new Error(`start: ${r.code}`);
};
const secondOpen = async () => {
  await paidFirst();
  await start();
  await settle();
};

async function run(ids: (s: number) => string[], ready: () => Promise<void>,
  first: (s: number) => Promise<unknown>,
  second: (s: number) => Promise<unknown>) {
  const span = await spanOf(() => first(0), ready);
  const bad: string[] = [];
  for (let s = 1; s <= SEEDS; s += 1) {
    const { view } = await race(s, span, () => first(s),
      () => second(s), ready);
    const f = [...await faults(ids(s)), ...quiet(view)];
    const r = await record();
    if (r.order !== NEXT) f.push(`chat is on ${r.order}`);
    if (f.length) bad.push(`seed ${s} at ${at}: ${f.join("; ")}`);
  }
  expect({ span: span > 1, bad }).toEqual({ span: true, bad: [] });
}

describe("two tabs and a second order", () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); });

  it("B lands while the second order is being opened", () => run(
    (s) => [`b${s}`], paidFirst, start,
    (s) => send(`b${s}`, "Our shop is on the corner.")), 600_000);

  it("B lands while A's turn on the second order is read", () => run(
    (s) => [`a${s}`, `b${s}`], secondOpen,
    (s) => send(`a${s}`, "We open on Saturdays."),
    (s) => send(`b${s}`, "Our shop is on the corner.")), 600_000);

  it("B lands just after Approve on the second order", () => run(
    (s) => [`d${s}`], async () => {
      await secondOpen();
      await send("w2", "We close on Fridays.");
      await settle();
    }, press,
    (s) => send(`d${s}`, "Our shop is on the corner.")), 600_000);
});
