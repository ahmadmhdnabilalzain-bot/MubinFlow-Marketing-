// A real order never goes on with the weaker search in silence: a
// making or reviewing step stops with a plain reason before any model
// call; a search that fails mid-run stops the run too.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Knowledge } from "../src/knowledge";
import { readAgentFile } from "../src/definition";
import { createRunner } from "../src";
import { ALL_SERVICES, ROOT, TASK, clock, fakeHost, scripted }
  from "./kit";
import type { RunEvent } from "../src/types";

const was = process.env.RERANK;
beforeEach(() => { process.env.RERANK = "off"; });
afterEach(() => {
  if (was === undefined) delete process.env.RERANK;
  else process.env.RERANK = was;
});

async function run(strictSearch: boolean) {
  const session = scripted(async () => {});
  const events: RunEvent[] = [];
  const runner = createRunner({ root: ROOT, session, clock, strictSearch,
    limits: { maxTurns: 10, maxSeconds: 60, maxCostMicros: 1_000_000 },
    services: ALL_SERVICES, ids: () => "00000000-0000-4000-8000-"
      + "0000000000e1",
    sink: { event: (e) => { events.push(e); } } });
  const r = await runner.run(TASK.client, { task: TASK,
    tools: fakeHost().host });
  return { r, session, events };
}

describe("the search on a real order", () => {
  it("stops a making step, with the reason, before the model", async () => {
    const { r, session, events } = await run(true);
    expect(session.seen).toHaveLength(0);
    expect(r.ok && r.run.state).toBe("failed");
    const end = events.find((e) => e.kind === "end");
    expect(end?.kind === "end" && end.reason)
      .toMatch(/knowledge search: .*npm run search:setup/);
  });
  it("leaves a run that is no real order to go on", async () => {
    const { r, session } = await run(false);
    expect(session.seen).toHaveLength(1);
    expect(r.ok && r.run.state).toBe("done");
  });
  it("stops at a search that cannot run in full", async () => {
    const a = readAgentFile(ROOT, "project-manager");
    const k = new Knowledge(ROOT, a.packs, a.body);
    const told: string[] = [];
    k.requireFull((why) => told.push(why));
    await expect(k.searchRanked("who signs off a go-live"))
      .rejects.toThrow(/cannot run in full/);
    expect(told.join()).toMatch(/switched off/);
  });
  it("records the weaker search where it may go on", async () => {
    const a = readAgentFile(ROOT, "project-manager");
    const k = new Knowledge(ROOT, a.packs, a.body);
    await k.searchRanked("who signs off a go-live");
    expect(k.dense?.used).toBe(false);
    expect(k.rerank?.warning).toMatch(/switched off/);
  });
  it("puts the reader's choice first, by meaning", async () => {
    const a = readAgentFile(ROOT, "project-manager");
    const k = new Knowledge(ROOT, a.packs, a.body);
    let third = "";
    k.readWith(async (_system, prompt) => {
      if (!prompt.startsWith("Question:")) return '["go-live approval"]';
      let file = "";
      for (const line of prompt.split("\n")) {
        if (line.startsWith(" 3 ")) third = file;
        else if (!line.startsWith(" ")) file = line;
      }
      return "[3]";
    });
    const text = await k.searchRanked("who signs off a go-live");
    expect(third).not.toBe("");
    expect(text.split("\n")[0]).toContain(`1. ${third}:`);
  });
  it("says so when the reader cannot be had", async () => {
    const a = readAgentFile(ROOT, "project-manager");
    const k = new Knowledge(ROOT, a.packs, a.body);
    let calls = 0;
    k.readWith(async () => { calls += 1; throw new Error("overloaded"); });
    const text = await k.searchRanked("who signs off a go-live");
    expect(calls).toBe(2);
    expect(text).toMatch(/^1\. /);
    expect(k.dense?.warning).toMatch(/meaning reader not used: overloaded/);
  });
});
