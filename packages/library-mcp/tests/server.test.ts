import { describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport }
  from "@modelcontextprotocol/sdk/inMemory.js";
import { marketingCreateServer, MARKETING_TOOL_NAMES } from "../src";

async function connect() {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await marketingCreateServer().connect(b);
  const client = new Client({ name: "t", version: "0" });
  await client.connect(a);
  return client;
}
const json = (r: unknown) => JSON.parse(
  ((r as { content: { text: string }[] }).content[0]!).text);

describe("server over the MCP protocol", () => {
  it("lists exactly the nine tools", async () => {
    const c = await connect();
    const names = (await c.listTools()).tools.map((t) => t.name).sort();
    expect(names).toEqual([...MARKETING_TOOL_NAMES].sort());
  });
  it("tells the agent how to work when it connects", async () => {
    const c = await connect();
    const t = c.getInstructions() ?? "";
    for (const n of ["marketing_search", "marketing_inspect",
      "marketing_export_effect", "marketing_copy_prompt"]) {
      expect(t).toContain(n);
    }
    expect(t).toContain("nextOffset");
  });
  it("answers a search then an export for the top hit", async () => {
    const c = await connect();
    const s = json(await c.callTool({ name: "marketing_search",
      arguments: { mood: ["dark"], kinds: ["effect"], limit: 2 } }));
    const id = s.hits[0].id as string;
    const e = json(await c.callTool({ name: "marketing_export_effect",
      arguments: { id, colours: ["#101820", "#2d6bff"],
        atlas: "atlas.jpg" } }));
    expect(e.ok).toBe(true);
    expect(e.format).toBe("html");
  });
  it("marks a refusal as an error result", async () => {
    const c = await connect();
    const r = await c.callTool({ name: "marketing_inspect",
      arguments: { id: "nope/nothing" } });
    expect(r.isError).toBe(true);
    expect(json(r).error.code).toBe("unknown_id");
  });
  it("rejects input of the wrong shape", async () => {
    const c = await connect();
    const r = await c.callTool({ name: "marketing_export_effect",
      arguments: { id: "effect/tilt", colours: ["#000000"] } })
      .catch((e: unknown) => ({ isError: true, e }));
    expect(r.isError).toBe(true);
  });
});
