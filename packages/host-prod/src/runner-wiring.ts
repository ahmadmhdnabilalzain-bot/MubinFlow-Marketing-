// The runner's wiring from the environment: what a host that starts it
// sets, named in docs/deploy/runner.md. Nothing here holds a value.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { filesIn, loadTools } from "./runner-orders";
import type { RunnerWiring } from "./runner-steps";

type Env = Record<string, string | undefined>;

/** The order rules' watch over order files (`MARKETING_ORDERS_DIR`,
 * `<dir>/<client>/order.json`), made by the flow's own wiring in
 * `tools/lib`; absent when the folder or the wiring is not there. */
async function ordersOf(h: ProdHost, env: Env) {
  const dir = env.MARKETING_ORDERS_DIR;
  if (!dir) return undefined;
  const file = path.resolve(import.meta.dirname,
    "../../../tools/lib/scheduler-wiring.mjs");
  if (!fs.existsSync(file)) return undefined;
  const w = await import(pathToFileURL(file).href) as { flowWatch(o: {
    store: unknown; records: unknown;
    files(c: string): Record<string, string> }): never };
  const files = (c: string) => {
    const f = path.resolve(dir, c, "order.json");
    return fs.existsSync(f) ? { [c]: f } : {};
  };
  return w.flowWatch({ store: h.ports.store,
    records: pgRecords(h.db, h.time.iso), files });
}

/** The app's own zip delivery, loaded from the app's source when the
 * app is there (the runner may run beside it). */
async function deliverOf(h: ProdHost): Promise<RunnerWiring["deliver"]> {
  const file = path.resolve(import.meta.dirname,
    "../../../apps/web/src/server/zip-deliver.ts");
  if (!fs.existsSync(file)) return undefined;
  const m = await import(pathToFileURL(file).href) as {
    deliverSiteZip(k: unknown, i: never): Promise<{ ok: boolean }> };
  return (i) => m.deliverSiteZip({ ports: { store: h.ports.store } },
    i as never);
}

/** The address of the support page, named in the note that asks what
 * the issue is (LEDGER 4rm): the app's origin and base path; none when
 * the origin is not set (the note then names no link). */
export function supportLinkOf(env: Env): string | undefined {
  const origin = env.APP_ORIGIN?.trim().replace(/\/+$/, "");
  if (!origin) return undefined;
  const raw = env.MARKETING_BASE_PATH;
  const base = raw === undefined ? "/marketing"
    : raw.trim().replace(/^\/+|\/+$/g, "");
  return `${origin}${base && !base.startsWith("/") ? "/" : ""}${base}`
    + "/support";
}

/** The order watch with the support page's address on it. */
export function withSupportLink<W extends object>(w: W, env: Env):
W & { supportLink?: string } {
  const supportLink = supportLinkOf(env);
  return supportLink ? Object.assign(w, { supportLink }) : w;
}

export async function wiringOf(h: ProdHost, env: Env = process.env):
Promise<RunnerWiring> {
  const orders = await ordersOf(h, env).catch(() => undefined);
  const tools = env.MARKETING_ORDERS_DIR ? await loadTools()
    .catch(() => null) : null;
  const deliver = tools ? await deliverOf(h).catch(() => undefined)
    : undefined;
  return { env,
    ...(tools ? { order: { files: filesIn(env.MARKETING_ORDERS_DIR!),
      tools } } : {}),
    ...(deliver ? { deliver } : {}),
    ...(env.MARKETING_BUILDS_DIR ? { builds: env.MARKETING_BUILDS_DIR }
      : {}),
    ...(env.MARKETING_HOST_IP ? { hostIp: env.MARKETING_HOST_IP } : {}),
    ...(env.MARKETING_BASE_PATH !== undefined ? { base:
      env.MARKETING_BASE_PATH.replace(/\/+$/, "") } : {}),
    ...(orders ? { orders: withSupportLink(orders, env) } : {}) };
}
