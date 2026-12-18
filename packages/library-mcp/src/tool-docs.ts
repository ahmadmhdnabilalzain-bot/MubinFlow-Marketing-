// What each tool is for and what it takes, in one place: the server
// registers from it and every discovery file is written from it, so a
// tool cannot be described one way and behave another.
export type MarketingToolDoc = { name: string; description: string;
  inputs: string[] };

export const MARKETING_TOOL_DOCS: readonly MarketingToolDoc[] = [
  { name: "marketing_library_status", inputs: [],
    description: "Counts of what the library holds, the export formats "
      + "offered now, and billing (none: no quota, no paid model call)." },
  { name: "marketing_browse", inputs: ["kind?", "offset?", "limit?"],
    description: "List the library by kind (effect, library, sound, "
      + "design). With no kind, shows the kinds and counts." },
  { name: "marketing_search", inputs: ["brand?", "stack?", "mood?",
    "quality?", "text?", "kinds?", "offset?", "limit?"],
  description: "Rank the library against a brief: brand words, stack, "
      + "mood, quality (light, standard, rich) and free text. Plain "
      + "scoring, no model." },
  { name: "marketing_inspect", inputs: ["id"],
    description: "Details of one item by id, with how to get its code "
      + "or text." },
  { name: "marketing_export_effect", inputs: ["id", "colours", "format?",
    "elementId?", "atlas?", "poster?"],
  description: "Export a live effect in brand colours as a "
      + "self-contained snippet: html, plus react or svelte when "
      + "offered." },
  { name: "marketing_read_entry", inputs: ["id"],
    description: "Full text of a web technique entry, a sound note or a "
      + "design guide." },
  { name: "marketing_design_md", inputs: ["identity", "space?",
    "radius?"], description: "Write a DESIGN.md from a signed brand "
      + "identity object." },
  { name: "marketing_copy_prompt", inputs: ["id", "colours?", "format?",
    "elementId?", "atlas?", "poster?", "task?"],
  description: "Write the current setup of one item in plain words, "
      + "with its code, ready to paste into an outside AI tool." },
  { name: "marketing_setup_guide", inputs: ["client?", "url?", "token?",
    "stdio?"], description: "How to connect this server from ChatGPT, "
      + "Claude, Claude Code, Codex, Cursor, Gemini CLI, VS Code or "
      + "Windsurf: where the setting lives and the exact text." },
];

export const MARKETING_TOOL_NAMES = MARKETING_TOOL_DOCS.map(
  (t) => t.name);
export const marketingToolDoc = (name: string): MarketingToolDoc => {
  const d = MARKETING_TOOL_DOCS.find((t) => t.name === name);
  if (!d) throw new Error(`no tool doc for ${name}`);
  return d;
};
