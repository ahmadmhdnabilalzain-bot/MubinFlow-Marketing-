// The stand-in world of the wake tests: one social order, its job
// folder and the real runner.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { MarketingAlarmKind } from "@payroll/contract";
import { marketingAnswerAlarm, marketingHeldAlarm, marketingOpenJob }
  from "@payroll/marketing/marketing";
import { runSlot } from "../../worker-service/src/jobs";
import { JOBS } from "../../worker-service/src/jobs-table";
import { SERVICE_DEFAULTS } from "../../worker-service/src/settings";
import { pgRecords } from "../src/kv";
import { jobRowsStep } from "../src/job-rows-step";
import { CLIENT, freshDb, hand, host } from "./kit";

const HOUR = 3_600_000;
export type Kind = MarketingAlarmKind;
export const ORDER = "o-9f3a";
const SLOT = "make:0", NAME = `social-order:${ORDER}`;

export async function world(jobOf = (o: string) =>
  `INT-social-${o.toLowerCase()}`) {
  const now = hand(), db = await freshDb();
  let h = await host(db, { now });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: h.time.iso() } as never);
  const order = async (id: string) => {
    const at = h.time.iso();
    const made = await h.ports.store.create(CLIENT, "signup-order", {
      id, client: CLIENT, tier: "standard", service: "organic-social",
      lines: [{ kind: "service", description: "Posts", quantity: 1,
        unitFils: 100, netFils: 100 }], netFils: 100, grossFils: 100,
      creditFils: 0, state: "paid", paidAt: at, notices: [], createdAt: at,
      period: { start: "2026-12-08", end: "2027-01-06", days: 30 },
    } as never);
    if (!made.ok) throw new Error(made.message);
  };
  await order(ORDER);
  const job = jobOf(ORDER);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "wake-"));
  const list = path.join(root, job, "people", "held.json");
  fs.mkdirSync(path.dirname(list), { recursive: true });
  const hold = (matter: string) => fs.writeFileSync(list, JSON.stringify([
    { kind: "held", order: job, matter, seat: "copywriter",
      to: "account-manager", why: `${matter}: the take was lost.`,
      at: h.time.iso() }]));
  const held = () => JSON.parse(fs.readFileSync(list, "utf8")).length > 0;
  const rows = () => {
    now.add(1_000);
    return jobRowsStep(h, { MF_JOBS_ROOT: root }).run();
  };
  let ran = 0, sent = 0;
  const work = async () => {
    ran += 1;
    if (held()) return { ok: false as const, code: "failed" as const,
      message: "the take was lost" };
    sent += 1;
    return { ok: true as const };
  };
  const tick = async (hours = 0.1) => {
    now.add(hours * HOUR);
    await runSlot({ records: pgRecords(h.db, h.time.iso), owner: "t",
      settings: SERVICE_DEFAULTS, ports: {},
      host: { run: h.capabilities.run, ports: h.ports } } as never,
    JOBS.find((j) => j.id === "social-order")!, CLIENT, SLOT, NAME,
    h.time.iso(), "Asia/Dubai", work as never);
  };
  /** The open alarm of the held row, wherever it was filed. */
  const open = async () => {
    for (const c of [CLIENT, "us"]) {
      const got = await h.ports.store.list(c, "alarm", (a) =>
        a.subject.startsWith("list ") && !a.closedAt && !a.answer);
      if (got.ok && got.records[0]) {
        const { subject, figures } = got.records[0].record;
        return { client: c, subject, figures };
      }
    }
    throw new Error("no open alarm");
  };
  const answer = async (stop = false) => {
    const a = await open();
    now.add(60_000);
    const got = await marketingAnswerAlarm(h.ports.store, a.client,
      "talk-held", a.subject, h.time.iso(), "account-manager",
      { kind: "action", words: "Seen to: go on.", goOn: true,
        ...(stop ? { goOn: undefined, reply: { do: "stop" as const } }
          : {}) });
    return { ...a, got };
  };
  /** A person notes another matter of the same client. */
  const unrelated = async () => {
    await marketingHeldAlarm(h.ports.store, CLIENT, "ads budget x", "x",
      "the budget", h.time.iso(), "run", "account-manager");
    now.add(60_000);
    await marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held",
      "ads budget x", h.time.iso(), "account-manager",
      { kind: "action", words: "noted" });
  };
  const openOf = async (client: string) => {
    const got = await h.ports.store.list(client, "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    if (!got.ok) throw new Error(got.message);
    return got.records.length;
  };
  /** A row of any kind, raised and answered by the Account Manager. */
  const answerRow = async (kind: Kind, subject: string,
    more: object = {}, goOn = true) => {
    const at = h.time.iso();
    const made = await h.ports.store.create(CLIENT, "alarm", { client: CLIENT,
      kind, subject, ...more, raisedAt: at, answerBy: at, figures: "x",
      clientWords: "x", owner: "account-manager" });
    if (!made.ok) throw new Error(made.message);
    now.add(60_000);
    const got = await marketingAnswerAlarm(h.ports.store, CLIENT, kind,
      subject, h.time.iso(), "account-manager",
      { kind: "action", words: "looked at it",
        ...(goOn && /^(list|run) /.test(subject)
          ? { goOn: true as const } : {}) });
    if (!got.ok) throw new Error(got.why);
  };
  /** The number of a job opened for the order. */
  const jobNumber = async () => {
    await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0007", strict: true, createdAt: h.time.iso() } as never);
    await h.ports.store.create(CLIENT, "client-number", { client: CLIENT,
      n: 7, owner: CLIENT, at: h.time.iso() });
    const opened = await marketingOpenJob({ store: h.ports.store,
      now: h.time.iso }, { client: CLIENT, kind: "website", title: "Site",
      order: ORDER, by: { kind: "agent", id: "operations-manager" } });
    if (!opened.ok) throw new Error(opened.message);
    return opened.job.number;
  };
  const restart = async () => { h = await host(db, { now }); };
  /** The step gives up and rests a week, nothing changed. */
  const gaveUp = async () => {
    await rows();
    for (let i = 0; i < 9; i++) await tick(200);
    await tick();
  };
  return { hold, rows, tick, answer, open, restart, gaveUp, unrelated,
    order, openOf, answerRow, jobNumber,
    count: () => ({ ran, sent }) };
}

