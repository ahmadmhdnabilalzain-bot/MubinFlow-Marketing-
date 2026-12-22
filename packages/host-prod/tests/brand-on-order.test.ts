// A replayed payment on an open order never points its brand folder at
// an uploads folder that was never filled.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { brandOnOrder } from "../src/order-inputs";

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brand-"));
  const file = path.join(dir, "order.json");
  fs.writeFileSync(file, "{}");
  return { dir, file, brand: () => JSON.parse(
    fs.readFileSync(file, "utf8")).brandDir as string | undefined };
}

describe("the order's brand folder", () => {
  it("is set on opening, empty or not", () => {
    const o = order();
    brandOnOrder(o.file, true);
    expect(o.brand()).toBe(path.join(o.dir, "uploads"));
  });
  it("is left alone on a replay with no uploads", () => {
    const o = order();
    brandOnOrder(o.file, false);
    expect(o.brand()).toBeUndefined();
    fs.mkdirSync(path.join(o.dir, "uploads"));
    brandOnOrder(o.file, false);
    expect(o.brand()).toBeUndefined();
  });
  it("is set on a replay once uploads holds files", () => {
    const o = order();
    fs.mkdirSync(path.join(o.dir, "uploads"));
    fs.writeFileSync(path.join(o.dir, "uploads", "logo.svg"), "<svg/>");
    brandOnOrder(o.file, false);
    expect(o.brand()).toBe(path.join(o.dir, "uploads"));
    expect(fs.readdirSync(o.dir).sort()).toEqual(["order.json",
      "uploads"]);
  });
});
