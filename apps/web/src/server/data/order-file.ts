// The client's website order file as the web app reads it.
import fs from "node:fs";
import path from "node:path";

type Env = Record<string, string | undefined>;
export type Order = { client?: string; job?: string; jobNumber?: string;
  picks?: unknown[]; motion?: { motion?: "live-3d" | "film" | "made-3d" };
  signed?: string[]; filmScript?: { n: number; text: string;
    approved: boolean; change?: string } };

/** The repository root: named by the environment, else the working
 * folder or the one above it that holds the flow's tools. */
export const repo = (env: Env) => [env["MARKETING_REPO_ROOT"], process.cwd(),
  path.resolve(process.cwd(), ".."), path.resolve(process.cwd(), "../..")]
  .find((d) => d && fs.existsSync(path.join(d,
    "tools/lib/visual-flow-moves.mjs"))) ?? process.cwd();

const fileOf = (env: Env, client: string) => env["MARKETING_ORDERS_DIR"]
  ? path.resolve(env["MARKETING_ORDERS_DIR"], client, "order.json") : null;

/** The client's order file, when it is the job's own. */
export function orderOf(env: Env, client: string, job: string) {
  const f = fileOf(env, client);
  if (!f || !fs.existsSync(f)) return null;
  let o: Order;
  try { o = JSON.parse(fs.readFileSync(f, "utf8")) as Order; }
  catch { return null; } // an unreadable file is no order: a refusal
  return o.jobNumber === job ? { f, o } : null;
}
