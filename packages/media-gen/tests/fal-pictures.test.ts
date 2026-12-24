// Each allowed picture model is planned in its own fields and sizes
// (LEDGER 4zm), and what it cannot hold is refused. No call is made.
import { describe, expect, it } from "vitest";
import { planFal } from "../src";
import { request } from "./kit";

type Ref = { mime: string; data: string; role?: string };
const plan = (model: string, width: number, height: number,
  refs: Ref[] = [], more: object = {}) => planFal(
  request("image", { model, requestSheet: "unused",
    asked: { width, height, format: "png" } }),
  { sheet: 1 as const, kind: "image" as const, prompt: "a loaf",
    ...more },
  refs as never, refs.map((r) => r.role));
const pic = { mime: "image/png", data: "iVBORw0KGgo=" };
const body = (p: ReturnType<typeof plan>) => {
  if (!("body" in p)) throw new Error(p.message);
  return p;
};
const why = (p: ReturnType<typeof plan>) =>
  "body" in p ? "planned" : p.message;

describe("Flux 3.1", () => {
  it("takes a ratio and the smallest size tier that holds it", () => {
    const small = body(plan("flux_3_1", 1024, 1024));
    expect(small.body).toMatchObject({ aspect_ratio: "1:1",
      resolution: "1k", output_format: "png" });
    expect(small.body).not.toHaveProperty("seed");
    expect(small.cost).toBe(30_000);
    const large = body(plan("flux_3_1", 1440, 1800));
    expect(large.body).toMatchObject({ aspect_ratio: "4:5",
      resolution: "2k" });
    expect(large.cost).toBe(60_000);
  });
  it("edits from the references", () => {
    const p = body(plan("flux_3_1", 1024, 1024, [pic, pic]));
    expect(p.endpoint).toBe("blackforestlabs/flux-3.1/edit-image");
    expect(p.body.image_urls).toHaveLength(2);
  });
  it("refuses 4K, a ratio it lacks, a mask and more than one picture",
    () => {
      expect(why(plan("flux_3_1", 3840, 2160))).toMatch(/4K is not made/);
      expect(why(plan("flux_3_1", 3000, 1000))).toMatch(/no ratio/);
      expect(why(plan("flux_3_1", 1024, 1024,
        [pic, { ...pic, role: "mask" }]))).toMatch(/mask/);
      expect(why(plan("flux_3_1", 1024, 1024, [], { images: 2 })))
        .toMatch(/one picture/);
    });
});

describe("Muse Image 2", () => {
  it("is asked for the piece's own pixels, at USD 0.01 a picture", () => {
    const p = body(plan("muse_image_2", 1080, 1350));
    expect(p.body).toMatchObject({
      image_size: { width: 1080, height: 1350 }, output_format: "png" });
    expect(p.body).not.toHaveProperty("aspect_ratio");
    expect(p.body).not.toHaveProperty("resolution");
    expect(p.cost).toBe(10_000);
    // past the ratio road's 2.4 MP, inside the size field's reach
    expect(body(plan("muse_image_2", 2048, 2048)).body.image_size)
      .toEqual({ width: 2048, height: 2048 });
  });
  it("refuses a size outside its reach, a ratio past 4:1 and a mask",
    () => {
      expect(why(plan("muse_image_2", 2560, 1920))).toMatch(/4608000/);
      expect(why(plan("muse_image_2", 500, 500))).toMatch(/262144/);
      expect(why(plan("muse_image_2", 2000, 400))).toMatch(/4:1/);
      expect(why(plan("muse_image_2", 1024, 1024,
        [pic, { ...pic, role: "mask" }]))).toMatch(/mask/);
    });
});
