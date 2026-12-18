// Reads an agent's definition file: the front matter the platform
// takes, and the body that is its system prompt.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const BUILT_IN = ["read", "glob", "grep", "web_search", "web_fetch"];

const Custom = z.object({
  type: z.literal("custom"), name: z.string().min(1),
  description: z.string(),
  input_schema: z.record(z.string(), z.unknown()),
});
const Toolset = z.object({
  type: z.literal("agent_toolset_20260401"),
  configs: z.array(z.object({ name: z.string(),
    enabled: z.boolean() })),
});
const Front = z.object({
  name: z.string().min(1), description: z.string(),
  model: z.string().min(1), skills: z.array(z.string()).min(1),
  tools: z.array(z.union([Toolset, Custom])),
});

/** A pack the agent lists: its id and where it lies. */
export type AgentPack = { id: string; dir: string;
  /** Files of the pack closed to this run (LEDGER 4on), by path
   * inside the pack. */
  hide?: (rel: string) => boolean };

/** An agent's file, read. */
export type AgentFile = {
  id: string; name: string; description: string; model: string;
  packs: AgentPack[]; builtIn: string[];
  custom: { name: string; description: string;
    inputSchema: Record<string, unknown> }[];
  body: string;
};

/** Splits a file into its front matter text and its body. */
export function splitFront(text: string): { front: string; body: string } {
  const lines = text.split("\n");
  const end = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
  if (end < 0) throw new Error("the agent file has no front matter");
  return { front: lines.slice(1, end).join("\n"),
    body: lines.slice(end + 1).join("\n").replace(/^\n+/, "") };
}

/** Reads `agents/<id>/agent.md` under `root`; throws on a bad file. */
export function readAgentFile(root: string, id: string): AgentFile {
  const file = path.join(root, "agents", id, "agent.md");
  const { front, body } = splitFront(readFileSync(file, "utf8"));
  const f = Front.parse(parse(front));
  const packs = f.skills.map((s) => {
    const dir = path.resolve(path.dirname(file), s);
    return { id: path.basename(dir), dir };
  });
  const builtIn: string[] = [];
  const custom: AgentFile["custom"] = [];
  for (const t of f.tools) {
    if (t.type === "custom") {
      custom.push({ name: t.name, description: t.description,
        inputSchema: t.input_schema });
    } else {
      builtIn.push(...t.configs.filter((c) => c.enabled
        && BUILT_IN.includes(c.name)).map((c) => c.name));
    }
  }
  return { id, name: f.name, description: f.description,
    model: f.model, packs, builtIn, custom, body };
}
