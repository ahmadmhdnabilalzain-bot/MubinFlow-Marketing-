// A change the client makes in the chat closes the open payment page
// first, over the real chat and the real sign-up flow. An act the chat
// does not take leaves the page; a page that will not close stops it.
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { signedUp } from "../../../packages/signup/tests/kit";
import { giveList } from "../../../packages/signup/tests/list-kit";

const s = vi.hoisted(() => ({ kit: undefined as unknown,
  world: undefined as unknown, stuck: false }));
vi.mock("../src/server/host", async (real) => ({
  ...await real<object>(), kit: async () => s.kit }));
vi.mock("../src/server/signup", () => ({
  signupWorld: async () => s.world }));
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

const WHY = "another date, like https://example.com/";

async function paying() {
  s.stuck = false;
  delete (globalThis as { __signup?: unknown }).__signup;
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
  return { act, page, open };
}

describe("a chat change while a payment page is open", () => {
  it("closes the page when the act is taken", async () => {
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
