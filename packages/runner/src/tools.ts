// The agent's tools: exactly those its file enables. Every call goes
// through `makeDispatch`, which refuses any other name, forwards a
// custom tool to the tool host, and records each call.
import type { MarketingToolName } from "@payroll/contract";
import type { MarketingToolHost } from "@payroll/marketing/marketing";
import type { AgentFile } from "./definition";
import { Knowledge, KnowledgeRefusal } from "./knowledge";
import { PackAccess, PackRefusal } from "./packs";
import { compactSchema } from "./schema-compact";
import { asData } from "./prompt";
import { CleanRefusal, refuseOld }
  from "../../../tools/lib/clean-door.mjs";
import { scrub, scrubText } from "./scrub";
import type { RunEvent, SessionTool, ToolReply } from "./types";

const str = (description: string) => ({ type: "string", description });
const int = (description: string) => ({ type: "integer", minimum: 1,
  description });
const obj = (properties: object, required: string[]) => ({
  type: "object", properties, required, additionalProperties: false });

const LOCAL: Record<string, SessionTool> = {
  read: { name: "read", description: "Read one file of one of your "
    + "skills, as `<skill>/<file>`. Read-only.",
  inputSchema: obj({ path: str("<skill>/<file>"),
    offset: int("first line, from 1"), limit: int("lines to read") },
  ["path"]) },
  glob: { name: "glob", description: "List files of your skills whose "
    + "`<skill>/<file>` path matches a glob, such as `uae-market/**/*.md`.",
  inputSchema: obj({ pattern: str("a glob") }, ["pattern"]) },
  knowledge_search: { name: "knowledge_search", description: "Ranked "
    + "search over the sections of your skills and your role file "
    + "(`my-role/role.md`: your artifacts, action classes, owner rules). "
    + "Ask in your own words: it finds the best sections by meaning, "
    + "not only by exact wording, and returns their file, lines and the "
    + "best lines. Then `read` the file before you rely on it. You may "
    + "search up to 3 times for one doubt: if the result says the match "
    + "is weak, ask again in other words (the name of the thing, its "
    + "purpose, the problem).",
  inputSchema: obj({ query: str("what you need to know, in words"),
    skill: str("a skill id, to search that skill only"),
    limit: int("sections to return, 1 to 8 (default 5)") }, ["query"]) },
  grep: { name: "grep", description: "Search the lines of your skills "
    + "for a regular expression, in one skill or all.",
  inputSchema: obj({ pattern: str("a regular expression"),
    skill: str("a skill id, to search that skill only") }, ["pattern"]) },
};

/** The tools the model is shown: local reads the file lists, then its
 * custom tools by name, description and schema. `only`: the names of
 * the custom tools of this step (`toolNamesFor`); none given, all the
 * file lists. A custom tool's schema is written without its repeats
 * (`compactSchema`), and the order is the file's, the same each turn. */
export function sessionTools(a: AgentFile, only?: readonly string[]):
  SessionTool[] {
  // knowledge_search is every agent's, whatever its file lists
  const local = ["read", "glob", "grep", "knowledge_search"].filter((n) =>
    n === "knowledge_search" || a.builtIn.includes(n))
    .map((n) => LOCAL[n] as SessionTool);
  const shown = a.custom.filter((c) => !only || only.includes(c.name));
  return [...local, ...shown.map((c) => ({ name: c.name,
    description: c.description,
    inputSchema: compactSchema(c.inputSchema) }))];
}

/** The web tools the file enables, handled by the vendor client. */
export function nativeTools(a: AgentFile): ("web_search" | "web_fetch")[] {
  return a.builtIn.filter((n): n is "web_search" | "web_fetch" =>
    n === "web_search" || n === "web_fetch");
}

type Deps = {
  agent: AgentFile; packs: PackAccess; knowledge: Knowledge;
  host: MarketingToolHost;
  /** The custom tools of this step; none given, all the file lists. */
  only?: readonly string[];
  now: () => string; record: (e: RunEvent) => void;
};

function imagesOf(output: unknown): ToolReply["images"] {
  const raw = (output as { images?: unknown } | null)?.images;
  if (!Array.isArray(raw)) return [];
  return raw.filter((i): i is { path: string; mediaType: string } =>
    typeof i?.path === "string" && /^image\/(png|jpeg|webp|gif)$/
      .test(i?.mediaType ?? "")).slice(0, 8);
}

async function custom(d: Deps, name: string, input: unknown):
  Promise<{ reply: ToolReply; accepted: boolean; refusal?: string }> {
  let r;
  try {
    r = await d.host.call(name as MarketingToolName, input);
  } catch (e) {
    // never silent: the reason is the call's record and the model's
    // answer (scrubbed like every answer is)
    const why = e instanceof Error ? e.message : String(e);
    r = { ok: false as const, code: "unavailable",
      message: `the tool host failed: ${why.slice(0, 200)}` };
  }
  if (!r.ok) {
    const body = { refused: true, code: r.code, message: r.message };
    return { accepted: false, refusal: `${r.code}: ${r.message}`,
      reply: { text: asData(name, JSON.stringify(body)), images: [] } };
  }
  return { accepted: true, reply: { images: imagesOf(r.output),
    text: asData(name, JSON.stringify({ ok: true, output: r.output })) } };
}

async function local(d: Deps, name: string, input: unknown):
  Promise<string> {
  const i = (input ?? {}) as Record<string, unknown>;
  const s = (k: string) => typeof i[k] === "string" ? i[k] as string
    : undefined;
  const n = (k: string) => typeof i[k] === "number" ? i[k] as number
    : undefined;
  // a clean step reads its own role file and no page of the old pool
  if (!(name === "read" && s("path")?.startsWith("my-role/"))) {
    refuseOld(`${name} ${s("path") ?? s("query") ?? s("pattern") ?? ""}`);
  }
  if (name === "read") {
    const p = s("path");
    if (!p) throw new PackRefusal("read needs a path");
    return d.packs.read(p, n("offset"), n("limit"));
  }
  if (name === "knowledge_search") {
    const q = s("query");
    if (!q || q.trim() === "") {
      throw new PackRefusal("knowledge_search needs a query");
    }
    return d.knowledge.searchRanked(q, s("skill"), n("limit"));
  }
  const pattern = s("pattern");
  if (!pattern) throw new PackRefusal(`${name} needs a pattern`);
  return (name === "glob" ? d.packs.glob(pattern)
    : d.packs.grep(pattern, s("skill"))).join("\n") || "(no match)";
}

/** The one door from the model's call to anything. */
export function makeDispatch(d: Deps) {
  const listed = new Set(sessionTools(d.agent, d.only).map((t) => t.name));
  const customNames = new Set(d.agent.custom.map((c) => c.name));
  let id = 0;
  return async (name: string, input: unknown): Promise<ToolReply> => {
    const t0 = Date.now();
    id += 1;
    const base = { kind: "tool" as const, at: d.now(), id, name,
      input: scrub(input) };
    const done = (answer: string, accepted: boolean, extra: {
      refusal?: string; images?: string[]; packFile?: string } = {}) =>
      d.record({ ...base, answer: scrubText(answer), accepted,
        ms: Date.now() - t0, images: extra.images ?? [],
        ...(extra.refusal ? { refusal: extra.refusal } : {}),
        ...(extra.packFile ? { packFile: extra.packFile } : {}) });
    if (!listed.has(name)) {
      const msg = `${name} is not one of your tools`;
      done(msg, false, { refusal: "not-listed" });
      return { text: asData("host", msg), images: [] };
    }
    if (customNames.has(name)) {
      const c = await custom(d, name, input);
      done(c.reply.text, c.accepted, { images: c.reply.images
        .map((x) => x.path), ...(c.refusal ? { refusal: c.refusal } : {}) });
      return c.reply;
    }
    try {
      const text = await local(d, name, input);
      const p = (input as { path?: string } | undefined)?.path;
      done(text, true, name === "read" && p ? { packFile: p } : {});
      return { text: asData(name, text), images: [] };
    } catch (e) {
      const msg = e instanceof PackRefusal || e instanceof KnowledgeRefusal
        || e instanceof CleanRefusal ? e.message : "the read failed";
      done(msg, false, { refusal: msg });
      return { text: asData(name, msg), images: [] };
    }
  };
}
