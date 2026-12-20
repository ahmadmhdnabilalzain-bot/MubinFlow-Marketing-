import { describe, expect, it } from "vitest";
import { loader, successTick, validate } from "../src";

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

describe("the Lottie validator", () => {
  it("passes the loader and the tick as written", () => {
    expect(validate(loader())).toEqual([]);
    expect(validate(successTick())).toEqual([]);
  });

  it("passes after a trip through JSON text", () => {
    expect(validate(JSON.parse(JSON.stringify(loader())))).toEqual([]);
  });

  it("names a missing frame rate", () => {
    const f = clone(loader()) as unknown as Record<string, unknown>;
    delete f.fr;
    expect(validate(f)).toContain("top level: fr is missing or not a number");
  });

  it("names keys that are out of order", () => {
    const f = clone(loader());
    const tm = (f.layers[0]!.shapes[0] as { it: { ty: string;
      e?: { k: { t: number }[] } }[] }).it.find((i) => i.ty === "tm")!;
    tm.e!.k[1]!.t = 0;
    expect(validate(f).join(" ")).toMatch(/not after the one before/);
  });

  it("names a key with no easing that is not held", () => {
    const f = clone(successTick());
    const g = f.layers[1]!.shapes[0] as { it: { ty: string;
      s?: { k: { o?: unknown }[] } }[] };
    delete g.it.at(-1)!.s!.k[0]!.o;
    expect(validate(f).join(" ")).toMatch(/no easing/);
  });

  it("names a path whose tangents do not match its vertices", () => {
    const f = clone(successTick());
    const g = f.layers[0]!.shapes[0] as { it: { ty: string;
      ks?: { k: { i: number[][] } } }[] };
    g.it.find((i) => i.ty === "sh")!.ks!.k.i.pop();
    expect(validate(f).join(" ")).toMatch(/differ in count/);
  });

  it("names a shape type it does not write", () => {
    const f = clone(loader());
    (f.layers[0]!.shapes as unknown[]).push({ ty: "zz" });
    expect(validate(f).join(" ")).toMatch(/unknown shape type zz/);
  });

  it("refuses a file that is not an object", () => {
    expect(validate([])).toEqual(["The file is not a JSON object"]);
  });
});
