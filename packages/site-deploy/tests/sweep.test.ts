import { describe, expect, it } from "vitest";
import { runScheduler } from "../src";
import { C, scheduler, site, world } from "./sched-kit";

describe("the clean-up of saved hosting logins", () => {
  it("runs for every client on each scheduler run", async () => {
    const s = scheduler(await world("none-yet"), site().http);
    const asked: string[] = [];
    s.deps.sweepLogins = async (c) => { asked.push(c); return ["J1"]; };
    const r = await runScheduler(s.deps);
    expect(asked).toEqual([C]);
    expect(r.clients[0]?.cleaned).toEqual(["J1"]);
  });
  it("leaves the rest of the run going when it fails", async () => {
    const s = scheduler(await world("none-yet"), site().http);
    s.deps.sweepLogins = async () => { throw new Error("store down"); };
    s.deps.clients = async () => [C];
    const r = await runScheduler(s.deps);
    expect(r.clients[0]?.problems).toContain("store down");
    expect(r.clients[0]?.sent).toBeDefined();
  });
});
