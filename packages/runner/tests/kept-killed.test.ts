// A process killed after its answer was taken is not sold it again, and
// two processes at once pay once.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const root = mkdtempSync(path.join(tmpdir(), "killed-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const script = path.join(__dirname, "fixtures", "kept-killed.mjs");
const run = (seat: string, die = "") => new Promise<void>((done) => {
  spawn(process.execPath, ["--import", "tsx", script, seat, root, die],
    { stdio: "inherit" }).on("close", () => done());
});
const paid = (seat: string) => readFileSync(path.join(root, "paid"),
  "utf8").split("\n").filter((x) => x === seat).length;

describe("a seat's process that is killed", () => {
  it.each(["watch", "sorter", "council", "see"])("%s pays once",
    async (seat) => {
      await run(seat, "die");
      await run(seat);
      expect(paid(seat)).toBe(1);
    }, 60_000);

  it("pays once where two processes ask at once", async () => {
    await Promise.all([run("pair"), run("pair")]);
    expect(paid("pair")).toBe(1);
  }, 60_000);
});
