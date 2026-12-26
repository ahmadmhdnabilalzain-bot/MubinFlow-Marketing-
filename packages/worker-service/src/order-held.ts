// A step whose run ended held: the account manager is told by one alarm a
// held row and the order rests. An answer to the alarm starts it again,
// once; a silent talk's hold is also asked again by the clock. No other
// hold is ever started by time.
import {
  marketingHeldAlarm, marketingHeldToldUp,
} from "@payroll/marketing/marketing";
import type { JobEnv } from "./jobs";
import type { OrderKind, OrderRecord } from "./order-kind";
import { saysStop } from "./says-stop";
import type { JobResult } from "./types";

type HeldResult = Extract<JobResult, { code: "held" }>;
type Noted = NonNullable<OrderRecord["held"]>[number];

/** Minutes after a silent hold that its asking `n` (from 0) is due: 10,
 * 60, then every 360 (tools/lib/talk-unfinished.mjs keeps the same). */
export const dueAfter = (n: number) =>
  n === 0 ? 10 : n === 1 ? 60 : 360 * (n - 1);

/** The note of a row: a matter held before keeps its alarm, its first
 * time and its count, so it is told once and asked on one clock. */
const note = (alarm: string, row: HeldResult["held"][number],
  at: string, was?: Noted): Noted => ({ alarm, matter: row.matter,
  ...(row.clock ? { clock: true, since: was?.since ?? at,
    tries: was?.tries ?? 0 } : {}) });

const toldUp = async (e: JobEnv, client: string, alarm: string,
  row: HeldResult["held"][number], at: string) => {
  if (row.handUp) {
    await marketingHeldToldUp(e.host.ports.store, client, alarm,
      row.handUp, at);
  }
};

/** Raises one alarm a held row and notes them on the order's record. */
export async function holdRun(e: JobEnv, client: string, order: string,
  rec: Pick<OrderRecord, "held">, r: HeldResult,
  at: string): Promise<void> {
  const before = rec.held ?? [];
  rec.held = [];
  for (const row of r.held) {
    const was = before.find((h) => h.matter === row.matter);
    if (was) {
      rec.held.push(note(was.alarm, row, at, was));
      await toldUp(e, client, was.alarm, row, at);
      continue;
    }
    const job = row.order ?? order;
    // the row's own time: an old answer releases no later hold, and the
    // same row read twice raises one alarm
    const name = `run ${job} ${row.matter} `;
    const old = await e.host.ports.store.get(client, "alarm",
      `talk-held/${name}${row.at}`);
    // a row that outlived its answer is a new hold, never the old one
    const subject = name + (old.ok && old.record.answer ? at : row.at);
    if (!await marketingHeldAlarm(e.host.ports.store, client, subject,
      `job ${job}`, `job ${job}: ${row.why}`, row.at, "run")) {
      throw new Error(`no alarm could be raised on order ${order}`);
    }
    rec.held.push(note(subject, row, at));
    await toldUp(e, client, subject, row, at);
  }
}

type Said = { matter: string; words: string; by: string; clock?: boolean;
  stop?: boolean };

const due = (h: Noted, at: string) => h.clock === true
  && Date.parse(at) - Date.parse(h.since!) >= dueAfter(h.tries!) * 60_000;

/** Each noted alarm of `held` that was answered in words, and each silent
 * hold the clock has come to (`at`): nobody's words, only "ask again". */
async function answered(e: JobEnv, client: string, held: Noted[],
  at: string, take: (said: Said, h: Noted) => Promise<void>) {
  for (const h of [...held]) {
    // stopped by a person: nothing more is asked
    if (h.stopped) continue;
    const got = await e.host.ports.store.get(client, "alarm",
      `talk-held/${h.alarm}`);
    const said = got.ok ? got.record.answer : undefined;
    // words cannot make a silent reader speak: they are kept on the
    // alarm, and the clock goes on asking under the same alarm. A "stop"
    // acts at once
    const quiet = h.clock && /^(wish-judge|comment-sort)\//.test(h.matter);
    const stop = quiet && said !== undefined && saysStop(said.words);
    if (said && (!quiet || stop)) await take({ matter: h.matter,
      words: said.words, by: said.by, ...(stop ? { stop } : {}) }, h);
    else if (due(h, at)) await take({ matter: h.matter, words: "",
      by: "clock", clock: true }, h);
  }
}

/** Releases what was answered or is due, each once; true where nothing
 * of `rec` still waits. A clock's note stays, `woken`, until the step
 * has run: held again, it goes on counting. */
export async function carried(e: JobEnv, client: string,
  rec: Pick<OrderRecord, "held">, at: string,
  release: (said: Said) => Promise<unknown>,
  keep: () => Promise<void>): Promise<boolean> {
  await answered(e, client, rec.held ?? [], at, async (said, h) => {
    await release(said);
    rec.held = (rec.held ?? []).flatMap((x) => x !== h ? [x]
      : said.clock ? [{ ...x, tries: x.tries! + 1, woken: true }]
        : said.stop ? [{ alarm: x.alarm, matter: x.matter, stopped: true }]
          : []);
    await keep();
  });
  if ((rec.held ?? []).some((h) => !h.woken)) return false;
  if (!rec.held?.length) delete rec.held;
  await keep();
  return true;
}

/** `carried` for an order's own record. */
export const holdReleased = (e: JobEnv, k: OrderKind, client: string,
  order: string, rk: string, rec: OrderRecord, at: string) =>
  carried(e, client, rec, at,
    async (said) => k.ports.release?.(client, order, said),
    () => e.records.put(k.record, rk, rec));
