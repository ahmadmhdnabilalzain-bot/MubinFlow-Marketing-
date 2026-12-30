// A held post is a matter for the team: one `schedule-hold` record each,
// which the health board lists until the cause is gone.
import type { JobEnv } from "./jobs";

type Matter = { why: string; since: string; seat: string;
  cleared?: string };
const AREA = "schedule-hold";
const keyOf = (client: string, order: string, piece: string) =>
  `${client}/${order}/post/${piece}`;

export async function fileMatter(e: JobEnv, client: string, order: string,
  piece: string, why: string, at: string): Promise<void> {
  const key = keyOf(client, order, piece);
  const had = await e.records.get<Matter>(AREA, key);
  await e.records.put(AREA, key, { why, seat: "social-media-manager",
    since: had && !had.cleared ? had.since : at });
}

export async function clearMatter(e: JobEnv, client: string, order: string,
  piece: string, at: string): Promise<void> {
  const key = keyOf(client, order, piece);
  const had = await e.records.get<Matter>(AREA, key);
  if (had && !had.cleared) await e.records.put(AREA, key,
    { ...had, cleared: at });
}
