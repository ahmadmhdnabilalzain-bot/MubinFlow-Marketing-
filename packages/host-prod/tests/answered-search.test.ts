// A search order held on a talk, released by a person on the team's queue,
// goes on by the runner's own `jobs` pass; a seat that fails once or stays
// silent after the release leaves a retry or one open row.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { answerAlarm } from "../../worker-service/src/figures-alarm";
import { searchRules }
  from "../../worker-service/src/search-adapters";
import {
  recordClientAct, recordClientStep, startSearchOrder,
  type SearchJobPorts,
} from "../../worker-service/src/search-jobs";
import { runnerSteps, runnerTick, type RunnerWiring } from "../src";
import { jobsEnv } from "../src/runner-steps";
import { AFTER, type After } from "./answered-services-kit";
import { CLIENT, freshDb, hand, host } from "./kit";

vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});
const rules = searchRules(JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")));

/** The seats of the held talk: mute until released, then once as `after`. */
function seats(after: After) {
  const seen = { released: false, asked: 0, spoke: false };
  const ports = { rules, store: async () => undefined,
    seen: async (_o: unknown, work: string) =>
      ({ brief: "b", client: "c", work }),
    audit: async (s: string) => (s === "audit-onpage" ? [{
      id: "title-missing", level: "high", owner: "seo-specialist",
      count: 1, evidence: [{ url: "https://client.example/" }] }] : []),
    approve: async (_set: unknown, seat: string) => ({ seat, at: "",
      notes: [seen.spoke ? "fine" : "drop it"],
      verdict: seen.spoke ? "approved" : "returned" }),
    answer: async () => {
      if (!seen.released) return { words: " ", drop: [] };
      seen.asked += 1;
      if (seen.asked === 1 && (after === "throws" || after === "fails")) {
        throw new Error("the seat broke");
      }
      if (after === "silent") return { words: " ", drop: [] };
      seen.spoke = true;
      return { words: "Taken out.", drop: [] };
    } } as unknown as SearchJobPorts;
  return { seen, ports };
}

async function walk(after: After) {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: h.time.iso() });
  const s = seats(after);
  const wiring: RunnerWiring = { env: {},
    search: { ports: s.ports, rules } };
  const tick = async () => {
    clock.add(10 * 60_000);
    await runnerTick(h, runnerSteps(h, wiring, "w")
      .filter((x) => x.id === "jobs"), "w");
  };
  const e = jobsEnv(h, wiring, "w");
  await startSearchOrder(e.records, CLIENT, "S1", "u", false, undefined,
    ["en", "ar"]);
  await tick();
  for (const [step, proof] of [["brief"], ["readback", "yes"],
    ["payment", "evt"]] as const) {
    await recordClientStep(e.records, CLIENT, "S1", step, proof);
  }
  await tick();
  await recordClientAct(e, CLIENT, "S1", h.time.iso(), { kind: "approve" });
  for (let i = 0; i < 6; i += 1) await tick();
  const open = async () => {
    const got = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    if (!got.ok) throw new Error("unread");
    return got.records.map((x) => x.record);
  };
  const rows = await open();
  if (rows.length !== 1) return { first: rows.length, passes: 0, s, open: 0 };
  s.seen.released = true;
  // a person answers later than the order stopped
  clock.add(60_000);
  // the door the queue's press goes through (figures-alarm.ts)
  const said = await answerAlarm({ store: h.ports.store,
    now: async () => h.time.iso() } as never, CLIENT, "talk-held",
  rows[0]!.subject, { kind: "action", words: "The seat is back." });
  if (!said) throw new Error("the answer was not taken");
  let n = 0;
  // a seat that threw is asked again at its slot, after the rest
  const most = after === "well" ? 40 : 200;
  while (!s.seen.spoke && n < most) { await tick(); n += 1; }
  await tick();
  return { first: 1, passes: n, s, open: (await open()).length };
}

describe("search: a released talk", () => {
  it.each(AFTER)("seat %s once after the release", async (after) => {
    const got = await walk(after);
    process.stdout.write(`ROW search | ${after} | first ${got.first} | `
      + `passes ${got.passes} | tried ${got.s.seen.asked} | made ${
        Number(got.s.seen.spoke)} | open ${got.open}\n`);
    expect(got.first).toBe(1);
    expect(got.s.seen.spoke ? got.open === 0 : got.open === 1).toBe(true);
  }, 120_000);
});
