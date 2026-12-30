// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { marketingAdjustChat } from "../../src/marketing";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { C, client, V, world } from "./zip-kit";

it("a change chat agent that stays silent is told to the team", async () => {
  const w = await world();
  const b = loadFixture("website-build");
  await w.store.create(C, "document", { client: C, jobNumber: w.job,
    envelope: { ...b["envelope"] as object, client: C, version: V },
    body: b["body"] } as never);
  const chat = marketingAdjustChat({ ports: { store: w.store, clock: {
    now: async () => ({ ok: true, instant: w.now() }) } } as never,
  agent: async () => {
    throw Object.assign(new Error("no answer"), { noAnswer: true });
  } });
  for (const words of ["Remove the phone.", "Hello?", "Anyone there?"]) {
    await chat.reply(C, w.job, words, client as never);
  }
  const rows = await w.store.list(C, "alarm");
  expect(rows.ok ? rows.records.length : 0).toBeGreaterThan(0);
});
