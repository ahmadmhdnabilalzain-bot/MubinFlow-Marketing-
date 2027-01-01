// A new calendar version never drops the number of a slot that has made
// work: it is handed back with the numbers named.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingPieceIdOf, marketingScriptedClassifier,
} from "../../../src/marketing";
import {
  marketingKeyedId,
} from "../../../src/marketing/services/common";
import { marketingStoreMakeAttempts } from
  "../../../src/marketing/services/make-attempts-store";
import { CLIENT, m2aRig } from "./m2a-kit";
import { marketingToolHost } from "./pointed-host";
import { put } from "./w1-kit";

const KEY = "rim-202702-001";

async function filed() {
  const r: any = await m2aRig();
  for (const a of ["marketing-strategy", "content-pillars",
    "brand-guidelines", "research-dossier", "content-calendar"]) {
    await put(r, a, "signed-off");
  }
  return r;
}

/** Version 2 of the calendar on file, as its maker hands it in. */
async function again(r: any, change: (body: any) => any = (b) => b) {
  const l = await r.ports.store.list(CLIENT, "document");
  const v1 = l.records.map((x: any) => x.record)
    .find((d: any) => d.envelope.artifact === "content-calendar");
  const { signOff: _, release: __, clientApproval: ___, ...env } =
    v1.envelope;
  const step: any = { kind: "start", artifact: "content-calendar",
    version: 2, period: v1.period, by: "social-media-manager" };
  const task: any = { id: "00000000-0000-4000-8000-0000000000c2",
    client: CLIENT, agent: step.by, artifact: step.artifact,
    step: "start", version: 2, todo: "Again.", builtFrom: [],
    period: v1.period, state: "running",
    createdAt: "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const tools = marketingToolHost(r.ports, marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) }), {});
  return tools.forRun({ client: CLIENT, agent: step.by, task, step })
    .call("artifact_submit", { as: "draft", document: { envelope:
      { ...env, version: 2, status: "draft" },
    body: change(structuredClone(v1.body)) } }) as Promise<any>;
}
const renumber = (b: any) => JSON.parse(JSON.stringify(b)
  .replaceAll('_001"', '_091"'));
const pulled = (b: any) => {
  b.postAssetsAndApprovals[0].publishStatus = "pulled";
  return b;
};
const attempt = async (r: any) => expect(await marketingStoreMakeAttempts(
  r.ports.store, (c, k) => marketingPieceIdOf(c, k, "slot")).claim({
  client: CLIENT, piece: KEY, asset: "still-one", kind: "image", attempt: 1,
  key: "attempt-key-1", provider: "fal", model: "m", prompt: "p", seed: 1,
  estimate: 10, cost: 10, state: "failed-charged", by: "generation-specialist",
  at: "2026-12-06T09:00:00.000Z" } as never))
  .toMatchObject({ claimed: true });
/** A post of the slot, as an earlier pass left it. */
const posted = async (r: any) => expect(await r.ports.store.create(CLIENT,
  "post", { id: marketingKeyedId("post", CLIENT, "rim_202702_001",
    "instagram"), client: CLIENT, platform: "instagram", kind: "image",
  media: [`${CLIENT}/media/a.jpg`], words: "Hello.", state: "ready",
  dueAt: "2027-02-02T09:00:00.000Z", platformFields: {}, builtFrom:
    [{ artifact: "copy-deliverable", version: 1 }] } as never))
  .toMatchObject({ ok: true });

describe("a new calendar version and its slot numbers", () => {
  it.each([["a paid attempt", attempt], ["a post", posted], ["a hand-in",
    (r: any) => put(r, "design-deliverable", "signed-off", {}, KEY)]])(
    "goes back where it loses the number of %s", async (_, work) => {
      const r = await filed();
      await work(r);
      const got = await again(r, renumber);
      expect(got.ok).toBe(false);
      expect(got.message).toContain("rim_202702_001");
      expect(got.message).toContain("pulled");
    });
  it("is taken where the numbered slot has no work yet", async () => {
    expect(await again(await filed(), renumber))
      .not.toHaveProperty("message");
  });
  it("is taken where a made slot keeps its number, pulled", async () => {
    const r = await filed();
    await attempt(r);
    expect(await again(r, pulled)).toMatchObject({ ok: true });
  });
});
