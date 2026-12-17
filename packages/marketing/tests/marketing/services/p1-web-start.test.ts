// From the landing page spec to a picture: a signed spec that declares
// generated pictures starts the page's build and a generation plan of
// the same key; the plan may start from the build in progress; the
// plan written and signed, the web developer's `media_make` is
// accepted.
import { describe, expect, it } from "vitest";
import {
  marketingCanStart, marketingPlanTriggers,
} from "@payroll/engine/marketing";
import { MarketingServiceId } from "@payroll/contract";
import { said } from "./m2a-kit";
import { ask, make, mkRig, PIECE } from "./mk-kit";

const scope = MarketingServiceId.options.filter((id) => id !== "agency-only");
const spec = { artifact: "landing-page-spec", version: 1, key: PIECE,
  status: "signed-off", period: "2026-12-01-31d",
  body: { firstScreen: { declares: ["piece-is-generated"] } } };
const doc = (artifact: string, status: string) => ({ artifact, status,
  version: 1, period: "2026-12-01-31d", key: PIECE, clientApproved: true });

describe("the landing page build to a made picture", () => {
  it("starts a generation plan task from the signed spec", () => {
    const t = marketingPlanTriggers([spec] as never);
    const gp = t.find((x) => x.artifact === "generation-plan");
    expect(gp).toMatchObject({ key: PIECE, period: "2026-12-01-31d",
      conditions: ["piece-is-generated"] });
    expect(t.map((x) => x.artifact)).toContain("landing-page-build");
  });
  it("lets the plan start while the build is in progress", () => {
    const go = (docs: object[]) => marketingCanStart("generation-plan",
      docs as never, { scope: scope as never, period: "2026-12-01-31d",
        key: PIECE, conditions: ["piece-is-generated"] });
    expect(go([]).ok).toBe(false);
    expect(go([doc("landing-page-build", "draft")]).ok).toBe(true);
  });
  it("then accepts the web developer's make from the signed plan",
    async () => {
      const r = await mkRig();
      const h = await r.run("web-developer", "landing-page-build");
      const a = ask(await h.call("media_make",
        make("still-one", "web-start-1")));
      expect(said(a)).not.toMatch(/^plan-refused/);
      expect(a.ok).toBe(true);
      expect(r.media.log).toHaveLength(1);
    });
});
