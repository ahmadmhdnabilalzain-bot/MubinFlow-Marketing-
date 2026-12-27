// The home page counts a question only where the client can answer it.
import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ thread: null as unknown, down: false,
  question: null as unknown,
  asks: [] as { to: string }[] }));
vi.mock("@payroll/marketing/marketing", () => ({
  marketingAsks: async () => h.asks }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: { store: {} } }) }));
vi.mock("../src/server/open-question", () => ({
  openQuestionFor: async () => h.question }));
vi.mock("../src/server/data/mine-thread", () => ({ threadOf: async () => {
  if (h.down) throw new Error("down");
  return h.thread;
} }));

const count = async () => (await import("../src/server/answerable"))
  .answerable({ client: "c1" } as never, 3);
const chat = (reply: unknown) => ({ ok: true, value: { reply } });

describe("open questions on the home page", () => {
  it("counts them while the intake chat takes a reply", async () => {
    h.thread = chat({ chat: "intake", job: null });
    expect(await count()).toBe(3);
  });
  it("does not count them once nothing takes an answer", async () => {
    for (const reply of [null, { chat: "adjust", job: "J1" }]) {
      h.thread = chat(reply);
      expect(await count()).toBe(0);
    }
  });
  it("counts them while the thread asks one after sign-off", async () => {
    h.thread = chat(null);
    h.question = { job: "f1", ask: "?" };
    expect(await count()).toBe(3);
    h.question = null;
  });
  it("keeps the count when the chat cannot be read", async () => {
    h.thread = { ok: false, code: "no-chat" };
    expect(await count()).toBe(3);
    h.down = true;
    expect(await count()).toBe(3);
  });
  it("counts what an agent asked the client, whatever the chat", async () => {
    h.down = false;
    h.thread = chat(null);
    h.asks = [{ to: "client" }, { to: "team" }];
    expect(await count()).toBe(1);
    h.asks = [];
  });
});
