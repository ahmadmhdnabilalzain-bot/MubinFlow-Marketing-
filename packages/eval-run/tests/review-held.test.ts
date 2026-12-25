// A pack an agent took over keeps its exam, and that agent sits it:
// the pack has no agent file of its own name.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { holderOf, runEval } from "../src";
import { judge, REAL, says } from "./kit";

const packs = JSON.parse(readFileSync(path.join(REAL, "org",
  "packs.json"), "utf8")).packs as Record<string, { heldBy?: string }>;
const held = Object.entries(packs).filter(([, p]) => p.heldBy);

describe("the exam of a held pack", () => {
  it("names the holder, and a pack with none is its own agent", () => {
    expect(holderOf(REAL, "sound-design")).toBe("film-editor");
    expect(holderOf(REAL, "copywriter")).toBe("copywriter");
  });
  it.each(held)("%s is sat by its holder", async (pack, p) => {
    const a = says("An answer.");
    const r = await runEval({ root: REAL, pack, agentSession: a,
      judgeSession: judge(() => 2), first: 1 });
    expect(r.pack).toBe(pack);
    expect(a.seen[0]?.system).toContain(`\`${pack}\``);
    expect(r.scenarios[0]?.runs).toHaveLength(1);
    expect(r.scenarios[0]?.runs[0]?.state).not.toBe("failed");
    expect(p.heldBy).toBeDefined();
  });
});
