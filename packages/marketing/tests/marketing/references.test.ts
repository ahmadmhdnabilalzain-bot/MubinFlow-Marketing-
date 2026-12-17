// LEDGER 4ny: what a judge, gate or maker must reach before it acts.
// The twin of tools/ensure-references.test.mjs. Each rule fails when
// it is broken; every package entry point of org/reference-consumers
// refuses on an empty repository root.
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  marketingEffectPairJudge, marketingEnsureReferences,
  marketingFileFloorVerdict, marketingFileVisualVerdict,
  marketingFinalApproval, marketingFloorJudge, marketingVisualJudge,
} from "../../src/marketing/services";
import { marketingLiveJudge } from
  "../../src/marketing/services/floor-live-judge";
import { marketingToolJudge } from
  "../../src/marketing/services/toolhost-make-judge";

const REAL = path.resolve(__dirname, "../../../..");
const dirs: string[] = [];
const sum = (b: string) => createHash("sha256").update(b).digest("hex");
const put = (root: string, rel: string, body: string | Buffer) => {
  mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  writeFileSync(path.join(root, rel), body);
};
const PIC = "lab/x/shots/a.png";

function rig(body = "picture") {
  const t = mkdtempSync(path.join(tmpdir(), "ensure-"));
  dirs.push(t);
  const root = path.join(t, "main");
  const ref = path.join(t, "refs");
  mkdirSync(path.join(ref, ".git"), { recursive: true });
  put(root, "skills/p/SKILL.md", "# pack\n");
  put(root, "org/visual-evidence.json", '{"entries":[]}');
  put(root, "lab/x/a.sha256", `${sum(body)}  shots/a.png\n`);
  put(ref, PIC, body);
  return { root, ref, env: { MF_REFERENCES_DIR: ref } };
}
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe("marketingEnsureReferences", () => {
  it("passes a full set and fetches a held picture by hash", () => {
    const { root, env } = rig();
    const got = marketingEnsureReferences({ pack: ["p"], evidence: true,
      pictures: [PIC] }, { root, env });
    expect(got).toEqual([PIC]);
    expect(readFileSync(path.join(root, PIC), "utf8")).toBe("picture");
  });
  it("names a missing pack", () => {
    const { root, env } = rig();
    expect(() => marketingEnsureReferences({ pack: ["nope"] },
      { root, env })).toThrow(/references missing: pack nope/);
  });
  it("refuses a held picture the clone lacks, and writes nothing", () => {
    const { root, env, ref } = rig();
    rmSync(path.join(ref, PIC));
    expect(() => marketingEnsureReferences({ pictures: [PIC] },
      { root, env })).toThrow(/held, not in the references clone/);
    expect(existsSync(path.join(root, PIC))).toBe(false);
  });
  it("refuses a clone copy whose hash differs", () => {
    const { root, env, ref } = rig();
    put(ref, PIC, "swapped");
    expect(() => marketingEnsureReferences({ pictures: [PIC] },
      { root, env })).toThrow(/differs/);
    expect(existsSync(path.join(root, PIC))).toBe(false);
  });
  it("refuses a local picture changed from its hash", () => {
    const { root, env } = rig();
    put(root, PIC, "edited");
    expect(() => marketingEnsureReferences({ pictures: [PIC] },
      { root, env })).toThrow(/hash differs from its list/);
  });
  it("refuses an empty references folder", () => {
    const { root } = rig();
    const empty = mkdtempSync(path.join(tmpdir(), "empty-"));
    dirs.push(empty);
    expect(() => marketingEnsureReferences({ pictures: [PIC] },
      { root, env: { MF_REFERENCES_DIR: empty } }))
      .toThrow(/no references clone at/);
  });
  it("refuses a picture on no list and not on disk", () => {
    const { root, env } = rig();
    expect(() => marketingEnsureReferences({ pictures: ["lab/y/b.png"] },
      { root, env })).toThrow(/in no hash list/);
  });
  it("passes current guidelines and refuses stale or absent ones", () => {
    const { root, env } = rig();
    expect(() => marketingEnsureReferences({ guidelines: true },
      { root, env })).toThrow(/references missing: guidelines/);
    const floor = "skills/web-developer/library/floor";
    cpSync(path.join(REAL, floor), path.join(root, floor),
      { recursive: true });
    put(root, "org/floor-guidelines.json", readFileSync(
      path.join(REAL, "org/floor-guidelines.json")));
    marketingEnsureReferences({ guidelines: true }, { root, env });
    writeFileSync(path.join(root, floor, "consumer.md"),
      `${readFileSync(path.join(root, floor, "consumer.md"), "utf8")}\nx\n`);
    expect(() => marketingEnsureReferences({ guidelines: true },
      { root, env })).toThrow(/stale/);
  });
});

describe("every package entry point refuses on an empty root", () => {
  const saved = process.env.MARKETING_REPO_ROOT;
  afterEach(() => {
    if (saved === undefined) delete process.env.MARKETING_REPO_ROOT;
    else process.env.MARKETING_REPO_ROOT = saved;
  });
  const calls: [string, (...a: never[]) => unknown][] = [
    ["marketingFloorJudge", marketingFloorJudge],
    ["marketingVisualJudge", marketingVisualJudge],
    ["marketingLiveJudge", marketingLiveJudge],
    ["marketingEffectPairJudge", marketingEffectPairJudge],
    ["marketingFileFloorVerdict", marketingFileFloorVerdict],
    ["marketingFileVisualVerdict", marketingFileVisualVerdict],
    ["marketingFinalApproval", (e: never) => marketingFinalApproval(
      e, { kind: "client" } as never, {} as never)],
    ["marketingToolJudge", marketingToolJudge],
  ];
  it.each(calls)("%s", async (_n, fn) => {
    const empty = mkdtempSync(path.join(tmpdir(), "empty-root-"));
    dirs.push(empty);
    process.env.MARKETING_REPO_ROOT = empty;
    await expect(Promise.resolve().then(() => fn({} as never,
      {} as never, {} as never))).rejects.toThrow(/references missing/);
  });
});

describe("marketingLiveJudge", () => {
  it("refuses before any judge call when references are missing", async () => {
    const saved = process.env.MARKETING_REPO_ROOT;
    const empty = mkdtempSync(path.join(tmpdir(), "empty-live-"));
    dirs.push(empty);
    process.env.MARKETING_REPO_ROOT = empty;
    let calls = 0;
    const d = { shuffle: <T>(x: T[]) => x, judge: async () => {
      calls += 1;
      return { text: "{}", costUsd: 0, model: "m" };
    } };
    try {
      await expect(marketingLiveJudge(d, "page", [], {} as never, {}))
        .rejects.toThrow(/references missing/);
    } finally {
      if (saved === undefined) delete process.env.MARKETING_REPO_ROOT;
      else process.env.MARKETING_REPO_ROOT = saved;
    }
    expect(calls).toBe(0);
  });
});
