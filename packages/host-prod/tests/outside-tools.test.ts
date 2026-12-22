// A host that lacks a tool a website order needs holds the order and
// tells the team by name; a host with every tool holds nothing.
import { describe, expect, it } from "vitest";
import { toolsHold, type HoldHost } from "../src/outside-tools";

const hostOf = () => {
  const book = new Map<string, { id: string; message: string }>();
  const h: HoldHost = { time: { iso: () => "2026-12-22T01:00:00.000Z" },
    alerts: { book: { get: async (id) => book.get(id),
      put: async (a) => { book.set(a.id, a); },
      list: async () => [] } } } as never;
  return { h, book };
};
const ON = { MARKETING_OUTSIDE_TOOLS: "required" };

describe("a missing outside tool", () => {
  it("holds the order as no payment and alerts the team by name", async () => {
    const { h, book } = hostOf();
    const why = await toolsHold(h, ON,
      async () => [{ tool: "languagetool" }, { tool: "camel" }]);
    expect(why).toMatch(/^missing-tool: .*languagetool, camel.*waits/);
    expect([...book.values()].map((a) => a.message).join())
      .toMatch(/languagetool.*camel/s);
    await toolsHold(h, ON, async () => [{ tool: "camel" }]);
    expect(book.size).toBe(2);
  });
  it("holds nothing when every tool is there", async () => {
    const { h, book } = hostOf();
    expect(await toolsHold(h, ON, async () => [])).toBeNull();
    expect(book.size).toBe(0);
  });
  it("asks nothing where the check is not required", async () => {
    const { h } = hostOf();
    expect(await toolsHold(h, {}, async () => [{ tool: "camel" }]))
      .toBeNull();
  });
});
