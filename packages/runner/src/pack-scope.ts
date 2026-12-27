// The packs an agent may open follow the job's services (LEDGER 4on):
// the shared ones, the agent's own role pack, and those that serve a
// service of the job. `org/pack-services.json` is the map.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingTask } from "@payroll/contract";
import type { MarketingStoreOps } from "@payroll/marketing/marketing";
import type { AgentPack } from "./definition";

type PackMap = Record<string, "all" | string[]>;

/** Every service id the product names (`org/services.json`). */
export function serviceIds(root: string): string[] {
  const all = JSON.parse(readFileSync(path.join(root, "org",
    "services.json"), "utf8")) as { services: { id: string }[] };
  return all.services.map((s) => s.id);
}

function packMap(root: string): PackMap {
  return (JSON.parse(readFileSync(path.join(root, "org",
    "pack-services.json"), "utf8")) as { packs: PackMap }).packs;
}

type FileRows = Record<string, { services: string[]; files: string[] }[]>;

/** The files of a pack that serve only some services, by pack
 * (`org/pack-file-services.json`). */
export function fileRows(root: string): FileRows {
  return (JSON.parse(readFileSync(path.join(root, "org",
    "pack-file-services.json"), "utf8")) as { packs: FileRows }).packs;
}

/** The files of the pack closed to a job: each row's files whose
 * services the job holds none of. */
function hidden(rows: FileRows[string] | undefined,
  services: readonly string[]): ((rel: string) => boolean) | undefined {
  const shut = new Set((rows ?? []).filter((r) =>
    !r.services.some((s) => services.includes(s)))
    .flatMap((r) => r.files));
  return shut.size === 0 ? undefined : (rel) => shut.has(rel);
}

/** The packs in scope: `all`-packs, the agent's own, and those that
 * serve a service of the job. Throws on no service, an unknown one, or
 * a pack with no entry in the map: nothing stands in for them. */
export function packsInScope(root: string, agentId: string,
  packs: AgentPack[], services: readonly string[]): AgentPack[] {
  if (services.length === 0) {
    throw new Error("the run names no services, so no packs are in scope");
  }
  const known = new Set(serviceIds(root));
  const bad = services.filter((s) => !known.has(s));
  if (bad.length > 0) throw new Error(`unknown services: ${bad.join(", ")}`);
  const map = packMap(root);
  const rows = fileRows(root);
  return packs.filter((p) => {
    const row = map[p.id];
    if (row === undefined) {
      throw new Error(`org/pack-services.json has no entry for ${p.id}`);
    }
    return p.id === agentId || row === "all"
      || row.some((s) => services.includes(s));
  }).map((p) => {
    const hide = hidden(rows[p.id], services);
    return hide ? { ...p, hide } : p;
  });
}

/** The services of a task's job: the scope stored for its client and
 * period. A scope that is not stored is an error, not "all". One case:
 * a talk comes before any scope (an intake turn, or a paid order's own
 * talk with no month planned), and takes the services of the client's
 * intake chats and paid orders. */
export function storedServices(
  store: Pick<MarketingStoreOps, "get" | "list">):
  (t: MarketingTask) => Promise<readonly string[]> {
  return async (t) => {
    const r = await store.get(t.client, "scope", t.period);
    if (r.ok) return r.record.inScope;
    if (t.step === "loop-talk-turn" || TALK.includes(t.artifact)) {
      const own = await bought(store, t.client);
      if (own.length > 0) return own;
    }
    throw new Error(`no scope stored for ${t.client} `
      + `${t.period}: ${r.message}`);
  };
}

const TALK: readonly string[] = ["consult", "escalation"];

async function bought(store: Pick<MarketingStoreOps, "list">,
  client: string): Promise<string[]> {
  const chats = await store.list(client, "intake-chat");
  const orders = await store.list(client, "signup-order",
    (o) => o.state === "paid");
  return [...new Set([
    ...(chats.ok ? chats.records.map((c) => c.record.service) : []),
    ...(orders.ok ? orders.records.flatMap((o) => o.record.service ?? [])
      : [])])];
}
