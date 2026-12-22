// The outside programs a live order needs (tools/lib/outside-tools.mjs):
// a host that lacks one holds the website order and tells the team by
// name, so nothing fails or goes out unchecked. LanguageTool is started
// here, beside the host, when ARABIC_TOOLS_DIR says where it is.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProdHost } from "./build";

export type HoldHost = { time: Pick<ProdHost["time"], "iso">;
  alerts: Pick<ProdHost["alerts"], "book"> };
type Env = Record<string, string | undefined>;
type Missing = (env: Env) => Promise<{ tool: string }[]>;

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

const websiteMissing: Missing = async (env) => (await lib(
  "outside-tools.mjs")).missingOutside({ env, service: "website" });

/** Null when the order may run; else why it waits. Each tool raises one
 * alert a day. Only a host that says it must have them is asked. */
export async function toolsHold(h: HoldHost, env: Env = process.env,
  missing: Missing = websiteMissing): Promise<string | null> {
  if (env["MARKETING_OUTSIDE_TOOLS"] !== "required") return null;
  const lacking = await missing(env);
  if (lacking.length === 0) return null;
  const at = h.time.iso();
  for (const { tool } of lacking) {
    const id = `tool-missing:${tool}:${at.slice(0, 10)}`;
    if (await h.alerts.book.get(id)) continue;
    await h.alerts.book.put({ id, rule: "tool-missing", client: null,
      severity: "critical", subject: tool, raisedAt: at, sends: {},
      message: `This host lacks ${tool}; website orders wait for it.` });
  }
  return `missing-tool: this host lacks ${lacking.map((m) => m.tool)
    .join(", ")}; the order waits`;
}

/** Starts LanguageTool and waits until it answers, so no Arabic work is
 * taken before; `stop` ends it. A host with no folder set starts none. */
export async function startArabicTools(env: Env = process.env,
  log: (l: string) => void = console.log):
Promise<{ stop(): Promise<void> }> {
  const dir = env["ARABIC_TOOLS_DIR"];
  if (!dir) return { stop: async () => undefined };
  const { superviseLanguageTool } = await lib("languagetool-server.mjs");
  const lt = superviseLanguageTool({ dir, log,
    heapMb: Number(env["LANGUAGETOOL_HEAP_MB"] ?? 768) });
  if (!await lt.ready()) log("languagetool: not answering yet; website "
    + "orders wait for it");
  return lt;
}
