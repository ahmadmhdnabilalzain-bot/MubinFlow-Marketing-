import { spawnSync } from "node:child_process";
import path from "node:path";
import {
  marketingAnswerAlarm, type MarketingClock,
} from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { fileRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { createService } from "../src/service";
import { heartbeatLost, type Heartbeat } from "../src/status";
import {
  ROOT, addClient, fakeJobs, held, open, tempRun, tickUntilQuiet,
} from "./kit";
import { pinnedClock } from "../../pilot/tests/kit";

const CLIENT = "demo-bakery";

// A real run lease, never a short one: a walk whose lease lapses stops
// early, and a busy machine let a few seconds pass between renewals.
const LEASE = 60;

/** The same clock, `ms` later: past a dead process's lease at once. */
function later(ms: number): MarketingClock {
  const c = pinnedClock();
  return { localDate: c.localDate, now: async () => {
    const t = await c.now();
    return t.ok ? { ok: true, instant: new Date(Date.parse(t.instant)
      + ms).toISOString() } : t;
  } };
}

async function serve(folder: string) {
  const p = await open({ folder, leaseSeconds: LEASE, parallel: 4 });
  await addClient(p, CLIENT);
  const rec = fileRecords(path.join(folder, "service"));
  const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
    records: rec, settings: { leaseSeconds: LEASE, perClient: 4 } });
  return { p, rec, s };
}

describe("a service killed in the middle of a step", () => {
  it("is replaced; the step is held, and runs once on a person's answer",
    async () => {
      const base = await serve(tempRun());
      await tickUntilQuiet(base.s);
      const want = await held(base.p, CLIENT);
      await base.p.close();
      let used = 0;
      for (const at of [6, 5, 4, 3]) {
        const dir = tempRun();
        const child = spawnSync("node", ["--import", "tsx", path.join(
          import.meta.dirname, "child.ts"), dir, String(at)],
        { cwd: ROOT, encoding: "utf8", timeout: 100_000 });
        if (child.signal !== "SIGKILL") continue;
        // the dead holder's leases have lapsed for whoever comes next
        const p = await open({ folder: dir, leaseSeconds: LEASE,
          parallel: 4, clock: later(2 * LEASE * 1000) });
        const t = await p.ports.store.list(CLIENT, "task");
        const open1 = t.ok ? t.records.filter((r) =>
          r.record.state === "running").map((r) => r.record.id) : [];
        if (open1.length === 0) { await p.close(); continue; }
        used = at;
        const rec = fileRecords(path.join(dir, "service"));
        const dead = (await rec.list<Heartbeat>("heartbeat"))[0]!.value;
        expect(dead.state).toBe("working");
        // a second service takes over
        const s = createService({ host: pilotHost(p), jobs: fakeJobs()
          .ports, records: rec, settings: { leaseSeconds: LEASE,
            perClient: 4 } });
        await tickUntilQuiet(s);
        // a start with no result is never bought again by itself
        const rows = async () => {
          const l = await p.ports.store.list(CLIENT, "alarm", (a) =>
            a.subject.startsWith("run ") && !a.closedAt);
          return l.ok ? l.records.map((r) => r.record.subject) : [];
        };
        const held1 = await rows();
        expect(held1.map((x) => x.slice(4)).sort())
          .toEqual([...open1].sort());
        const before = await p.ports.store.list(CLIENT, "agent-run");
        expect(before.ok && before.records.filter((r) =>
          open1.includes(r.record.task))).toEqual([]);
        const at1 = new Date(Date.parse("2027-01-01T00:00:00Z"))
          .toISOString();
        for (const subject of held1) {
          await marketingAnswerAlarm(p.ports.store, CLIENT, "talk-held",
            subject, at1, "account-manager",
            { kind: "action", words: "Run it again.", goOn: true });
        }
        await tickUntilQuiet(s);
        expect(await rows()).toEqual([]);
        const got = await held(p, CLIENT);
        expect(got.documents).toEqual(want.documents);
        expect(got.tasks).toEqual(want.tasks);
        // each step that was inside its run ran once more, on the answer
        const runs = await p.ports.store.list(CLIENT, "agent-run");
        for (const id of open1) {
          const mine = runs.ok ? runs.records.filter((r) =>
            r.record.task === id) : [];
          expect(mine.filter((r) => r.record.state === "done").length)
            .toBe(1);
        }
        const beats = await rec.list<Heartbeat>("heartbeat");
        const now = new Date(Date.now() + 600_000).toISOString();
        expect(beats.length).toBe(2);
        expect(beats.filter((b) => heartbeatLost(b.value, now)).length)
          .toBe(2);
        expect(beats.find((b) => b.key === s.owner)?.value.state)
          .toBe("idle");
        await p.close();
        break;
      }
      expect(used).toBeGreaterThan(0);
    }, 180_000);
});
