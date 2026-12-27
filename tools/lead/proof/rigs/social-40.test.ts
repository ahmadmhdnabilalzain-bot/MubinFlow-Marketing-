// Forty days of one social order through every step of the runner,
// with one part silent for the first days. No paid call, no model call.
// CASE: clean writer judge picture down lost. CLOSE: none page tool.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { it } from "vitest";
import { marketingRound } from "@payroll/marketing/marketing";
import { recordSocialAct } from "@payroll/marketing-worker-service";
import { listQueue, finishItem } from "../src/team-queue";
import { answerAlarm } from "../../worker-service/src/figures-alarm";
import { pgRecords } from "../src/kv";
import { runnerSteps } from "../src/runner-steps";
import { socialActRecords } from "../src/social-ports";
import { CLIENT } from "./kit";
import { socialWorld, tool } from "./proof-social-order";

const CASE = process.env.CASE ?? "clean";
const CLOSE = process.env.CLOSE ?? "none";
const BACK = Number(process.env.BACK ?? 5);
const DAYS = Number(process.env.DAYS ?? 40);
const H = 3_600_000, DAY = 24 * H;
const seen = { day: 1, sends: 0, lost: CASE === "lost" ? 1 : 0 };
const silent = (who: string) => CASE === who && seen.day < BACK;
type World = Awaited<ReturnType<typeof socialWorld>>;

const cut = (code: string) => Object.assign(
  new TypeError("fetch failed"), { cause: { code } });

async function seller(root: string) {
  const { fakeFal } = await tool("paid-kill-fal.mjs");
  const { standInPng } = await tool("social-pictures.mjs");
  const fal = fakeFal(path.join(root, "fal.log"));
  return (async (url: unknown, o: { method?: string } = {}) => {
    const u = String(url), method = o.method ?? "GET";
    if (!/fal|elevenlabs|runpod/.test(u)) throw new Error("closed: " + u);
    const post = method === "POST";
    if (post && silent("down")) throw cut("ECONNREFUSED");
    if (post) seen.sends++;
    if (post && silent("picture")) {
      return new Response("busy", { status: 503 });
    }
    const g = await fal({ url: u, method });
    if (post && seen.lost-- > 0) throw cut("ECONNRESET");
    const png = /files\.fal\.media.*\.png/.test(u);
    return new Response(png ? standInPng(1080) : g.body,
      { status: g.status, headers: g.headers });
  }) as typeof fetch;
}

const orderOf = async (x: World) => await pgRecords(x.h.db, x.h.time.iso)
  .get<any>("social-order", `${CLIENT}/${x.id}`);

const openAlarms = async (x: World) => (
  (await x.h.ports.store.list(CLIENT, "alarm") as any).records ?? [])
  .map((r: any) => r.record)
  .filter((a: any) => !a.answer && !a.closedAt);

async function clientTurn(x: World, day: number) {
  for (const p of (await orderOf(x))?.pieces ?? []) {
    if (p.status !== "waiting") continue;
    await recordSocialAct(socialActRecords(x.h), CLIENT, x.id,
      { id: `ok-${day}-${p.id}`, piece: p.id, kind: "approve" } as never,
      x.h.time.iso());
  }
}

async function teamTurn(x: World) {
  const records = pgRecords(x.h.db, x.h.time.iso);
  const store = x.h.ports.store;
  if (CLOSE === "page") {
    for (const it of await listQueue(records)) {
      if (it.state !== "open") continue;
      if (/port-missing|client-not-told/.test(it.kind)) continue;
      await finishItem(records, it.id, { id: "amal", name: "Amal" },
        "go on", x.h.time.iso(), it.at);
    }
  }
  if (CLOSE !== "tool") return;
  for (const a of await openAlarms(x)) {
    await answerAlarm({ store, now: x.h.time.iso } as never, CLIENT,
      a.kind, a.subject, { kind: "action", goOn: true,
        round: marketingRound(a),
        words: "The seat is back: go on with it." },
      "operations-manager");
  }
}

async function oneDay(x: World, steps: any[], day: number) {
  seen.day = day;
  for (let t = 0; t < 3; t++) {
    for (const step of steps) {
      // one step that throws never stops the others
      try { await step.run(); } catch { /* seen in the order's state */ }
    }
    x.clock.add(H);
  }
  await clientTurn(x, day);
  if (day > BACK) await teamTurn(x);
  const rec = await orderOf(x);
  x.clock.add(DAY - 3 * H);
  return rec;
}

async function notices(x: World) {
  const q = await x.h.db.query("select value from host_kv where area = "
    + "'svc/client-message'");
  return (q.rows as any[]).map((r) => JSON.parse(r.value).en as string);
}

it(`40 days: ${CASE} ${CLOSE}`, async () => {
  process.chdir(path.resolve(__dirname, "..", "..", ".."));
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "d40-"));
  Object.assign(process.env, { FAL_KEY: "stand-in", ORDER_DIR: root,
    MF_JOBS_ROOT: path.join(root, "jobs"), MARKETING_PAYMENTS: "1",
    MARKETING_PAID_JOBS: path.join(root, "paid") });
  await tool("proof-seat-run.mjs");
  globalThis.fetch = await seller(root);
  const x = await socialWorld(root, silent);
  const steps = runnerSteps(x.h, x.w, "runner");
  const lines: string[] = [];
  let delivered = 0, rec: any;
  for (let day = 1; day <= DAYS; day++) {
    rec = await oneDay(x, steps, day);
    if (rec?.step === "done" && !delivered) delivered = day;
    lines.push(`d${day} sends=${seen.sends} step=${rec?.step} pieces=`
      + (rec?.pieces ?? []).map((p: any) => p.status).join());
  }
  lines.push(`END case=${CASE} close=${CLOSE} delivered=${delivered} `
    + `sends=${seen.sends} alarms=${(await openAlarms(x)).length}`);
  for (const n of await notices(x)) lines.push(`NOTICE ${n}`);
  fs.writeFileSync(process.env.OUT!, lines.join("\n") + "\n");
  await x.h.close();
}, 3_000_000);
