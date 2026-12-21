import { describe, expect, it } from "vitest";
import { marketingToolHost } from "../../../src/marketing/services";
import { m2aRig, runFor, said, submission } from "./m2a-kit";

type Ask = { ok: boolean; message: string; output?: any };
const ART = "marketing-strategy";

/** A rig whose tool host carries the given step gates (or none). */
async function rig(gates?: () => Promise<string[]>) {
  const r = await m2aRig();
  const tools = marketingToolHost(r.ports, r.flagger,
    gates ? { stepGates: gates } : {});
  const run = await runFor({ ...r, tools }, "marketing-strategist",
    "start", ART);
  return { r, host: run.host };
}
const call = async (h: { call: Function }, tool: string, input: unknown) =>
  (await h.call(tool, input)) as Ask;
const docs = async (r: Awaited<ReturnType<typeof m2aRig>>) => {
  const l = await r.ports.store.list(r.client, "document");
  if (!l.ok) throw new Error(l.message);
  return l.records.length;
};

describe("am-40: a clean check before a for-review submit", () => {
  it("am-40: a for-review submit with no clean check is refused",
    async () => {
      const { host } = await rig(async () => []);
      const a = await call(host, "artifact_submit",
        submission(ART, 1, "for-review"));
      expect(a.ok).toBe(false);
      expect(said(a)).toMatch(/not-ready: .*artifact_check/);
    });
  it("am-40: the same document submits after a clean check", async () => {
    const { host } = await rig(async () => []);
    const doc = submission(ART, 1, "for-review");
    const c = await call(host, "artifact_check", doc);
    expect(c.output.clean).toBe(true);
    expect((await call(host, "artifact_submit", doc)).ok).toBe(true);
  });
  it("am-40: a document changed after its check is refused", async () => {
    const { host } = await rig(async () => []);
    const doc = submission(ART, 1, "for-review");
    await call(host, "artifact_check", doc);
    const moved = JSON.parse(JSON.stringify(doc));
    const leaf = (o: any): boolean => Object.keys(o).some((k) =>
      typeof o[k] === "string" && k !== "kind" ? (o[k] += " again", true)
        : o[k] !== null && typeof o[k] === "object" && leaf(o[k]));
    expect(leaf(moved.document.body)).toBe(true);
    const a = await call(host, "artifact_submit", moved);
    expect(a.ok).toBe(false);
    expect(said(a)).toMatch(/artifact_check/);
  });
  it("am-40: with no step gates a submit needs no check", async () => {
    const { host } = await rig();
    const a = await call(host, "artifact_submit",
      submission(ART, 1, "for-review"));
    expect(a.ok).toBe(true);
  });
  it("am-40: artifact_check stores nothing", async () => {
    const { r, host } = await rig(async () => []);
    const before = await docs(r);
    const c = await call(host, "artifact_check",
      submission(ART, 1, "for-review"));
    expect(c.ok).toBe(true);
    expect(await docs(r)).toBe(before);
  });
});
