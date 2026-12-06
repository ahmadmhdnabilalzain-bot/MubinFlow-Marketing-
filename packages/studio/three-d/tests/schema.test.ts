import { describe, expect, it } from "vitest";
import { coffeeShot, packShot, ShotRefused, validateShot } from "../src";

const refusal = (input: unknown): string => {
  try { validateShot(input); } catch (e) {
    if (e instanceof ShotRefused) return e.reasons.join("\n");
    throw e;
  }
  return "";
};

describe("shot schema", () => {
  it("accepts the two worked shots and fills defaults", () => {
    const c = validateShot(coffeeShot());
    expect(c.objects[0]!.count).toBe(150);
    expect(c.canvas).toMatchObject({ width: 1080, height: 1920, fps: 30 });
    expect(validateShot(packShot()).objects[0]!.model.kind).toBe("can");
  });

  it("refuses a colour that is not a hex code, naming the field", () => {
    const s = coffeeShot() as any;
    s.objects[0].material.baseColor = "brown";
    expect(refusal(s)).toMatch(/objects\.0\.material\.baseColor/);
  });

  it("refuses unknown keys instead of ignoring them", () => {
    const s = coffeeShot() as any;
    s.render.motionblur = 3;
    expect(refusal(s)).toMatch(/render/);
  });

  it("refuses many objects with no scatter box", () => {
    const s = coffeeShot() as any;
    delete s.objects[0].scatter;
    expect(refusal(s)).toMatch(/bean: count 150 needs a scatter box/);
  });

  it("refuses falling objects with no surface", () => {
    const s = coffeeShot() as any;
    delete s.surface;
    expect(refusal(s)).toMatch(/dynamic objects need a surface/);
  });

  it("refuses an odd canvas, a camera inside its target, a bad lens", () => {
    const s = coffeeShot() as any;
    s.canvas.width = 1081;
    s.camera.lookAt = s.camera.position;
    s.camera.dof.aperture = 50;
    const r = refusal(s);
    expect(r).toMatch(/even/);
    expect(r).toMatch(/same point/);
    expect(r).toMatch(/lens radius/);
  });

  it("refuses a repeated object id", () => {
    const s = packShot() as any;
    s.objects.push({ ...s.objects[0] });
    expect(refusal(s)).toMatch(/"pack" is used twice/);
  });

  it("refuses a shutter with a single motion sample", () => {
    const s = coffeeShot() as any;
    s.render.motionBlurSamples = 1;
    expect(refusal(s)).toMatch(/motionBlurSamples/);
  });
});
