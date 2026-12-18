// The MCP server: nine tools over the library, stdio or HTTP.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { marketingBuildCatalogue, type MarketingCatalogue }
  from "./catalogue";
import { MARKETING_CLIENTS, marketingAllSetups, marketingClientSetup }
  from "./clients";
import { marketingBrowse, marketingDesign, marketingExport,
  marketingInspect, marketingReadEntry, marketingSearch,
  marketingStatus } from "./handlers";
import { marketingCopyPrompt } from "./prompt";
import { marketingToolDoc } from "./tool-docs";
import { MARKETING_KINDS } from "./types";

const kind = z.enum(MARKETING_KINDS as [string, ...string[]]);
const page = { offset: z.number().int().min(0).optional(),
  limit: z.number().int().min(1).max(100).optional() };
const look = { elementId: z.string().optional(),
  atlas: z.string().optional(), poster: z.string().optional() };
const format = z.enum(["html", "react", "svelte"]).optional();

/** Wrap a handler result as MCP content; a refusal is an error result. */
function reply(r: { ok: boolean }) {
  return { content: [{ type: "text" as const,
    text: JSON.stringify(r, null, 2) }], ...(r.ok ? {} : { isError: true }) };
}

export function marketingCreateServer(
  cat: MarketingCatalogue = marketingBuildCatalogue()): McpServer {
  const s = new McpServer({ name: "marketing-library", version: "0.2.0" });
  const ro = { readOnlyHint: true, openWorldHint: false };
  const add = <T extends z.ZodRawShape>(name: string, inputSchema: T,
    run: (a: z.infer<z.ZodObject<T>>) => { ok: boolean }) =>
    s.registerTool(name, { description: marketingToolDoc(name)
      .description, annotations: ro, inputSchema },
    ((a: z.infer<z.ZodObject<T>>) => reply(run(a))) as never);
  add("marketing_library_status", {}, () => marketingStatus(cat));
  add("marketing_browse", { kind: kind.optional(), ...page },
    (a) => marketingBrowse(cat, a as never));
  add("marketing_search", { brand: z.string().optional(),
    stack: z.array(z.string()).optional(),
    mood: z.array(z.string()).optional(),
    quality: z.enum(["light", "standard", "rich"]).optional(),
    text: z.string().optional(), kinds: z.array(kind).optional(),
    ...page }, (a) => marketingSearch(cat, a as never));
  add("marketing_inspect", { id: z.string() },
    (a) => marketingInspect(cat, a.id));
  add("marketing_export_effect", { id: z.string(),
    colours: z.array(z.string()).min(2).max(6), format, ...look },
  (a) => marketingExport(cat, a as never));
  add("marketing_read_entry", { id: z.string() },
    (a) => marketingReadEntry(cat, a.id));
  add("marketing_design_md", { identity: z.record(z.string(),
    z.unknown()), space: z.number().optional(),
  radius: z.array(z.number()).optional() },
  (a) => marketingDesign(a as never));
  add("marketing_copy_prompt", { id: z.string(),
    colours: z.array(z.string()).min(2).max(6).optional(), format,
    ...look, task: z.string().max(2000).optional() },
  (a) => marketingCopyPrompt(cat, a as never));
  add("marketing_setup_guide", { client: z.enum(MARKETING_CLIENTS)
    .optional(), url: z.string().url().optional(),
  token: z.boolean().optional(), stdio: z.boolean().optional() },
  (a) => ({ ok: true, setups: a.client ? [marketingClientSetup(
    a.client, a)] : marketingAllSetups(a) }));
  return s;
}
