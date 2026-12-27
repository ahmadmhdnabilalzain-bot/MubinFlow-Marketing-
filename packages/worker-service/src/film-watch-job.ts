// A held film nobody has watched: watching is our team's work, so it
// stands on the team's page, one item for each file of each version,
// until it is answered. The client's own yes counts as watched.
import {
  marketingAttentionHoldOf, marketingFilmExpired, marketingFilmRounds,
  marketingFilmSeenByClient,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";

const OPEN = ["stored", "held", "awaiting-holder"];
const QUEUE = "senior-queue";
type Item = { status: string };
type Act = Extract<Awaited<ReturnType<MarketingStoreOps["list"]>>,
  { ok: true }>["records"][number]["record"] & { id: string;
    state: string; allowedBy: { by: string }; payload: { ref: string;
      type: string }; item?: { type: "calendar-slot"; id: string } };

/** The film the action's post would send: its version and file. */
async function filmOf(s: MarketingStoreOps, client: string, a: Act) {
  const p = await s.get(client, "post", a.payload.ref);
  const v = p.ok ? p.record.builtFrom.find((b) =>
    b.artifact === "video-deliverable") : undefined;
  return p.ok && v && p.record.media[0] !== undefined
    ? { version: v.version, file: p.record.media[0] } : null;
}

/** Closes each open item of the action but the one that still stands. */
async function closeOthers(e: JobEnv, prefix: string, keep?: string) {
  for (const { key } of await e.records.list(QUEUE, prefix)) {
    if (key === keep) continue;
    const was = await e.records.get<Item>(QUEUE, key);
    if (was?.status === "open") {
      await e.records.put(QUEUE, key, { ...was, status: "released" });
    }
  }
}

async function one(e: JobEnv, s: MarketingStoreOps, client: string,
  a: Act, at: string) {
  const prefix = `${client}/film/${a.id}/`;
  const film = await filmOf(s, client, a);
  const waits = a.allowedBy.by === "awaiting" && OPEN.includes(a.state);
  if (film && a.allowedBy.by === "person" && a.item) {
    await marketingFilmSeenByClient(s, client, { action: a.id,
      piece: a.item.id, at, ...film });
  }
  const held = waits && film !== null
    && await marketingAttentionHoldOf(s, client, a.item);
  const key = held ? `${prefix}${film.version}/${film.file}` : undefined;
  await closeOthers(e, prefix, key);
  if (!key || await e.records.get(QUEUE, key)) return;
  await e.records.put(QUEUE, key, { client, piece: a.id, ...film,
    seat: "account-manager", kind: "film-unwatched", status: "open", at,
    reasons: ["nobody has watched this film yet"],
    by: { kind: "system", id: "piece-post" } });
}

/** What a crash after an answer left to do, and a bought round. */
async function answered(e: JobEnv, s: MarketingStoreOps, client: string) {
  const l = await s.list(client, "film-watch");
  for (const { record: w } of l.ok ? l.records : []) {
    await marketingFilmExpired(e.host.ports, client, w);
  }
  await marketingFilmRounds(e.host.ports, client);
}

export async function filmsWatched(e: JobEnv, s: MarketingStoreOps,
  client: string, at: string): Promise<void> {
  const l = await s.list(client, "action");
  for (const { record } of l.ok ? l.records : []) {
    const a = record as Act;
    if (a.payload.type === "post") await one(e, s, client, a, at);
  }
  await answered(e, s, client);
}
