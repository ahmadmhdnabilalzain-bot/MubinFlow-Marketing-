// The MCP server: seven tools over the library, stdio or in memory.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { marketingBuildCatalogue, type MarketingCatalogue }
  from "./catalogue";
import { marketingBrowse, marketingDesign, marketingExport,
  marketingInspect, marketingReadEntry, marketingSearch,
  marketingStatus } from "./handlers";
import { MARKETING_KINDS } from "./types";

export const MARKETING_TOOL_NAMES = ["marketing_library_status",
  "marketing_browse", "marketing_search", "marketing_inspect",
  "marketing_export_effect", "marketing_read_entry",
  "marketing_design_md"] as const;

const kind = z.enum(MARKETING_KINDS as [string, ...string[]]);
const page = { offset: z.number().int().min(0).optional(),
  limit: z.number().int().min(1).max(100).optional() };

/** Wrap a handler result as MCP content; a refusal is an error result. */
function reply(r: { ok: boolean }) {
  return { content: [{ type: "text" as const,
    text: JSON.stringify(r, null, 2) }], ...(r.ok ? {} : { isError: true }) };
}

export function marketingCreateServer(
  cat: MarketingCatalogue = marketingBuildCatalogue()): McpServer {
  const s = new McpServer({ name: "marketing-library", version: "0.1.0" });
  const ro = { readOnlyHint: true, openWorldHint: false };
  s.registerTool("marketing_library_status", { description: "Counts of "
    + "what the library holds, the export formats offered now, and "
    + "billing (none).", annotations: ro }, () => reply(
    marketingStatus(cat)));
  s.registerTool("marketing_browse", { description: "List the library "
    + "by kind (effect, library, sound, design). With no kind, shows "
    + "the kinds and counts.", annotations: ro,
  inputSchema: { kind: kind.optional(), ...page } },
  (a) => reply(marketingBrowse(cat, a as never)));
  s.registerTool("marketing_search", { description: "Rank the library "
    + "against a brief: brand words, stack, mood, quality "
    + "(light, standard, rich) and free text. Plain scoring, no model.",
  annotations: ro, inputSchema: { brand: z.string().optional(),
    stack: z.array(z.string()).optional(),
    mood: z.array(z.string()).optional(),
    quality: z.enum(["light", "standard", "rich"]).optional(),
    text: z.string().optional(),
    kinds: z.array(kind).optional(), ...page } },
  (a) => reply(marketingSearch(cat, a as never)));
  s.registerTool("marketing_inspect", { description: "Details of one "
    + "item by id, with how to get its code or text.", annotations: ro,
  inputSchema: { id: z.string() } },
  (a) => reply(marketingInspect(cat, a.id)));
  s.registerTool("marketing_export_effect", { description: "Export a "
    + "live effect in brand colours as a self-contained snippet: html, "
    + "plus react or svelte when offered.", annotations: ro,
  inputSchema: { id: z.string(),
    colours: z.array(z.string()).min(2).max(6),
    format: z.enum(["html", "react", "svelte"]).optional(),
    elementId: z.string().optional(), atlas: z.string().optional(),
    poster: z.string().optional() } },
  (a) => reply(marketingExport(cat, a as never)));
  s.registerTool("marketing_read_entry", { description: "Full text of a "
    + "web technique entry, a sound note or a design guide.",
  annotations: ro, inputSchema: { id: z.string() } },
  (a) => reply(marketingReadEntry(cat, a.id)));
  s.registerTool("marketing_design_md", { description: "Write a "
    + "DESIGN.md from a signed brand identity object.", annotations: ro,
  inputSchema: { identity: z.record(z.string(), z.unknown()),
    space: z.number().optional(),
    radius: z.array(z.number()).optional() } },
  (a) => reply(marketingDesign(a as never)));
  return s;
}
