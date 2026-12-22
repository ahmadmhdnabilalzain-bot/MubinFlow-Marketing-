// A client's order looks for marks in its own folder alone, with or
// without uploads: never in the host's shared brand folder.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { brandOnOrder } from "../src/order-inputs";
// @ts-expect-error plain module of the flow's tools
import { wordmarkFile } from "../../../tools/lib/preview-image.mjs";

describe("an order's brand folder", () => {
  it("takes no shared brand file when the client sent none", () => {
    const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "brand-"));
    const file = path.join(tmp(), "order.json"), shared = tmp();
    fs.writeFileSync(path.join(shared, "logo.svg"), "<svg/>");
    fs.writeFileSync(file, JSON.stringify({ job: "client", brand: {
      kind: "existing", logo: { file: "logo.svg" } } }));
    brandOnOrder(file);
    const order = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(wordmarkFile(order, { "brand-dir": shared })).toBeUndefined();
  });
});
