// Silent-seat proof for a search order: the real host runner, the real
// model door, a stand-in only where the model command is started. One seat
// is silent on days 1 to 5. Run by tools/lead/proof/silent-search.sh.
import { EventEmitter } from "node:events";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { PassThrough, Writable } from "node:stream";
import { it, vi } from "vitest";
import {
  answerAlarm, recordSearchAct, recordSearchStep, startSearchOrder,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { askOf } from "../src/model-ask";
import { jobsEnv, runnerSteps } from "../src/runner-steps";
import { searchRules, wiringOf } from "../src/runner-wiring";
import { searchWiring } from "../src/search-doors";
import { finishItem, listQueue } from "../src/team-queue";
import { CLIENT, freshDb, hand, host } from "./kit";

const SEAT = process.env["SEAT"] ?? "none";
// unreachable (a 503), hung (no output), empty (no words) or late
const HOW = process.env["HOW"] ?? "unreachable";
const CLOSE = process.env["CLOSE"] ?? "nobody"; // goon | page
const DAYS = Number(process.env["DAYS"] ?? 40);
const RESTART = Number(process.env["RESTART"] ?? 0); // the day, or none
const FINE = Boolean(process.env["FINE"]); // 10-minute runs, days 1 and 2
const DARK = Number(process.env["DARK"] ?? 5); // days of silence
const DAY = 86_400_000, H = 3_600_000;
const out: string[] = [];
const say = (line: string) => { out.push(line); };

const page = (h: string) => `<!doctype html><html lang="en"><head>`
  + `<title>${h}</title></head><body><h1>${h}</h1><p>Fresh bread in Al `
  + `Quoz, Dubai. Call +971 4 555 0182.</p><a href="/menu">Menu</a>`
  + `</body></html>`;

async function site() {
  const s = http.createServer((q, r) => {
    const known = { "/": page("Demo Bakery"), "/menu": page("Our menu") };
    const body = known[q.url as "/"];
    r.writeHead(body ? 200 : 404, { "content-type": "text/html" });
    r.end(body ?? "no");
  });
  await new Promise<void>((ok) => s.listen(0, "127.0.0.1", ok));
  const { port } = s.address() as { port: number };
  return { url: `http://127.0.0.1:${port}/`, close: () => s.close() };
}

/** What a stand-in seat answers to what it is asked. */
function answer(task: string): string {
  // the reading of the rules, then the loop's review, then the seat itself
  if (task.includes("--- the draft ---")) return '{"findings":[]}';
  if (task.includes("--- draft ---")) {
    const checked = [...task.matchAll(/## segment (\S+)/g)]
      .map((m) => ({ segment: m[1], reason: "read" }));
    return JSON.stringify({ adjustments: [], checked, followed: [] });
  }
  // the maker's answer to a returned set (RETURNS=1 brings it about)
  if (task.includes("You may only take changes or pages out")) {
    return '{"words":"Each one rests on the audit.","drop":[]}';
  }
  if (task.includes("senior seat that approves")) {
    return process.env["RETURNS"] && !task.includes('"said"')
      ? '{"verdict":"returned","notes":["Show what each rests on."]}'
      : '{"verdict":"approved","notes":["Settled."]}';
  }
  if (task.includes("Confirm or not")) {
    return '{"settled":true,"confirmed":true,"words":"Settled."}';
  }
  return "The pages were read. Figures not connected are not available.";
}

/** The manager's "go on" to every open alarm. */
async function goOn(h: Awaited<ReturnType<typeof host>>) {
  const got = await h.ports.store.list(CLIENT, "alarm") as any;
  for (const { record: a } of got.records ?? []) {
    if (a.answer || a.closedAt) continue;
    await answerAlarm({ store: h.ports.store, now: h.time.iso } as never,
      CLIENT, a.kind, a.subject, { kind: "action", goOn: true,
        words: "The seat is back: go on with it." }, "operations-manager");
  }
}

/** A silent model command of the kind `how`: a passing refusal (503), no
 * output at all until it is killed, or a result with no words. */
function mutely(how: string, model: string) {
  const p = new EventEmitter() as any;
  p.stdout = new PassThrough();
  p.stderr = new PassThrough();
  p.kill = () => { p.emit("close", null); return true; };
  const result = how === "empty"
    ? { is_error: false, result: "" }
    : { is_error: true, result: "overloaded", api_error_status: 503 };
  p.stdin = new Writable({ write(_b, _e, cb) { cb(); },
    final(cb) {
      if (how !== "hung") {
        p.stdout.end(`${JSON.stringify({ type: "result", ...result,
          total_cost_usd: 0, session_id: "dry-run", usage: {
            input_tokens: 1, output_tokens: 0 },
          modelUsage: { [model]: {} } })}\n`);
        setImmediate(() => p.emit("close", 0));
      }
      cb();
    } });
  return p;
}

it("search order with one seat silent", async () => {
  process.chdir(path.resolve(__dirname, "../../.."));
  const { useSpawn } = await import("../../../tools/lib/claude-spawn.mjs");
  const { fakeSeat } = await import("../../../tools/lib/door-ab-fake.mjs");
  let day = 0, spawns = 0, mute = false;
  const answering = fakeSeat((m: string) => {
    spawns += 1;
    if (process.env["SHOW"]) say(`  ASKED ${m.slice(-400)
      .replace(/\s+/g, " ")}`);
    return answer(m);
  });
  useSpawn((cmd: string, args: string[]) => {
    if (!mute) return answering(cmd, args);
    // what is really sent to a silent seat, and when
    asked.push(Date.now());
    return mutely(HOW, args[args.indexOf("--model") + 1]!);
  });
  const { useQuietLimit } = await import(
    "../../../tools/lib/seat-silence.mjs");
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "silent-jobs-"));
  const env = { ...process.env, MF_JOBS_ROOT: jobs,
    MARKETING_SEARCH_OUT: path.join(jobs, "search") };
  const clock = hand(Date.UTC(2026, 11, 27, 8));
  // the model door waits by the machine's own time: it moves with ours
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(Date.UTC(2026, 11, 27, 8));
  const db = await freshDb();
  let h = await host(db, { now: clock });
  const asked: number[] = [];
  const real = await askOf(env, { service: "seo-geo" });
  if (!real) throw new Error("the model door did not open");
  const silent = (role: string) => role === SEAT && day >= 1
    && day <= DARK;
  const ask: typeof real = async (a) => {
    say(`  day ${day} asks ${a.role}${silent(a.role) ? " (silent)" : ""}`);
    mute = silent(a.role) && HOW !== "late";
    // a hung seat is killed after its quiet limit: short here
    useQuietLimit(mute && HOW === "hung" ? 200 : undefined);
    try {
      const got = await real(a);
      // late: it was sent and paid, and the caller had given up
      if (silent(a.role)) {
        throw Object.assign(new Error("the answer came too late"),
          { noAnswer: true });
      }
      return got;
    } catch (e) {
      if (silent(a.role)) {
        say(`  no-answer mark: ${String((e as any).noAnswer === true)} `
          + String((e as Error).message).slice(0, 160));
      }
      throw e;
    } finally { mute = false; }
  };
  const local = await site();
  /** The runner as a process starts it; nothing of it outlives a restart
   * but the database and the files. */
  const boot = async () => {
    const w = await wiringOf(h, env);
    w.search = { ...w.search!, ...searchWiring({ ask, rules: searchRules(),
      store: h.ports.store, out: env.MARKETING_SEARCH_OUT!, gapMs: 0,
      now: h.time.iso, allowLocal: true }) };
    return { w, records: pgRecords(h.db, h.time.iso),
      steps: runnerSteps(h, w, "runner") };
  };
  let { w, records, steps } = await boot();
  const id = "S-1";
  const at = h.time.iso();
  await h.ports.store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at } as never);
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at } as never);
  await startSearchOrder(records, CLIENT, id, local.url, true, {
    sector: "food", areas: ["dubai"], goals: ["calls"] }, ["en"]);
  for (const [step, proof] of [["brief", undefined], ["readback", "filed"],
    ["payment", "evt-1"]] as const) {
    await recordSearchStep(records, CLIENT, id, step, proof);
  }
  const order = async () => (await records.get<any>("search-order",
    `${CLIENT}/${id}`))!;
  const faults = new Set<string>();
  let delivered = 0, seen = 0, items = 0;
  for (day = 1; day <= DAYS; day++) {
    if (day === RESTART) {
      h = await host(db, { now: clock });
      ({ w, records, steps } = await boot());
      say("  restarted");
    }
    const fine = FINE && day <= 2;
    const [runs, gap] = fine ? [144, H / 6] : [3, H];
    for (let t = 0; t < runs; t++) {
      for (const s of steps) {
        try { await s.run(); } catch (e) {
          faults.add(`${s.id}: ${String((e as Error).message).slice(0, 90)}`);
        }
      }
      clock.add(gap);
      vi.setSystemTime(Date.now() + gap);
    }
    const now = await order();
    if (now.done.includes("preview") && !now.done.includes(
      "client-approval")) {
      const act = await recordSearchAct(jobsEnv(h, w, "runner"), CLIENT, id,
        h.time.iso(), { kind: "approve" });
      if (!act.ok) say(`  approve refused: ${act.message}`);
    }
    const rows = (await listQueue(records)).filter((r: any) =>
      r.state === "open");
    if (CLOSE === "page" && day > 5) {
      for (const it of rows.filter((r: any) =>
        !/port-missing|client-not-told/.test(r.kind))) {
        await finishItem(records, (it as any).id,
          { id: "amal", name: "Amal" }, "go on", h.time.iso(),
          (it as any).at);
      }
    }
    if (CLOSE === "goon" && day > 5 && day % 3 === 0) await goOn(h);
    const after = await order();
    if (!delivered && after.done.includes("handover")) delivered = day;
    const mail = await records.list<any>("client-message");
    const lines = mail.slice(seen).map(({ value: m }) =>
      `${m.kind}: `
      + `${String(m.en ?? m.text ?? JSON.stringify(m)).slice(0, 200)}`);
    seen = mail.length;
    say(`day ${day}: last=${after.done.at(-1)} stuck=${after.stuck ?? "-"} `
      + `paid-calls=${spawns} open-rows=${rows.length} `
      + rows.map((r: any) => r.kind).join(","));
    for (const l of lines) say(`  client: ${l}`);
    items = Math.max(items, rows.filter((r: any) =>
      !/client-not-told/.test(r.kind)).length);
    if (process.env["SHOW"]) {
      const o: any = await order();
      say(`  quiet=${JSON.stringify(o.quiet)} asking=${o.asking?.state} ${
        JSON.stringify(o.asking?.turns?.slice(-3))}`);
    }
    clock.add(DAY - runs * gap);
    vi.setSystemTime(Date.now() + DAY - runs * gap);
  }
  say(`RESULT seat=${SEAT} how=${HOW} close=${CLOSE} delivered=${
    delivered || "never"} paid-calls=${spawns}`);
  say(`ITEMS ${items}`);
  say(`ASKS ${asked.slice(0, 9).map((t) => Math.round((t - asked[0]!)
    / 60_000)).join(" ")}`);
  const end = await order();
  say(`DONE ${end.done.join(",")}`);
  say(`CLOSED ${Boolean(end.closed)} log: ${end.log.filter((l: string) =>
    l.startsWith("closed")).join("; ")}`);
  say(`FILES report=${Boolean(end.facts)} weekly=${
    end.weekly ? JSON.stringify(end.weekly).length : 0}`);
  for (const f of faults) say(`FAULT ${f}`);
  local.close();
  fs.writeFileSync(process.env["OUT"] ?? "/tmp/silent.txt",
    `${out.join("\n")}\n`);
}, 900_000);
