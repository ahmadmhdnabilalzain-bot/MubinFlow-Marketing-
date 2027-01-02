// The live chat is given every seat the runner hands the app: a seat
// left out on the way (a logo's colours, the ruler of a talk) is a
// check or an answer the client never gets, and no walk would say so.
import { afterEach, describe, expect, it, vi } from "vitest";
import { jobWorld } from "./job-world";

const given = vi.hoisted(() => ({ who: {} as Record<string, unknown> }));
vi.mock("../src/server/chat-run", async (real) => ({
  ...await real<object>(),
  chatAct: async (_p: unknown, who: Record<string, unknown>) => {
    given.who = who;
    return { ok: true };
  },
}));

afterEach(() => { vi.unstubAllEnvs(); });

describe("the live chat's people", () => {
  it("are all the runner's, none left out", async () => {
    const w = await jobWorld();
    vi.stubEnv("MARKETING_CHAT", "on");
    vi.stubEnv("MARKETING_CHAT_STANDIN", "");
    const { runnerChatPeople } = await import("../src/server/chat-people");
    const { runChat } = await import("../src/server/chat");
    await runChat({ kind: "resume", client: "demo-bakery",
      service: "website" } as never);
    // `stats` counts the calls; it is no seat
    const { stats: _s, ...seats } = runnerChatPeople();
    expect(Object.keys(seats).length).toBeGreaterThan(5);
    for (const k of Object.keys(seats)) {
      expect(given.who[k], k).toBeDefined();
    }
    await w.kit.close();
  }, 120_000);
});
