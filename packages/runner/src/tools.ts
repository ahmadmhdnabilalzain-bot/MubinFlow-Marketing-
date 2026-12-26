// The agent's tools: exactly those its file enables. Every call goes
// through `makeDispatch`, which refuses any other name, forwards a
// custom tool to the tool host, and records each call.
import type { MarketingToolName } from "@payroll/contract";
import type { MarketingToolHost } from "@payroll/marketing/marketing";
import type { AgentFile } from "./definition";
import { compactSchema } from "./schema-compact";
import { asData } from "./prompt";
import { scrub, scrubText } from "./scrub";
import type { RunEvent, SessionTool, ToolReply } from "./types";

/** The tools the model is shown: its custom tools by name,
 * description and schema. `only`: the names of the custom tools of this
 * step (`toolNamesFor`); none given, all the file lists. A custom tool's
 * schema is written without its repeats (`compactSchema`), and the order
 * is the file's, the same each turn. */
export function sessionTools(a: AgentFile, only?: readonly string[]):
  SessionTool[] {
  return a.custom.filter((c) => !only || only.includes(c.name))
    .map((c) => ({ name: c.name, description: c.description,
      inputSchema: compactSchema(c.inputSchema) }));
}

/** The web tools the file enables, handled by the vendor client. */
export function nativeTools(a: AgentFile): ("web_search" | "web_fetch")[] {
  return a.builtIn.filter((n): n is "web_search" | "web_fetch" =>
    n === "web_search" || n === "web_fetch");
}

type Deps = {
  agent: AgentFile;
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

/** The one door from the model's call to anything. */
export function makeDispatch(d: Deps) {
  const listed = new Set(sessionTools(d.agent, d.only).map((t) => t.name));
  let id = 0;
  return async (name: string, input: unknown): Promise<ToolReply> => {
    const t0 = Date.now();
    id += 1;
    const base = { kind: "tool" as const, at: d.now(), id, name,
      input: scrub(input) };
    const done = (answer: string, accepted: boolean, extra: {
      refusal?: string; images?: string[] } = {}) =>
      d.record({ ...base, answer: scrubText(answer), accepted,
        ms: Date.now() - t0, images: extra.images ?? [],
        ...(extra.refusal ? { refusal: extra.refusal } : {}) });
    if (!listed.has(name)) {
      const msg = `${name} is not one of your tools`;
      done(msg, false, { refusal: "not-listed" });
      return { text: asData("host", msg), images: [] };
    }
    const c = await custom(d, name, input);
    done(c.reply.text, c.accepted, { images: c.reply.images
      .map((x) => x.path), ...(c.refusal ? { refusal: c.refusal } : {}) });
    return c.reply;
  };
}
