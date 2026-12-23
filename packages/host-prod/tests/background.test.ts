import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { serveBackground } from "../src";
import { hostId } from "../src/host-id";
import { pgRecords } from "../src/kv";
import { freshDb, host } from "./kit";

// LEDGER 4qp, 4qt, 4qz: with nobody there the production host runs the
// clock's steps (live checks, follow-ups) and the service tick; a restart
// takes them up again.
type Db = Awaited<ReturnType<typeof freshDb>>;
type Beat = { tick: number; state: string };
type Host = Awaited<ReturnType<typeof host>>;

const until = async (ok: () => Promise<boolean>) => {
  for (let i = 0; i < 400; i++) {
    if (await ok()) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error("never happened");
};

const beats = (h: Host) => pgRecords(h.db, h.time.iso)
  .list<Beat>("heartbeat");
const slots = async (db: Db) => (await db.query("select key from host_kv "
  + "where area = 'runner'")).rows.map((r) => String(r.key));

/** Starts the background of a host and stops it once `id` has ticked. */
async function oneLife(h: Host, id: string,
  env: Record<string, string> = {}) {
  const stop = new AbortController();
  const done = serveBackground(h, stop.signal,
    { wiring: { env: {} }, id, env, tickMs: 50 });
  await until(async () => (await beats(h)).some((b) => b.key === id
    && b.value.tick >= 1 && b.value.state === "idle"));
  stop.abort();
  await done;
}

describe("the host's background", () => {
  it("runs the service tick and the runner, and again after a restart",
    async () => {
      const db = await freshDb();
      const h = await host(db);
      await oneLife(h, "first");
      // the scheduler holds the live checks (4qz) and the follow-ups (4qt)
      const taken = await slots(db);
      for (const step of ["scheduler/", "jobs/", "tick-watch/"]) {
        expect(taken.some((k) => k.startsWith(step))).toBe(true);
      }
      // the tick ran under the one-host lease and was noted for the watch
      expect((await db.query("select key from host_kv where area = 'lease' "
        + "and key = 'tick-done'")).rows.length).toBe(1);
      await oneLife(await host(db, { migrate: false }), "second");
      const owners = (await beats(h)).map((b) => b.key).sort();
      expect(owners).toEqual(["first", "second"]);
    }, 120_000);

  // a lease lets its own owner in again: one name for two halves, or
  // for two containers both at process 1, would run a job twice at once
  it("gives the runner and the worker names of their own", async () => {
    const db = await freshDb();
    await oneLife(await host(db), "one");
    const holders = (await db.query("select value from host_kv where "
      + "area = 'runner'")).rows.map((r) => String(r.value).split(" ")[0]);
    expect(holders.length).toBeGreaterThan(0);
    expect(holders).not.toContain("one");
  }, 120_000);

  it("names each process apart from every other", () => {
    const names = [hostId("app"), hostId("app")];
    expect(new Set(names).size).toBe(2);
    for (const n of names) {
      expect(n).toMatch(/^app-[A-Za-z0-9._:-]{1,70}$/);
    }
    for (const f of ["cli", "worker", "runner"]) {
      const code = readFileSync(new URL(`../src/${f}.ts`,
        import.meta.url), "utf8");
      expect(code).not.toMatch(/-\$\{process\.pid\}/);
    }
  });

  it("leaves a half that is switched off to its own process", async () => {
    const db = await freshDb();
    const h = await host(db);
    await oneLife(h, "solo", { MARKETING_RUNNER: "off" });
    expect(await slots(db)).toEqual([]);
  }, 120_000);

  it("is what the app command starts", () => {
    const cli = readFileSync(new URL("../src/cli.ts", import.meta.url),
      "utf8");
    const app = cli.slice(cli.indexOf('if (cmd === "app") {\n'),
      cli.indexOf('} else if (cmd === "runner")'));
    expect(app).toContain("serveBackground(host, stop.signal");
  });
});
