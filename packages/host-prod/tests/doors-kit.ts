// The host's real worker loop over a test database: units are put by
// the real enqueue sites and run by `serveWorker`; the hand clock is
// moved only to wake a unit that waits for its next try.
import { pgRecords } from "../src/kv";
import { serveWorker } from "../src/worker";
import { freshDb, host, type Hand } from "./kit";

export const C = "walk-bakery";
export type H = Awaited<ReturnType<typeof host>>;

export const doorsHost = async () => host(await freshDb(), {}, {
  queue: { idleMs: 50 } as never });

const sleep = (ms: number) => new Promise((f) => setTimeout(f, ms));
const ENDED = ["done", "failed"];

const waiting = async (h: H) => (await h.db.query("select id, state, "
  + "not_before_ms as at from queue_units where kind not in "
  + "('alert-pass', 'alarm-pass') and state not in ('done', 'failed', "
  + "'held')")).rows;

/** Runs `work`, then the loop until every unit it left has ended. */
export async function drive(h: H, work: () => Promise<unknown>) {
  await work();
  const stop = new AbortController();
  const run = serveWorker(h, stop.signal, { wiring: { steps: [] } as never });
  const until = Date.now() + 30_000;
  for (;;) {
    const left = await waiting(h);
    if (left.length === 0) break;
    if (Date.now() > until) throw new Error(`units left: ${left.length}`);
    for (const u of left) {
      if (u.state === "queued" && Number(u.at) > h.time.ms()) {
        (h.time.ms as Hand).set(Number(u.at));
      }
    }
    await sleep(50);
  }
  await sleep(300);
  stop.abort();
  await run;
}

export type Row = { status: string; seat: string; reasons: string[] };

export const rowOf = async (h: H, name: string, client = C) =>
  pgRecords(h.db, h.time.iso).get<Row>("senior-queue",
    `${client}/stopped/${name}`);

/** The names of the client's rows that are open. */
export const openRows = async (h: H, client = C) =>
  (await pgRecords(h.db, h.time.iso).list<Row>("senior-queue",
    `${client}/stopped/`)).filter((r) => r.value.status === "open")
    .map((r) => r.key.slice(`${client}/stopped/`.length)).sort();

export const unitStates = async (h: H, kind: string) => (await h.db.query(
  "select state from queue_units where kind = $1 order by seq", [kind]))
  .rows.map((r) => String(r.state)).filter((s) => ENDED.includes(s));
