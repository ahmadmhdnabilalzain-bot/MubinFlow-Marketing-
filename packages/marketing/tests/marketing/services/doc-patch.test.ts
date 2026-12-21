import { describe, expect, it } from "vitest";
import { marketingToolHost } from "../../../src/marketing/services";
import { marketingApplyPatches } from
  "../../../src/marketing/services/toolhost-docs-patch";
import { CLIENT, m2aRig, runFor, said, submission } from "./m2a-kit";

type Ask = { ok: boolean; message: string; output?: any };
const ART = "marketing-strategy";

async function rig(gates: string[] = []) {
  const r = await m2aRig();
  const tools = marketingToolHost(r.ports, r.flagger,
    { stepGates: async (_a, body) =>
      "marker" in body ? [] : gates });
  const run = await runFor({ ...r, tools }, "marketing-strategist",
    "start", ART);
  return { r, host: run.host as { call: Function } };
}
const call = async (h: { call: Function }, tool: string, input: unknown) =>
  (await h.call(tool, input)) as Ask;
const patch = (patches: unknown[], then = "check", as = "for-review") =>
  ({ client: CLIENT, artifact: ART, patches, then, as });
const firstLeaf = (o: any, at: string[] = []): string[] | null => {
  for (const k of Object.keys(o)) {
    if (typeof o[k] === "string" && k !== "kind") return [...at, k];
    if (o[k] !== null && typeof o[k] === "object") {
      const f = firstLeaf(o[k], [...at, k]);
      if (f) return f;
    }
  }
  return null;
};

describe("4xx: artifact_patch", () => {
  it("4xx: a patch changes only the paths it names", () => {
    const doc = { body: { a: [{ x: 1, y: 2 }, { x: 3 }], b: "keep" } };
    const out = marketingApplyPatches(doc, [{ path: "body.a.1.x",
      value: 9 }, { path: "body.a.0.z", value: "new" }]);
    expect(out).toEqual({ ok: true, doc: { body: { a: [{ x: 1, y: 2,
      z: "new" }, { x: 9 }], b: "keep" } } });
    expect(doc.body.a[1]).toEqual({ x: 3 });
  });
  it("4xx: a patch with no draft is refused", async () => {
    const { host } = await rig();
    const a = await call(host, "artifact_patch",
      patch([{ path: "x", value: 1 }]));
    expect(a.ok).toBe(false);
    expect(said(a)).toMatch(/^not-read: /);
  });
  it("4xx: a patch to a missing parent is refused, draft unchanged",
    async () => {
      const { host } = await rig();
      const doc = submission(ART, 1, "for-review");
      await call(host, "artifact_check", doc);
      const bad = await call(host, "artifact_patch",
        patch([{ path: "nope.deeper.x", value: 1 }]));
      expect(said(bad)).toMatch(/^bad-input: .*parent does not exist/);
      const leaf = firstLeaf(doc.document.body) as string[];
      const again = await call(host, "artifact_patch", patch([{
        path: leaf.join("."), value: "Changed once." }]));
      expect(again.ok).toBe(true);
      expect(again.output.patched).toEqual([leaf.join(".")]);
    });
  it("4xx: patch then check tells the remaining faults", async () => {
    const { host } = await rig(["gate says no"]);
    const doc = submission(ART, 1, "for-review");
    const first = await call(host, "artifact_check", doc);
    expect(first.output.faults).toContain("gate says no");
    const leaf = (firstLeaf(doc.document.body) as string[]).join(".");
    const a = await call(host, "artifact_patch",
      patch([{ path: leaf, value: "Patched words." }]));
    expect(a.output.clean).toBe(false);
    expect(a.output.faults).toContain("gate says no");
  });
  it("4xx: patch then submit files the patched document", async () => {
    const { r, host } = await rig();
    const doc = submission(ART, 1, "for-review");
    expect((await call(host, "artifact_check", doc)).output.clean)
      .toBe(true);
    const leaf = (firstLeaf(doc.document.body) as string[]).join(".");
    const a = await call(host, "artifact_patch", patch([{ path: leaf,
      value: "Patched words." }], "check"));
    expect(a.output.clean).toBe(true);
    const s = await call(host, "artifact_patch", patch([{ path: leaf,
      value: "Patched words." }], "submit"));
    expect(s.ok).toBe(true);
    const l = await r.ports.store.list(CLIENT, "document");
    if (!l.ok) throw new Error(l.message);
    expect(JSON.stringify(l.records)).toContain("Patched words.");
  });
});
