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
let team: DeskDeps["team"];

vi.mock("../src/server/host", () => ({ kit: async () => ({
  prod: { alerts: { book } },
  ports: { clock: { now: async () => ({ ok: true,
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

  it("keeps a failing talk's row there too", async () => {
    await team("demo", "website", "its record is broken");
    await team("demo", "website", "its record is broken");
    expect((await book.list()).filter((a) => a.client === "demo"))
      .toMatchObject([{ subject: "chat talk stuck" }]);
  });
});
