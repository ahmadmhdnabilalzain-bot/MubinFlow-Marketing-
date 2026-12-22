// Every order is pinned to its own brand folder, empty or not, so one
// client's build can never take another's mark, nor the shared one.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { brandOnOrder } from "../src/order-inputs";

const root = path.resolve(import.meta.dirname, "../../..");
type Mark = (o: object, opts: object, c: object) => string | undefined;
const root2 = () => fs.mkdtempSync(path.join(os.tmpdir(), "brand-"));

function order(at: string, client: string, more: object = {}) {
  const dir = path.join(at, client);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "order.json");
  fs.writeFileSync(file, JSON.stringify({ job: "client", client,
    ...more }));
  return { dir, file, read: () => JSON.parse(
    fs.readFileSync(file, "utf8")) as { brandDir?: string } };
}
const put = (dir: string) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "logo.svg"), "<svg/>");
  return path.join(dir, "logo.svg");
};

describe("the order's brand folder", () => {
  it("is its own, empty or not, and a set one stays", () => {
    const at = root2();
    const fresh = order(at, "demo");
    brandOnOrder(fresh.file);
    expect(fresh.read().brandDir).toBe(path.join(fresh.dir, "uploads"));
    const kept = order(at, "demo-two", { brandDir: "/kept/brand" });
    brandOnOrder(kept.file);
    expect(kept.read().brandDir).toBe("/kept/brand");
    expect(fs.readdirSync(kept.dir)).toEqual(["order.json"]);
  });

  it("never gives a second client the first's mark or the shared one",
    async () => {
      const { wordmarkFile } = await import(path.join(root,
        "tools/lib/preview-image.mjs")) as { wordmarkFile: Mark };
      const at = root2();
      const shared = path.join(at, "shared");
      put(shared);
      const [one, two] = [order(at, "one"), order(at, "two")];
      const own = put(path.join(one.dir, "uploads"));
      brandOnOrder(one.file);
      brandOnOrder(two.file);
      const mark = (o: object) => wordmarkFile(o,
        { "brand-dir": shared }, { logo: "logo.svg" });
      expect(mark(one.read())).toBe(own);
      expect(mark(two.read())).toBeUndefined();
      // an order opened with no folder of its own reads no shared one
      expect(mark({ job: "client", client: "old" })).toBeUndefined();
    });
});
