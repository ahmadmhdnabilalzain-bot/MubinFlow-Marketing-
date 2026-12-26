// The scheduling and campaigns order's doors on this host (LEDGER 5di):
// the doors the order's real ports are made over, from the host's own
// parts: the records and queue in the database, the vault for the key's
// secret, the run budget's spend rule, the client's profile for who
// must release a piece, the configuration's switch. Off, unnamed or
// with its secret not stored, it is not connected and says why; nothing
// is sent while `live` is off.
import {
  schedulePorts, schedulePostHandler, spendGates, serviceSettings,
  type JobPorts, type ScheduleDoors, type SchedulePorts, type UnitGate,
} from "@payroll/marketing-worker-service";
import type { Http } from "@payroll/marketing-connect-zernio";
import type { Handler } from "@payroll/marketing-queue";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { postedOf } from "./schedule-posts";
import { serviceHost } from "./service-host";

export type ScheduleWiring = { ports: SchedulePorts; handler: Handler }
  | { off: string };

/** The content order's files where its pictures are kept
 * (`<base>/pieces/<client>/<order>/<name>`, tools/lib/social-order-seams):
 * read by the file's own name only, never a path, and nothing outside the
 * order's folder. */
export function socialFiles(base: string): NonNullable<
  ScheduleDoors["files"]> {
  return { read: async (client, order, name) => {
    const ok = (s: string) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s);
    if (![client, order, name].every(ok)) return null;
    try {
      return new Uint8Array(await readFile(path.join(base, "pieces",
        client, order, name)));
    } catch { return null; }
  },
  path: async (client, order, name) => {
    const ok = (s: string) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s);
    if (![client, order, name].every(ok)) return null;
    const file = path.join(base, "pieces", client, order, name);
    return (await stat(file).catch(() => null))?.isFile() ? file : null;
  } };
}

/** Whether a client's pieces must be released by a person: unless the
 * client's profile says, outright, that it is not regulated. */
async function regulated(h: ProdHost, client: string): Promise<boolean> {
  const p = await h.ports.store.get(client, "profile", client);
  const r = p.ok ? (p.record as unknown as { regulated?: { value?: unknown } })
    .regulated : undefined;
  return r?.value !== false;
}

/** Seams for tests and for a host that sends through its own proxy. */
export type ScheduleSeams = { owner?: string; http?: Http;
  maySpend?: UnitGate;
  /** Where the content order's files are read from; none is built yet
   * on this host, so without it no piece with files is sent. */
  files?: ScheduleDoors["files"];
  /** The environment the pictures' folder is read from. */
  env?: Record<string, string | undefined> };

/** The order's ports and its queue handler, or why it is off. */
export async function scheduleWiringOf(h: ProdHost, o: ScheduleSeams = {}):
  Promise<ScheduleWiring> {
  const z = h.config.vendors.zernio;
  if (!z.on) return { off: "the scheduling connector is switched off" };
  if (!z.keySecret) return { off: "no secret is named for the "
    + "scheduling connector's key" };
  const origin = h.config.app?.origin;
  if (!origin) return { off: "app.origin is not set: no return address "
    + "for linking accounts" };
  const records = pgRecords(h.db, h.time.iso);
  const base = (o.env ?? process.env)["MARKETING_SOCIAL_DIR"];
  const files = o.files ?? (base ? socialFiles(base) : undefined);
  try {
    const ports = await schedulePorts({ records, now: h.time.iso,
      ports: h.ports,
      settings: { agencyAccountIds: z.agencyAccountIds, zernio: {
        keySecret: z.keySecret, live: z.live,
        redirectUrl: `${origin}/client/connect/posting/return` } },
      secrets: { get: async (n) => (await h.vault.open(n)) ?? undefined },
      socialFacts: async (c) => ({ regulated: await regulated(h, c) }),
      maySpend: o.maySpend ?? spendGates(h.ports.store, h.time.ms).unit,
      posted: postedOf(h),
      ...(o.http ? { http: o.http } : {}),
      ...(files ? { files } : {}),
      enqueue: (u) => h.queue.enqueue({ client: u.client, kind: u.kind,
        ...(u.uniqueKey ? { key: u.uniqueKey } : {}), payload: u.payload,
        ...(u.notBeforeMs ? { notBeforeMs: u.notBeforeMs } : {}) }) });
    // the handler needs the records and the host, not the jobs' readers
    const env = { host: serviceHost(h), records, ports: {} as JobPorts,
      settings: serviceSettings(), owner: o.owner ?? "scheduling" };
    return { ports, handler: schedulePostHandler(env, ports, h.time.iso) };
  } catch (x) {
    return { off: String((x as Error).message) };
  }
}

/** Puts the order's handler where the queue's workers find it. */
export async function registerSchedule(h: ProdHost, o: ScheduleSeams = {}):
  Promise<SchedulePorts | undefined> {
  const w = await scheduleWiringOf(h, o);
  if ("off" in w) return undefined;
  h.queue.handlers["social-post"] = w.handler;
  return w.ports;
}
