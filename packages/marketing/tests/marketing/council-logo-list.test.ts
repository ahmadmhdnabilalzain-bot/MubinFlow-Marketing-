// am-9: an order whose kept logo is a list (or the legacy joined
// string) still lets drafts hold the fixed facts, and a draft naming a
// file that is not kept is still dropped.
import { describe, expect, it } from "vitest";
import {
  marketingCouncilRehearsalMembers, marketingRunCouncil,
} from "../../src/marketing";
import { input, member, resetJudge, three } from "./council-kit";

const JOINED = "ink.svg, paper.svg, favicon.svg, icon.png";
const withLogo = (file: string | string[]) => ({ ...input,
  brandSource: { ...input.brandSource, kind: "existing" as const,
    logo: { file, from: "client-upload" as const } } });
const run = (i: typeof input, m = three()) => marketingRunCouncil(i, m,
  { rng: (() => { let n = 0; return () => ((n += 1) * 0.37) % 1; })() });

describe("am-9: the kept logo as a list", () => {
  it("rehearsal on a joined string passes the fixed facts", async () => {
    resetJudge();
    const i = withLogo(JOINED);
    const r = await marketingRunCouncil(i,
      marketingCouncilRehearsalMembers(i), { rng: (() => { let n = 0;
        return () => ((n += 1) * 0.37) % 1; })() });
    expect(r.status, r.refusedWhy).toBe("accepted");
  });
  it("accepts the primary, any kept file, and refuses another", async () => {
    for (const logo of ["ink.svg", "favicon.svg"]) {
      resetJudge();
      const m = three();
      m[0] = member("alpha", { logo });
      const r = await run(withLogo(["ink.svg", "paper.svg", "favicon.svg"]),
        m);
      expect(r.dropped.filter((d) => d.drafter === "alpha")).toEqual([]);
    }
    resetJudge();
    const m = three();
    m[0] = member("alpha", { logo: "other.svg" });
    const r = await run(withLogo(JOINED), m);
    expect(r.dropped.map((d) => d.why).join()).toMatch(
      /replaces the logo/);
  });
});
