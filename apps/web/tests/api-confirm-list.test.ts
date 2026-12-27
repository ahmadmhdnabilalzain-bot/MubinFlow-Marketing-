// The client API confirms and approves only the list the client was
// shown: the act sends back the print the brief read gave.
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { giveList } from "../../../packages/signup/tests/list-kit";

const s = vi.hoisted(() => ({ kit: undefined as unknown }));
vi.mock("../src/server/host", async (real) => ({
  ...await real<object>(), kit: async () => s.kit }));

beforeAll(() => {
  vi.stubEnv("MARKETING_CHAT_STANDIN", "1");
  vi.stubEnv("MARKETING_DEV_SIGNIN", "1");
});
afterAll(() => vi.unstubAllEnvs());

describe("the API's confirm and the list the client saw", () => {
  it.each(["confirm", "approve"] as const)("%s", async (kind) => {
    const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
    s.kit = { ports: host.ports, capabilities: host.capabilities };
    await giveList(host.ports.store, "c1", "o1", "website");
    const kept = await host.ports.store.list("c1", "intake-chat");
    if (!kept.ok) throw new Error(kept.message);
    const had = kept.records[0]!;
    const { confirmedAt: _c, ...rest } = had.record;
    const put = await host.ports.store.replace("c1", "intake-chat",
      { ...rest, status: "open" }, had.version);
    if (!put.ok) throw new Error(put.message);
    const { apiPorts } = await import("../src/server/api-ports");
    const seat = { client: "c1" } as never;
    const list = had.record.deliverables!.sha256;
    const act = (shown?: string) => apiPorts.say(seat, "c1", kind,
      kind === "approve" ? "" : "Confirmed", "website", shown);
    for (const stale of [undefined, "b".repeat(64)]) {
      expect(await act(stale)).toMatchObject({ code: "list-changed" });
    }
    // past the list's print: this seeded talk has no reviewer's yes
    expect(await act(list)).toMatchObject({ code: "not-ready" });
  });
});
