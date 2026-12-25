// A talk turn that may run unpaid is shown the talk's own tools and no
// other: nothing that makes, renders or searches.
import path from "node:path";
import { describe, expect, it } from "vitest";
import { storedServices } from "../src/pack-scope";
import { toolNamesFor } from "../src/subsets";

const ROOT = path.resolve(import.meta.dirname, "../../..");

describe("the tools of a talk turn", () => {
  it.each(["managing-director", "account-manager", "client-onboarding"])(
    "%s gets the talk's moves only", (agent) => {
      expect([...toolNamesFor(ROOT, agent, { artifact: "consult" as never,
        step: "loop-talk-turn" })].sort()).toEqual(["artifact_read",
        "consult_answer", "talk_close", "task_update"]);
    });
});

describe("the packs of a talk turn", () => {
  const world = (chats: string[]) => storedServices({
    get: async () => ({ ok: false, message: "no such record" }),
    list: async () => ({ ok: true, records: chats.map((service) =>
      ({ record: { service } })) }) } as never);
  const task = { client: "demo-bakery", period: "2026-12-07-1d" };
  const turn = { ...task, step: "loop-talk-turn" } as never;

  it("takes the intake chats' services with no scope", async () => {
    expect(await world(["website", "organic-social", "website"])(turn))
      .toEqual(["website", "organic-social"]);
  });

  it("fails with no scope and no chat, as any other step", async () => {
    await expect(world([])(turn)).rejects.toThrow(/no scope stored/);
    await expect(world(["website"])({ ...task, step: "start" } as never))
      .rejects.toThrow(/no scope stored/);
  });
});
