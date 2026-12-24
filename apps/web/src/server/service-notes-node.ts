// What the jobs record for a person and no other screen shows: whether
// the job process is alive, which clients it waits on, orders it closed
// after silence, first publishing days it moved, and lessons due to be
// retired. For the owner only. Loaded by file address (load.ts).
import {
  decideLesson, heartbeatLost, type Heartbeat, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { serviceRecords } from "./social-view-node";

type Kept<T> = { key: string; value: T };
export type Notes = {
  processes: { owner: string; at: string; state: string; lost: boolean }[];
  clients: { client: string; at: string; state: string; why: string }[];
  closed: { client: string; order: string; at: string; why: string }[];
  moved: { client: string; order: string; day: string; why: string }[];
  lessons: { client: string; id: string; rule: string; why: string }[] };

type Lesson = { id: string; rule: string; status: string;
  scope?: string };
const all = <T>(r: ServiceRecords, area: string) =>
  r.list<T>(area) as Promise<Kept<T>[]>;

async function lessonsDue(r: ServiceRecords): Promise<Notes["lessons"]> {
  const out: Notes["lessons"] = [];
  for (const { key, value } of await all<{ id: string; why: string }>(r,
    "lesson-retire-due")) {
    const client = key.slice(0, key.indexOf("/"));
    const l = await r.get<Lesson>("lesson", `${client}/${value.id}`);
    if (!l || l.status === "retired") continue;
    out.push({ client, id: value.id, rule: l.rule, why: value.why });
  }
  return out;
}

export async function serviceNotes(now = new Date().toISOString(),
  r: ServiceRecords | null = serviceRecords()): Promise<Notes> {
  if (!r) return { processes: [], clients: [], closed: [], moved: [],
    lessons: [] };
  const beats = (await all<Heartbeat>(r, "heartbeat")).map((x) => x.value)
    .sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  return {
    processes: beats.map((b) => ({ owner: b.owner, at: b.at,
      state: b.state, lost: b.state !== "stopped"
        && heartbeatLost(b, now) })),
    clients: (await all<{ client: string; at: string; state: string;
      why?: string; open?: number }>(r, "client-status")).map((x) => x.value)
      // "walked" with steps still open is a client being waited on
      .filter((c) => c.state !== "walked" || (c.open ?? 0) > 0)
      .map((c) => ({ client: c.client, at: c.at, state: c.state,
        why: c.why ?? "" })),
    closed: (await all<{ client: string; order: string; at: string;
      reason: string }>(r, "order-close")).map(({ value: v }) => ({
      client: v.client, order: v.order, at: v.at, why: v.reason })),
    moved: (await all<{ firstDay?: string; why: string }>(r,
      "social-capacity")).map(({ key, value: v }) => ({
      client: key.slice(0, key.indexOf("/")),
      order: key.slice(key.indexOf("/") + 1), day: v.firstDay ?? "",
      why: v.why })),
    lessons: await lessonsDue(r) };
}

export async function retireLesson(client: string, id: string,
  r: ServiceRecords | null = serviceRecords()): Promise<boolean> {
  const l = r ? await r.get<Lesson>("lesson", `${client}/${id}`) : null;
  if (!r || !l) return false;
  const by = l.scope === "agency" ? "operations-manager"
    : "account-manager";
  const done = await decideLesson({ records: r } as never, client, id,
    "retire", by, new Date().toISOString(), "retired by the owner");
  return done.ok;
}
