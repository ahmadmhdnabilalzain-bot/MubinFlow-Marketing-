// The 3D shot a client order asks for: every subject and flight gives a
// shot the validator accepts, a refusal says why in words, the spline
// flight passes through its keys, and the same ask gives the same shot.
import { describe, expect, it } from "vitest";
import { compileShot, MAX_ORDER_TEXT, orderShot, orderShotRefusal,
  ORDER_FLIGHTS, ORDER_SUBJECTS, validateShot, type OrderShotAsk }
  from "../src";
import { ensureFonts } from "./type-fonts";
import { makeGlb } from "./glb-fixture";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ask = (o: Partial<OrderShotAsk> = {}): OrderShotAsk => ({
  subject: "text", text: "Dubai", lang: "en", flight: "spline",
  light: "sweep", width: 270, height: 480, fps: 24, seconds: 2, ...o });

describe("an order's 3D shot", () => {
  it("is accepted by the validator for every subject and flight", () => {
    for (const subject of ORDER_SUBJECTS) {
      for (const flight of ORDER_FLIGHTS) {
        const a = ask({ subject, flight,
          ...(subject === "text" ? {} : { text: undefined }),
          ...(subject === "file" ? { file: "client.glb" } : {}) });
        expect(orderShotRefusal(a)).toEqual([]);
        expect(() => validateShot(orderShot(a).shot)).not.toThrow();
      }
    }
  });
  it("takes the client's own model as subject file, by its name", () => {
    const a = ask({ subject: "file", text: undefined, file: "mine.glb" });
    expect(orderShotRefusal(a)).toEqual([]);
    const s = orderShot(a);
    expect(s.assets).toEqual({ glb: "mine.glb" });
    expect(JSON.stringify(s.shot.objects[0]!.model)).toContain(
      '"licence":"client-supplied"');
    expect(() => validateShot(s.shot)).not.toThrow();
  });
  it("refuses subject file without a file, and a file without it", () => {
    expect(orderShotRefusal(ask({ subject: "file", text: undefined })))
      .toEqual(["subject file needs the client's model file"]);
    expect(orderShotRefusal(ask({ subject: "bottle", text: undefined,
      file: "x.glb" }))).toEqual(["only subject file takes a file"]);
  });
  it("films on a transparent ground", () => {
    expect(orderShot(ask()).shot.render?.transparent).toBe(true);
  });
  it("names the file it needs: a model or a font", async () => {
    expect(orderShot(ask()).assets).toEqual({ font: "noto-sans-bold.ttf" });
    expect(orderShot(ask({ lang: "ar", text: "دبي" })).assets).toEqual(
      { font: "noto-naskh-arabic-bold.ttf" });
    expect(orderShot(ask({ subject: "bottle", text: undefined })).assets)
      .toEqual({ glb: "product-bottle.glb" });
  });
  it("resolves the font and the model in the asset folder", async () => {
    const fonts = await ensureFonts();
    const t = compileShot(validateShot(orderShot(ask()).shot),
      { assetDir: fonts });
    expect(t.types?.subject).toBeTruthy();
    const dir = mkdtempSync(path.join(tmpdir(), "order-"));
    writeFileSync(path.join(dir, "product-bottle.glb"), makeGlb());
    const g = compileShot(validateShot(orderShot(ask({ subject: "bottle",
      text: undefined })).shot), { assetDir: dir });
    expect(g.meshes.subject).toBeTruthy();
  });
  it("flies a spline through each of its keys", async () => {
    const s = orderShot(ask()).shot;
    const keys = (s.camera as { path: { keys: { at: number;
      position: number[] }[] } }).path.keys;
    expect(keys.map((k) => k.at)).toEqual([0, 1, 2]);
    const c = compileShot(validateShot(s), { assetDir: await ensureFonts() });
    expect(c.cameraPosition.length).toBeGreaterThan(20);
    const first = c.cameraPosition[1]!;
    keys[0]!.position.forEach((v, i) => {
      expect(Math.abs(first[i]! - v)).toBeLessThan(1e-6);
    });
  });
  it("gives the same shot for the same ask", () => {
    expect(JSON.stringify(orderShot(ask()))).toBe(
      JSON.stringify(orderShot(ask())));
  });
  it("refuses in words", () => {
    expect(orderShotRefusal(ask({ subject: "dragon" }))[0]).toMatch(
      /subject "dragon" is not one of bottle, sculpture/);
    expect(orderShotRefusal(ask({ flight: "zoom" }))[0]).toMatch(
      /flight "zoom" is not one of/);
    expect(orderShotRefusal(ask({ text: "" }))[0]).toMatch(/needs the line/);
    expect(orderShotRefusal(ask({ text: "x".repeat(MAX_ORDER_TEXT + 1) }))[0])
      .toMatch(/at most 24 letters/);
    expect(orderShotRefusal(ask({ subject: "bottle", text: "hi" }))[0])
      .toMatch(/only subject text takes text/);
  });
});
