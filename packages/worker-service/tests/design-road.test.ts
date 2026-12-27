// The social order's own job with the real picture and finish steps: a
// design that fails once is tried again and goes out designed, once; one
// that always fails is held with one matter, and nothing plain is sent.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// @ts-expect-error the tool has no types
import { pictureSteps } from "../../../tools/lib/social-order-picture.mjs";
// @ts-expect-error the tool has no types
import { finishPost } from "../../../tools/lib/social-order-design.mjs";
import { piece, rig, stub } from "./social-order-kit";

function road(fails: number) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "design-road-"));
  const s = stub({}, { count: 1 });
  let draws = 0;
  const draw = async ({ id }: { id: string }) => {
    draws += 1;
    if (draws <= fails) return { ok: false, reasons: ["no browser"] };
    fs.writeFileSync(path.join(dir, `${id}-designed.png`), "designed");
    return { ok: true, files: [`${id}-designed.png`], design: {} };
  };
  const steps = pictureSteps({ dir: () => dir, standIns: true,
    make: async () => ({ bytes: Buffer.from("plain"), standIn: true }),
    finish: async (_c: unknown, _o: unknown, id: string, w: object,
      r: object) => finishPost({ id, w, r, dir, draw }) });
  const made: string[][] = [];
  s.ports.makeSet = async () => {
    try {
      const got = await steps.pictured("c", "o1", "p1",
        { kind: "post", picture: "a loaf", design: {} });
      made.push(got.files);
      return { ok: true, pieces: [{ ...piece("p1"), files: got.files }] };
    } catch (e) {
      return { ok: false, message: String((e as Error).message) };
    }
  };
  const r = rig(s);
  const run = async (hours: number) => {
    for (let h = 0; h < hours; h += 1) { await r.tick(); r.hours(1); }
  };
  const queue = async () => (await r.rec.list<{ status: string }>(
    "senior-queue")).filter((x) => x.value.status === "open");
  return { run, r, made, queue, dir, draws: () => draws };
}

describe("a design that fails, on the order's own job", () => {
  it("fails once: the designed picture goes out, once", async () => {
    const t = road(1);
    await t.run(48);
    expect(t.made).toEqual([["p1-designed.png"]]);
    const rec = await t.r.state();
    expect(rec.pieces[0].files).toEqual(["p1-designed.png"]);
    expect(await t.queue()).toHaveLength(0);
  }, 60_000);

  it("fails for ever: held, one matter, nothing plain goes out",
    async () => {
      const t = road(1e9);
      await t.run(24 * 40);
      expect(t.made).toEqual([]);
      expect((await t.r.state()).pieces).toEqual([]);
      expect(await t.queue()).toHaveLength(1);
      expect(t.draws()).toBeGreaterThan(2);
      const sent = await t.r.msgs();
      expect(sent.filter((m) => m.kind === "preview")).toEqual([]);
    }, 120_000);
});
