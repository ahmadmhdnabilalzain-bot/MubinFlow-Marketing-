// A website card order on the production runner's own tick, with the real
// picture maker and paid door over a fake paid server: it takes every
// send, and drops the answers it is told to. Nothing reaches a vendor.
import { briefOnFile, KIT_ORDER, orderOnFile }
  from "./brief-on-file";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { loadTools, pgRecords, runnerSteps, runnerTick,
  type OrderDeps } from "../src";
import { CLIENT, freshDb, hand, host, chatOnFile } from "./kit";

export const ORDER = "o-lost", JOB = "C-0012-J001";
const repo = path.resolve(import.meta.dirname, "../../..");
const tool = (f: string) => import(pathToFileURL(
  path.join(repo, "tools/lib", f)).href);

/** `lose`: which sends, counted from 1, get no answer back. */
export async function fakePaid(root: string, lose: number[]) {
  const { fakeFal, submits } = await tool("paid-kill-fal.mjs");
  const log = path.join(root, "sends.log");
  const serve = fakeFal(log);
  let taken = 0;
  const http = async (r: { url: string; method: string }) => {
    const n = r.method === "POST" ? ++taken : 0;
    const got = await serve(r);
    if (lose.includes(n)) {
      throw new Error("socket hang up");
    }
    return got;
  };
  return { http, sends: (): number => submits(log) };
}

async function cardSeams(file: string, root: string, http: unknown) {
  const { standInDeps } = await tool("card-steps-testkit.mjs");
  const { makeImage } = await tool("preview-image.mjs");
  const { CARDS } = await tool("card-deps.mjs");
  const { deps } = standInDeps(file);
  deps.jobsRoot = root;
  deps.image = (a: object) => makeImage(a, { http,
    check: { notes: [], sections: [] } });
  return { [CARDS]: deps };
}

export async function cardWorld(lose: number[]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lost-"));
  process.env["MF_JOBS_ROOT"] = root;
  delete process.env["MARKETING_PAID_JOBS"];
  const { cardOrder } = await tool("card-steps-testkit.mjs");
  const file: string = cardOrder({ jobNumber: JOB });
  const paid = await fakePaid(root, lose);
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: h.time.iso() });
  await orderOnFile(h.ports.store as never, CLIENT);
  await h.ports.store.create(CLIENT, "job", { client: CLIENT, number: JOB,
    n: 1, kind: "website", title: "Website", revisionRounds: 2,
    order: KIT_ORDER,
    openedBy: { kind: "client", id: "noor" }, openedAt: h.time.iso() });
  await briefOnFile(h.ports.store as never, CLIENT, JOB);
  await chatOnFile(h, KIT_ORDER);
  const order: OrderDeps = {
    files: (c): Record<string, string> => c === CLIENT ? { [ORDER]: file }
      : {},
    tools: (await loadTools())!, jobsRoot: root,
    makers: await cardSeams(file, root, paid.http) };
  const tick = async (minutes = 10) => {
    clock.add(minutes * 60_000);
    await runnerTick(h, runnerSteps(h, { order, env: {} }, "w")
      .filter((x) => x.id === "jobs"), "w");
  };
  const alarms = async () => {
    const l = await h.ports.store.list(CLIENT, "alarm");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  const answer = (subject: string, more: object = { goOn: true },
    words = "Buy it once more.") => marketingAnswerAlarm(h.ports.store,
    CLIENT, "talk-held", subject, h.time.iso(), "account-manager",
    { kind: "action", words, ...more });
  const stands = () => (JSON.parse(fs.readFileSync(file, "utf8"))
    .signed ?? []) as string[];
  /** The step the order's record now stands at. */
  const waits = async () => (await pgRecords(h.db, h.time.iso)
    .get<{ step: string }>("website-order", `${CLIENT}/${ORDER}`))?.step;
  /** The team's queue items, by key. */
  const queue = async () => (await pgRecords(h.db, h.time.iso)
    .list("senior-queue")).map((x) => x.key);
  return { h, file, root, paid, tick, alarms, answer, stands, waits, queue,
    clock };
}

export type Lost = Awaited<ReturnType<typeof cardWorld>>;

/** Ticks an hour apart, as long as a step needs to settle. */
export async function run(w: Lost, ticks = 6): Promise<void> {
  for (let i = 0; i < ticks; i++) await w.tick(60);
}

export const paidRows = async (w: Lost) => (await w.alarms())
  .filter((a) => a.subject.includes("paid:") && a.closedAt === undefined);
