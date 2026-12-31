// The open payment page closes when what it was made for changes or an
// answer in hand goes missing, and only then: over the real chat and the
// real sign-up flow. A page that will not close stops the change.
import { marketingChatKey } from "@payroll/contract";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { PERIOD, signedUp } from "../../../packages/signup/tests/kit";
import { giveList } from "../../../packages/signup/tests/list-kit";

const s = vi.hoisted(() => ({ kit: undefined as unknown,
  world: undefined as unknown, stuck: false }));
import { STORY } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
vi.mock("../src/server/host", async (real) => ({
  ...await real<object>(), kit: async () => s.kit }));
vi.mock("../src/server/signup", () => ({
  clientWorld: async () => s.world }));
// the provider's stand-in, told to refuse a close
vi.mock("../../../packages/signup/src/pay", async (real) => {
  const m = await real<typeof import("../../../packages/signup/src/pay")>();
  return { ...m, scriptedPay: (secret: string) => {
    const p = m.scriptedPay(secret);
    const expire = p.port.expire!;
    p.port.expire = async (id) => s.stuck ? { ok: false as const,
      code: "timeout" as const, message: "no answer" } : expire(id);
    return p;
  } };
});

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime("2026-12-07T09:00:00.000Z");
  vi.stubEnv("MARKETING_SIGNUP", "scripted");
  vi.stubEnv("MARKETING_CHAT_STANDIN", "1");
  vi.stubEnv("MARKETING_DEV_SIGNIN", "1");
  vi.stubEnv("MARKETING_PRICES_FILE", new URL(
    "./fixtures/held-prices.json", import.meta.url).pathname);
});
afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

// a story line is counted in the client's own words (5dv)
const WHY = `${STORY} another date, like https://example.com/`;

async function paying() {
  s.stuck = false;
  delete (globalThis as { __signup?: unknown }).__signup;
  delete (globalThis as { __mubinChat?: unknown }).__mubinChat;
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  s.kit = { ports: host.ports, capabilities: host.capabilities };
  const { world } = await import("../src/server/signup-world");
  const w = await world(s.kit as never);
  s.world = w;
  const { client, order } = await signedUp({ ...w, host } as never,
    "website");
  await giveList(host.ports.store, client, order.id, "website");
  const { runChat } = await import("../src/server/chat");
  const act = (a: { kind: string; text?: string }) => runChat({ ...a,
    client, order: order.id, service: "website" } as never);
  const page = async () => {
    const r = await w.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    if (!r.ok) throw new Error(r.message);
    return (await w.book.order(client, order.id))!.session!;
  };
  const open = async () => (await w.book.order(client, order.id))!.session;
  const read = async () => (await w.book.order(client, order.id))!;
  /** The chat left open with the client's yes still on record. */
  const chatOpen = async () => {
    const key = marketingChatKey(client, "website");
    const had = await host.ports.store.get(client, "intake-chat", key);
    if (!had.ok) throw new Error(had.message);
    const put = await host.ports.store.replace(client, "intake-chat",
      { ...had.record, status: "open", turns: [{ from: "client",
        // a story line is counted in the client's own words (5dv)
        text: `${STORY} our site is https://example.com/`,
        at: "2026-12-07T09:00:00.000Z" }] }, had.version);
    if (!put.ok) throw new Error(put.message);
  };
  /** The provider's signed word that this page was paid. */
  const paid = async (session: string) => {
    const o = await read();
    const c = w.callPending({ id: `evt-${session}`, kind: "paid", session,
      client, period: order.id, amount: o.grossFils,
      currency: "AED" });
    return w.callback(c.body, c.signature);
  };
  const other = () => w.flow.choose(client, PERIOD, "logo-identity");
  return { act, page, open, read, chatOpen, paid, other };
}

/** An agent whose turn changes nothing on the record. */
async function quiet() {
  const { setChatPeople } = await import("../src/server/chat");
  setChatPeople({ agent: async () => ({ say: "You are welcome." }) as never,
    reviewer: async () => ({ enough: true, gaps: [] }) });
}

describe("a chat change while a payment page is open", () => {
  const SAYS = [{ kind: "reply", text: "thanks" },
    { kind: "upload", text: "thanks", files: [{ name: "note.txt",
      bytes: new TextEncoder().encode("see you") }] }];
  it.each(SAYS)("keeps the page: a $kind changes nothing", async (a) => {
    const t = await paying();
    const session = await t.page();
    await t.chatOpen();
    await quiet();
    expect(await t.act(a)).toMatchObject({ ok: true });
    expect(await t.open()).toBe(session);
    await t.paid(session);
    const o = await t.read();
    expect([o.state, o.held]).toEqual(["paid", undefined]);
  });
  it("closes the page when a chat line loses an answer", async () => {
    const t = await paying();
    await t.page();
    await t.chatOpen();
    // the stand-in writes the list anew: the client's yes is not on it
    expect(await t.act(SAYS[0]!)).toMatchObject({ ok: true });
    expect(await t.open()).toBeUndefined();
  });
  it("keeps the change out while that page will not close", async () => {
    const t = await paying();
    const session = await t.page();
    await t.chatOpen();
    s.stuck = true;
    expect(await t.act(SAYS[0]!))
      .toMatchObject({ ok: false, code: "payment-page-open" });
    expect([await t.open(), (await t.read()).state])
      .toEqual([session, "awaiting-payment"]);
  });
  it("closes the page when what it was made for changes", async () => {
    const t = await paying();
    await t.page();
    expect(await t.other()).toMatchObject({ ok: true });
    expect(await t.open()).toBeUndefined();
  });
  it("closes the page when an answer in hand goes missing", async () => {
    const t = await paying();
    await t.page();
    expect(await t.act({ kind: "reopen", text: WHY }))
      .toMatchObject({ ok: true });
    expect(await t.open()).toBeUndefined();
  });
  it("leaves the page for an act the chat refuses", async () => {
    const t = await paying();
    const session = await t.page();
    for (const a of [{ kind: "reopen", text: "  " },
      { kind: "confirm", text: "maybe later" },
      { kind: "reply", text: "  " }]) {
      expect(await t.act(a), a.kind).toMatchObject({ ok: false });
    }
    expect(await t.open()).toBe(session);
  });
  it("is not taken while the page will not close", async () => {
    const t = await paying();
    const session = await t.page();
    s.stuck = true;
    expect(await t.act({ kind: "reopen", text: WHY }))
      .toMatchObject({ ok: false, code: "payment-page-open" });
    expect(await t.open()).toBe(session);
  });
});
