// The MCP server: nine tools over the library, stdio or HTTP.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { marketingBuildCatalogue, type MarketingCatalogue }
  from "./catalogue";
import { marketingAllSetups, marketingClientSetup,
  type MarketingClient } from "./clients";
import { marketingBrowse, marketingDesign, marketingExport,
  marketingInspect, marketingReadEntry, marketingSearch,
  marketingStatus } from "./handlers";
import { marketingCopyPrompt } from "./prompt";
import { MARKETING_INSTRUCTIONS, marketingToolDoc }
  from "./tool-docs";

/** Wrap a handler result as MCP content; a refusal is an error result. */
function reply(r: { ok: boolean }) {
  return { content: [{ type: "text" as const,
    text: JSON.stringify(r, null, 2) }], ...(r.ok ? {} : { isError: true }) };
}

export function marketingCreateServer(
  cat: MarketingCatalogue = marketingBuildCatalogue()): McpServer {
  const s = new McpServer({ name: "marketing-library", version: "0.2.0" },
    { instructions: MARKETING_INSTRUCTIONS });
  const ro = { readOnlyHint: true, openWorldHint: false };
  // The shape is checked by the SDK before `run` sees the arguments.
  const add = (name: string, run: (a: never) => { ok: boolean }) => {
    const d = marketingToolDoc(name);
    s.registerTool(name, { description: d.description, annotations: ro,
      inputSchema: d.shape }, ((a: never) => reply(run(a))) as never);
  };
  add("marketing_library_status", () => marketingStatus(cat));
  add("marketing_browse", (a) => marketingBrowse(cat, a));
  add("marketing_search", (a) => marketingSearch(cat, a));
  add("marketing_inspect", (a: { id: string }) =>
    marketingInspect(cat, a.id));
  add("marketing_export_effect", (a) => marketingExport(cat, a));
  add("marketing_read_entry", (a: { id: string }) =>
    marketingReadEntry(cat, a.id));
  add("marketing_design_md", (a) => marketingDesign(a));
  add("marketing_copy_prompt", (a) => marketingCopyPrompt(cat, a));
  add("marketing_setup_guide", (a: { client?: MarketingClient;
    url?: string; token?: boolean; stdio?: boolean }) => ({ ok: true,
    setups: a.client ? [marketingClientSetup(a.client, a)]
      : marketingAllSetups(a) }));
  return s;
}
