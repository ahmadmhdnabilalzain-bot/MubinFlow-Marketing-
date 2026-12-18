// The open-source page: what is free to install, read or fork, written
// from the live tool table and the plugin folder.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingSite } from "./discovery";
import { MARKETING_TOOL_DOCS } from "./tool-docs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../plugin");
const base = (s: MarketingSite) => s.baseUrl.replace(/\/$/, "");

export const marketingChecklist = () => readFileSync(
  path.join(PLUGIN, "agent-brief-checklist.md"), "utf8");

export function marketingOpenSource(s: MarketingSite): string {
  return ["# Open source", "", "Free code you can install, read or "
    + "fork. Nothing here needs an account.", "",
  "## Component registry", "Every effect installs with one command:",
  "```", `npx shadcn@latest add ${base(s)}/r/<name>.json`, "```",
  `The index is ${base(s)}/r/registry.json.`, "",
  "## MCP server and plugin", `${MARKETING_TOOL_DOCS.length} tools `
    + "over stdio or HTTP. The plugin folder (packages/library-mcp/"
    + "plugin) holds the server entry and the skill for Claude Code; "
    + "the same server entry works in Codex, Cursor, Gemini CLI, "
    + "VS Code and Windsurf (see /mcp/<client>).", "",
  "## Agent brief checklist", "Twelve points to give a coding agent "
    + "before it builds a page: /open-source#checklist.", "",
  "<a id=\"checklist\"></a>", marketingChecklist()].join("\n");
}
