// The live proofs' check that an output folder lies outside the repo.
import {
  mkdirSync, mkdtempSync, realpathSync, symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { outside } from "./outside";

describe("the output folder check", () => {
  it("a folder named like `..x` inside is inside; a link is followed",
    () => {
      const repo = realpathSync(mkdtempSync(join(tmpdir(), "repo-")));
      const away = realpathSync(mkdtempSync(join(tmpdir(), "out-")));
      mkdirSync(join(repo, "..x"));
      symlinkSync(repo, join(away, "link"));
      expect(outside(repo, realpathSync(join(repo, "..x")))).toBe(false);
      expect(outside(repo, realpathSync(join(away, "link")))).toBe(false);
      expect(outside(repo, away)).toBe(true);
    });
});
