// The picture is exported inside the task that makes the design,
// before the design is signed: the signed plan is the gate. The
// designer and the generation specialist may call the tools in their
// own tasks; nobody else may.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CLIENT, storeDoc,
} from "../../marketing/tests/marketing/services/m2a-kit";
import { poster } from "./picture-kit";
import { PIECE, pictureRig } from "./picture-rig";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

async function sheet(r: Awaited<ReturnType<typeof pictureRig>>) {
  const png = path.join(r.dir, "master.png");
  poster(png, 2160, 2160);
  const master = await r.keep("master", new Uint8Array(
    fs.readFileSync(png)), "media", "png");
  return r.keep("sheet", JSON.stringify({ pictures: [{ master,
    ratio: "1:1" }] }), "request-sheet", "json");
}

const act = (timeline: string) => ({ client: CLIENT,
  act: "export-picture", piece: PIECE, key: "key-picture-1", timeline,
  profiles: ["instagram.feed-image"] });

async function exportWith(agent: string) {
  const r = await pictureRig(["1:1"]);
  await storeDoc(r, "design-deliverable", 2, "in-review", {}, CLIENT,
    false);
  const h = await r.run(agent, "design-deliverable");
  const s = ask(await h.call("film_finish" as never,
    act(await sheet(r))));
  return { h, s };
}

describe("export-picture before the design is signed", () => {
  for (const agent of ["graphic-designer", "generation-specialist"]) {
    it(`${agent} exports a picture of an unsigned design`, async () => {
      const { h, s } = await exportWith(agent);
      expect(s.ok, s.message).toBe(true);
      const w = ask(await h.call("film_finish" as never, { client: CLIENT,
        act: "wait", piece: PIECE, job: s.output.job }));
      expect(w.output.state, w.output.why).toBe("done");
      expect(w.output.deliverable).toBe(true);
    });
  }

  it("still refuses a plan that is not signed off", async () => {
    const r = await pictureRig(["1:1"]);
    await storeDoc(r, "production-plan", 2, "in-review", {}, CLIENT,
      false);
    const h = await r.run("graphic-designer", "design-deliverable");
    const s = ask(await h.call("film_finish" as never,
      act(await sheet(r))));
    expect(s.ok).toBe(false);
    expect(s.message).toMatch(/not-ready: the production-plan is/);
  });

  it("lets the designer call media_make: the plan is the gate",
    async () => {
      const r = await pictureRig(["1:1"]);
      const h = await r.run("graphic-designer", "design-deliverable");
      const m = ask(await h.call("media_make" as never, { client: CLIENT,
        act: "make", piece: PIECE, plan: { artifact: "generation-plan",
          version: 1 }, asset: "a1", key: "make-k00001",
        promptData: "A cup of coffee." }));
      expect(m.message).not.toMatch(/not-your-task/);
      expect(m.message).toMatch(/plan-refused/);
    });
});
