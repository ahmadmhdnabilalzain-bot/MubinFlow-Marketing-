// The web server's own roads to a seat: the real door, the real job-page
// route, the server's environment, and only the last program stood in.
import {
  chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync,
  readdirSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { judgePresence } from "../src/server/chat-presence";
import { findLines } from "../src/server/earlier-lines";
import { underChat } from "../src/server/chat";
import { runnerChatPeople, runnerSheetAsk }
  from "../src/server/chat-people";
import { withinScope } from "../src/server/scope-guard";
import { intakeJob } from "../../../tools/lib/chat-intake-job.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { jobAct } from "../src/server/data/mine-job";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { SERVER_UNSET, standInClaude }
  from "../../../packages/host-prod/tests/seat-stand-in";
import { ensureJobFolder }
  from "../../../packages/host-prod/src/job-usage";
import { CLIENT, jobWorld, markPaid } from "./job-world";

const sdk = vi.hoisted(() => {
  const calls: string[] = [];
  return { calls, module: () => ({
    query: (a: { options: { model: string } }) => (async function* () {
      calls.push(a.options.model);
      yield { type: "result", subtype: "success", total_cost_usd: 0.001,
        result: '{"outside":false,"rest":""}', usage: {},
        modelUsage: { [a.options.model]: {} } };
    })() }) };
});
vi.mock(
  "../../../packages/runner/node_modules/@anthropic-ai/"
  + "claude-agent-sdk/sdk.mjs",
  () => sdk.module());

const box = mkdtempSync(path.join(tmpdir(), "seat-roads-web-"));
const called = path.join(box, "called.log");
const asked = () => existsSync(called)
  ? readFileSync(called, "utf8").length : 0;
const kept = { ...process.env };
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;

beforeAll(async () => {
  mkdirSync(path.join(box, "bin"));
  writeFileSync(path.join(box, "bin", "claude"), standInClaude(called));
  chmodSync(path.join(box, "bin", "claude"), 0o755);
  w = await jobWorld();
  await markPaid(w.kit, w.orderId);
  await delivered();
  // the host makes the job's folder when the order opens (website-open)
  const made = await ensureJobFolder(w.kit.ports.store,
    path.join(box, "jobs"), CLIENT, w.job);
  if (!made.ok) throw new Error(made.message);
  mkdirSync(path.join(box, "tune", CLIENT, w.job), { recursive: true });
  writeFileSync(path.join(box, "tune", CLIENT, w.job, "tune.json"),
    JSON.stringify({ preset: "beams",
      tokens: ["#0b6e4f", "#f2e8dc", "#c9803a"] }));
  mkdirSync(path.join(box, "orders", CLIENT), { recursive: true });
  writeFileSync(path.join(box, "orders", CLIENT, "order.json"),
    JSON.stringify({ sector: "restaurant" }));
  for (const k of SERVER_UNSET) delete process.env[k];
  Object.assign(process.env, { MARKETING_CHAT: "on",
    MF_JOBS_ROOT: path.join(box, "jobs"),
    MARKETING_ORDERS_DIR: path.join(box, "orders"),
    MARKETING_TUNE_FOLDER: path.join(box, "tune"),
    PATH: `${path.join(box, "bin")}${path.delimiter}${process.env.PATH}` });
}, 120_000);
afterAll(async () => {
  await w?.kit.close();
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

/** A signed build, so that the chats of the job page are open. */
async function delivered() {
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const put = await w.kit.ports.store.create(CLIENT, "document", {
    client: CLIENT, jobNumber: w.job, envelope: { ...base,
      client: CLIENT, version: 40, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
}
const say = (act: string, words: string) => {
  const f = new FormData();
  f.set("words", words);
  return jobAct(w.owner, CLIENT, w.job, act as "adjustSay", f)
    .catch(() => null);
};

const reaches = async (count: () => number, road: () => Promise<unknown>) => {
  const before = count();
  await road();
  expect(count()).toBeGreaterThan(before);
};

describe("every road of the web server to a seat", () => {
  it("presence: is the client asking after us", () => reaches(asked,
    () => judgePresence("are you there?", "kestrel-bakery")));
  it("recall: the old lines a question is about", () => reaches(asked,
    // the stand-in's answer holds no list: only the call is walked
    () => findLines("what did I say?", ["we sell bread"],
      "kestrel-bakery").catch(() => [])));
  it("the document sheet, inside the intake chat", () => reaches(asked,
    () => withUsage({ job: intakeJob("kestrel-bakery"),
      step: "intake-chat", role: "client-onboarding", preBrief: true },
    () => runnerSheetAsk({ role: "client-onboarding", system: "Read.",
      task: "a price list" } as never))));
  // the chat's own seats, under what runChat names for them (chat.ts)
  const inChat = (turn: () => Promise<unknown>) =>
    underChat({ client: "kestrel-bakery" }, turn);
  const talk = { id: "t1", ruler: "managing-director", turns: [] };
  it("the intake chat's agent", () => reaches(() => sdk.calls.length,
    () => inChat(() => runnerChatPeople().agent({ state: {
      floor: {}, turns: [], uploads: [], scenario: "new",
      service: "website", benchmarks: [], needs: [], materials: [] },
      sectors: [], turnFiles: [],
    floorMissing: [], open: [], prefilled: [] } as never))
      .catch(() => undefined)));
  it("the intake chat's reviewer", () => reaches(() => sdk.calls.length,
    () => inChat(() => runnerChatPeople().reviewer({ service:
      "website", brief: {} } as never))
      .catch(() => undefined)));
  it("the intake chat's ruler", () => reaches(() => sdk.calls.length,
    () => inChat(() => runnerChatPeople().ruler.rule(talk as never))
      .catch(() => undefined)));
  it("the scope judge of a job page chat", () => reaches(
    () => sdk.calls.length,
    () => withinScope(CLIENT, w.job, "my phone number is new",
      async () => ({ ok: true }))));
  it("the adjustment chat of the job page", () => reaches(
    () => sdk.calls.length,
    () => say("adjustSay", "the heading is small")));
  it("the scene chat of the job page", () => reaches(
    () => sdk.calls.length,
    () => say("sceneSay", "slower, please")));

  // the job page's chats go through chat-people: one file, many walks
  it("lists every file of the web server that can reach a model", () => {
    const reaches = new RegExp("claudeAsk|claude-agent-sdk|sdkSee|"
      + "sdkSession|gatedCommand|gatedReader");
    const files = (d: string): string[] => readdirSync(d,
      { withFileTypes: true }).flatMap((e) => e.isDirectory()
      ? files(path.join(d, e.name)) : [path.join(d, e.name)]);
    const src = path.resolve(import.meta.dirname, "../src");
    const found = files(src).filter((f) => reaches.test(
      readFileSync(f, "utf8").replace(/^\s*(\/\/|\*|\/\*\*).*$/gm, "")))
      .map((f) => path.relative(src, f));
    expect(found.sort()).toEqual(["server/chat-people.ts",
      "server/chat-presence.ts", "server/earlier-lines.ts"]);
  });
});
