// Owner's order, task 4: a row of no client (a clock step, a door) is not
// left on the team page: the team-decide step asks the declared agent.
// Only the model's words are scripted; queue, talk and store are real.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { stepRan } from "../src/stopped";
import { teamDecideStep } from "../src/team-decide-step";
import { freshDb, host } from "./kit";
import { DOOR_SEATS, doorSeat } from
  "../../../apps/web/src/server/door-seats";
import { tellDoor } from "../../../apps/web/src/server/door-told";
import { ALL_POINTS } from "../../../tools/lib/points-testkit.mjs";

// a decision told to another agent carries the points of an answer
const decide = JSON.stringify({ act: "hold",
  words: "the record shows it clears by itself", points: ALL_POINTS });
const yes = JSON.stringify({ settled: true, words: "I have it",
  points: ALL_POINTS });

const AGENTS = (JSON.parse(readFileSync(new URL("../../../org/org.json",
  import.meta.url), "utf8")) as { agents: { id: string }[] }).agents
  .map((x) => x.id);

describe("a row of no client reaches the agent it declares", () => {
  it.each(AGENTS)("%s", async (agent) => {
    const h = await host(await freshDb());
    for (let i = 0; i < 3; i += 1) await stepRan(h, "s", "broken", agent);
    const asked: string[] = [];
    const step = teamDecideStep(h, () => jobsEnv(h, {}, "t"),
      async () => async (a) => {
        asked.push(a.seat);
        return { text: asked.length === 1 ? decide : yes };
      });
    await step.run();
    await step.run();
    expect(asked).toContain(agent);
    const work = await pgRecords(h.db, h.time.iso).get<{ takenBy?: unknown }>(
      "senior-queue-work", "host/stopped/s");
    expect(work?.takenBy).toBeTruthy();
    await h.close();
  });
});

// one route for each agent the doors declare
const DOORS = [...new Map(Object.keys(DOOR_SEATS)
  .map((r) => [doorSeat(r)!, r])).entries()];

describe("a door's row reaches the agent of its route", () => {
  it.each(DOORS)("%s", async (agent, route) => {
    const h = await host(await freshDb());
    await tellDoor({ routePath: route },
      async () => pgRecords(h.db, h.time.iso), h.time.iso);
    const asked: string[] = [];
    const step = teamDecideStep(h, () => jobsEnv(h, {}, "t"),
      async () => async (a) => {
        asked.push(a.seat);
        return { text: asked.length === 1 ? decide : yes };
      });
    await step.run();
    await step.run();
    expect(asked).toContain(agent);
    await h.close();
  });
});
