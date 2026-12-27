// A desk that is down, or a talk that keeps failing, is filed in the
// host's alert book, the one our screens list: kept across a restart,
// and one row for one cause, never one a tick.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { DeskDeps } from "../src/server/chat-desk";

type Row = { id: string; subject: string; client: string | null };
// what the database keeps: it outlives the process
const kept = new Map<string, Row>();
const book = { get: async (id: string) => kept.get(id),
  put: async (a: Row) => { kept.set(a.id, a); },
  list: async () => [...kept.values()] };
let ticks = 0;
// the client's alarms: the Account Manager's list
type Alarm = { kind: string; subject: string; owner?: string;
  answer?: object; closedAt?: string };
const alarms = new Map<string, Alarm>();
const no = { ok: false, code: "not-found", message: "none" };
const store = {
  create: async (c: string, _k: string, a: Alarm) => {
    const key = `${c}/${a.subject}`;
    if (alarms.has(key)) return { ok: false, code: "exists", message: "" };
    alarms.set(key, a);
    return { ok: true };
  },
  get: async (c: string, _k: string, id: string) => {
    const a = alarms.get(`${c}/${id.replace("talk-held/", "")}`);
    return a ? { ok: true, record: a, version: 1 } : no;
  },
  update: async () => ({ ok: true }),
  list: async (c: string, _k: string, f: (a: Alarm) => boolean) => ({
    ok: true, records: [...alarms].filter(([k, a]) =>
      k.startsWith(`${c}/`) && f(a)).map(([, a]) => a) }) };
let team: DeskDeps["team"];

vi.mock("../src/server/host", () => ({ kit: async () => ({
  prod: { alerts: { book } },
  ports: { store, clock: { now: async () => ({ ok: true,
    instant: new Date().toISOString() }) },
  notify: { put: async () => ({ ok: true }) } } }) }));
vi.mock("../src/server/desk-health", async (real) => ({
  ...(await real<typeof import("../src/server/desk-health")>()),
  TICK_MS: 50 }));
vi.mock("../src/server/chat-desk-engine", () => ({
  deskEngine: async () => ({}) }));
vi.mock("../src/server/chat-desk", () => ({
  chatDesk: (d: DeskDeps) => {
    team = d.team;
    return { sweep: async () => {
      ticks += 1;
      throw new Error("the desk is down");
    } };
  } }));

const { startChatDesk } = await import("../src/server/chat-desk-host");
type Slot = { __mubinDesk?: { timer?: NodeJS.Timeout | undefined;
  desk?: unknown } };

/** As a new process: no ticker, no desk, the same database. */
function restart() {
  const slot = (globalThis as unknown as Slot).__mubinDesk!;
  clearInterval(slot.timer);
  delete slot.timer;
  delete slot.desk;
  startChatDesk();
}
const run = async (n: number) => {
  const from = ticks;
  await vi.waitFor(() => { expect(ticks - from).toBeGreaterThan(n); },
    { timeout: 20_000, interval: 25 });
};

describe("what our team is told", () => {
  it("is one row for a desk down ten ticks, there after a restart",
    async () => {
      vi.stubEnv("MARKETING_RUN_FOLDER",
        fs.mkdtempSync(path.join(os.tmpdir(), "alert-")));
      vi.spyOn(console, "error").mockImplementation(() => {});
      startChatDesk();
      await run(10);
      restart();
      await run(10);
      expect((await book.list()).map((a) => a.subject))
        .toEqual(["chat desk stopped"]);
    }, 40_000);

  it("gives a failing talk one held row, the Account Manager's",
    async () => {
      await team("demo", "website", "its record is broken");
      await team("demo", "website", "its record is broken");
      expect([...alarms.values()]).toMatchObject([{ kind: "talk-held",
        owner: "account-manager" }]);
      expect(alarms.size).toBe(1);
      // that row is the one: nothing beside it on the owner's screen
      expect((await book.list()).filter((a) => a.client === "demo"))
        .toEqual([]);
    });

  it("raises a new row for a failure after an answer or a close",
    async () => {
      const open = () => [...alarms.values()]
        .filter((a) => !a.answer && !a.closedAt);
      open()[0]!.answer = { by: "account-manager" };
      await new Promise((r) => setTimeout(r, 5));
      await team("demo", "website", "its record is broken");
      expect([alarms.size, open().length]).toEqual([2, 1]);
      open()[0]!.closedAt = new Date().toISOString();
      await new Promise((r) => setTimeout(r, 5));
      await team("demo", "website", "its record is broken");
      await team("demo", "website", "another reason");
      expect([alarms.size, open().length]).toEqual([3, 1]);
    });
});
