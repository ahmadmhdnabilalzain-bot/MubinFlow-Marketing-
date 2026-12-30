// The scene chat on the job page's own route (LEDGER 4rl, 4lc): the
// client moves the delivered scene by words through `sceneSay`, the
// same act door as the adjustment chat. Each test fails when the route
// is not wired: a request said back is kept until the client confirms
// it, a confirmed one is one of the order's two rounds, a request
// outside the levers opens none, and an order with no scene is told so.
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SceneAgent, SceneAgentTurn } from
  "@payroll/marketing/marketing";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
let folder: string;
beforeAll(async () => {
  w = await jobWorld();
  folder = mkdtempSync(join(tmpdir(), "scene-say-"));
  mkdirSync(join(folder, CLIENT, w.job), { recursive: true });
  writeFileSync(join(folder, CLIENT, w.job, "tune.json"), JSON.stringify(
    { preset: "beams", tokens: ["#0b6e4f", "#f2e8dc", "#c9803a"] }));
  process.env["MARKETING_TUNE_FOLDER"] = folder;
  // the delivered build the chat moves a scene of
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const put = await createCited(w.kit.ports.store, CLIENT, {
    client: CLIENT, jobNumber: w.job, envelope: { ...base, client: CLIENT,
      version: 40, status: "signed-off", signOff: {
        by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
}, 120_000);
afterAll(async () => {
  delete process.env["MARKETING_TUNE_FOLDER"];
  await w?.kit.close();
});
const slot = globalThis as unknown as { __mubinScene?: SceneAgent };
const script = (turns: SceneAgentTurn[]) => {
  let n = 0;
  slot.__mubinScene = async () => {
    const t = turns[n++];
    if (!t) throw new Error("the script ran out");
    return t;
  };
};
const say = (words: string) => {
  const f = new FormData();
  f.set("words", words);
  return jobAct(w.owner, CLIENT, w.job, "sceneSay", f);
};
const rounds = async () => {
  const r = await jobOf(w.owner, CLIENT, w.job);
  if (!r.ok) throw new Error(r.message);
  return r.value.rounds;
};

describe("the scene chat on the job page", () => {
  it("keeps words past the guard whole, in numbered parts", async () => {
    const past = "slower ".repeat(20_000).trim();
    // a question back opens no request, so no round is left open
    const turn = { kind: "outside" as const,
      say: "Which part feels busy to you?" };
    script([turn, turn]);
    const r = await say(past);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const g = await w.kit.ports.store.get(CLIENT, "scene-chat", w.job);
    const mine = (g.ok ? g.record.turns : [])
      .filter((t) => t.from === "client");
    expect(mine[0]!.text).toMatch(/^\[part 1 of \d+\] /);
    expect(mine.map((t) => t.text.replace(/^\[[^\]]*\] /, "")).join("")
      .replace(/\s+/g, "")).toBe(past.replace(/\s+/g, ""));
  });
  it("says a change back, keeps it, and records one round on confirm",
    async () => {
      script([{ kind: "scene", changes: { scrollRate: 0.4 },
        say: "I will set the speed to 0.4. Shall I go ahead?" },
      { confirmed: true, say: "Done, I have passed it on." }]);
      const first = await say("Slow the scene down, it is too busy");
      expect(first).toMatchObject({ ok: true });
      expect(await rounds()).toHaveLength(0);
      const kept = await w.kit.ports.store.get(CLIENT, "scene-chat", w.job);
      expect(kept.ok && kept.record.pending?.changes)
        .toEqual({ scrollRate: 0.4 });
      expect((await say("yes")).ok).toBe(true);
      const after = await rounds();
      expect(after).toHaveLength(1);
      expect(after[0]?.request).toContain("scrollRate to 0.4");
      const t = await w.kit.ports.store.get(CLIENT, "scene-chat", w.job);
      if (process.env["SCENE_SAY_SHOW"] && t.ok) {
        for (const x of t.record.turns) {
          process.stdout.write(`${x.from}: ${x.text}\n`);
        }
        process.stdout.write(`round 1 request: ${after[0]?.request}\n`);
      }
    });
  it("a request outside the levers opens no round", async () => {
    script([{ kind: "outside", say: "I cannot change that here." }]);
    const before = (await rounds()).length;
    expect((await say("swap the headline")).ok).toBe(true);
    expect(await rounds()).toHaveLength(before);
  });
  it("a value the code refuses is sent back to the agent, not kept",
    async () => {
      script([{ kind: "scene", changes: { headline: "Hello" },
        say: "I will change the headline to Hello." }]);
      const before = (await rounds()).length;
      await say("change the headline");
      expect(await rounds()).toHaveLength(before);
    });
  it("an order with no scene says so in words", async () => {
    delete process.env["MARKETING_TUNE_FOLDER"];
    script([]);
    const r = await say("make it greener");
    expect(r).toMatchObject({ ok: false, code: "no-scene" });
    process.env["MARKETING_TUNE_FOLDER"] = folder;
  });
  it("the change guard looks first: a concept change is not a scene "
    + "move", async () => {
    script([]);
    const r = await say("change the whole concept to something new");
    expect(r.ok).toBe(false);
    // the guard's own answer: the scripted seat was never asked
    expect(["use-pick-screen", "locked"]).toContain(r.code);
  });
});
