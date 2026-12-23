// The client's pictures are cut into temporary folders; none may stay
// behind when a later step fails.
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createFrameViewer } from "../src";
import { clock, scripted, stillRig } from "./kit";

const saved = process.env["TMPDIR"];
afterEach(() => { process.env["TMPDIR"] = saved ?? "/tmp"; });

describe("a viewer whose reference cannot be read", () => {
  it("leaves no cut of the client's picture behind", async () => {
    const { files, file } = await stillRig();
    const broken = { ...files, read: async (c: string, f: string) => {
      if (f === "bad-ref") throw new Error("store is down");
      return files.read(c, f);
    } };
    const own = mkdtempSync(path.join(tmpdir(), "review-"));
    process.env["TMPDIR"] = own;
    const v = createFrameViewer({ files: broken as never, clock,
      model: "m", session: scripted(async () => undefined),
      references: ["bad-ref"] });
    await expect(v.watch("demo-cafe", file)).rejects.toThrow("store");
    expect(readdirSync(own).filter((n) => n.startsWith("viewer-")))
      .toEqual([]);
  });
});
