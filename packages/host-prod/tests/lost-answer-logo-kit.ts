// A paid logo order on the production host's job tick, with the real
// makers and the real symbol picture port over a fake paid server. The
// designer, the judge and the lettering are stand-ins.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { vi } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { logoEvents, logoState, openLogoOrder }
  from "@payroll/marketing-worker-service";
import { pgRecords, runnerSteps, runnerTick } from "../src";
import { logoWiring } from "../src/logo-wiring";
import { CLIENT, freshDb, hand, host } from "./kit";
import { fakePaid } from "./lost-answer-kit";

const ORDER = "l1";
const repo = path.resolve(import.meta.dirname, "../../..");
const tool = (f: string) => import(pathToFileURL(
  path.join(repo, "tools/lib", f)).href);
const AT = "2026-12-01T08:00:00Z";

type Request = { body: { prompt: string } };

/** The fake server's pictures: the flat shape each prompt asks for. */
async function shapes(paid: Awaited<ReturnType<typeof fakePaid>>) {
  const { shapePicture } = await tool("logo-symbol-sample.mjs");
  const asked: number[] = [];
  vi.stubGlobal("fetch", async (url: unknown, o: { method?: string;
    body?: string } = {}) => {
    const method = o.method ?? "GET";
    if (method === "POST") {
      asked.push(Number(/number (\d+)/.exec(o.body!)![1]));
    }
    const made = /files\.fal\.media\/r-(\d+)\./.exec(String(url));
    if (made) return new Response(shapePicture(asked[+made[1]! - 1]));
    const g = await paid.http({ url: String(url), method });
    return new Response(g.body, { status: g.status, headers: g.headers });
  });
}

/** The real picture port of an order's folder, with a stand-in seat: a
 * new one for each step, as the host builds it. */
async function symbolsOf(root: string, dir: string) {
  const { standInGuide, standInSymbols } =
    await tool("logo-symbol-sample.mjs");
  const { picturePort } = await tool("logo-symbol-ports.mjs");
  await tool("gate-testkit.mjs");
  const { openGate } = await tool("pre-make.mjs");
  const { config, emptyReview } = await tool("gen-loop-testkit.mjs");
  const { standInReading } = await tool("prompt-write.mjs");
  const jobDir = path.join(dir, "job");
  return () => {
  fs.mkdirSync(jobDir, { recursive: true });
  let current: Request;
  const ask = async (c: { step: string; task: string; model: string }) => {
    fs.appendFileSync(path.join(jobDir, "usage.jsonl"), `${JSON.stringify({
      outcome: "ok", delivered: true, step: `logo-symbol-${c.step}`,
      pool: { segments: [{ id: "x" }] }, callId: `call-${c.step}` })}\n`);
    const carried = (c as { carried?: unknown }).carried;
    const text = c.step === "review" && carried ? JSON.stringify({
      ...JSON.parse((await emptyReview(c)).text), followed: JSON.parse(
        standInReading({ draft: "", maker: "nano_banana_3" }).text)
        .followed }) : current.body.prompt;
    return { text, model: c.model, callId: `call-${c.step}`, costUsd: 0 };
  };
  const port = picturePort({ job: "INT-logo-l1", dir: jobDir, maxUsd: 5,
    model: "nano_banana_3",
    d: { premake: openGate(), loop: config(false), ask } });
  return { ...standInSymbols(standInGuide(root)),
    picture: (r: Request) => { current = r; return port(r); } };
  };
}

export async function logoWorld(lose: number[]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lost-logo-"));
  Object.assign(process.env, { MF_JOBS_ROOT: root, FAL_KEY: "stand-in" });
  delete process.env["MARKETING_PAID_JOBS"];
  const paid = await fakePaid(root, lose);
  await shapes(paid);
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: h.time.iso() });
  const records = pgRecords(h.db, h.time.iso);
  const events = logoEvents(records);
  const { hostMakers } = await tool("logo-host-makers.mjs");
  const { cafeBrief, cafeSheet } = await tool("logo-fixture.mjs");
  const { standInRoutes } = await tool("logo-standin-routes.mjs");
  const folder = path.join(root, "logo");
  const symbols = await symbolsOf(folder,
    path.join(folder, CLIENT, ORDER));
  const makers = hostMakers({ records, root: folder,
    events: (c: string, o: string) => events.list(c, o),
    sheetOf: async () => ({ ok: true, sheet: cafeSheet(),
      brief: cafeBrief }), ports: () => ({ symbols: symbols(),
      ask: async () => JSON.stringify(standInRoutes(1)) }) });
  await openLogoOrder(records, { client: CLIENT, order: ORDER, at: AT,
    regulated: false });
  for (const e of [{ kind: "paid" }, { kind: "brief-written", text: "b",
    by: "account-manager" }, { kind: "brief-approved", said: "Yes" }]) {
    await events.add(CLIENT, ORDER, { ...e, at: AT } as never);
  }
  const wiring = logoWiring(h, () => ({ env: {} }), "w", makers);
  const tick = async () => {
    clock.add(60 * 60_000);
    await runnerTick(h, runnerSteps(h, { jobs: wiring.jobs, env: {} }, "w")
      .filter((x) => x.id === "jobs"), "w");
  };
  const alarms = async () => {
    const l = await h.ports.store.list(CLIENT, "alarm");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  return { paid, tick, alarms, h,
    step: async () => logoState(await events.list(CLIENT, ORDER),
      h.time.iso()).step,
    paidRows: async () => (await alarms()).filter((x) =>
      x.subject.includes("paid:") && x.closedAt === undefined),
    answer: (subject: string, more: object = { goOn: true }) =>
      marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held", subject,
        h.time.iso(), "account-manager",
        { kind: "action", words: "Buy it once more.", ...more }) };
}
