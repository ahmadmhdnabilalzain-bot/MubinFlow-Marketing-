// A held film nobody has watched: watching is our team's work, so it
// stands on the team's page, one item for each file of each version,
// until it is answered. The client's own yes counts as watched.
import { changeTeamRow, openTeamRow, TEAM_QUEUE } from "@payroll/contract";
import {
  marketingFilmExpired, marketingFilmLapsed,
  marketingFilmRounds, marketingFilmSeenByClient, marketingUnpassedFilms,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";

const OPEN = ["stored", "held", "awaiting-holder"];
const QUEUE = TEAM_QUEUE;
type Item = { status: string; again?: string };
const DAY = 86_400_000;
type Act = Parameters<typeof marketingFilmLapsed>[0];

/** The version of the film the action's post sends, and its files. */
async function filmOf(s: MarketingStoreOps, client: string, a: Act) {
  const p = await s.get(client, "post", a.payload.ref);
  const v = p.ok ? p.record.builtFrom.find((b) =>
    b.artifact === "video-deliverable") : undefined;
  return p.ok && v ? { version: v.version, files: p.record.media } : null;
}

/** Closes each open item of the action but those that still stand. */
export async function closeFilms(e: JobEnv, prefix: string, keep: Set<string>) {
  for (const { key } of await e.records.list(QUEUE, prefix)) {
    if (keep.has(key)) continue;
    const was = await e.records.get<Item>(QUEUE, key);
    if (was?.status === "open") {
      await changeTeamRow(e.records, key, { status: "released" });
    }
  }
}

/** The item of one unpassed film: opened, opened again if it was away,
 * and marked once the day before its date, which tells the team again. */
export async function filmStands(e: JobEnv, key: string,
  item: { client: string; due: string | undefined;
    [field: string]: unknown },
  at: string) {
  const { due, ...what } = item;
  const near = due !== undefined && Date.parse(at) >= Date.parse(due) - DAY
    ? { again: at } : {};
  const was = await e.records.get<Item>(QUEUE, key);
  if (!was) {
    await openTeamRow(e.records, key, { ...what,
      seat: "account-manager", kind: "film-unwatched", status: "open", at,
      ...near, reasons: ["nobody has watched this film yet"],
      by: { kind: "system", id: "piece-post" } });
  } else if (was.status !== "open" || (!was.again && near.again)) {
    await changeTeamRow(e.records, key,
      { ...near, ...was, status: "open" });
  }
}

/** The films the action's post sends that still wait for someone. */
async function waiting(s: MarketingStoreOps, client: string, a: Act,
  live: ReadonlySet<string>) {
  // lapsed unanswered, and no later asking of the same post took over
  const open = a.allowedBy.by === "awaiting" && (OPEN.includes(a.state)
    || (marketingFilmLapsed(a) && !live.has(a.payload.ref)));
  if (!open || a.item?.type !== "calendar-slot") return [];
  const left = await marketingUnpassedFilms(s, client, a.payload.ref,
    a.item.id);
  if (left === "unreadable") throw new Error("the films cannot be read");
  return left ?? [];
}

async function one(e: JobEnv, s: MarketingStoreOps, client: string,
  a: Act, at: string, live: ReadonlySet<string>) {
  const prefix = `${client}/film/${a.id}/`;
  const film = await filmOf(s, client, a);
  if (film && a.allowedBy.by === "person" && a.item) {
    for (const file of film.files) {
      await marketingFilmSeenByClient(s, client, { action: a.id,
        piece: a.item.id, at, version: film.version, file });
    }
  }
  const files = film ? await waiting(s, client, a, live) : [];
  const keys = new Map(files.map((f) =>
    [`${prefix}${film!.version}/${f}`, f]));
  await closeFilms(e, prefix, new Set(keys.keys()));
  for (const [key, file] of keys) {
    await filmStands(e, key, { client, piece: a.id, due: a.dueAt,
      version: film!.version, file }, at);
  }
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
  const posts = (l.ok ? l.records : []).map((r) => r.record as Act)
    .filter((a) => a.payload.type === "post");
  const live = new Set(posts.filter((a) => a.state !== "cancelled")
    .map((a) => a.payload.ref));
  for (const a of posts) await one(e, s, client, a, at, live);
  await answered(e, s, client);
}
