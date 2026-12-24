import { describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { MARKETING_CLIENTS, MARKETING_TOOL_DOCS, marketingApiCatalog,
  marketingAuthMetadata, marketingBuildCatalogue, marketingCreateServer,
  marketingHubMarkdown, marketingLlmsCatalog, marketingLlmsFull,
  marketingLlmsTxt,
  marketingMcpManifest, marketingOpenSource, marketingRobots,
  marketingToolInputs, marketingToolSignature,
  marketingSitemap, type MarketingSite } from "../src";

const cat = marketingBuildCatalogue();
const open: MarketingSite = { baseUrl: "https://a.test/", auth: "none" };
const tok: MarketingSite = { baseUrl: "https://a.test", auth: "bearer" };

async function listed() {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await marketingCreateServer(cat).connect(b);
  const c = new Client({ name: "t", version: "0" });
  await c.connect(a);
  return (await c.listTools()).tools;
}

describe("discovery files", () => {
  it("manifest lists exactly the tools the server serves", async () => {
    const served = await listed();
    const m = marketingMcpManifest(open);
    expect(m.tools.map((t) => t.name).sort()).toEqual(
      served.map((t) => t.name).sort());
    for (const t of served) {
      const doc = MARKETING_TOOL_DOCS.find((d) => d.name === t.name)!;
      expect(t.description).toBe(doc.description);
      const props = Object.keys(t.inputSchema.properties ?? {});
      const listed = marketingToolInputs(doc);
      expect(props.sort()).toEqual(listed.map((i) => i.name).sort());
      expect([...(t.inputSchema.required ?? [])].sort()).toEqual(
        listed.filter((i) => i.required).map((i) => i.name).sort());
      for (const i of listed) expect(i.detail.length, `${t.name}.${
        i.name}`).toBeGreaterThan(10);
      const m = marketingMcpManifest(open).tools.find(
        (x) => x.name === t.name)!;
      expect(m.inputs).toEqual(listed);
    }
  });
  it("manifest points at the endpoint and every client page", () => {
    const m = marketingMcpManifest(open);
    expect(m.transport.url).toBe("https://a.test/mcp");
    expect(Object.keys(m.setup)).toEqual([...MARKETING_CLIENTS]);
    expect(m.authentication.type).toBe("none");
    expect(marketingMcpManifest(tok).authentication.type).toBe("bearer");
  });
  it("api catalogue is a linkset naming the endpoint and registry", () => {
    const l = marketingApiCatalog(open).linkset[0]!;
    expect(l.item.map((i) => i.href)).toEqual(["https://a.test/mcp",
      "https://a.test/r/registry.json"]);
    expect(l.related.map((i) => i.href)).toContain(
      "https://a.test/llms-catalog.txt");
  });
  it("sign-in metadata says bearer or open, and no OAuth server", () => {
    expect(marketingAuthMetadata(tok).bearer_methods_supported)
      .toEqual(["header"]);
    expect(marketingAuthMetadata(open).bearer_methods_supported)
      .toEqual([]);
    expect(marketingAuthMetadata(tok).authorization_servers).toEqual([]);
  });
  it("robots names the sitemap; the sitemap lists every item", () => {
    const r = marketingRobots(open);
    expect(r).toContain("Sitemap: https://a.test/sitemap.xml");
    expect(r).toContain("User-agent: ClaudeBot");
    expect(r).not.toContain("Disallow");
    const x = marketingSitemap(open, cat);
    expect((x.match(/<loc>/g) ?? []).length).toBeGreaterThan(
      cat.items.length + 8);
    expect(x).toContain("<loc>https://a.test/r/effect-beams.json</loc>");
    expect(x).toContain("<loc>https://a.test/mcp/claude-code</loc>");
  });
  it("llms files name every tool and every catalogue item", () => {
    const t = marketingLlmsTxt(tok, cat);
    for (const d of MARKETING_TOOL_DOCS) expect(t).toContain(d.name);
    expect(t).toContain("bearer token");
    const full = marketingLlmsFull(open, cat);
    for (const d of MARKETING_TOOL_DOCS) {
      expect(full).toContain(`### ${marketingToolSignature(d)}`);
    }
    const ids = marketingLlmsCatalog(open, cat);
    for (const i of cat.items) expect(ids).toContain(`- ${i.id} (`);
  });
  it("llms.txt counts what is held and names real ids", () => {
    const t = marketingLlmsTxt(open, cat);
    expect(t).toMatch(/- \d+ effect items/);
    expect(t).toContain("effect/");
    expect(t).toContain("Quota: none");
  });
  it("the catalogue is in sections, with every item installable", () => {
    const t = marketingLlmsCatalog(open, cat);
    for (const k of ["effect", "library", "sound", "design"]) {
      expect(t).toContain(`## ${k}:`);
    }
    expect(t).toContain("Weight tells what an item costs");
    expect(t).toContain("npx shadcn@latest add https://a.test/r/"
      + "effect-beams.json");
  });
  it("the hub shows every client's text and real results", () => {
    const h = marketingHubMarkdown(open, cat);
    for (const c of MARKETING_CLIENTS) {
      expect(h).toContain(`/mcp/${c})`);
    }
    expect(h).toContain("claude mcp add --transport http");
    expect(h).toMatch(/Result: \d+ matches, best effect\//);
    expect(h).toContain("## If something fails");
  });
  it("open-source page has the install command and the checklist", () => {
    const o = marketingOpenSource(open);
    expect(o).toContain("npx shadcn@latest add https://a.test/r/<name>"
      + ".json");
    expect((o.match(/^\d+\. /gm) ?? [])).toHaveLength(12);
  });
});
