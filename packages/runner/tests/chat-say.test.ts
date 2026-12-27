// What a chat agent says by its tool is the reply the loop checks: a
// refused one is mended and only the mended words come back; the rest of
// the call stands as first received; an unread one does not come back.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chatSession } from "../src/loop-session";
import { runnerAdjustAgent } from "../src/adjust-agent";
import { runnerConceptAgent } from "../src/concept-agent";
import { runnerSceneAgent } from "../src/scene-agent";
import { runnerIntakeSeats } from "../src/intake-seats";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import type { IntakeAgentsConfig } from "../src/intake-agents";
import { END, ROOT } from "./kit";

const BAD = "Every branch of yours opens on Sundays.";
const PRICE = "It comes to five hundred for the whole of it.";
const GOOD = "I will say it back first. Shall I go ahead?";
const LIMITS = { maxTurns: 2, maxSeconds: 30, maxCostMicros: 100_000 };
type Req = { first: string; tools: { name: string }[];
  dispatch(n: string, i: unknown): Promise<unknown> };

/** The agent says `BAD`, then `GOOD` once told; `speaks` is the reader
 * of the reviewer's points. */
function world(speaks: boolean, extra: object, first = BAD) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "say-"));
  const read: string[] = [];
  let runs = 0;
  const inner = { run: async (r: Req) => {
    const mend = (runs += 1) > 1;
    await r.dispatch(r.tools.at(-1)!.name, { ...extra,
      ...(mend ? { request: "another" } : {}), say: mend ? GOOD : first });
    return END;
  } };
  const ask = async (a: { task: string }) => {
    read.push(a.task);
    const say = (o: object) => ({ costUsd: 0, text: JSON.stringify(o) });
    if (a.task.includes("--- your points ---")) {
      return speaks ? say({ settled: true, words: "OK to send." })
        : { costUsd: 0, text: "" };
    }
    return say({ adjustments: a.task.includes("Every branch") ? [{ what:
      "name no price", where: "all", rule: "support/bar" }] : [],
    checked: [...a.task.matchAll(/^## segment (\S+)$/gm)]
      .map((m) => ({ segment: m[1], reason: "read" })) });
  };
  const cfg = { root: ROOT, limits: LIMITS, session: chatSession(
    inner as never, { ask: ask as never, config: config(false),
      services: ["support"] }) } as IntakeAgentsConfig;
  const run = <T>(f: () => Promise<T>) => withUsage({ job:
    "INT-intake-demo", dir, message: "demo/website/m1" }, f);
  const rows = () => {
    const f = path.join(dir, "held.json");
    return fs.existsSync(f)
      ? (JSON.parse(fs.readFileSync(f, "utf8")) as unknown[]).length : 0;
  };
  return { cfg, run, read, rows };
}

const STATE = { service: "website", turns: [], floor: {}, benchmarks: [],
  brief: {}, uploads: [], materials: [] };
type Seat = (c: IntakeAgentsConfig) => Promise<{ say: string;
  request?: unknown }>;
const AGENTS: [string, object, Seat][] = [
  ["intake", { remember: ["kept"] }, (c) => runnerIntakeSeats(c).agent({
    state: STATE, floorMissing: [], open: [], prefilled: [], sectors: [],
    turnFiles: [], siteFacts: [] } as never) as never],
  ["adjustment", { request: "first" }, (c) => runnerAdjustAgent(c)({
    turns: [], delivered: [], roundsLeft: 2 } as never) as never],
  ["scene", {}, (c) => runnerSceneAgent(c)({
    turns: [], roundsLeft: 2, levers: [] } as never) as never],
  ["concept", {}, (c) => runnerConceptAgent(c)({ turns: [],
    concepts: [], setsMade: 1 } as never) as never],
];

describe.each(AGENTS)("the %s agent's say", (_name, extra, ask) => {
  it("refused: only the mended words come back", async () => {
    const w = world(true, extra);
    const got = await w.run(() => ask(w.cfg));
    expect(w.read[0]).toContain(BAD);
    expect(got.say).toBe(GOOD);
    // the rest of the call is as first received, never done again
    if ("request" in extra) expect(got.request).toBe("first");
    expect(w.read.at(-1)).toContain(GOOD);
  });

  it("a price is stopped by the gate, mended words only", async () => {
    const w = world(true, extra, PRICE);
    expect((await w.run(() => ask(w.cfg))).say).toBe(GOOD);
  });

  it("its reader silent: nothing comes back, one row", async () => {
    const w = world(false, extra);
    await expect(w.run(() => ask(w.cfg))).rejects.toThrow();
    expect(w.rows()).toBe(1);
  });
});
