// Steps 3 to 5: study the client's account and each rival's, the last
// 30 posts of each, one dossier per piece. A wall is recorded and the
// next ranked rival takes its place; nothing is worked around.
import { WalledError } from "@payroll/marketing-ig-fetch";
import { STUDY_LIMIT, studyAndReport, type Seams }
  from "@payroll/marketing-ig-study";
import type { Scored } from "@payroll/marketing-rival-find";
import type { ChainInput, ChainSeams, RivalStudy, Step, StudiedAccount,
  StudyOutput, WatchCost } from "./types";

type Pool = { handle: string; host: string }[];
type One = { ok: true; value: StudiedAccount }
  | { ok: false; state: RivalStudy["state"]; reason: string };

function why(e: unknown): One {
  if (e instanceof WalledError) {
    const r = e.result;
    const state = r.status === "ok" ? "error" : r.status;
    const reason = r.status === "walled"
      ? `walled: ${r.seen} (HTTP ${r.httpStatus})`
      : r.status === "gave-up" ? `gave up: ${r.reason}`
        : r.status === "not-found" ? "account not found" : "error";
    return { ok: false, state, reason };
  }
  return { ok: false, state: "error", reason: (e as Error).message };
}

async function studyOne(seams: Seams, handle: string,
  role: "client" | "rival", topics: string[], i: ChainInput):
  Promise<One> {
  try {
    const { account, report } = await studyAndReport(seams, { handle, role,
      workDir: i.workDir, topics, now: i.now,
      dossier: { ratePerSecond: i.ratePerSecond } });
    const posts = account.pieces.length;
    if (posts === 0) return { ok: false, state: "no-posts",
      reason: "the account has no posts to study" };
    const note = posts < STUDY_LIMIT ? `only ${posts} posts exist, fewer `
      + `than the ${STUDY_LIMIT} asked for; all were studied` : null;
    return { ok: true, value: { account, report, posts, note } };
  } catch (e) { return why(e); }
}

/** Seconds and estimate actually paid; cached films cost nothing. */
export function watchCost(all: StudiedAccount[]): WatchCost {
  const c: WatchCost = { secondsPaid: 0, estimate: 0, films: 0,
    cacheHits: 0 };
  for (const a of all) for (const d of a.account.dossiers ?? []) {
    if (d.cost.seconds === 0) continue;
    c.films += 1;
    if (d.cost.cacheHit) { c.cacheHits += 1; continue; }
    c.secondsPaid += d.cost.seconds;
    c.estimate += d.cost.estimate;
  }
  return c;
}

const row = (r: Pool[number], state: RivalStudy["state"],
  reason: string | null, posts = 0): RivalStudy =>
  ({ handle: r.handle, host: r.host, state, reason, posts });

export const poolOf = (top: Scored[]): Pool => top
  .filter((s) => s.handle !== undefined)
  .map((s) => ({ handle: s.handle!, host: s.host }));

async function rivalsOf(pool: Pool, want: number, seams: ChainSeams,
  topics: string[], i: ChainInput) {
  const got: StudyOutput["rivals"] = [];
  const roster: RivalStudy[] = [];
  for (const r of pool) {
    if (got.length >= want) { roster.push(row(r, "reserve", null));
      continue; }
    const one = await studyOne(seams.study(r.handle, "rival"), r.handle,
      "rival", topics, i);
    if (!one.ok) { roster.push(row(r, one.state, one.reason)); continue; }
    got.push({ handle: r.handle, study: one.value });
    roster.push(row(r, "studied", one.value.note, one.value.posts));
  }
  return { got, roster };
}

export async function studyAll(pool: Pool, seams: ChainSeams,
  topics: string[], i: ChainInput): Promise<Step<StudyOutput>> {
  const stop = (reason: string): Step<StudyOutput> =>
    ({ ok: false, stopped: true, step: "study", reason });
  const c = await studyOne(seams.study(i.handle, "client"), i.handle,
    "client", topics, i);
  if (!c.ok) return stop(`the client's account @${i.handle} could not `
    + `be studied: ${c.reason}`);
  const want = i.minRivals ?? 5;
  const { got, roster } = await rivalsOf(pool, want, seams, topics, i);
  if (got.length < want) {
    const lost = roster.filter((r) => r.state !== "studied"
      && r.state !== "reserve").map((r) => `@${r.handle} ${r.reason}`);
    return stop(`${got.length} of ${want} rivals could be studied`
      + (lost.length ? `: ${lost.join("; ")}` : ""));
  }
  const all = [c.value, ...got.map((g) => g.study)];
  return { ok: true, stopped: false, step: "study", value: {
    client: c.value, rivals: got, roster, watch: watchCost(all) } };
}
