// A reader with no picture has one tool, which hands the answer in: its
// answer is kept. With a picture to open it has two, and is not kept.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { command } from "../../../tools/lib/paid-answers.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { ask } from "../src/ask";

const root = mkdtempSync(path.join(tmpdir(), "panel-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const Shape = z.object({ words: z.string() });
const offered: string[][] = [];
const session = { run: async (r: any) => {
  offered.push(r.tools.map((t: any) => t.name));
  await r.dispatch("submit", { words: "clear" });
  return { reason: "finished", costMicros: 9 };
} };
const read = (step: string, pictures?: string[]) => command(() =>
  withUsage({ job: "INT-intake-demo", step, role: "r", root },
      () => ask({ client: "demo",
    session: session as never, model: "m",
    limits: { maxSeconds: 30 } as never,
    ...(pictures ? { pictures } : {}) }, "s", "f", "submit", Shape)));

describe("a reader's answer", () => {
  it("is bought once where its one tool hands it in", async () => {
    offered.length = 0;
    for (let n = 0; n < 2; n += 1) {
      expect((await read("a")).value).toEqual({ words: "clear" });
    }
    expect(offered).toEqual([["submit"]]);
  });

  it("is bought each time where it may open a picture", async () => {
    offered.length = 0;
    await read("b", ["one.png"]);
    await read("b", ["one.png"]);
    expect(offered).toEqual([["submit", "view_picture"],
      ["submit", "view_picture"]]);
  });
});
