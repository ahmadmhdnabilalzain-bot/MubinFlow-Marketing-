import { expect, it } from "vitest";
import { CLIENT, PERIOD, askAsClient, m2aRig, stateOf } from "./m2a-kit";
import {
  marketingIsSeatRelease,
} from "../../../src/marketing/services/orchestrator-seat-release";

it("4qp: a release the lifecycle gives to an agent seat is made by "
  + "the walk, with no agent run for it and no person waited for",
async () => {
  const r = await m2aRig();
  await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
  const orch = r.make();
  let last;
  for (let i = 0; i < 40; i += 1) {
    last = await orch.runClient({ client: CLIENT, period: PERIOD });
    if (!last.ok || last.walk.ran.length === 0) break;
  }
  expect(last?.ok).toBe(true);
  const docs = await stateOf(r);
  expect(docs.some((d) => /^access-checklist@\d+ released$/.test(d)))
    .toBe(true);
  if (!last?.ok) return;
  expect(last.walk.waiting.filter(marketingIsSeatRelease)).toEqual([]);
  expect(last.walk.stopped).toEqual([]);
  const tasks = await r.ports.store.list(CLIENT, "task",
    (t) => t.step === "release");
  expect(tasks.ok && tasks.records.length).toBe(0);
}, 120_000);
