// The outside programs a live order needs (tools/lib/outside-tools.mjs):
// a host that lacks one holds the website order and tells the team by
// name, so nothing fails or goes out unchecked. LanguageTool is started
// here, beside the host, when ARABIC_TOOLS_DIR says where it is.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export type HoldHost = { time: Pick<ProdHost["time"], "iso">;
  alerts: Pick<ProdHost["alerts"], "book">; db?: ProdHost["db"] };

/** Whose orders are held now, so the step of every minute asks again;
 * each service's hold is its own. */
export async function noteHeld(h: HoldHost, client: string, service: string,
  waits: boolean) {
  if (!h.db) return;
  const r = pgRecords(h.db, h.time.iso), key = `${client}/${service}`;
  const was = await r.get<{ waits: boolean }>("tool-wait", key);
  if ((was?.waits ?? false) !== waits) {
    await r.put("tool-wait", key, { waits });
  }
}
type Env = Record<string, string | undefined>;
type Missing = (env: Env) => Promise<{ tool: string }[]>;

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

/** The order types and parts whose tools are asked for. */
export const TOOL_SERVICES = ["website", "social", "logo", "ads", "video",
  "brand-kit"];

const missingFor = (service: string): Missing => async (env) => (await lib(
  "outside-tools.mjs")).missingOutside({ env, service });

const waits = (service: string) => service === "video"
  ? "no video final is made" : `${service} orders wait`;

/** Null when the work may run; else why it waits. Each tool raises one
 * alert a day. Only a host that says it must have them is asked. */
export async function toolsHold(h: HoldHost, service: string,
  env: Env = process.env, missing: Missing = missingFor(service)):
Promise<string | null> {
  if (env["MARKETING_OUTSIDE_TOOLS"] !== "required") return null;
  const lacking = await missing(env);
  if (lacking.length === 0) return null;
  const at = h.time.iso();
  for (const { tool } of lacking) {
    const id = `tool-missing:${service}:${tool}:${at.slice(0, 10)}`;
    if (await h.alerts.book.get(id)) continue;
    await h.alerts.book.put({ id, rule: "tool-missing", client: null,
      agent: "operations-manager",
      severity: "critical", subject: tool, raisedAt: at, sends: {},
      message: `This host lacks ${tool}: ${waits(service)}.` });
  }
  return `missing-tool: this host lacks ${lacking.map((m) => m.tool)
    .join(", ")}; ${waits(service)}`;
}

/** An order job's port that lists no order while a tool its steps spawn
 * is missing: the orders wait and the client is told nothing. */
export function holdOrders<P extends { orders(c: string):
Promise<string[]> }>(h: HoldHost, service: string, port: P,
  env: Env = process.env, missing?: Missing): P {
  return { ...port, orders: async (c: string) => {
    const list = await port.orders(c);
    const held = list.length > 0
      && await toolsHold(h, service, env, missing) !== null;
    await noteHeld(h, c, service, held);
    return held ? [] : list;
  } };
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
