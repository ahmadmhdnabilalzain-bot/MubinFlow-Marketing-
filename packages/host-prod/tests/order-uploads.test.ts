// Two uploads with one name in one order are both kept: neither is
// written over the other, and a second pass adds nothing.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { keepUploads } from "../src/order-inputs";

describe("the client's files beside the order", () => {
  it("keeps both of two uploads with one name", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "uploads-"));
    const signed = path.join(dir, "signed-intake.json");
    fs.writeFileSync(signed, JSON.stringify({ uploads: [
      { name: "logo.png", ref: "r1" }, { name: "logo.png", ref: "r2" },
      { name: "logo-2.png", ref: "r3" }] }));
    const h = { ports: { files: { read: async (_c: string, ref: string) =>
      ({ ok: true, bytes: Buffer.from(`bytes of ${ref}`) }) } } };
    await keepUploads(h as never, "demo", signed);
    await keepUploads(h as never, "demo", signed);
    const up = path.join(dir, "uploads");
    const kept = fs.readdirSync(up).sort().map((f) =>
      [f, fs.readFileSync(path.join(up, f), "utf8")]);
    expect(kept).toEqual([["logo-2-2.png", "bytes of r3"],
      ["logo-2.png", "bytes of r2"], ["logo.png", "bytes of r1"]]);
  });
});
