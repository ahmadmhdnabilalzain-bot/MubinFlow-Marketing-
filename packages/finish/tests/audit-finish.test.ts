import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { finishRunner } from "../src";

const tmp = () => mkdtempSync(join(tmpdir(), "audit-finish-"));

describe("finish sources", () => {
  it("writes no source outside its own work folder", async () => {
    const work = tmp();
    const written: string[] = [];
    const timeline = { sources: [{ id: "../../escaped", path: "a.mp4" }] };
    const files = {
      read: async () => ({ ok: true,
        bytes: new TextEncoder().encode(JSON.stringify(timeline)) }),
      readToFile: async (_c: string, _r: string, to: string) => {
        written.push(resolve(to));
        return { ok: true, size: 0 };
      },
    } as never;
    const answer = await finishRunner({ files, work })({ client: "demo",
      act: "rough-cut", timeline: "t.json", engine: "draft",
      piece: "p" } as never);
    expect(answer.ok).toBe(false);
    for (const to of written) {
      expect(to.startsWith(resolve(work) + sep + "finish-")).toBe(true);
    }
  });
});
