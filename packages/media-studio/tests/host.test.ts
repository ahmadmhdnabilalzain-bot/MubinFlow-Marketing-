// The adapter behind T9's real tool host: a stills call and a final on
// a tiny scene, and a deliverable citing the final by its hash.
import { describe, expect, it } from "vitest";
import { submission } from "../../marketing/tests/marketing/services/m2a-kit";
import { ask, maker, scene, t9Rig, type T9Rig }
  from "../../marketing/tests/marketing/services/t9-kit";
import { createStudioMedia } from "../src";
import { SCENE, skipReason } from "./kit";

const d = describe.skipIf(skipReason() !== null);

async function wired() {
  const r = await t9Rig();
  (r.ports as { media: unknown }).media = createStudioMedia({
    files: r.ports.files, clock: r.ports.clock });
  return r;
}

async function cite(r: T9Rig, hash: string) {
  const s = submission("video-deliverable", 1, "draft", "demo-bakery", true);
  for (const f of (s.document.body as any).files) f.fileHash = hash;
  const { host } = await r.run("graphic-designer", "video-deliverable");
  return ask(await host.call("artifact_submit", s));
}

d("the studio adapter behind the tool host", () => {
  it("renders stills, then a final that a deliverable can cite",
    async () => {
      const r = await wired();
      const { host } = await maker(r);
      const st = ask(await host.call("media_render", scene({
        source: SCENE, times: [0, 0.5] })));
      expect(st.ok, st.message).toBe(true);
      expect(st.output.frames.map((f: any) => f.atMs)).toEqual([0, 500]);
      const fin = ask(await host.call("media_render", scene({
        source: SCENE, mode: "final", times: undefined })));
      expect(fin.ok, fin.message).toBe(true);
      expect(fin.output.fileHash).toMatch(/^[0-9a-f]{64}$/);
      expect(fin.output.checks.analysis).toBe("stored");
      const ok = await cite(r, fin.output.fileHash);
      expect(ok.ok, ok.message).toBe(true);
      const bad = await cite(r, "b".repeat(64));
      expect(bad.ok).toBe(false);
    }, 240_000);
});
