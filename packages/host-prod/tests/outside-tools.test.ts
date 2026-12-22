// A host that lacks a tool a website order needs holds the order and
// tells the team by name; a host with every tool holds nothing.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  holdOrders, toolsHold, TOOL_SERVICES, type HoldHost,
} from "../src/outside-tools";

const hostOf = () => {
  const book = new Map<string, { id: string; message: string }>();
  const h: HoldHost = { time: { iso: () => "2026-12-22T01:00:00.000Z" },
    alerts: { book: { get: async (id: string) => book.get(id),
      put: async (a: { id: string; message: string }) => {
        book.set(a.id, a); },
      list: async () => [] } } } as never;
  return { h, book };
};
const ON = { MARKETING_OUTSIDE_TOOLS: "required" };

describe("a missing outside tool", () => {
  it("holds the order as no payment and alerts the team by name", async () => {
    const { h, book } = hostOf();
    const why = await toolsHold(h, "website", ON,
      async () => [{ tool: "languagetool" }, { tool: "camel" }]);
    expect(why).toMatch(/^missing-tool: .*languagetool, camel.*orders wait/);
    expect([...book.values()].map((a) => a.message).join())
      .toMatch(/languagetool.*camel/s);
    await toolsHold(h, "website", ON, async () => [{ tool: "camel" }]);
    expect(book.size).toBe(2);
  });
  it("holds nothing when every tool is there", async () => {
    const { h, book } = hostOf();
    expect(await toolsHold(h, "website", ON, async () => [])).toBeNull();
    expect(book.size).toBe(0);
  });
  it("asks nothing where the check is not required", async () => {
    const { h } = hostOf();
    expect(await toolsHold(h, "website", {}, async () => [{ tool: "camel" }]))
      .toBeNull();
  });
});

describe("every order type", () => {
  const port = { orders: async (c: string) => c === "none" ? [] : ["o1"] };
  const lacks = async () => [{ tool: "claude" }];

  it("lists no order of its kind while a tool is missing", async () => {
    for (const service of ["social", "logo", "ads"]) {
      const { h, book } = hostOf();
      const held = holdOrders(h, service, port, ON, lacks);
      expect(await held.orders("c")).toEqual([]);
      expect([...book.values()][0]!.message).toContain(`${service} orders`);
      const fine = holdOrders(h, service, port, ON, async () => []);
      expect(await fine.orders("c")).toEqual(["o1"]);
    }
  });
  it("alerts nothing for a client with no order", async () => {
    const { h, book } = hostOf();
    expect(await holdOrders(h, "logo", port, ON, lacks).orders("none"))
      .toEqual([]);
    expect(book.size).toBe(0);
  });
  it("names video finals without Blender", async () => {
    const { h } = hostOf();
    expect(TOOL_SERVICES).toContain("video");
    expect(await toolsHold(h, "video", ON,
      async () => [{ tool: "blender" }])).toContain("no video final");
  });
});

const src = (f: string) => readFileSync(new URL(`../src/${f}`,
  import.meta.url), "utf8");

describe("the hold is wired into each order type", () => {
  it.each([["service-host.ts", "social"], ["logo-wiring.ts", "logo"],
    ["ads-doors.ts", "ads"]])("%s holds %s orders", (file, service) => {
    expect(src(file)).toContain(`holdOrders(h, "${service}"`);
  });
  it("holds website orders at their paid step", () => {
    expect(src("runner-orders.ts")).toContain('toolsHold(h, "website")');
  });
});
