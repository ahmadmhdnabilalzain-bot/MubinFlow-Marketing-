// LEDGER 5dp: a ruling made inside one of the job's chats reads that job's
// order. Each chat goes red when its frame is taken off.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptSay, setConceptAgent } from "../src/server/concept-say";
import { adjustSay, sceneSay, setAdjustAgent, setSceneAgent }
  from "../src/server/job-change";
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const seen: string[] = [];
// what a ruling from inside the chat meets
const probe = async () => {
  seen.push(await asRuling(async () =>
    chatFirst(async () => ruledTask("q")))
    .then(() => "ruled", (e: Error) => e.message));
  return { say: "Noted." };
};

beforeAll(async () => {
  w = await jobWorld();
  const folder = mkdtempSync(join(tmpdir(), "frames-"));
  mkdirSync(join(folder, CLIENT, w.job), { recursive: true });
  writeFileSync(join(folder, CLIENT, w.job, "tune.json"),
    JSON.stringify({ preset: "beams",
      tokens: ["#0b6e4f", "#f2e8dc", "#c9803a"] }));
  process.env["MARKETING_TUNE_FOLDER"] = folder;
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const put = await createCited(w.kit.ports.store, CLIENT, {
    client: CLIENT, jobNumber: w.job, envelope: { ...base, client: CLIENT,
      version: 40, status: "signed-off", signOff: {
        by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
  setConceptAgent(probe as never);
  setAdjustAgent(probe as never);
  setSceneAgent(probe as never);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const form = () => {
  const f = new FormData();
  f.set("words", "warmer light please");
  return f;
};
const roads = {
  concept: () => conceptSay(w.kit, w.owner, CLIENT, w.job, "warmer", {}),
  adjustment: () => adjustSay(w.kit, w.owner, CLIENT, w.job, form(), true),
  scene: () => sceneSay(w.kit, w.owner, CLIENT, w.job, form(), true),
};

describe.each(Object.entries(roads))("the %s chat", (_name, say) => {
  it("has the job's order in hand", async () => {
    seen.length = 0;
    const got = await say();
    expect(seen, JSON.stringify(got)).not.toEqual([]);
    for (const s of seen) expect(s).not.toMatch(/no order in hand/);
  });
});
