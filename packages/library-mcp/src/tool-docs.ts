// What each tool is for and what it takes, in one place: the server
// registers from it and every discovery file is written from it, so a
// tool cannot be described one way and behave another. Each input is a
// zod shape with a plain description; the JSON Schema an agent reads
// is made from the same shape the server checks.
import { z } from "zod";
import { MARKETING_CLIENTS } from "./clients";
import { MARKETING_TUNING as T } from "./export";
import { MARKETING_KINDS } from "./types";

const kind = z.enum(MARKETING_KINDS as [string, ...string[]]);
const hex = z.array(z.string()).min(2).max(6).describe("Brand colours "
  + "as #rrggbb, 2 to 6, ground first, then body and light colours.");
const format = z.enum(["html", "react", "svelte"]).optional().describe(
  "Output format; html by default. react and svelte only when "
  + "marketing_library_status lists them under exportFormats.");
const page = {
  offset: z.number().int().min(0).optional().describe("Items to skip; "
    + "0 by default. Use the next offset from the last page."),
  limit: z.number().int().min(1).max(100).optional().describe("Items "
    + "to return, 1 to 100; 25 for browse, 10 for search.") };
const look = {
  elementId: z.string().optional().describe("Id of the element the "
    + "effect fills; a generated one when absent."),
  atlas: z.string().optional().describe("URL of the picture atlas for "
    + "effects whose controls list atlas; drawn plates when absent."),
  poster: z.string().optional().describe("URL of a still shown while "
    + "the effect loads or when motion is reduced."),
  scrollRate: z.number().min(T.scrollRate.min).max(T.scrollRate.max)
    .optional().describe(`${T.scrollRate.detail} ${T.scrollRate.min} to `
      + `${T.scrollRate.max}, step ${T.scrollRate.step}, default `
      + `${T.scrollRate.default}.`),
  maxDpr: z.number().min(T.maxDpr.min).max(T.maxDpr.max).optional()
    .describe(`${T.maxDpr.detail} ${T.maxDpr.min} to ${T.maxDpr.max}, `
      + `step ${T.maxDpr.step}, default ${T.maxDpr.default}.`) };
const id = z.string().describe("Item id from marketing_search or "
  + "marketing_browse, for example effect/orb.");

export type MarketingToolDoc = { name: string; description: string;
  shape: z.ZodRawShape };

export const MARKETING_TOOL_DOCS: readonly MarketingToolDoc[] = [
  { name: "marketing_library_status", shape: {},
    description: "Counts of what the library holds, the export formats "
      + "offered now, and quota: none, nothing counts against a limit." },
  { name: "marketing_browse", shape: { kind: kind.optional().describe(
    "effect, library, sound or design. Omit to see every kind with "
    + "its count."), ...page },
  description: "List the library by kind (effect, library, sound, "
      + "design). With no kind, shows the kinds and counts." },
  { name: "marketing_search", shape: {
    brand: z.string().optional().describe("Brand or sector words, for "
      + "example Dubai dental clinic."),
    stack: z.array(z.string()).optional().describe("Stacks wanted: "
      + "html, react, svelte, webgl, three."),
    mood: z.array(z.string()).optional().describe("Feelings wanted: "
      + "calm, bold, dark, premium, playful and so on."),
    quality: z.enum(["light", "standard", "rich"]).optional().describe(
      "Heaviest weight allowed: light, standard or rich."),
    text: z.string().optional().describe("Free words that must show up "
      + "in the item."),
    kinds: z.array(kind).optional().describe("Only these kinds."),
    ...page },
  description: "Rank the library against a brief: brand words, stack, "
      + "mood, quality (light, standard, rich) and free text. Plain "
      + "scoring, no model; the same brief gives the same order." },
  { name: "marketing_inspect", shape: { id },
    description: "Details of one item by id, with how to get its code "
      + "or text. For an effect, its controls with their ranges." },
  { name: "marketing_export_effect", shape: { id, colours: hex, format,
    ...look },
  description: "Export a live effect in brand colours as a "
      + "self-contained snippet: html, plus react or svelte when "
      + "offered." },
  { name: "marketing_read_entry", shape: { id },
    description: "Full text of a web technique entry, a sound note or a "
      + "design guide." },
  { name: "marketing_design_md", shape: { identity: z.record(z.string(),
    z.unknown()).describe("The signed brand identity object of "
      + "packages/brand-kit (strict): name, slug, palette (2 or more "
      + "colours), ink, paper, mark, wordmark, clearSpace, minSize, "
      + "lockups, contrast pairs, pngWidths, and optionally type and "
      + "story. A refusal names each field that is wrong."),
  space: z.number().optional().describe("Base spacing step in pixels."),
  radius: z.array(z.number()).optional().describe("Radius steps in "
    + "pixels, smallest first.") },
  description: "Write a DESIGN.md from a signed brand identity object." },
  { name: "marketing_copy_prompt", shape: { id,
    colours: hex.optional(), format, ...look,
    task: z.string().max(2000).optional().describe("What to ask the "
      + "outside tool to do with it; a sensible default when absent.") },
  description: "Write the current setup of one item in plain words, "
      + "with its code, ready to paste into an outside AI tool. An "
      + "effect needs colours." },
  { name: "marketing_setup_guide", shape: {
    client: z.enum(MARKETING_CLIENTS).optional().describe("One client; "
      + "all eight when absent."),
    url: z.string().url().optional().describe("Address of the HTTP "
      + "endpoint, ending in /mcp."),
    token: z.boolean().optional().describe("True when the endpoint "
      + "asks for a bearer token."),
    stdio: z.boolean().optional().describe("Start the server from a "
      + "checkout instead of calling an address.") },
  description: "How to connect this server from ChatGPT, Claude, Claude "
      + "Code, Codex, Cursor, Gemini CLI, VS Code or Windsurf: where "
      + "the setting lives and the exact text." },
];

export const MARKETING_TOOL_NAMES = MARKETING_TOOL_DOCS.map(
  (t) => t.name);
export const marketingToolDoc = (name: string): MarketingToolDoc => {
  const d = MARKETING_TOOL_DOCS.find((t) => t.name === name);
  if (!d) throw new Error(`no tool doc for ${name}`);
  return d;
};

export type MarketingToolInput = { name: string; required: boolean;
  type: string; detail: string; allowed?: unknown[] };

/** The inputs of a tool, read from its schema, for the guides. */
export function marketingToolInputs(t: MarketingToolDoc):
  MarketingToolInput[] {
  const j = z.toJSONSchema(z.object(t.shape)) as { required?: string[];
    properties: Record<string, { type?: string; description?: string;
      enum?: unknown[]; items?: { type?: string; enum?: unknown[] } }> };
  return Object.entries(j.properties).map(([name, p]) => {
    const allowed = p.enum ?? p.items?.enum;
    return { name, required: (j.required ?? []).includes(name),
      type: p.type === "array" ? `${p.items?.type ?? "any"}[]`
        : (p.type ?? "any"), detail: p.description ?? "",
      ...(allowed ? { allowed } : {}) };
  });
}

/** The compact form for lists: name, with ? when optional. */
export const marketingToolSignature = (t: MarketingToolDoc) =>
  `${t.name}(${marketingToolInputs(t).map(
    (i) => i.name + (i.required ? "" : "?")).join(", ")})`;

/** What the server tells an agent when it connects (MCP instructions). */
export const MARKETING_INSTRUCTIONS = [
  "Marketing library: live effects, web technique notes, sound notes "
    + "and DESIGN.md. Everything is free and read-only.",
  "Work in this order: marketing_search (or marketing_browse) to find "
    + "ids such as effect/orb; marketing_inspect for an effect's controls "
    + "and the export formats offered now; marketing_export_effect with "
    + "brand colours (ground first); marketing_copy_prompt to hand the "
    + "setup to another tool.",
  "marketing_library_status lists the words search understands (moods, "
    + "stacks) and the export formats offered now; react and svelte "
    + "appear there only when the shader package offers them.",
  "Search scores by adding points for words in the title, tags and "
    + "summary, matching moods, matching stack and a weight at or "
    + "below the quality ceiling; the same brief gives the same order.",
  "Lists return total and nextOffset (null on the last page). A "
    + "refusal is an error result with {error: {code, message, hint}}.",
].join("\n");
